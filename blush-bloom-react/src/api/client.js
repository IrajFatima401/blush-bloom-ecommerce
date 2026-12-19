const listeners = new Set();

export class ApiError extends Error {
  constructor(message, { statusCode = 500, error = 'Error', requestId = null, path = '' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.error = error;
    this.requestId = requestId;
    this.path = path;
  }
}

export function subscribeApiTraffic(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emitTraffic(entry) {
  listeners.forEach((fn) => {
    try {
      fn(entry);
    } catch {
      // ignore subscriber errors
    }
  });
}

/**
 * Centralized NestJS API Client
 * - Sends requests to /api/* (proxied by Vite in dev or served directly by NestJS in prod)
 * - Unwraps NestJS TransformInterceptor envelope { success, statusCode, data, ... }
 * - Parses AllExceptionsFilter errors cleanly
 * - Emits live telemetry (status, duration, x-request-id, x-response-time)
 */
export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, signal } = options;
  const startedAt = performance.now();

  const reqHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: reqHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (networkErr) {
    if (networkErr.name === 'AbortError') {
      throw networkErr;
    }
    const elapsedMs = Math.round(performance.now() - startedAt);
    emitTraffic({
      id: Date.now() + Math.random(),
      method,
      path: `/api${path}`,
      status: 0,
      ok: false,
      duration: `${elapsedMs}ms`,
      requestId: 'network-offline',
      message: 'Backend server unreachable',
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    });
    throw new ApiError('Unable to reach the NestJS backend server on /api.', {
      statusCode: 0,
      error: 'NetworkError',
      path: `/api${path}`,
    });
  }

  const elapsedMs = Math.round(performance.now() - startedAt);
  const requestId = response.headers.get('x-request-id') || null;
  const serverTime = response.headers.get('x-response-time') || `${elapsedMs}ms`;

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const rawMessage = payload?.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : rawMessage || `Request failed with status ${response.status}`;

    emitTraffic({
      id: Date.now() + Math.random(),
      method,
      path: `/api${path}`,
      status: response.status,
      ok: false,
      duration: serverTime,
      requestId: payload?.requestId || requestId,
      message,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    });

    throw new ApiError(message, {
      statusCode: response.status,
      error: payload?.error || response.statusText,
      requestId: payload?.requestId || requestId,
      path: `/api${path}`,
    });
  }

  emitTraffic({
    id: Date.now() + Math.random(),
    method,
    path: `/api${path}`,
    status: response.status,
    ok: true,
    duration: serverTime,
    requestId,
    message: 'OK',
    time: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  });

  if (payload && typeof payload === 'object' && 'success' in payload && 'data' in payload) {
    return payload.data;
  }

  return payload;
}

export const api = {
  getCategories: (signal) => apiRequest('/categories', { signal }),

  getProducts: ({ category, search, sort, maxPrice } = {}, signal) => {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (search && search.trim()) params.set('search', search.trim());
    if (sort && sort !== 'featured') params.set('sort', sort);
    if (maxPrice && Number(maxPrice) < 5000) params.set('maxPrice', String(maxPrice));
    const qs = params.toString();
    return apiRequest(`/products${qs ? `?${qs}` : ''}`, { signal });
  },

  createProduct: (body, isAdmin = true) =>
    apiRequest('/products', {
      method: 'POST',
      headers: isAdmin ? { 'x-role': 'admin' } : {},
      body,
    }),

  deleteProduct: (id, isAdmin = true) =>
    apiRequest(`/products/${id}`, {
      method: 'DELETE',
      headers: isAdmin ? { 'x-role': 'admin' } : {},
    }),

  getCart: (signal) => apiRequest('/cart', { signal }),

  addToCart: ({ productId, quantity = 1, edition = 'Standard Edition', extraPrice = 0 }) =>
    apiRequest('/cart/items', {
      method: 'POST',
      body: { productId, quantity, edition, extraPrice },
    }),

  updateCartItemById: (itemId, quantity) =>
    apiRequest(`/cart/item/${itemId}`, {
      method: 'PATCH',
      body: { quantity },
    }),

  removeCartItemById: (itemId) =>
    apiRequest(`/cart/item/${itemId}`, {
      method: 'DELETE',
    }),

  clearCart: () =>
    apiRequest('/cart', {
      method: 'DELETE',
    }),

  applyPromo: (code) =>
    apiRequest('/cart/promo', {
      method: 'POST',
      body: { code },
    }),

  removePromo: () =>
    apiRequest('/cart/promo', {
      method: 'DELETE',
    }),

  getReviews: (signal) => apiRequest('/reviews', { signal }),

  createReview: (body) =>
    apiRequest('/reviews', {
      method: 'POST',
      body,
    }),

  subscribeNewsletter: (email) =>
    apiRequest('/newsletter/subscribe', {
      method: 'POST',
      body: { email },
    }),

  getSubscribers: (isAdmin = true) =>
    apiRequest('/newsletter/subscribers', {
      headers: isAdmin ? { 'x-role': 'admin' } : {},
    }),

  checkoutOrder: (body) =>
    apiRequest('/orders', {
      method: 'POST',
      body,
    }),

  getOrderById: (id) => apiRequest(`/orders/${id}`),

  getAllOrders: (isAdmin = true) =>
    apiRequest('/orders', {
      headers: isAdmin ? { 'x-role': 'admin' } : {},
    }),

  updateOrderStatus: (id, status, isAdmin = true) =>
    apiRequest(`/orders/${id}/status`, {
      method: 'PATCH',
      headers: isAdmin ? { 'x-role': 'admin' } : {},
      body: { status },
    }),
};
