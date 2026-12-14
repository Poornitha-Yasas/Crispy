'use strict';

(function () {
  const { CATEGORIES, MENU_ITEMS, BLOG_POSTS, FAQ_ITEMS, TIME_SLOTS } = window.CrispyData;
  const store = window.CrispyStore;
  const { state } = store;

  /* ========================================================================
     Utilities
     ======================================================================== */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMoney(amount) {
    return `$${Number(amount).toFixed(2)}`;
  }

  function formatDateInput(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function showToast(message, icon = 'checkmark-circle') {
    const region = $('[data-toast-region]');
    if (!region) return;
    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.innerHTML = `<ion-icon name="${escapeHtml(icon)}" aria-hidden="true"></ion-icon><span>${escapeHtml(message)}</span>`;
    region.appendChild(toast);

    window.setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 200ms ease, transform 200ms ease';
      window.setTimeout(() => toast.remove(), 220);
    }, 3000);
  }

  /* ========================================================================
     DOM References
     ======================================================================== */

  const header = $('[data-header]');
  const navbar = $('[data-navbar]');
  const navOverlay = $('[data-overlay]');
  const backTopBtn = $('[data-back-top-btn]');

  const categoryList = $('[data-category-list]');
  const filterTabsRoot = $('[data-filter-tabs]');
  const menuGrid = $('[data-menu-grid]');
  const menuEmpty = $('[data-menu-empty]');
  const menuCount = $('[data-menu-count]');
  const searchInput = $('[data-menu-search]');
  const searchClearBtn = $('[data-search-clear]');

  const blogGrid = $('[data-blog-grid]');

  const backdrop = $('[data-backdrop]');
  const cartDrawer = $('[data-cart-drawer]');
  const cartBody = $('[data-cart-body]');
  const cartFooter = $('[data-cart-footer]');

  const appModal = $('[data-app-modal]');
  const modalEyebrow = $('[data-modal-eyebrow]');
  const modalTitle = $('[data-modal-title]');
  const modalBody = $('[data-modal-body]');

  /* ========================================================================
     Navigation, Scrollspy & Reveal Animations
     ======================================================================== */

  function syncScrollLock() {
    const locked =
      navbar?.classList.contains('active') ||
      cartDrawer?.classList.contains('active') ||
      appModal?.classList.contains('active');
    document.body.classList.toggle('scroll-lock', Boolean(locked));
  }

  function closeNav() {
    navbar?.classList.remove('active');
    navOverlay?.classList.remove('active');
    syncScrollLock();
  }

  $$('[data-nav-toggler]').forEach((btn) =>
    btn.addEventListener('click', () => {
      navbar?.classList.toggle('active');
      navOverlay?.classList.toggle('active');
      syncScrollLock();
    })
  );
  $$('[data-nav-link]').forEach((link) => link.addEventListener('click', closeNav));
  navOverlay?.addEventListener('click', closeNav);

  const sections = $$('section[id]');
  const navLinks = $$('.nav-list .nav-link');

  function handleScroll() {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 20);
    backTopBtn?.classList.toggle('active', y > 260);

    let activeHref = '#top';
    for (const sec of sections) {
      if (y >= sec.offsetTop - 150) {
        const id = sec.getAttribute('id');
        activeHref = id === 'home' ? '#top' : `#${id}`;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === activeHref);
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  function initScrollReveal() {
    const targets = $$('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    targets.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     Categories & Menu Rendering
     ======================================================================== */

  function renderCategories() {
    if (!categoryList) return;
    categoryList.innerHTML = CATEGORIES.map((cat) => {
      const count = MENU_ITEMS.filter((item) => item.category === cat.id).length;
      return `
        <li>
          <button type="button" class="category-card" data-category-card="${escapeHtml(cat.id)}">
            <span class="category-icon-wrap">
              <img src="${escapeHtml(cat.icon)}" width="40" height="40" loading="lazy" alt="">
            </span>
            <span class="category-name">${escapeHtml(cat.label)}</span>
            <span class="category-count">${count} ${count === 1 ? 'dish' : 'dishes'}</span>
          </button>
        </li>
      `;
    }).join('');
  }

  function renderFilterTabs() {
    if (!filterTabsRoot) return;
    const tabs = [{ id: 'all', label: 'All' }, ...CATEGORIES];
    filterTabsRoot.innerHTML = tabs
      .map(
        (tab) => `
        <button type="button" class="filter-pill ${tab.id === state.activeCategory ? 'active' : ''}" role="tab" aria-selected="${tab.id === state.activeCategory}" data-filter="${escapeHtml(tab.id)}">
          ${escapeHtml(tab.label)}
        </button>
      `
      )
      .join('');
  }

  function getFilteredItems() {
    const q = state.searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const catMatch = state.activeCategory === 'all' || item.category === state.activeCategory;
      const queryMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.badge && item.badge.toLowerCase().includes(q));
      return catMatch && queryMatch;
    });
  }

  function renderMenu() {
    if (!menuGrid) return;
    const items = getFilteredItems();

    $$('[data-filter]').forEach((btn) => {
      const active = btn.getAttribute('data-filter') === state.activeCategory;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    $$('[data-category-card]').forEach((card) => {
      card.classList.toggle('active', card.getAttribute('data-category-card') === state.activeCategory);
    });

    if (searchClearBtn) searchClearBtn.hidden = !state.searchQuery.trim();

    if (menuCount) {
      const label =
        state.activeCategory === 'all'
          ? 'all categories'
          : CATEGORIES.find((c) => c.id === state.activeCategory)?.label || state.activeCategory;
      menuCount.textContent = `Showing ${items.length} ${items.length === 1 ? 'dish' : 'dishes'} in ${label}`;
    }

    if (items.length === 0) {
      menuGrid.innerHTML = '';
      if (menuEmpty) menuEmpty.hidden = false;
      return;
    }

    if (menuEmpty) menuEmpty.hidden = true;

    menuGrid.innerHTML = items
      .map(
        (item) => `
        <li class="dish-card">
          <div class="dish-media" data-open-item="${escapeHtml(item.id)}" role="button" tabindex="0" aria-label="Customize ${escapeHtml(item.name)}">
            ${item.badge ? `<span class="dish-badge">${escapeHtml(item.badge)}</span>` : ''}
            <img src="${escapeHtml(item.image)}" width="145" height="145" loading="lazy" alt="${escapeHtml(item.name)}">
          </div>

          <div class="dish-body">
            <div class="dish-header">
              <h3>
                <button type="button" class="dish-title-btn" data-open-item="${escapeHtml(item.id)}">${escapeHtml(item.name)}</button>
              </h3>
              <span class="dish-price">${formatMoney(item.price)}</span>
            </div>

            <p class="dish-desc">${escapeHtml(item.description)}</p>

            <div class="dish-footer">
              <span class="dish-rating" aria-label="${item.rating} stars from ${item.reviews} reviews">
                <ion-icon name="star" aria-hidden="true"></ion-icon>
                <span>${item.rating} (${escapeHtml(item.reviews)})</span>
              </span>

              <div class="dish-actions">
                <button type="button" class="dish-customize-btn" data-open-item="${escapeHtml(item.id)}">Customize</button>
                <button type="button" class="dish-add-btn" data-quick-add="${escapeHtml(item.id)}">
                  <ion-icon name="add-outline" aria-hidden="true"></ion-icon>
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>
        </li>
      `
      )
      .join('');
  }

  function selectCategory(category, { scroll = false, search = '' } = {}) {
    state.activeCategory = category || 'all';
    state.searchQuery = search;
    if (searchInput) searchInput.value = search;
    renderMenu();
    if (scroll) {
      document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function quickAddById(id) {
    const item = MENU_ITEMS.find((m) => m.id === id);
    if (!item) return;
    store.addItem(item, {
      size: item.sizeOptions[0].label,
      spice: item.spiceOptions[0],
      unitPrice: item.price,
      quantity: 1
    });
    updateBadges();
    renderCartDrawer();
    showToast(`Added ${item.name} to cart`);
  }

  categoryList?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-category-card]');
    if (!card) return;
    selectCategory(card.getAttribute('data-category-card'), { scroll: true });
  });

  filterTabsRoot?.addEventListener('click', (e) => {
    const pill = e.target.closest('[data-filter]');
    if (!pill) return;
    state.activeCategory = pill.getAttribute('data-filter') || 'all';
    renderMenu();
  });

  searchInput?.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderMenu();
  });

  searchClearBtn?.addEventListener('click', () => {
    state.searchQuery = '';
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    renderMenu();
  });

  $('[data-reset-menu]')?.addEventListener('click', () => {
    selectCategory('all', { scroll: false, search: '' });
  });

  $$('[data-product-filter]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      selectCategory(link.getAttribute('data-product-filter'), {
        scroll: true,
        search: link.getAttribute('data-product-search') || ''
      });
    });
  });

  document.addEventListener('click', (e) => {
    const quickBtn = e.target.closest('[data-quick-add]');
    if (quickBtn) {
      quickAddById(quickBtn.getAttribute('data-quick-add'));
      return;
    }

    const openItemEl = e.target.closest('[data-open-item]');
    if (openItemEl) {
      const item = MENU_ITEMS.find((m) => m.id === openItemEl.getAttribute('data-open-item'));
      if (item) openItemModal(item);
    }
  });

  menuGrid?.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const media = e.target.closest('.dish-media[data-open-item]');
    if (!media) return;
    e.preventDefault();
    const item = MENU_ITEMS.find((m) => m.id === media.getAttribute('data-open-item'));
    if (item) openItemModal(item);
  });

  /* ========================================================================
     Kitchen Journal
     ======================================================================== */

  function renderBlog() {
    if (!blogGrid) return;
    blogGrid.innerHTML = BLOG_POSTS.map(
      (post) => `
      <li class="journal-card">
        <figure class="journal-thumb">
          <span class="journal-tag">${escapeHtml(post.tag)}</span>
          <img src="${escapeHtml(post.image)}" width="420" height="260" loading="lazy" alt="${escapeHtml(post.title)}" class="img-cover">
        </figure>
        <div class="journal-body">
          <div class="journal-meta">
            <span><ion-icon name="calendar-outline" aria-hidden="true"></ion-icon>${escapeHtml(post.date)}</span>
            <span><ion-icon name="time-outline" aria-hidden="true"></ion-icon>${escapeHtml(post.readTime)}</span>
          </div>
          <h3 class="journal-title">${escapeHtml(post.title)}</h3>
          <p class="journal-excerpt">${escapeHtml(post.excerpt)}</p>
          <button type="button" class="journal-read-btn" data-open-blog="${escapeHtml(post.id)}">
            <span>Read Story</span>
            <ion-icon name="arrow-forward-outline" aria-hidden="true"></ion-icon>
          </button>
        </div>
      </li>
    `
    ).join('');
  }

  blogGrid?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-blog]');
    if (!btn) return;
    const post = BLOG_POSTS.find((p) => p.id === btn.getAttribute('data-open-blog'));
    if (post) openBlogModal(post);
  });

  /* ========================================================================
     Badges, Cart Drawer & Checkout
     ======================================================================== */

  function updateBadges() {
    const { itemCount, total } = store.getTotals();
    $$('[data-cart-badge]').forEach((el) => {
      el.textContent = String(itemCount);
    });

    const headerTotal = $('[data-header-cart-total]');
    if (headerTotal) headerTotal.textContent = formatMoney(total);

    const inlineSummary = $('[data-inline-cart-summary]');
    if (inlineSummary) inlineSummary.textContent = `Cart (${itemCount}) · ${formatMoney(total)}`;

    const activeBookings = state.reservations.filter((r) => r.status !== 'cancelled').length;
    const bookingCount = $('[data-booking-count]');
    if (bookingCount) bookingCount.textContent = String(activeBookings);

    const activityBadge = $('[data-activity-badge]');
    const totalActivity = state.orders.length + activeBookings;
    if (activityBadge) {
      activityBadge.textContent = String(totalActivity);
      activityBadge.hidden = totalActivity === 0;
    }
  }

  function openCartDrawer() {
    closeNav();
    closeAppModal({ keepBackdrop: true });
    if (!cartDrawer || !backdrop) return;
    if (state.cart.length === 0 && state.cartView === 'checkout') {
      state.cartView = 'cart';
    }
    renderCartDrawer();
    cartDrawer.classList.add('active');
    cartDrawer.setAttribute('aria-hidden', 'false');
    backdrop.classList.add('active');
    syncScrollLock();
  }

  function closeCartDrawer() {
    if (!cartDrawer) return;
    cartDrawer.classList.remove('active');
    cartDrawer.setAttribute('aria-hidden', 'true');
    if (backdrop && !appModal?.classList.contains('active')) {
      backdrop.classList.remove('active');
    }
    syncScrollLock();
  }

  function captureCheckoutDraft() {
    const form = $('[data-checkout-form]', cartDrawer);
    if (!form) return;
    const fd = new FormData(form);
    state.checkoutDraft.customerName = String(fd.get('customerName') || '');
    state.checkoutDraft.phone = String(fd.get('phone') || '');
    if (fd.has('address')) state.checkoutDraft.address = String(fd.get('address') || '');
  }

  function renderCartDrawer() {
    if (!cartBody || !cartFooter) return;
    const totals = store.getTotals();

    if (state.cartView === 'success' && state.lastOrder) {
      const order = state.lastOrder;
      cartBody.innerHTML = `
        <div class="order-confirmed">
          <ion-icon name="checkmark-circle" aria-hidden="true"></ion-icon>
          <span class="ref-pill">Order ${escapeHtml(order.id)}</span>
          <h3>Order Confirmed!</h3>
          <p>Thanks, <strong>${escapeHtml(order.customerName)}</strong>! Your fresh Crispy order is now being prepared.</p>
          <p><strong>${order.fulfillment === 'delivery' ? 'Estimated Delivery:' : 'Ready for Pickup:'}</strong> ${order.fulfillment === 'delivery' ? '25–35 mins' : '15–20 mins'}</p>
          <div class="info-card">
            <div class="info-card-head">
              <span>${order.items.reduce((s, i) => s + i.quantity, 0)} items</span>
              <span>${formatMoney(order.total)}</span>
            </div>
            <p>${order.items.map((i) => `${i.quantity}× ${escapeHtml(i.name)}`).join(', ')}</p>
            <p>Payment: ${escapeHtml(order.paymentMethod)}</p>
          </div>
        </div>
      `;
      cartFooter.innerHTML = `
        <div class="stack-sm">
          <button type="button" class="btn btn-primary btn-block" data-cart-view-orders>View My Orders</button>
          <button type="button" class="btn btn-outline btn-block btn-sm" data-cart-continue>Back to Menu</button>
        </div>
      `;
      return;
    }

    if (state.cart.length === 0) {
      cartBody.innerHTML = `
        <div class="cart-empty">
          <ion-icon name="bag-handle-outline" aria-hidden="true"></ion-icon>
          <h3>Your cart is empty</h3>
          <p>Add crispy burgers, stone-baked pizzas, or wings from our menu to start an order.</p>
          <button type="button" class="btn btn-primary btn-sm" data-cart-browse>Browse Menu</button>
        </div>
      `;
      cartFooter.innerHTML = '';
      return;
    }

    if (state.cartView === 'checkout') {
      const isDelivery = state.fulfillment === 'delivery';
      cartBody.innerHTML = `
        <form class="checkout-form" data-checkout-form novalidate>
          <div class="segmented" role="group" aria-label="Order fulfillment">
            <button type="button" class="${isDelivery ? 'active' : ''}" data-set-fulfillment="delivery">Delivery</button>
            <button type="button" class="${!isDelivery ? 'active' : ''}" data-set-fulfillment="pickup">Self-Pickup (Free)</button>
          </div>

          <div class="field">
            <label for="co-name">Full Name</label>
            <div class="input-box">
              <ion-icon name="person-outline" aria-hidden="true"></ion-icon>
              <input id="co-name" name="customerName" type="text" placeholder="Your Name" value="${escapeHtml(state.checkoutDraft.customerName)}" required autocomplete="name">
            </div>
          </div>

          <div class="field">
            <label for="co-phone">Phone Number</label>
            <div class="input-box">
              <ion-icon name="call-outline" aria-hidden="true"></ion-icon>
              <input id="co-phone" name="phone" type="tel" placeholder="076 688 9001" value="${escapeHtml(state.checkoutDraft.phone)}" required autocomplete="tel">
            </div>
          </div>

          ${
            isDelivery
              ? `
            <div class="field">
              <label for="co-address">Delivery Address</label>
              <div class="input-box">
                <ion-icon name="location-outline" aria-hidden="true"></ion-icon>
                <input id="co-address" name="address" type="text" placeholder="House No, Street, Piliyandala" value="${escapeHtml(state.checkoutDraft.address)}" required>
              </div>
            </div>
          `
              : `
            <div class="info-card">
              <strong>Pickup Location</strong>
              <p>318/01/01, Lihini Gardens, Gonamadiththa, Piliyandala.</p>
            </div>
          `
          }

          <div class="field">
            <label for="co-payment">Payment Method</label>
            <div class="input-box">
              <ion-icon name="card-outline" aria-hidden="true"></ion-icon>
              <select id="co-payment" name="paymentMethod">
                <option value="${isDelivery ? 'Cash on Delivery' : 'Pay at Counter (Cash)'}">
                  ${isDelivery ? 'Cash on Delivery' : 'Pay at Counter (Cash)'}
                </option>
                <option value="${isDelivery ? 'Card at Door' : 'Pay at Counter (Card)'}">
                  ${isDelivery ? 'Card at Door' : 'Pay at Counter (Card)'}
                </option>
              </select>
            </div>
          </div>

          <p class="field-error" data-checkout-error></p>
        </form>
      `;

      cartFooter.innerHTML = `
        <div class="summary-list">
          <div class="summary-row"><span>Subtotal</span><span>${formatMoney(totals.subtotal)}</span></div>
          ${totals.discount > 0 ? `<div class="summary-row is-discount"><span>Discount (${escapeHtml(state.appliedPromo)})</span><span>−${formatMoney(totals.discount)}</span></div>` : ''}
          <div class="summary-row"><span>${isDelivery ? 'Delivery' : 'Pickup'}</span><span>${totals.deliveryFee === 0 ? 'Free' : formatMoney(totals.deliveryFee)}</span></div>
          <div class="summary-row is-total"><span>Total</span><span>${formatMoney(totals.total)}</span></div>
        </div>
        <div class="checkout-actions">
          <button type="button" class="btn btn-outline btn-sm" data-cart-back>Back</button>
          <button type="button" class="btn btn-primary btn-block btn-sm" data-submit-checkout>Place Order · ${formatMoney(totals.total)}</button>
        </div>
      `;
      return;
    }

    cartBody.innerHTML = `
      <div class="cart-list">
        ${state.cart
          .map(
            (entry) => `
          <div class="cart-row">
            <img src="${escapeHtml(entry.image)}" alt="${escapeHtml(entry.name)}" class="cart-thumb">
            <div class="cart-info">
              <p class="cart-name">${escapeHtml(entry.name)}</p>
              <p class="cart-meta">${escapeHtml(entry.size)} · ${escapeHtml(entry.spice)}${entry.notes ? ` · "${escapeHtml(entry.notes)}"` : ''}</p>
              <p class="cart-line-price">${formatMoney(entry.unitPrice * entry.quantity)}</p>
            </div>
            <div class="qty-stepper">
              <button type="button" class="qty-btn" aria-label="Decrease quantity" data-qty-dec="${escapeHtml(entry.key)}">−</button>
              <span class="qty-val">${entry.quantity}</span>
              <button type="button" class="qty-btn" aria-label="Increase quantity" data-qty-inc="${escapeHtml(entry.key)}">+</button>
            </div>
            <button type="button" class="remove-btn" aria-label="Remove item" data-remove-key="${escapeHtml(entry.key)}">
              <ion-icon name="trash-outline" aria-hidden="true"></ion-icon>
            </button>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="promo-row">
        <input type="text" placeholder="Promo code (CRISPY10)" value="${escapeHtml(state.appliedPromo)}" aria-label="Promo code" data-promo-input>
        <button type="button" class="btn btn-secondary btn-sm" data-apply-promo>Apply</button>
      </div>
      <p class="promo-hint ${totals.discount > 0 ? 'is-success' : ''}" data-promo-feedback>
        ${
          totals.promoNote
            ? escapeHtml(totals.promoNote)
            : totals.freeDeliveryGap > 0
              ? `Add ${formatMoney(totals.freeDeliveryGap)} more for free delivery — or try CRISPY10.`
              : 'Free delivery unlocked! Try code CRISPY10 for 10% off.'
        }
      </p>
    `;

    cartFooter.innerHTML = `
      <div class="summary-list">
        <div class="summary-row"><span>Subtotal (${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'})</span><span>${formatMoney(totals.subtotal)}</span></div>
        ${totals.discount > 0 ? `<div class="summary-row is-discount"><span>Promo (${escapeHtml(state.appliedPromo)})</span><span>−${formatMoney(totals.discount)}</span></div>` : ''}
        <div class="summary-row"><span>Delivery</span><span>${totals.deliveryFee === 0 ? 'Free' : formatMoney(totals.deliveryFee)}</span></div>
        <div class="summary-row is-total"><span>Total</span><span>${formatMoney(totals.total)}</span></div>
      </div>
      <button type="button" class="btn btn-primary btn-block" data-go-checkout>
        <span>Proceed to Checkout</span>
        <ion-icon name="arrow-forward-outline" aria-hidden="true"></ion-icon>
      </button>
    `;
  }

  async function submitCheckout() {
    const form = $('[data-checkout-form]', cartDrawer);
    const errorEl = $('[data-checkout-error]', cartDrawer);
    if (!form) return;

    const fd = new FormData(form);
    const customerName = String(fd.get('customerName') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    const address = String(fd.get('address') || '').trim();
    const paymentMethod = String(fd.get('paymentMethod') || 'Cash on Delivery');

    if (customerName.length < 2) {
      if (errorEl) errorEl.textContent = 'Please enter your full name.';
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      if (errorEl) errorEl.textContent = 'Please enter a valid contact phone number.';
      return;
    }
    if (state.fulfillment === 'delivery' && address.length < 5) {
      if (errorEl) errorEl.textContent = 'Please enter your delivery address.';
      return;
    }

    const order = await store.placeOrder({ customerName, phone, address, paymentMethod });
    updateBadges();
    renderCartDrawer();
    showToast(`Order ${order.id} placed successfully!`);
  }

  $$('[data-cart-open]').forEach((btn) => btn.addEventListener('click', openCartDrawer));
  $$('[data-cart-close]').forEach((btn) => btn.addEventListener('click', closeCartDrawer));

  cartDrawer?.addEventListener('click', async (e) => {
    const dec = e.target.closest('[data-qty-dec]');
    if (dec) {
      store.updateQuantity(dec.getAttribute('data-qty-dec'), -1);
      updateBadges();
      renderCartDrawer();
      return;
    }

    const inc = e.target.closest('[data-qty-inc]');
    if (inc) {
      store.updateQuantity(inc.getAttribute('data-qty-inc'), 1);
      updateBadges();
      renderCartDrawer();
      return;
    }

    const rem = e.target.closest('[data-remove-key]');
    if (rem) {
      store.removeItem(rem.getAttribute('data-remove-key'));
      updateBadges();
      renderCartDrawer();
      return;
    }

    if (e.target.closest('[data-apply-promo]')) {
      const input = $('[data-promo-input]', cartDrawer);
      const feedback = $('[data-promo-feedback]', cartDrawer);
      const res = store.applyPromo(input?.value || '');
      updateBadges();
      if (!res.ok && feedback) {
        feedback.textContent = res.message;
        feedback.className = 'promo-hint is-error';
      } else {
        renderCartDrawer();
        showToast(res.message);
      }
      return;
    }

    if (e.target.closest('[data-go-checkout]')) {
      state.cartView = 'checkout';
      renderCartDrawer();
      return;
    }

    if (e.target.closest('[data-cart-back]')) {
      captureCheckoutDraft();
      state.cartView = 'cart';
      renderCartDrawer();
      return;
    }

    const fulfill = e.target.closest('[data-set-fulfillment]');
    if (fulfill) {
      captureCheckoutDraft();
      state.fulfillment = fulfill.getAttribute('data-set-fulfillment');
      renderCartDrawer();
      return;
    }

    if (e.target.closest('[data-cart-browse]') || e.target.closest('[data-cart-continue]')) {
      state.cartView = 'cart';
      closeCartDrawer();
      document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (e.target.closest('[data-cart-view-orders]')) {
      state.cartView = 'cart';
      closeCartDrawer();
      openActivityModal();
      return;
    }

    if (e.target.closest('[data-submit-checkout]')) {
      await submitCheckout();
    }
  });

  cartDrawer?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (e.target.matches('[data-checkout-form]')) await submitCheckout();
  });

  cartDrawer?.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.matches('[data-promo-input]')) return;
    e.preventDefault();
    const feedback = $('[data-promo-feedback]', cartDrawer);
    const res = store.applyPromo(e.target.value);
    updateBadges();
    if (!res.ok && feedback) {
      feedback.textContent = res.message;
      feedback.className = 'promo-hint is-error';
    } else {
      renderCartDrawer();
      showToast(res.message);
    }
  });

  /* ========================================================================
     Shared Modal Dialogs
     ======================================================================== */

  function openAppModal({ eyebrow, title, html, onClick = null }) {
    closeNav();
    closeCartDrawer();
    if (!appModal || !modalBody) return;
    if (modalEyebrow) modalEyebrow.textContent = eyebrow;
    if (modalTitle) modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalBody.onclick = onClick;
    appModal.classList.add('active');
    appModal.setAttribute('aria-hidden', 'false');
    backdrop?.classList.add('active');
    syncScrollLock();
  }

  function closeAppModal({ keepBackdrop = false } = {}) {
    if (!appModal) return;
    appModal.classList.remove('active');
    appModal.setAttribute('aria-hidden', 'true');
    if (!keepBackdrop && backdrop && !cartDrawer?.classList.contains('active')) {
      backdrop.classList.remove('active');
    }
    syncScrollLock();
  }

  $$('[data-modal-close]').forEach((btn) => btn.addEventListener('click', () => closeAppModal()));

  backdrop?.addEventListener('click', () => {
    closeCartDrawer();
    closeAppModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeNav();
      closeCartDrawer();
      closeAppModal();
    }
  });

  function openItemModal(item) {
    let sizeIdx = 0;
    let spice = item.spiceOptions[0];
    let qty = 1;

    const getTotal = () => (item.price + item.sizeOptions[sizeIdx].delta) * qty;

    openAppModal({
      eyebrow: item.category,
      title: item.name,
      html: `
        <div class="customize-grid">
          <div class="customize-media">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}">
          </div>
          <div class="stack-md">
            <p>${escapeHtml(item.description)}</p>

            <div>
              <span class="option-label">Size / Portion</span>
              <div class="option-chips">
                ${item.sizeOptions
                  .map(
                    (opt, idx) => `
                  <button type="button" class="option-chip ${idx === 0 ? 'active' : ''}" data-pick-size="${idx}">
                    ${escapeHtml(opt.label)}
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>

            <div>
              <span class="option-label">Style / Spice Level</span>
              <div class="option-chips">
                ${item.spiceOptions
                  .map(
                    (sp, idx) => `
                  <button type="button" class="option-chip ${idx === 0 ? 'active' : ''}" data-pick-spice="${escapeHtml(sp)}">
                    ${escapeHtml(sp)}
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>

            <div class="field">
              <label for="item-notes">Kitchen Note <span>(optional)</span></label>
              <div class="input-box">
                <input id="item-notes" type="text" placeholder="No onions, extra sauce..." data-item-notes>
              </div>
            </div>

            <div class="customize-footer">
              <div class="qty-stepper">
                <button type="button" class="qty-btn" data-modal-qty="-1">−</button>
                <span class="qty-val" data-modal-qty-val>1</span>
                <button type="button" class="qty-btn" data-modal-qty="1">+</button>
              </div>

              <button type="button" class="btn btn-primary btn-sm" data-modal-add-item>
                Add to Cart · <span data-modal-total>${formatMoney(getTotal())}</span>
              </button>
            </div>
          </div>
        </div>
      `,
      onClick: (ev) => {
        const sizeBtn = ev.target.closest('[data-pick-size]');
        if (sizeBtn) {
          sizeIdx = Number(sizeBtn.getAttribute('data-pick-size'));
          $$('[data-pick-size]', modalBody).forEach((b) =>
            b.classList.toggle('active', Number(b.getAttribute('data-pick-size')) === sizeIdx)
          );
          const totalEl = $('[data-modal-total]', modalBody);
          if (totalEl) totalEl.textContent = formatMoney(getTotal());
          return;
        }

        const spiceBtn = ev.target.closest('[data-pick-spice]');
        if (spiceBtn) {
          spice = spiceBtn.getAttribute('data-pick-spice');
          $$('[data-pick-spice]', modalBody).forEach((b) =>
            b.classList.toggle('active', b.getAttribute('data-pick-spice') === spice)
          );
          return;
        }

        const qtyBtn = ev.target.closest('[data-modal-qty]');
        if (qtyBtn) {
          qty = Math.max(1, qty + Number(qtyBtn.getAttribute('data-modal-qty')));
          const valEl = $('[data-modal-qty-val]', modalBody);
          const totalEl = $('[data-modal-total]', modalBody);
          if (valEl) valEl.textContent = String(qty);
          if (totalEl) totalEl.textContent = formatMoney(getTotal());
          return;
        }

        if (ev.target.closest('[data-modal-add-item]')) {
          const notes = $('[data-item-notes]', modalBody)?.value || '';
          const sizeObj = item.sizeOptions[sizeIdx];
          store.addItem(item, {
            size: sizeObj.label,
            spice,
            unitPrice: item.price + sizeObj.delta,
            quantity: qty,
            notes
          });
          updateBadges();
          renderCartDrawer();
          closeAppModal();
          showToast(`Added ${qty}× ${item.name} to cart`);
        }
      }
    });
  }

  function openBlogModal(post) {
    openAppModal({
      eyebrow: `${post.tag} · ${post.readTime}`,
      title: post.title,
      html: `
        <img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" class="article-banner">
        <div class="stack-sm">
          ${post.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
        </div>
        <div>
          <h3 class="modal-section-title">Chef's Quick Steps</h3>
          <ol class="article-steps">
            ${post.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ol>
        </div>
        <div>
          <button type="button" class="btn btn-primary btn-sm" data-blog-cta="${escapeHtml(post.relatedCategory)}">
            <span>Order Related Dishes</span>
            <ion-icon name="arrow-forward-outline" aria-hidden="true"></ion-icon>
          </button>
        </div>
      `,
      onClick: (e) => {
        const cta = e.target.closest('[data-blog-cta]');
        if (!cta) return;
        closeAppModal();
        selectCategory(cta.getAttribute('data-blog-cta'), { scroll: true });
      }
    });
  }

  function openOffersModal() {
    openAppModal({
      eyebrow: 'Crispy Rewards',
      title: 'Special Offers & Promo Codes',
      html: `
        <div class="offer-tile">
          <div>
            <h3>10% Off Your Order</h3>
            <p>Valid on all burgers, pizzas, wings, and drinks—no minimum spend.</p>
            <span class="code-chip">CRISPY10</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-apply-offer="CRISPY10">Apply Code</button>
        </div>

        <div class="offer-tile">
          <div>
            <h3>20% Off Feast Orders</h3>
            <p>Save 20% automatically when your cart subtotal reaches $40 or more.</p>
            <span class="code-chip">WEEKEND20</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-apply-offer="WEEKEND20">Apply Code</button>
        </div>

        <div class="offer-tile">
          <div>
            <h3>Free Delivery Over $30</h3>
            <p>Applied automatically at checkout across Piliyandala and nearby suburbs.</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-offer-browse>Order Now</button>
        </div>
      `,
      onClick: (e) => {
        const applyBtn = e.target.closest('[data-apply-offer]');
        if (applyBtn) {
          const code = applyBtn.getAttribute('data-apply-offer');
          store.applyPromo(code);
          updateBadges();
          renderCartDrawer();
          closeAppModal();
          showToast(`Promo code ${code} applied!`);
          return;
        }
        if (e.target.closest('[data-offer-browse]')) {
          closeAppModal();
          document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  }

  function openFaqsModal() {
    openAppModal({
      eyebrow: 'Help Center',
      title: 'Frequently Asked Questions',
      html: FAQ_ITEMS.map(
        (item, idx) => `
        <details class="faq-item" ${idx === 0 ? 'open' : ''}>
          <summary>${escapeHtml(item.q)}</summary>
          <p>${escapeHtml(item.a)}</p>
        </details>
      `
      ).join('')
    });
  }

  function openActivityModal() {
    const activeReservations = state.reservations.filter((r) => r.status !== 'cancelled');

    const bookingsHtml = activeReservations.length
      ? activeReservations
          .map(
            (res) => `
          <div class="info-card">
            <div class="info-card-head">
              <span>${escapeHtml(res.id)} · ${escapeHtml(res.guests)} ${Number(res.guests) === 1 ? 'Guest' : 'Guests'}</span>
              <span class="status-chip">Confirmed</span>
            </div>
            <p><strong>${escapeHtml(res.guestName)}</strong> · ${escapeHtml(res.date)} at ${escapeHtml(res.time)}</p>
            ${res.notes ? `<p>Note: ${escapeHtml(res.notes)}</p>` : ''}
            <button type="button" class="danger-link" data-cancel-booking="${escapeHtml(res.id)}">Cancel Reservation</button>
          </div>
        `
          )
          .join('')
      : '<p>No upcoming table bookings yet.</p>';

    const ordersHtml = state.orders.length
      ? state.orders
          .map(
            (ord) => `
          <div class="info-card">
            <div class="info-card-head">
              <span>${escapeHtml(ord.id)} · ${formatMoney(ord.total)}</span>
              <span class="status-chip">${escapeHtml(ord.status)}</span>
            </div>
            <p>${ord.items.map((i) => `${i.quantity}× ${escapeHtml(i.name)}`).join(', ')}</p>
            <p>${ord.fulfillment === 'delivery' ? 'Delivery' : 'Pickup'} · ${escapeHtml(ord.paymentMethod)}</p>
          </div>
        `
          )
          .join('')
      : '<p>You have not placed an online order yet.</p>';

    openAppModal({
      eyebrow: 'Your Activity',
      title: 'My Orders & Table Bookings',
      html: `
        <div>
          <h3 class="modal-section-title">Upcoming Reservations (${activeReservations.length})</h3>
          <div class="stack-sm">${bookingsHtml}</div>
        </div>
        <div>
          <h3 class="modal-section-title">Recent Online Orders (${state.orders.length})</h3>
          <div class="stack-sm">${ordersHtml}</div>
        </div>
      `,
      onClick: async (e) => {
        const cancelBtn = e.target.closest('[data-cancel-booking]');
        if (!cancelBtn) return;
        const id = cancelBtn.getAttribute('data-cancel-booking');
        await store.cancelReservation(id);
        updateBadges();
        showToast(`Reservation ${id} cancelled`, 'information-circle');
        openActivityModal();
      }
    });
  }

  function openPrivacyModal() {
    openAppModal({
      eyebrow: 'Preferences',
      title: 'Settings & Privacy',
      html: `
        <p>
          Crispy saves your cart, online orders, table bookings, and newsletter status locally in your browser${store.apiEnabled ? ' and syncs them with the local Crispy server store' : ''}. No third-party tracking cookies are used.
        </p>
        <div class="info-card">
          <p><strong>Cart Items:</strong> ${state.cart.reduce((s, i) => s + i.quantity, 0)}</p>
          <p><strong>Saved Orders:</strong> ${state.orders.length}</p>
          <p><strong>Active Bookings:</strong> ${state.reservations.filter((r) => r.status !== 'cancelled').length}</p>
        </div>
        <div class="action-row">
          <button type="button" class="btn btn-primary btn-sm" data-open-activity-from-privacy>View My Activity</button>
          <button type="button" class="btn btn-outline btn-sm" data-clear-local-data>Clear Browser Data</button>
        </div>
      `,
      onClick: (e) => {
        if (e.target.closest('[data-open-activity-from-privacy]')) {
          openActivityModal();
          return;
        }
        if (e.target.closest('[data-clear-local-data]')) {
          store.clearAll();
          updateBadges();
          renderCartDrawer();
          closeAppModal();
          showToast('Saved browser data cleared');
        }
      }
    });
  }

  $$('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const map = {
        offers: openOffersModal,
        faqs: openFaqsModal,
        activity: openActivityModal,
        privacy: openPrivacyModal
      };
      map[trigger.getAttribute('data-open-modal')]?.();
    });
  });

  /* ========================================================================
     Live Store Hours
     ======================================================================== */

  function updateStoreHours() {
    const now = new Date();
    const day = now.getDay();
    const hour = now.getHours() + now.getMinutes() / 60;

    $$('[data-schedule-days]').forEach((row) => {
      const days = row.getAttribute('data-schedule-days').split(',').map(Number);
      row.classList.toggle('is-today', days.includes(day));
    });

    let isOpen = false;
    let statusText = 'Closed Today · Opens Mon 4:00 PM';

    if (day >= 1 && day <= 5) {
      isOpen = hour >= 16 && hour < 24;
      statusText = isOpen ? 'Open Now · Until 12:00 AM' : 'Closed Now · Opens 4:00 PM';
    } else if (day === 6) {
      isOpen = hour >= 7 && hour < 12;
      statusText = isOpen ? 'Open Now · Until 12:00 PM' : 'Closed Now · Opens Mon 4:00 PM';
    }

    const pill = $('[data-open-status]');
    if (pill) {
      pill.textContent = statusText;
      pill.classList.toggle('is-open', isOpen);
      pill.classList.toggle('is-closed', !isOpen);
    }

    const heroDot = $('[data-hero-status-dot]');
    const heroText = $('[data-hero-status-text]');
    if (heroDot) {
      heroDot.classList.toggle('is-open', isOpen);
      heroDot.classList.toggle('is-closed', !isOpen);
    }
    if (heroText) {
      heroText.textContent = `${statusText} · Piliyandala`;
    }
  }

  /* ========================================================================
     Table Reservation Form
     ======================================================================== */

  const bookingForm = $('[data-booking-form]');
  const bookingDate = $('[data-booking-date]');
  const bookingTime = $('[data-booking-time]');
  const bookingConfirmation = $('[data-booking-confirmation]');

  function setFieldError(name, message) {
    if (!bookingForm) return;
    const err = $(`[data-error-for="${name}"]`, bookingForm);
    const field = err?.closest('.field');
    if (err) err.textContent = message || '';
    field?.classList.toggle('has-error', Boolean(message));
  }

  function populateTimeSlots(dateStr) {
    if (!bookingTime) return;
    if (!dateStr) {
      bookingTime.innerHTML = '<option value="">Select Time</option>';
      return;
    }

    const [y, m, d] = dateStr.split('-').map(Number);
    const day = new Date(y, m - 1, d).getDay();

    if (day === 0) {
      bookingTime.innerHTML = '<option value="">Closed Sundays</option>';
      bookingTime.disabled = true;
      setFieldError('date', 'Closed on Sundays. Please pick Mon–Sat.');
      return;
    }

    setFieldError('date', '');
    bookingTime.disabled = false;
    const slots = day === 6 ? TIME_SLOTS.saturday : TIME_SLOTS.weekday;
    bookingTime.innerHTML =
      '<option value="">Select Time</option>' +
      slots.map((t) => `<option value="${t}">${t}</option>`).join('');
  }

  if (bookingDate) {
    const today = new Date();
    bookingDate.min = formatDateInput(today);
    const initial = new Date(today);
    if (initial.getDay() === 0) initial.setDate(initial.getDate() + 1);
    const initialStr = formatDateInput(initial);
    bookingDate.value = initialStr;
    populateTimeSlots(initialStr);
    bookingDate.addEventListener('change', (e) => populateTimeSlots(e.target.value));
  }

  bookingForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(bookingForm);
    const guestName = String(fd.get('guestName') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    const guests = String(fd.get('guests') || '').trim();
    const date = String(fd.get('date') || '').trim();
    const time = String(fd.get('time') || '').trim();
    const notes = String(fd.get('notes') || '').trim();

    ['guestName', 'phone', 'guests', 'date', 'time'].forEach((f) => setFieldError(f, ''));

    let valid = true;
    if (guestName.length < 2) {
      setFieldError('guestName', 'Please enter your full name.');
      valid = false;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      setFieldError('phone', 'Please enter a valid phone number.');
      valid = false;
    }
    if (!guests) {
      setFieldError('guests', 'Select party size.');
      valid = false;
    }
    if (!date) {
      setFieldError('date', 'Select a date.');
      valid = false;
    } else {
      const [y, m, d] = date.split('-').map(Number);
      const picked = new Date(y, m - 1, d);
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      if (picked < startOfToday) {
        setFieldError('date', 'Pick today or a future date.');
        valid = false;
      } else if (picked.getDay() === 0) {
        setFieldError('date', 'Closed on Sundays. Please pick Mon–Sat.');
        valid = false;
      }
    }
    if (!time) {
      setFieldError('time', 'Select a time slot.');
      valid = false;
    }

    if (!valid) return;

    const reservation = await store.createReservation({
      guestName,
      phone,
      guests,
      date,
      time,
      notes
    });
    updateBadges();

    if (bookingConfirmation) {
      bookingConfirmation.hidden = false;
      bookingConfirmation.innerHTML = `
        <div class="booking-confirm-head">
          <ion-icon name="checkmark-circle" aria-hidden="true"></ion-icon>
          <span>Table Reserved · Reference ${escapeHtml(reservation.id)}</span>
        </div>
        <p>
          We look forward to welcoming <strong>${escapeHtml(reservation.guestName)}</strong>
          (party of ${escapeHtml(reservation.guests)}) on <strong>${escapeHtml(reservation.date)}</strong> at
          <strong>${escapeHtml(reservation.time)}</strong>.
        </p>
      `;
    }

    bookingForm.reset();
    if (bookingDate) {
      bookingDate.value = date;
      populateTimeSlots(date);
    }
    showToast(`Reservation ${reservation.id} confirmed!`);
  });

  /* ========================================================================
     Newsletter Form
     ======================================================================== */

  const newsletterForm = $('[data-newsletter-form]');
  const newsletterFeedback = $('[data-newsletter-feedback]');

  newsletterForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $('input[name="email_address"]', newsletterForm);
    const email = String(input?.value || '').trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (newsletterFeedback) {
        newsletterFeedback.textContent = 'Please enter a valid email address.';
        newsletterFeedback.className = 'newsletter-feedback is-error';
      }
      return;
    }

    const { alreadySubscribed } = await store.subscribeNewsletter(email);
    if (newsletterFeedback) {
      newsletterFeedback.textContent = alreadySubscribed
        ? 'You are already subscribed! Use code CRISPY10 for 10% off.'
        : 'Subscribed! Enjoy 10% off with promo code CRISPY10.';
      newsletterFeedback.className = 'newsletter-feedback is-success';
    }
    if (!alreadySubscribed) {
      if (input) input.value = '';
      showToast('Subscribed! Use CRISPY10 for 10% off.');
    }
  });

  /* ========================================================================
     Bootstrap
     ======================================================================== */

  renderCategories();
  renderFilterTabs();
  renderMenu();
  renderBlog();
  updateStoreHours();
  updateBadges();
  renderCartDrawer();
  initScrollReveal();

  store.hydrateFromServer().then((changed) => {
    if (changed) updateBadges();
  });
})();
