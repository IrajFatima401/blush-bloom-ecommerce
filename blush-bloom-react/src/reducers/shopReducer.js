export const ACTIONS = {
  SET_CATEGORIES: 'SET_CATEGORIES',
  SET_PRODUCTS: 'SET_PRODUCTS',
  SET_PRODUCTS_LOADING: 'SET_PRODUCTS_LOADING',
  SET_CART: 'SET_CART',
  SET_CART_BUSY: 'SET_CART_BUSY',
  SET_REVIEWS: 'SET_REVIEWS',
  SET_CATEGORY: 'SET_CATEGORY',
  SET_SEARCH: 'SET_SEARCH',
  SET_SORT: 'SET_SORT',
  SET_PRICE_CAP: 'SET_PRICE_CAP',
  SET_CURRENCY: 'SET_CURRENCY',
  TOGGLE_WISHLIST: 'TOGGLE_WISHLIST',
  SET_CONNECTION_STATUS: 'SET_CONNECTION_STATUS',
  ADD_RECENT_ORDER: 'ADD_RECENT_ORDER',
  SET_LAST_ERROR: 'SET_LAST_ERROR',
  PUSH_API_LOG: 'PUSH_API_LOG',
};

function recordLog(state, type, summary) {
  const entry = {
    id: Date.now() + Math.random(),
    type,
    summary,
    time: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  };
  return [entry, ...state.actionLog].slice(0, 16);
}

export function shopReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_CONNECTION_STATUS: {
      return {
        ...state,
        connectionStatus: action.payload,
        actionLog: recordLog(
          state,
          action.type,
          `Backend status -> ${action.payload}`,
        ),
      };
    }

    case ACTIONS.SET_CATEGORIES: {
      return {
        ...state,
        categories: action.payload,
      };
    }

    case ACTIONS.SET_PRODUCTS_LOADING: {
      return {
        ...state,
        isProductsLoading: action.payload,
      };
    }

    case ACTIONS.SET_PRODUCTS: {
      const products = action.payload;
      const shouldUpdateAll =
        state.activeCategory === 'all' &&
        !state.searchQuery.trim() &&
        state.maxPrice >= 5000;

      return {
        ...state,
        products,
        allProducts: shouldUpdateAll ? products : state.allProducts.length ? state.allProducts : products,
        isProductsLoading: false,
        lastError: null,
        actionLog: recordLog(
          state,
          action.type,
          `Synced ${products.length} product(s) from PostgreSQL`,
        ),
      };
    }

    case ACTIONS.SET_CART: {
      const cart = action.payload;
      return {
        ...state,
        cart,
        isCartBusy: false,
        lastError: null,
        actionLog: recordLog(
          state,
          action.type,
          `PostgreSQL Cart synced (${cart.itemCount} items, total Rs. ${cart.total})`,
        ),
      };
    }

    case ACTIONS.SET_CART_BUSY: {
      return {
        ...state,
        isCartBusy: action.payload,
      };
    }

    case ACTIONS.SET_REVIEWS: {
      return {
        ...state,
        reviews: action.payload,
        actionLog: recordLog(
          state,
          action.type,
          `Loaded ${action.payload.length} review(s) from PostgreSQL`,
        ),
      };
    }

    case ACTIONS.SET_CATEGORY: {
      return {
        ...state,
        activeCategory: action.payload,
        actionLog: recordLog(state, action.type, `Category -> ${action.payload}`),
      };
    }

    case ACTIONS.SET_SEARCH: {
      return {
        ...state,
        searchQuery: action.payload,
      };
    }

    case ACTIONS.SET_SORT: {
      return {
        ...state,
        sortBy: action.payload,
        actionLog: recordLog(
          state,
          action.type,
          `Sort -> ${action.payload || 'featured'}`,
        ),
      };
    }

    case ACTIONS.SET_PRICE_CAP: {
      return {
        ...state,
        maxPrice: action.payload,
      };
    }

    case ACTIONS.SET_CURRENCY: {
      return {
        ...state,
        currency: action.payload,
        actionLog: recordLog(state, action.type, `Currency -> ${action.payload}`),
      };
    }

    case ACTIONS.TOGGLE_WISHLIST: {
      const id = action.payload;
      const exists = state.wishlist.includes(id);
      const nextWishlist = exists
        ? state.wishlist.filter((item) => item !== id)
        : [...state.wishlist, id];

      return {
        ...state,
        wishlist: nextWishlist,
        actionLog: recordLog(
          state,
          action.type,
          `${exists ? 'Removed' : 'Saved'} product #${id} ${exists ? 'from' : 'to'} wishlist`,
        ),
      };
    }

    case ACTIONS.ADD_RECENT_ORDER: {
      const order = action.payload;
      const filtered = state.recentOrders.filter((o) => o.id !== order.id);
      return {
        ...state,
        recentOrders: [order, ...filtered].slice(0, 10),
        actionLog: recordLog(
          state,
          action.type,
          `Order #${order.id} (${order.status}) committed to PostgreSQL`,
        ),
      };
    }

    case ACTIONS.SET_LAST_ERROR: {
      return {
        ...state,
        lastError: action.payload,
        isProductsLoading: false,
        isCartBusy: false,
      };
    }

    case ACTIONS.PUSH_API_LOG: {
      return {
        ...state,
        apiTraffic: [action.payload, ...state.apiTraffic].slice(0, 20),
      };
    }

    default:
      return state;
  }
}
