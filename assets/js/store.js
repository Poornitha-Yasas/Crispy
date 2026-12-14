'use strict';

(function () {
  const { PROMO_CODES } = window.CrispyData;

  const STORAGE_KEYS = {
    cart: 'crispy_cart_v1',
    orders: 'crispy_orders_v1',
    reservations: 'crispy_reservations_v1',
    newsletter: 'crispy_newsletter_v1',
    promo: 'crispy_promo_v1'
  };

  const API_ENABLED =
    document.querySelector('meta[name="crispy-api"]')?.getAttribute('content') === 'enabled';

  function loadStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Storage may be disabled in private browsing
    }
  }

  async function apiRequest(path, options) {
    if (!API_ENABLED) return null;
    try {
      const res = await fetch(path, {
        headers: { 'Content-Type': 'application/json' },
        ...options
      });
      return res.ok ? await res.json() : null;
    } catch (_) {
      return null;
    }
  }

  function generateRef(prefix) {
    return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  const state = {
    activeCategory: 'all',
    searchQuery: '',
    cart: loadStorage(STORAGE_KEYS.cart, []),
    appliedPromo: loadStorage(STORAGE_KEYS.promo, ''),
    cartView: 'cart', // 'cart' | 'checkout' | 'success'
    fulfillment: 'delivery', // 'delivery' | 'pickup'
    checkoutDraft: { customerName: '', phone: '', address: '' },
    lastOrder: null,
    orders: loadStorage(STORAGE_KEYS.orders, []),
    reservations: loadStorage(STORAGE_KEYS.reservations, []),
    subscribers: loadStorage(STORAGE_KEYS.newsletter, [])
  };

  function getTotals() {
    const itemCount = state.cart.reduce((sum, entry) => sum + entry.quantity, 0);
    const subtotal = state.cart.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0);

    let discount = 0;
    let promoNote = '';
    const promo = PROMO_CODES[state.appliedPromo];

    if (promo) {
      if (subtotal >= promo.minSubtotal) {
        discount = (subtotal * promo.percent) / 100;
        promoNote = `${promo.code} applied (${promo.percent}% off)`;
      } else {
        promoNote = `Add $${(promo.minSubtotal - subtotal).toFixed(2)} more to unlock ${promo.code}`;
      }
    }

    const net = Math.max(0, subtotal - discount);
    const deliveryFee =
      state.fulfillment === 'pickup' || itemCount === 0 || net >= 30 ? 0 : 2.5;

    return {
      itemCount,
      subtotal,
      discount,
      deliveryFee,
      total: net + deliveryFee,
      promoNote,
      freeDeliveryGap: Math.max(0, 30 - net)
    };
  }

  function persistCart() {
    saveStorage(STORAGE_KEYS.cart, state.cart);
    saveStorage(STORAGE_KEYS.promo, state.appliedPromo);
  }

  function addItem(item, { size, spice, unitPrice, quantity = 1, notes = '' }) {
    const cleanNotes = notes.trim();
    const key = `${item.id}::${size}::${spice}::${cleanNotes}`;
    const existing = state.cart.find((entry) => entry.key === key);

    if (existing) {
      existing.quantity += quantity;
    } else {
      state.cart.push({
        key,
        id: item.id,
        name: item.name,
        image: item.image,
        size,
        spice,
        notes: cleanNotes,
        unitPrice: Number(unitPrice),
        quantity
      });
    }

    state.cartView = 'cart';
    persistCart();
  }

  function updateQuantity(key, delta) {
    const idx = state.cart.findIndex((entry) => entry.key === key);
    if (idx === -1) return;
    state.cart[idx].quantity += delta;
    if (state.cart[idx].quantity <= 0) state.cart.splice(idx, 1);
    persistCart();
  }

  function removeItem(key) {
    state.cart = state.cart.filter((entry) => entry.key !== key);
    persistCart();
  }

  function applyPromo(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) {
      state.appliedPromo = '';
      persistCart();
      return { ok: true, message: 'Promo code cleared.' };
    }
    if (!PROMO_CODES[code]) {
      return { ok: false, message: 'Invalid code. Try CRISPY10 or WEEKEND20.' };
    }
    state.appliedPromo = code;
    persistCart();
    return { ok: true, message: `Code ${code} applied!` };
  }

  async function placeOrder({ customerName, phone, address, paymentMethod }) {
    const totals = getTotals();
    const order = {
      id: generateRef('CRP'),
      createdAt: new Date().toISOString(),
      customerName,
      phone,
      fulfillment: state.fulfillment,
      address: state.fulfillment === 'delivery' ? address : 'Self-Pickup at Piliyandala',
      paymentMethod,
      promoCode: state.appliedPromo || null,
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      status: 'Preparing',
      items: state.cart.map((entry) => ({ ...entry }))
    };

    state.orders.unshift(order);
    saveStorage(STORAGE_KEYS.orders, state.orders);
    state.lastOrder = order;
    state.checkoutDraft = { customerName: '', phone: '', address: '' };
    state.cart = [];
    state.appliedPromo = '';
    state.cartView = 'success';
    persistCart();

    await apiRequest('/api/orders', { method: 'POST', body: JSON.stringify(order) });
    return order;
  }

  async function createReservation({ guestName, phone, guests, date, time, notes }) {
    const reservation = {
      id: generateRef('RES'),
      createdAt: new Date().toISOString(),
      guestName,
      phone,
      guests,
      date,
      time,
      notes,
      status: 'confirmed'
    };

    state.reservations.unshift(reservation);
    saveStorage(STORAGE_KEYS.reservations, state.reservations);

    await apiRequest('/api/reservations', { method: 'POST', body: JSON.stringify(reservation) });
    return reservation;
  }

  async function cancelReservation(id) {
    state.reservations = state.reservations.map((r) =>
      r.id === id ? { ...r, status: 'cancelled' } : r
    );
    saveStorage(STORAGE_KEYS.reservations, state.reservations);
    await apiRequest(`/api/reservations/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }

  async function subscribeNewsletter(email) {
    const normalized = email.trim().toLowerCase();
    if (state.subscribers.includes(normalized)) {
      return { alreadySubscribed: true };
    }
    state.subscribers.push(normalized);
    saveStorage(STORAGE_KEYS.newsletter, state.subscribers);

    await apiRequest('/api/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email: normalized, subscribedAt: new Date().toISOString() })
    });
    return { alreadySubscribed: false };
  }

  function clearAll() {
    state.cart = [];
    state.orders = [];
    state.reservations = [];
    state.subscribers = [];
    state.appliedPromo = '';
    Object.values(STORAGE_KEYS).forEach((key) => {
      try {
        window.localStorage.removeItem(key);
      } catch (_) {}
    });
  }

  async function hydrateFromServer() {
    if (!API_ENABLED) return false;
    const [ordersRes, resvRes] = await Promise.all([
      apiRequest('/api/orders'),
      apiRequest('/api/reservations')
    ]);
    let changed = false;

    if (ordersRes?.orders?.length) {
      const known = new Set(state.orders.map((o) => o.id));
      ordersRes.orders.forEach((o) => {
        if (!known.has(o.id)) {
          state.orders.push(o);
          changed = true;
        }
      });
      if (changed) saveStorage(STORAGE_KEYS.orders, state.orders);
    }

    if (resvRes?.reservations?.length) {
      const known = new Set(state.reservations.map((r) => r.id));
      let resChanged = false;
      resvRes.reservations.forEach((r) => {
        if (!known.has(r.id)) {
          state.reservations.push(r);
          resChanged = true;
        }
      });
      if (resChanged) {
        saveStorage(STORAGE_KEYS.reservations, state.reservations);
        changed = true;
      }
    }

    return changed;
  }

  window.CrispyStore = {
    state,
    apiEnabled: API_ENABLED,
    getTotals,
    addItem,
    updateQuantity,
    removeItem,
    applyPromo,
    placeOrder,
    createReservation,
    cancelReservation,
    subscribeNewsletter,
    clearAll,
    hydrateFromServer
  };
})();
