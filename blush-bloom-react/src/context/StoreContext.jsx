import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useMemo,
  useCallback,
} from 'react';
import {
  CATEGORY_META,
  enrichCategoryList,
  enrichProductFromApi,
  getArtworkForCategory,
  FREE_DELIVERY_THRESHOLD,
  PKR_TO_USD_RATE,
} from '../data/catalogData';
import { shopReducer, ACTIONS } from '../reducers/shopReducer';
import { api, subscribeApiTraffic } from '../api/client';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useDebounce } from '../hooks/useDebounce';

const StoreContext = createContext(null);

const EMPTY_CART = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  promoCode: null,
  discountPercent: 0,
  discount: 0,
  deliveryFee: 0,
  total: 0,
  freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
  freeDeliveryRemaining: FREE_DELIVERY_THRESHOLD,
};

function parseEditionPrice(editionLabel) {
  if (!editionLabel) return 0;
  const match = editionLabel.match(/\+Rs\.\s*(\d+)/i);
  return match ? Number(match[1]) : 0;
}

export function StoreProvider({ children }) {
  const [persistedWishlist, setPersistedWishlist] = useLocalStorage(
    'mbb_wishlist_v1',
    [],
  );
  const [persistedCurrency, setPersistedCurrency] = useLocalStorage(
    'mbb_currency_v1',
    'PKR',
  );
  const [persistedOrderIds, setPersistedOrderIds] = useLocalStorage(
    'mbb_recent_order_ids_v1',
    [],
  );

  const [state, dispatch] = useReducer(shopReducer, {
    connectionStatus: 'connecting', // 'connecting' | 'connected' | 'error'
    categories: [{ id: 'all', ...CATEGORY_META.all }],
    products: [],
    allProducts: [],
    isProductsLoading: true,
    cart: EMPTY_CART,
    isCartBusy: false,
    reviews: [],
    activeCategory: 'all',
    searchQuery: '',
    sortBy: 'featured',
    maxPrice: 5000,
    currency: persistedCurrency,
    wishlist: persistedWishlist,
    recentOrders: [],
    lastError: null,
    apiTraffic: [],
    actionLog: [
      {
        id: 1,
        type: 'INIT_APP',
        summary: 'Initializing React Store & connecting to NestJS + PostgreSQL...',
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      },
    ],
  });

  // Subscribe to live API traffic telemetry
  useEffect(() => {
    return subscribeApiTraffic((entry) => {
      dispatch({ type: ACTIONS.PUSH_API_LOG, payload: entry });
    });
  }, []);

  // Persist wishlist & currency preferences locally
  useEffect(() => {
    setPersistedWishlist(state.wishlist);
  }, [state.wishlist, setPersistedWishlist]);

  useEffect(() => {
    setPersistedCurrency(state.currency);
  }, [state.currency, setPersistedCurrency]);

  // Debounce live search input & maxPrice slider before querying backend
  const { debouncedValue: debouncedSearch, isPending: isSearchDebouncing } =
    useDebounce(state.searchQuery, 260);
  const { debouncedValue: debouncedMaxPrice } = useDebounce(state.maxPrice, 180);

  // Initial Bootstrap: Categories, Cart, Reviews, and Recent Order IDs from PostgreSQL
  const refreshBootstrap = useCallback(async () => {
    try {
      const [categoriesData, cartData, reviewsData] = await Promise.all([
        api.getCategories(),
        api.getCart(),
        api.getReviews(),
      ]);

      dispatch({
        type: ACTIONS.SET_CATEGORIES,
        payload: enrichCategoryList(categoriesData),
      });
      dispatch({ type: ACTIONS.SET_CART, payload: cartData });
      dispatch({ type: ACTIONS.SET_REVIEWS, payload: reviewsData });
      dispatch({ type: ACTIONS.SET_CONNECTION_STATUS, payload: 'connected' });
    } catch (err) {
      dispatch({ type: ACTIONS.SET_CONNECTION_STATUS, payload: 'error' });
      dispatch({ type: ACTIONS.SET_LAST_ERROR, payload: err.message });
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  // Hydrate recent orders from PostgreSQL on mount
  useEffect(() => {
    if (!persistedOrderIds.length) return;
    let cancelled = false;
    Promise.all(
      persistedOrderIds.slice(0, 6).map((id) =>
        api.getOrderById(id).catch(() => null),
      ),
    ).then((orders) => {
      if (cancelled) return;
      orders
        .filter(Boolean)
        .reverse()
        .forEach((order) => {
          dispatch({ type: ACTIONS.ADD_RECENT_ORDER, payload: order });
        });
    });
    return () => {
      cancelled = true;
    };
  }, [persistedOrderIds]);

  // Live Backend Product Query whenever category, debouncedSearch, sortBy, or debouncedMaxPrice changes
  const fetchProducts = useCallback(
    async (signal) => {
      dispatch({ type: ACTIONS.SET_PRODUCTS_LOADING, payload: true });
      try {
        const rawProducts = await api.getProducts(
          {
            category: state.activeCategory,
            search: debouncedSearch,
            sort: state.sortBy,
            maxPrice: debouncedMaxPrice,
          },
          signal,
        );
        const enriched = rawProducts.map(enrichProductFromApi);
        dispatch({ type: ACTIONS.SET_PRODUCTS, payload: enriched });
        dispatch({ type: ACTIONS.SET_CONNECTION_STATUS, payload: 'connected' });
      } catch (err) {
        if (err.name === 'AbortError') return;
        dispatch({ type: ACTIONS.SET_CONNECTION_STATUS, payload: 'error' });
        dispatch({ type: ACTIONS.SET_LAST_ERROR, payload: err.message });
      }
    },
    [state.activeCategory, debouncedSearch, state.sortBy, debouncedMaxPrice],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchProducts(controller.signal);
    return () => controller.abort();
  }, [fetchProducts]);

  // Currency formatter
  const formatPrice = useCallback(
    (amountPkr) => {
      if (state.currency === 'USD') {
        const usd = Number(amountPkr) / PKR_TO_USD_RATE;
        return `$${usd.toFixed(2)}`;
      }
      return `Rs. ${Math.round(Number(amountPkr)).toLocaleString('en-US')}`;
    },
    [state.currency],
  );

  // Enrich server cart items with studio SVG artwork metadata
  const cartSummary = useMemo(() => {
    const serverCart = state.cart || EMPTY_CART;
    const items = (serverCart.items || []).map((item) => {
      const catalogMatch =
        state.allProducts.find((p) => p.id === item.productId) ||
        state.products.find((p) => p.id === item.productId);
      const fallbackArt = getArtworkForCategory(item.categoryId, item.color);

      return {
        ...item,
        artwork: catalogMatch?.artwork || fallbackArt.artwork,
        tone: catalogMatch?.tone || fallbackArt.tone,
      };
    });

    const subtotal = Number(serverCart.subtotal ?? 0);
    const threshold = Number(
      serverCart.freeDeliveryThreshold ?? FREE_DELIVERY_THRESHOLD,
    );

    return {
      items,
      itemCount: Number(serverCart.itemCount ?? 0),
      subtotal,
      promoCode: serverCart.promoCode || null,
      discountPercent: Number(serverCart.discountPercent ?? 0),
      discount: Number(serverCart.discount ?? 0),
      deliveryFee: Number(serverCart.deliveryFee ?? 0),
      total: Number(serverCart.total ?? 0),
      freeDeliveryThreshold: threshold,
      freeDeliveryRemaining: Number(
        serverCart.freeDeliveryRemaining ?? Math.max(0, threshold - subtotal),
      ),
      freeDeliveryProgress: Math.min(
        100,
        Math.round((subtotal / threshold) * 100),
      ),
    };
  }, [state.cart, state.allProducts, state.products]);

  const wishlistProducts = useMemo(() => {
    const source = state.allProducts.length ? state.allProducts : state.products;
    return source.filter((p) => state.wishlist.includes(p.id));
  }, [state.allProducts, state.products, state.wishlist]);

  // Actions wired to real NestJS + PostgreSQL endpoints
  const actions = useMemo(
    () => ({
      setCategory: (catId) =>
        dispatch({ type: ACTIONS.SET_CATEGORY, payload: catId }),
      setSearch: (query) =>
        dispatch({ type: ACTIONS.SET_SEARCH, payload: query }),
      setSort: (sortBy) => dispatch({ type: ACTIONS.SET_SORT, payload: sortBy }),
      setMaxPrice: (cap) =>
        dispatch({ type: ACTIONS.SET_PRICE_CAP, payload: Number(cap) }),
      setCurrency: (curr) =>
        dispatch({ type: ACTIONS.SET_CURRENCY, payload: curr }),

      reloadAll: async () => {
        await Promise.all([refreshBootstrap(), fetchProducts()]);
      },

      addToCart: async (product, editionLabel, quantity = 1) => {
        const chosenEdition =
          editionLabel || product.editions?.[0] || 'Standard Edition';
        const extraPrice = parseEditionPrice(chosenEdition);
        dispatch({ type: ACTIONS.SET_CART_BUSY, payload: true });
        try {
          const updatedCart = await api.addToCart({
            productId: product.id,
            quantity,
            edition: chosenEdition,
            extraPrice,
          });
          dispatch({ type: ACTIONS.SET_CART, payload: updatedCart });
          return updatedCart;
        } catch (err) {
          dispatch({ type: ACTIONS.SET_CART_BUSY, payload: false });
          throw err;
        }
      },

      updateCartQty: async (itemId, quantity) => {
        dispatch({ type: ACTIONS.SET_CART_BUSY, payload: true });
        try {
          const updatedCart = await api.updateCartItemById(itemId, quantity);
          dispatch({ type: ACTIONS.SET_CART, payload: updatedCart });
          return updatedCart;
        } catch (err) {
          dispatch({ type: ACTIONS.SET_CART_BUSY, payload: false });
          throw err;
        }
      },

      removeFromCart: async (itemId) => {
        dispatch({ type: ACTIONS.SET_CART_BUSY, payload: true });
        try {
          const updatedCart = await api.removeCartItemById(itemId);
          dispatch({ type: ACTIONS.SET_CART, payload: updatedCart });
          return updatedCart;
        } catch (err) {
          dispatch({ type: ACTIONS.SET_CART_BUSY, payload: false });
          throw err;
        }
      },

      clearCart: async () => {
        dispatch({ type: ACTIONS.SET_CART_BUSY, payload: true });
        try {
          const updatedCart = await api.clearCart();
          dispatch({ type: ACTIONS.SET_CART, payload: updatedCart });
          return updatedCart;
        } catch (err) {
          dispatch({ type: ACTIONS.SET_CART_BUSY, payload: false });
          throw err;
        }
      },

      applyPromo: async (code) => {
        dispatch({ type: ACTIONS.SET_CART_BUSY, payload: true });
        try {
          const updatedCart = await api.applyPromo(code);
          dispatch({ type: ACTIONS.SET_CART, payload: updatedCart });
          return updatedCart;
        } catch (err) {
          dispatch({ type: ACTIONS.SET_CART_BUSY, payload: false });
          throw err;
        }
      },

      removePromo: async () => {
        dispatch({ type: ACTIONS.SET_CART_BUSY, payload: true });
        try {
          const updatedCart = await api.removePromo();
          dispatch({ type: ACTIONS.SET_CART, payload: updatedCart });
          return updatedCart;
        } catch (err) {
          dispatch({ type: ACTIONS.SET_CART_BUSY, payload: false });
          throw err;
        }
      },

      checkoutOrder: async (orderDto) => {
        dispatch({ type: ACTIONS.SET_CART_BUSY, payload: true });
        try {
          const createdOrder = await api.checkoutOrder(orderDto);
          dispatch({ type: ACTIONS.ADD_RECENT_ORDER, payload: createdOrder });
          setPersistedOrderIds((prev) =>
            [createdOrder.id, ...prev.filter((id) => id !== createdOrder.id)].slice(0, 10),
          );
          const refreshedCart = await api.getCart();
          dispatch({ type: ACTIONS.SET_CART, payload: refreshedCart });
          return createdOrder;
        } catch (err) {
          dispatch({ type: ACTIONS.SET_CART_BUSY, payload: false });
          throw err;
        }
      },

      trackOrder: async (orderId) => {
        const order = await api.getOrderById(orderId);
        dispatch({ type: ACTIONS.ADD_RECENT_ORDER, payload: order });
        return order;
      },

      addReview: async (reviewDto) => {
        await api.createReview(reviewDto);
        const latestReviews = await api.getReviews();
        dispatch({ type: ACTIONS.SET_REVIEWS, payload: latestReviews });
      },

      subscribeNewsletter: async (email) => {
        return api.subscribeNewsletter(email);
      },

      createProductAdmin: async (productDto, isAdmin = true) => {
        const created = await api.createProduct(productDto, isAdmin);
        await fetchProducts();
        return created;
      },

      deleteProductAdmin: async (id, isAdmin = true) => {
        const res = await api.deleteProduct(id, isAdmin);
        const refreshedCart = await api.getCart();
        dispatch({ type: ACTIONS.SET_CART, payload: refreshedCart });
        await fetchProducts();
        return res;
      },

      toggleWishlist: (productId) =>
        dispatch({ type: ACTIONS.TOGGLE_WISHLIST, payload: productId }),
    }),
    [refreshBootstrap, fetchProducts, setPersistedOrderIds],
  );

  const value = useMemo(
    () => ({
      state,
      debouncedSearch,
      isSearchDebouncing,
      filteredProducts: state.products,
      cartSummary,
      wishlistProducts,
      formatPrice,
      actions,
    }),
    [
      state,
      debouncedSearch,
      isSearchDebouncing,
      cartSummary,
      wishlistProducts,
      formatPrice,
      actions,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
