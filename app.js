/* =================================================================
   HomeSlice Pizza · Prototipo académico
   app.js — Enrutador por hash, menú con filtros, personalización de
   pizza, carrito con «Deshacer», checkout simulado, comprobante,
   reservaciones, eventos, modales y avisos. Sin backend ni pagos:
   todo vive en memoria y en localStorage de este navegador.
   ================================================================= */

(() => {
  'use strict';

  const D = window.HS_DATA;
  if (!D) {
    console.error('[HomeSlice] data.js debe cargarse antes que app.js.');
    return;
  }

  /* ===============================================================
     1. Utilidades
     =============================================================== */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const byId = (id) => document.getElementById(id);
  const clone = (tplId) => byId(tplId).content.firstElementChild.cloneNode(true);
  const slot = (root, name) => root.querySelector(`[data-slot="${name}"]`);

  const numberFmt = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });
  const money = (n) => `$${numberFmt.format(n)} MXN`;
  const plusMoney = (n) => `+$${numberFmt.format(n)} MXN`;
  const listFmt = new Intl.ListFormat('es', { style: 'long', type: 'conjunction' });
  const dateLongFmt = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const dateTimeFmt = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });

  const normalize = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const digitsOnly = (s) => String(s || '').replace(/\D+/g, '');
  const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const assetUrl = (path) => encodeURI(path);
  const uid = () => `L${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const pad2 = (n) => String(n).padStart(2, '0');
  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  };
  const parseISODate = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  };
  const formatDate = (iso) => capitalize(dateLongFmt.format(parseISODate(iso)));
  const formatPhone = (d) => (d.length === 10 ? `${d.slice(0, 2)} ${d.slice(2, 6)} ${d.slice(6)}` : d);
  const toMinutes = (hhmm) => {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  };
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  /* ===============================================================
     2. Catálogo indexado
     =============================================================== */
  const PRODUCTS = new Map(D.PRODUCTS.map((p) => [p.id, p]));
  const STYLES = D.PIZZA_STYLES;
  const SIZES = ['chica', 'grande'];
  const CAT_LABEL = Object.fromEntries(D.CATEGORIES.map((c) => [c.id, c.label]));
  const CAT_IDS = D.CATEGORIES.map((c) => c.id);
  const ATTRS = Object.keys(D.DIET_LABELS);
  const MAX_QTY = D.DEMO.maxQty;

  const TOPPING_INDEX = new Map();
  ['estandar', 'premium'].forEach((tier, tierIndex) => {
    D.TOPPINGS[tier].forEach((t, i) => TOPPING_INDEX.set(t.id, { ...t, tier, order: tierIndex * 100 + i }));
  });

  const PAYMENT_LABELS = {
    tarjeta: 'Tarjeta de crédito o débito (simulado)',
    recoger: 'Pago al recoger (propuesto)',
    contraentrega: 'Pago contra entrega (propuesto)'
  };

  const isPizza = (p) => p.type === 'pizza';
  const isPizzaLike = (p) => p.type === 'pizza' || p.type === 'arma';
  const isPurchasable = (p) => p.status === 'demo';

  const categoryId = (p, style) => (isPizza(p) ? STYLES[style || 'CH'].category : p.category);

  const categoryText = (p, style) => {
    const cat = categoryId(p, style);
    const base = CAT_LABEL[cat];
    if (p.group && (cat === 'bebidas' || cat === 'cafe')) return `${base} · ${p.group}`;
    return base;
  };

  const photoFor = (p, style) => {
    if (isPizzaLike(p)) return (p.photos && p.photos[style]) || null;
    return p.photo || null;
  };

  /** Devuelve <img> o la tarjeta «Fotografía pendiente». */
  const mediaNode = (p, style, alt = '', { eager = false } = {}) => {
    const src = photoFor(p, style);
    if (!src) return clone('tpl-photo-fallback');
    const img = document.createElement('img');
    img.src = assetUrl(src);
    img.alt = alt;
    img.width = 900;
    img.height = 1200;
    img.decoding = 'async';
    img.loading = eager ? 'eager' : 'lazy';
    return img;
  };

  const toppingPrice = (id, size) => D.TOPPING_PRICES[TOPPING_INDEX.get(id).tier][size];
  const extraFor = (p, id) => p.extras.find((x) => x.id === id);
  /** Opciones que se pueden pedir en línea (las que llevan alcohol solo se sirven en el restaurante). */
  const onlineExtras = (p) => p.extras.filter((x) => !x.alcohol);
  const isOnlineExtra = (p, id) => Boolean(onlineExtras(p).find((x) => x.id === id));
  /** Presentación elegida (p. ej. botella chica o grande); si no hay una válida, la primera. */
  const variantFor = (p, id) => (p.variants ? p.variants.find((v) => v.id === id) || p.variants[0] : null);
  const sortToppings = (ids) => [...ids].filter((id) => TOPPING_INDEX.has(id))
    .sort((a, b) => TOPPING_INDEX.get(a).order - TOPPING_INDEX.get(b).order);

  /** Precio unitario de una configuración {id, size, variant, toppings, extras}. */
  function unitPrice(cfg) {
    const p = PRODUCTS.get(cfg.id);
    const extras = (cfg.extras || []).reduce((sum, x) => sum + ((extraFor(p, x) || {}).price || 0), 0);
    const toppings = (cfg.toppings || []).reduce((sum, t) => sum + toppingPrice(t, cfg.size || 'chica'), 0);
    if (p.type === 'pizza') return p.prices[cfg.size] + toppings + extras;
    if (p.type === 'arma') return toppings;
    const base = p.variants ? variantFor(p, cfg.variant).price : p.price;
    return base + extras;
  }

  const variantText = (line) => {
    const p = PRODUCTS.get(line.id);
    if (p.variants) return variantFor(p, line.variant).label;
    if (!isPizza(p)) return '';
    const st = STYLES[line.style];
    return `${st.label} · ${st.sizes[line.size]} cm`;
  };

  const toppingNames = (line) => sortToppings(line.toppings).map((id) => TOPPING_INDEX.get(id).name);
  const extraLabels = (line) => {
    const p = PRODUCTS.get(line.id);
    return line.extras.map((id) => extraFor(p, id)).filter(Boolean).map((x) => x.label);
  };

  const extrasText = (line) => {
    const parts = [];
    const tops = toppingNames(line);
    const extras = extraLabels(line);
    if (tops.length) parts.push(`Toppings: ${listFmt.format(tops)}`);
    if (extras.length) parts.push(`Extras: ${listFmt.format(extras)}`);
    return parts.join('. ');
  };

  /** Copia inmutable de una línea para checkout y comprobante. */
  function snapshotLine(line) {
    const p = PRODUCTS.get(line.id);
    const unit = unitPrice(line);
    const details = [];
    if (isPizza(p)) {
      const st = STYLES[line.style];
      details.push(st.label, `${st.sizes[line.size]} cm`);
    } else if (p.variants) {
      details.push(variantFor(p, line.variant).label);
    }
    details.push(...toppingNames(line), ...extraLabels(line));
    if (line.notes) details.push(`Nota: ${line.notes}`);
    return {
      name: p.name,
      details: details.join(' · '),
      qty: line.qty,
      unit,
      total: unit * line.qty,
      deepDish: isPizza(p) && line.style === 'CH'
    };
  }

  /* ===============================================================
     3. Estado y persistencia local
     =============================================================== */
  const STORAGE_KEY = 'homeslice-demo-v1';

  const state = {
    cart: [],
    orderMode: 'recoger',
    fulfillment: 'recoger',
    deliveryCp: '',
    lastOrder: null,
    reservations: [],
    events: [],
    menu: { cat: 'todos', q: '', attrs: [] },
    menuScroll: { key: '', y: 0 },
    focusSearch: false,
    route: null,
    routeInfo: null,
    product: null,
    lastRemoved: null,
    forms: { checkout: false, reserva: false, evento: false }
  };

  const storage = {
    read() {
      try { return JSON.parse(window.localStorage.getItem(STORAGE_KEY)); } catch (err) { return null; }
    },
    write(value) {
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value)); } catch (err) { /* almacenamiento no disponible */ }
    },
    clear() {
      try { window.localStorage.removeItem(STORAGE_KEY); } catch (err) { /* almacenamiento no disponible */ }
    }
  };

  /** Valida una línea guardada; los precios siempre se recalculan desde data.js. */
  function sanitizeLine(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const p = PRODUCTS.get(raw.id);
    if (!p || !isPurchasable(p)) return null;
    const line = {
      lineId: typeof raw.lineId === 'string' && raw.lineId ? raw.lineId : uid(),
      id: p.id,
      style: null,
      size: null,
      variant: p.variants ? variantFor(p, raw.variant).id : null,
      toppings: [],
      extras: [],
      notes: typeof raw.notes === 'string' ? raw.notes.slice(0, 200) : '',
      qty: clamp(parseInt(raw.qty, 10) || 1, 1, MAX_QTY)
    };
    if (isPizza(p)) {
      line.style = STYLES[raw.style] ? raw.style : 'CH';
      line.size = SIZES.includes(raw.size) ? raw.size : 'chica';
      line.toppings = sortToppings(new Set(Array.isArray(raw.toppings) ? raw.toppings : []));
    }
    line.extras = Array.isArray(raw.extras) ? [...new Set(raw.extras)].filter((x) => isOnlineExtra(p, x)) : [];
    return line;
  }

  function loadState() {
    const saved = storage.read();
    if (!saved || typeof saved !== 'object') return;
    state.cart = Array.isArray(saved.cart) ? saved.cart.map(sanitizeLine).filter(Boolean) : [];
    state.orderMode = ['entrega', 'recoger', 'consultar'].includes(saved.orderMode) ? saved.orderMode : 'recoger';
    state.fulfillment = ['entrega', 'recoger'].includes(saved.fulfillment) ? saved.fulfillment : 'recoger';
    state.deliveryCp = /^\d{5}$/.test(saved.deliveryCp || '') ? saved.deliveryCp : '';
    state.lastOrder = saved.lastOrder && saved.lastOrder.id && Array.isArray(saved.lastOrder.lines) ? saved.lastOrder : null;
    state.reservations = Array.isArray(saved.reservations) ? saved.reservations.slice(-20) : [];
    state.events = Array.isArray(saved.events) ? saved.events.slice(-20) : [];
  }

  function persist() {
    storage.write({
      cart: state.cart,
      orderMode: state.orderMode,
      fulfillment: state.fulfillment,
      deliveryCp: state.deliveryCp,
      lastOrder: state.lastOrder,
      reservations: state.reservations,
      events: state.events
    });
  }

  /* ===============================================================
     4. Carrito: operaciones
     =============================================================== */
  const lineKey = (l) => [
    l.id, l.style || '', l.size || '', l.variant || '',
    sortToppings(l.toppings).join(','),
    [...l.extras].sort().join(','),
    (l.notes || '').trim()
  ].join('|');

  const cartUnits = () => state.cart.reduce((sum, l) => sum + l.qty, 0);
  const cartSubtotal = () => state.cart.reduce((sum, l) => sum + unitPrice(l) * l.qty, 0);
  const cartHasDeepDish = () => state.cart.some((l) => isPizza(PRODUCTS.get(l.id)) && l.style === 'CH');

  function addLine(line) {
    const key = lineKey(line);
    const existing = state.cart.find((l) => lineKey(l) === key);
    if (existing) existing.qty = clamp(existing.qty + line.qty, 1, MAX_QTY);
    else state.cart.push(line);
    persist();
    updateCartBadge(true);
  }

  /** Agrega un producto no-pizza con su configuración base (tarjetas y venta cruzada). */
  function addSimple(id) {
    const p = PRODUCTS.get(id);
    if (!p || !isPurchasable(p) || state.orderMode === 'consultar') return;
    if (isPizzaLike(p) || p.variants) {
      navigate(isPizzaLike(p) ? productHref(p.id, 'CH') : productHref(p.id));
      return;
    }
    addLine({ lineId: uid(), id: p.id, style: null, size: null, variant: null, toppings: [], extras: [], notes: '', qty: 1 });
    toast('Agregado al carrito');
    if (state.route === 'carrito') renderCart();
  }

  function updateCartBadge(bump) {
    const n = cartUnits();
    const badge = byId('cart-count');
    badge.textContent = n > 99 ? '99+' : String(n);
    badge.dataset.count = String(n);
    byId('cart-button').setAttribute('aria-label', `Carrito: ${plural(n, 'producto', 'productos')}`);
    if (bump && !reducedMotion()) {
      badge.classList.remove('is-bumped');
      void badge.offsetWidth;
      badge.classList.add('is-bumped');
    }
  }

  /* ===============================================================
     5. Avisos emergentes (toast)
     =============================================================== */
  function dismissToast(el) {
    if (!el.isConnected || el.classList.contains('is-leaving')) return;
    el.classList.add('is-leaving');
    window.setTimeout(() => el.remove(), reducedMotion() ? 0 : 200);
  }

  function toast(message, { link = true } = {}) {
    const region = byId('toast-region');
    const el = clone('tpl-toast');
    slot(el, 'msg').textContent = message;
    const viewCart = $('.toast__link', el);
    if (!link || state.route === 'carrito') viewCart.remove();
    else viewCart.addEventListener('click', () => dismissToast(el));
    $('.toast__close', el).addEventListener('click', () => dismissToast(el));

    let timer = window.setTimeout(() => dismissToast(el), 5000);
    const pause = () => window.clearTimeout(timer);
    const resume = () => { timer = window.setTimeout(() => dismissToast(el), 3000); };
    el.addEventListener('mouseenter', pause);
    el.addEventListener('mouseleave', resume);
    el.addEventListener('focusin', pause);
    el.addEventListener('focusout', resume);

    region.append(el);
    while (region.children.length > 3) region.firstElementChild.remove();
  }

  /* ===============================================================
     6. Modalidad del pedido
     =============================================================== */
  function setOrderMode(mode) {
    state.orderMode = mode;
    if (mode === 'entrega' || mode === 'recoger') state.fulfillment = mode;
    document.body.dataset.orderMode = mode;
    $$('input[name="order-mode"]').forEach((r) => { r.checked = r.value === mode; });
    $$('[data-mode-panel]').forEach((panel) => { panel.hidden = panel.dataset.modePanel !== mode; });
    persist();
  }

  function setFulfillment(value) {
    state.fulfillment = value;
    setOrderMode(value);
  }

  /* ===============================================================
     7. Enrutador por hash
     =============================================================== */
  const ROUTES = ['inicio', 'menu', 'producto', 'carrito', 'checkout', 'confirmacion', 'reservaciones'];
  const ANCHOR_ROUTES = {
    nosotros: 'inicio',
    visitanos: 'inicio',
    contacto: 'inicio',
    mesa: 'reservaciones',
    experiencias: 'reservaciones',
    'eventos-privados': 'reservaciones'
  };
  const TITLES = {
    inicio: 'HomeSlice Pizza · Inspiración americana. Hecha en México.',
    menu: 'Menú · HomeSlice Pizza',
    producto: 'Producto · HomeSlice Pizza',
    carrito: 'Tu carrito · HomeSlice Pizza',
    checkout: 'Entrega y pago · HomeSlice Pizza',
    confirmacion: 'Pedido de demostración confirmado · HomeSlice Pizza',
    reservaciones: 'Reservaciones · HomeSlice Pizza'
  };
  const ROUTE_NAMES = {
    inicio: 'Inicio',
    menu: 'Menú',
    producto: 'Detalle de producto',
    carrito: 'Tu carrito',
    checkout: 'Entrega y pago',
    confirmacion: 'Confirmación del pedido',
    reservaciones: 'Reservaciones'
  };

  /** «#reservaciones#mesa» → {name, params, anchor} · «#producto?id=ARMA» → params.id */
  function parseHash(hash = window.location.hash) {
    const raw = hash.replace(/^#/, '');
    const anchorAt = raw.indexOf('#');
    const head = anchorAt === -1 ? raw : raw.slice(0, anchorAt);
    const anchor = anchorAt === -1 ? '' : raw.slice(anchorAt + 1);
    const queryAt = head.indexOf('?');
    return {
      name: queryAt === -1 ? head : head.slice(0, queryAt),
      params: new URLSearchParams(queryAt === -1 ? '' : head.slice(queryAt + 1)),
      anchor
    };
  }

  function resolveRoute(parsed) {
    const { name, params, anchor } = parsed;
    if (!name) return { route: 'inicio', params, anchor: '' };
    if (ROUTES.includes(name)) return { route: name, params, anchor };
    if (ANCHOR_ROUTES[name]) return { route: ANCHOR_ROUTES[name], params, anchor: name };
    const el = byId(name);
    const screen = el && el.closest('.screen');
    if (screen) return { route: screen.dataset.screen, params: new URLSearchParams(), anchor: name };
    return { route: 'inicio', params: new URLSearchParams(), anchor: '' };
  }

  function navigate(hash, { replace = false } = {}) {
    const target = hash.startsWith('#') ? hash : `#${hash}`;
    if (replace) {
      window.history.replaceState(null, '', target);
      handleRoute();
    } else if (window.location.hash === target) {
      handleRoute();
    } else {
      window.location.hash = target;
    }
  }

  const productHref = (id, style, size, edit) => {
    const params = new URLSearchParams({ id });
    if (style) params.set('estilo', style);
    if (size) params.set('tamano', size);
    if (edit) params.set('edit', edit);
    return `#producto?${params.toString()}`;
  };

  function navKeyFor(info) {
    switch (info.route) {
      case 'inicio': return info.anchor === 'nosotros' ? 'nosotros' : 'inicio';
      case 'menu': return 'menu';
      case 'producto': return info.params.get('id') === 'ARMA' ? 'arma' : 'menu';
      case 'reservaciones': return info.anchor === 'experiencias' ? 'experiencias' : 'reservaciones';
      default: return null;
    }
  }

  function updateNavCurrent(info) {
    const key = navKeyFor(info);
    $$('[data-nav]').forEach((a) => {
      if (a.dataset.nav === key) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function announce(text) {
    const el = byId('route-announcer');
    el.textContent = '';
    window.setTimeout(() => { el.textContent = text; }, 80);
  }

  /** Desplazamiento con compensación del header fijo (y de la barra de anclas en reservaciones). */
  function scrollOffset() {
    let offset = byId('site-header').offsetHeight + 12;
    if (state.route === 'reservaciones') offset += $('.jump-bar').offsetHeight;
    return offset;
  }

  function scrollToY(y, smooth) {
    const html = document.documentElement;
    if (smooth && !reducedMotion()) {
      window.scrollTo({ top: y, behavior: 'smooth' });
      return;
    }
    const previous = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, y);
    html.style.scrollBehavior = previous;
  }

  function scrollToElement(el, smooth) {
    const y = el.getBoundingClientRect().top + window.scrollY - scrollOffset();
    scrollToY(Math.max(0, y), smooth);
  }

  function focusWithin(el) {
    const focusable = el.matches('input, select, textarea, button, a[href]') ? el : null;
    const heading = focusable || (el.matches('h1, h2, h3') ? el : el.querySelector('h1, h2, h3'));
    if (!heading) return;
    if (!focusable && !heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }

  function focusScreenHeading(route) {
    const screen = $(`.screen[data-screen="${route}"]`);
    if (!screen) return;
    const h1 = $$('h1', screen).find((h) => h.offsetParent !== null);
    if (h1) focusWithin(h1);
  }

  function handleRoute({ initial = false, quiet = false } = {}) {
    const info = resolveRoute(parseHash());
    const prev = state.route;

    if (prev === 'menu' && info.route !== 'menu') {
      state.menuScroll = { key: menuHash(), y: window.scrollY };
    }

    if (info.route === 'checkout' && state.cart.length === 0) {
      window.history.replaceState(null, '', '#carrito');
      handleRoute({ initial, quiet });
      return;
    }

    state.route = info.route;
    state.routeInfo = info;
    document.body.dataset.route = info.route;
    byId('site-header').dataset.mode =
      info.route === 'checkout' ? 'checkout' : info.route === 'confirmacion' ? 'confirmacion' : 'default';
    $$('.screen').forEach((s) => { s.hidden = s.dataset.screen !== info.route; });
    closeDrawer();
    if (info.route !== 'carrito') hideUndo();
    updateNavCurrent(info);

    let title = TITLES[info.route];
    let spoken = `Página: ${ROUTE_NAMES[info.route]}`;
    switch (info.route) {
      case 'menu':
        renderMenuRoute(info);
        break;
      case 'producto': {
        const name = renderProductRoute(info);
        title = name ? `${name} · HomeSlice Pizza` : 'Platillo no encontrado · HomeSlice Pizza';
        spoken = name ? `Producto: ${name}` : 'Platillo no encontrado';
        break;
      }
      case 'carrito':
        renderCart();
        break;
      case 'checkout':
        renderCheckout();
        break;
      case 'confirmacion':
        renderConfirmation();
        break;
      case 'reservaciones':
        prepareReservations();
        break;
      default:
        break;
    }
    document.title = title;
    if (quiet) return;
    if (!initial) announce(spoken);

    window.requestAnimationFrame(() => positionView(info, prev, initial));
  }

  function positionView(info, prev, initial) {
    const sameRoute = prev === info.route;

    if (info.anchor) {
      const target = byId(info.anchor);
      if (target) {
        scrollToElement(target, sameRoute && !initial);
        if (!initial) focusWithin(target);
        if (info.route === 'reservaciones') updateJumpCurrent(info.anchor);
        return;
      }
    }

    if (info.route === 'menu') {
      if (state.focusSearch) {
        state.focusSearch = false;
        scrollToY(0, false);
        byId('menu-search').focus();
        return;
      }
      if (prev === 'producto' && state.menuScroll.key === menuHash()) {
        scrollToY(state.menuScroll.y, false);
        if (!initial) focusScreenHeading('menu');
        return;
      }
    }

    if (!initial) {
      scrollToY(0, false);
      focusScreenHeading(info.route);
    }
    if (info.route === 'reservaciones') updateJumpCurrent();
  }

  /* ===============================================================
     8. P02 · Menú y catálogo
     =============================================================== */
  const ITEM_ORDER = ['entradas', 'ensaladas', 'pasta', 'postres', 'cafe', 'bebidas', 'cocteleria', 'brunch'];

  function makeEntry(p, style) {
    const cat = categoryId(p, style);
    const haystack = normalize([
      p.name, p.desc, p.ingredients, CAT_LABEL[cat], p.group,
      style ? STYLES[style].label : '', isPizza(p) ? 'pizza' : '',
      ...p.tags.map((t) => D.DIET_LABELS[t])
    ].filter(Boolean).join(' '));
    return { key: style ? `${p.id}-${style}` : p.id, product: p, style, cat, haystack };
  }

  const ENTRIES = (() => {
    const list = [];
    const pizzas = D.PRODUCTS.filter(isPizza);
    ['CH', 'NY'].forEach((style) => pizzas.forEach((p) => list.push(makeEntry(p, style))));
    D.PRODUCTS.filter((p) => p.type === 'arma').forEach((p) => list.push(makeEntry(p, null)));
    ITEM_ORDER.forEach((cat) => {
      D.PRODUCTS.filter((p) => p.type === 'item' && p.category === cat).forEach((p) => list.push(makeEntry(p, null)));
    });
    return list;
  })();

  function filterEntries() {
    const { cat, q, attrs } = state.menu;
    const tokens = normalize(q).split(/\s+/).filter(Boolean);
    return ENTRIES.filter((e) =>
      (cat === 'todos' || e.cat === cat) &&
      attrs.every((a) => e.product.tags.includes(a)) &&
      tokens.every((t) => e.haystack.includes(t)));
  }

  function menuHash() {
    const { cat, q, attrs } = state.menu;
    const params = new URLSearchParams();
    if (cat !== 'todos') params.set('cat', cat);
    if (q.trim()) params.set('q', q.trim());
    if (attrs.length) params.set('f', attrs.join(','));
    const query = params.toString();
    return query ? `#menu?${query}` : '#menu';
  }

  function syncMenuUrl() {
    if (state.route === 'menu' && window.location.hash !== menuHash()) {
      window.history.replaceState(null, '', menuHash());
    }
  }

  const statusBadge = (p) => clone(`tpl-badge-${p.status}`);

  const styleTag = (style) => {
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = STYLES[style].label;
    return tag;
  };

  function renderPrice(el, p, style) {
    el.textContent = '';
    const small = (text) => {
      const s = document.createElement('span');
      s.className = 'price__from';
      s.textContent = text;
      return s;
    };
    if (p.type === 'arma') {
      el.append(small('Precio base'), 'por confirmar');
    } else if (isPizza(p)) {
      el.append(small(`Chica (${STYLES[style].sizes.chica} cm)`), money(p.prices.chica));
    } else if (p.variants) {
      el.append(small('Desde'), money(Math.min(...p.variants.map((v) => v.price))));
    } else if (p.priceNote) {
      el.append(small(p.priceNote), money(p.price));
    } else {
      el.textContent = money(p.price);
    }
  }

  function cardAction(entry, href) {
    const p = entry.product;
    const consult = state.orderMode === 'consultar';
    const fullName = entry.style ? `${p.name}, ${STYLES[entry.style].label}` : p.name;

    if (!consult && isPurchasable(p) && p.type === 'item' && !p.variants) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn btn--primary js-add-to-cart';
      button.dataset.add = p.id;
      button.textContent = 'Agregar al carrito';
      button.setAttribute('aria-label', `Agregar ${p.name} al carrito`);
      return button;
    }

    const link = document.createElement('a');
    link.href = href;
    if (!consult && ((isPurchasable(p) && isPizza(p)) || p.type === 'arma')) {
      link.className = 'btn btn--primary';
      link.textContent = 'Elegir pizza';
    } else if (!consult && isPurchasable(p) && p.variants) {
      link.className = 'btn btn--primary';
      link.textContent = 'Elegir presentación';
    } else {
      link.className = 'btn btn--secondary';
      link.textContent = 'Ver detalles';
    }
    link.setAttribute('aria-label', `${link.textContent}: ${fullName}`);
    return link;
  }

  function renderCard(entry) {
    const p = entry.product;
    const card = clone('tpl-product-card');
    const href = p.type === 'arma' ? productHref(p.id) : productHref(p.id, entry.style);
    const photoStyle = p.type === 'arma' ? 'CH' : entry.style;

    const mediaLink = slot(card, 'media-link');
    mediaLink.href = href;
    mediaLink.append(mediaNode(p, photoStyle, ''));

    const badges = slot(card, 'badges');
    badges.append(statusBadge(p));
    if (entry.style) badges.append(styleTag(entry.style));
    p.tags.forEach((t) => badges.append(clone(`tpl-tag-${t}`)));

    const name = slot(card, 'name');
    name.textContent = p.name;
    name.href = href;
    if (entry.style) name.setAttribute('aria-label', `${p.name}, ${STYLES[entry.style].label}`);

    slot(card, 'desc').textContent = p.desc;
    renderPrice(slot(card, 'price'), p, entry.style);
    slot(card, 'actions').append(cardAction(entry, href));
    return card;
  }

  function resultsText(n) {
    const { cat, q, attrs } = state.menu;
    const filtered = cat !== 'todos' || q.trim() || attrs.length;
    if (!filtered) return `Mostrando todo el menú: ${plural(n, 'opción', 'opciones')}`;
    let text = plural(n, 'resultado', 'resultados');
    if (q.trim()) text += ` para «${q.trim()}»`;
    if (cat !== 'todos') text += ` en ${CAT_LABEL[cat]}`;
    if (attrs.length) text += ` · ${attrs.map((a) => D.DIET_LABELS[a]).join(', ')}`;
    return text;
  }

  function syncMenuControls() {
    $$('#category-tabs .cat-tab').forEach((tab) => {
      tab.setAttribute('aria-pressed', String(tab.dataset.cat === state.menu.cat));
    });
    $$('#attr-chips .chip').forEach((chip) => {
      chip.setAttribute('aria-pressed', String(state.menu.attrs.includes(chip.dataset.attr)));
    });
    const search = byId('menu-search');
    if (search.value !== state.menu.q) search.value = state.menu.q;
  }

  function renderMenu() {
    const list = filterEntries();
    const grid = byId('product-grid');
    const frag = document.createDocumentFragment();
    list.forEach((entry) => frag.append(renderCard(entry)));
    grid.replaceChildren(frag);
    grid.hidden = list.length === 0;
    byId('menu-empty').hidden = list.length !== 0;
    byId('menu-results-count').textContent = resultsText(list.length);
    syncMenuControls();
  }

  function renderMenuRoute(info) {
    const p = info.params;
    if (p.has('cat') || p.has('q') || p.has('f')) {
      const cat = p.get('cat');
      state.menu.cat = CAT_IDS.includes(cat) ? cat : 'todos';
      state.menu.q = (p.get('q') || '').slice(0, 80);
      state.menu.attrs = (p.get('f') || '').split(',').filter((a) => ATTRS.includes(a));
    }
    state.focusSearch = p.has('buscar');
    setOrderMode(state.orderMode);
    byId('cp-input').value = state.deliveryCp || byId('cp-input').value;
    renderMenu();
    window.history.replaceState(null, '', menuHash());
  }

  function resetMenuFilters() {
    state.menu = { cat: 'todos', q: '', attrs: [] };
    renderMenu();
    syncMenuUrl();
    byId('menu-search').focus();
  }

  function bindMenu() {
    byId('category-tabs').addEventListener('click', (e) => {
      const tab = e.target.closest('.cat-tab');
      if (!tab) return;
      state.menu.cat = tab.dataset.cat;
      renderMenu();
      syncMenuUrl();
    });

    byId('attr-chips').addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      const attr = chip.dataset.attr;
      const set = new Set(state.menu.attrs);
      if (set.has(attr)) set.delete(attr); else set.add(attr);
      state.menu.attrs = ATTRS.filter((a) => set.has(a));
      renderMenu();
      syncMenuUrl();
    });

    let searchTimer = 0;
    const onSearch = () => {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        state.menu.q = byId('menu-search').value.slice(0, 80);
        renderMenu();
        syncMenuUrl();
      }, 150);
    };
    byId('menu-search').addEventListener('input', onSearch);
    byId('menu-search').addEventListener('search', onSearch);

    byId('clear-filters').addEventListener('click', resetMenuFilters);
    $$('[data-action="clear-filters"]').forEach((btn) => btn.addEventListener('click', resetMenuFilters));

    $$('input[name="order-mode"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        setOrderMode(radio.value);
        renderMenu();
      });
    });

    const cpInput = byId('cp-input');
    const checkCp = () => {
      const value = digitsOnly(cpInput.value);
      const out = byId('cp-result');
      if (!value) {
        cpInput.removeAttribute('aria-invalid');
        out.textContent = 'Escribe un código postal de 5 dígitos para simular la revisión.';
        return;
      }
      if (value.length !== 5) {
        cpInput.setAttribute('aria-invalid', 'true');
        out.textContent = 'El código postal debe tener 5 dígitos.';
        return;
      }
      cpInput.removeAttribute('aria-invalid');
      state.deliveryCp = value;
      persist();
      out.textContent = `Simulación: registramos el C.P. ${value}. La cobertura y el costo de envío se confirmarán con el restaurante.`;
    };
    byId('cp-check-btn').addEventListener('click', checkCp);
    cpInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        checkCp();
      }
    });
  }

  /* ===============================================================
     9. P03 · Detalle de producto y personalización
     =============================================================== */
  function renderProductRoute(info) {
    const params = info.params;
    const id = (params.get('id') || '').toUpperCase();
    const p = PRODUCTS.get(id);
    const layout = byId('product-layout');
    const notFound = byId('product-not-found');

    if (!p) {
      state.product = null;
      layout.hidden = true;
      notFound.hidden = false;
      byId('bc-category').textContent = 'Menú';
      byId('bc-category').href = '#menu';
      byId('bc-product').textContent = 'Platillo no encontrado';
      return null;
    }
    layout.hidden = false;
    notFound.hidden = true;

    const editId = params.get('edit');
    const editing = editId ? state.cart.find((l) => l.lineId === editId && l.id === p.id) : null;
    const styleParam = params.get('estilo');
    const sizeParam = params.get('tamano');
    const style = (editing && editing.style) || (STYLES[styleParam] ? styleParam : 'CH');
    const size = (editing && editing.size) || (SIZES.includes(sizeParam) ? sizeParam : 'chica');

    /* Toppings elegidos en el laboratorio de pizza del inicio (#producto?id=ARMA&toppings=a,b) */
    const toppingsParam = isPizzaLike(p) && !editing
      ? (params.get('toppings') || '').split(',').filter((t) => TOPPING_INDEX.has(t))
      : [];

    state.product = {
      p,
      style: isPizzaLike(p) ? style : null,
      size: isPizzaLike(p) ? size : null,
      variant: p.variants ? variantFor(p, editing && editing.variant).id : null,
      toppings: new Set(editing ? editing.toppings : toppingsParam),
      extras: new Set(editing ? editing.extras : []),
      qty: editing ? editing.qty : 1,
      notes: editing ? editing.notes : '',
      editId: editing ? editing.lineId : null
    };
    fillProduct();
    return p.name;
  }

  function setBackLink(text, href) {
    const back = byId('product-back');
    back.href = href;
    const textNode = Array.from(back.childNodes).filter((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()).pop();
    if (textNode) textNode.textContent = ` ${text} `;
  }

  function optionsInfo(p) {
    const parts = [];
    if (p.variants) {
      parts.push(`Presentaciones: ${listFmt.format(p.variants.map((v) => `${v.label} (${money(v.price)})`))}.`);
    }
    if (p.extras.length) {
      parts.push(`Opciones en restaurante: ${listFmt.format(p.extras.map((x) => `${x.label} (${plusMoney(x.price)})`))}.`);
    }
    return parts.join(' ');
  }

  function renderAvailability() {
    const { p } = state.product;
    const consult = state.orderMode === 'consultar';
    let title = '';
    let text = '';
    if (p.type === 'arma') {
      title = 'Precio base por confirmar';
      text = 'Aquí ves el costo de los toppings que elijas; el precio base de la pizza personalizada lo confirma el restaurante. Por ahora no se puede ordenar en línea: muestra tu combinación al pedir en HomeSlice.';
    } else if (p.status === 'pending') {
      title = D.STATUS_LABELS.pending;
      text = 'Puedes consultar este platillo, pero todavía no se puede ordenar en línea en esta demostración. Pídelo directamente en el restaurante.';
    } else if (p.status === 'browse') {
      title = D.STATUS_LABELS.browse;
      text = p.category === 'brunch'
        ? 'El brunch se sirve únicamente en el restaurante.'
        : 'Las bebidas con alcohol se venden únicamente para consumo en el restaurante.';
    } else if (consult) {
      title = 'Estás en modo consulta';
      text = 'Para ordenar, vuelve al menú y elige «Entrega a domicilio» o «Recoger en HomeSlice».';
    } else if (p.extras.some((x) => x.alcohol)) {
      const names = p.extras.filter((x) => x.alcohol).map((x) => `«${x.label}» (${plusMoney(x.price)})`);
      title = 'Algunas opciones solo en restaurante';
      text = `${capitalize(listFmt.format(names))} lleva alcohol y se sirve únicamente en HomeSlice.`;
    }
    if (!isPurchasable(p) && (p.extras.length || p.variants)) text = `${text} ${optionsInfo(p)}`;

    const box = byId('product-availability');
    box.hidden = !title;
    byId('product-availability-title').textContent = title;
    byId('product-availability-text').textContent = text;
  }

  function renderToppingChoices() {
    const ctx = state.product;
    [['estandar', 'toppings-standard'], ['premium', 'toppings-premium']].forEach(([tier, hostId]) => {
      const nodes = D.TOPPINGS[tier].map((t) => {
        const el = clone('tpl-topping');
        const input = $('input', el);
        input.value = t.id;
        input.dataset.tier = tier;
        input.checked = ctx.toppings.has(t.id);
        slot(el, 'label').textContent = t.name;
        return el;
      });
      byId(hostId).replaceChildren(...nodes);
    });
  }

  function renderVariantChoices() {
    const ctx = state.product;
    const nodes = ctx.p.variants.map((v) => {
      const el = clone('tpl-variant');
      const input = $('input', el);
      input.value = v.id;
      input.checked = v.id === ctx.variant;
      slot(el, 'label').textContent = v.label;
      slot(el, 'price').textContent = money(v.price);
      return el;
    });
    byId('product-variants-list').replaceChildren(...nodes);
  }

  function renderExtraChoices() {
    const ctx = state.product;
    const nodes = onlineExtras(ctx.p).map((x) => {
      const el = clone('tpl-topping');
      const input = $('input', el);
      input.name = 'extras';
      input.value = x.id;
      input.checked = ctx.extras.has(x.id);
      slot(el, 'label').textContent = x.label;
      slot(el, 'price').textContent = plusMoney(x.price);
      return el;
    });
    byId('product-extras-list').replaceChildren(...nodes);
  }

  function updateNotesCount() {
    byId('product-notes-count').textContent = String(byId('product-notes').value.length);
  }

  function fillProduct() {
    const ctx = state.product;
    const { p } = ctx;
    const purchasable = isPurchasable(p);

    byId('product-name').textContent = p.name;
    byId('bc-product').textContent = p.name;
    byId('product-badges').replaceChildren(statusBadge(p), ...p.tags.map((t) => clone(`tpl-tag-${t}`)));
    byId('product-desc').textContent = p.desc;
    byId('product-ingredients').textContent = p.ingredients || 'Por confirmar con el restaurante.';

    const pizzaLike = isPizzaLike(p);
    byId('product-pizza-options').hidden = !pizzaLike;
    if (pizzaLike) {
      $$('input[name="estilo"]').forEach((r) => { r.checked = r.value === ctx.style; });
      $$('input[name="tamano"]').forEach((r) => { r.checked = r.value === ctx.size; });
      const showToppings = purchasable || p.type === 'arma';
      byId('fs-toppings').hidden = !showToppings;
      if (showToppings) renderToppingChoices();
      else {
        byId('toppings-standard').replaceChildren();
        byId('toppings-premium').replaceChildren();
      }
    }

    const showVariants = purchasable && Boolean(p.variants);
    byId('product-variants').hidden = !showVariants;
    if (showVariants) renderVariantChoices(); else byId('product-variants-list').replaceChildren();

    const showExtras = purchasable && onlineExtras(p).length > 0;
    byId('product-extras').hidden = !showExtras;
    if (showExtras) renderExtraChoices(); else byId('product-extras-list').replaceChildren();

    byId('product-notes-field').hidden = !purchasable;
    byId('product-notes').value = ctx.notes;
    byId('product-notes').placeholder = ['bebidas', 'cafe'].includes(p.category)
      ? 'Por ejemplo: sin hielo, con poca azúcar'
      : 'Por ejemplo: bien dorada, sin cebolla';
    updateNotesCount();

    const buybar = byId('product-buybar');
    buybar.hidden = !(purchasable || p.type === 'arma');
    byId('product-stepper').hidden = !purchasable;
    byId('product-qty').value = String(ctx.qty);
    $('.buybar__label', buybar).textContent = p.type === 'arma' ? 'Toppings seleccionados' : 'Total de esta línea';

    const submit = byId('product-submit');
    submit.hidden = !purchasable;
    submit.textContent = ctx.editId ? 'Guardar cambios' : 'Agregar al carrito';

    if (ctx.editId) setBackLink('Volver al carrito', '#carrito');
    else setBackLink('Volver al menú', '#menu');

    renderAvailability();
    updateProductView();
  }

  function updateProductView() {
    const ctx = state.product;
    if (!ctx) return;
    const { p } = ctx;
    const purchasable = isPurchasable(p);

    if (isPizzaLike(p)) {
      const st = STYLES[ctx.style];
      SIZES.forEach((size) => {
        $(`[data-size-cm="${size}"]`).textContent = `${st.sizes[size]} cm`;
        $(`[data-size-price="${size}"]`).textContent = p.type === 'arma' ? 'Por confirmar' : money(p.prices[size]);
        byId(`size-dot-${size}`).style.setProperty('--cm', String(st.sizes[size]));
      });
      byId('bake-badge').hidden = ctx.style !== 'CH';
      byId('price-standard').textContent = `${plusMoney(D.TOPPING_PRICES.estandar[ctx.size])} c/u`;
      byId('price-premium').textContent = `${plusMoney(D.TOPPING_PRICES.premium[ctx.size])} c/u`;
      $$('#fs-toppings input[name="toppings"]').forEach((input) => {
        const chip = input.closest('.check-chip');
        slot(chip, 'price').textContent = plusMoney(D.TOPPING_PRICES[input.dataset.tier][ctx.size]);
      });
    }

    const cat = p.type === 'arma' ? 'arma' : categoryId(p, ctx.style);
    byId('product-category').textContent = p.type === 'arma' ? CAT_LABEL.arma : categoryText(p, ctx.style);
    byId('bc-category').textContent = CAT_LABEL[cat];
    byId('bc-category').href = `#menu?cat=${cat}`;

    const base = byId('product-base-price');
    if (p.type === 'arma') base.textContent = 'Por confirmar';
    else if (isPizza(p)) base.textContent = money(p.prices[ctx.size]);
    else if (p.variants && purchasable) base.textContent = money(variantFor(p, ctx.variant).price);
    else if (p.variants) base.textContent = `Desde ${money(Math.min(...p.variants.map((v) => v.price)))}`;
    else base.textContent = p.priceNote ? `${money(p.price)} (${p.priceNote.toLowerCase()})` : money(p.price);

    const media = byId('product-media');
    const src = photoFor(p, ctx.style);
    if (media.dataset.src !== (src || 'fallback')) {
      const alt = isPizzaLike(p) ? `${p.name}, estilo ${STYLES[ctx.style].label}` : p.name;
      media.replaceChildren(mediaNode(p, ctx.style, alt, { eager: true }));
      media.dataset.src = src || 'fallback';
    }
    const sharedPhoto = isPizzaLike(p) && p.photos && p.photos.CH && p.photos.CH === p.photos.NY;
    byId('product-media-caption').textContent = !isPizzaLike(p) || !src ? ''
      : sharedPhoto ? 'Fotografía de referencia: la presentación cambia según el estilo.'
      : `Fotografía del estilo ${STYLES[ctx.style].label}`;

    const cfg = { id: p.id, size: ctx.size, variant: ctx.variant, toppings: [...ctx.toppings], extras: [...ctx.extras] };
    if (purchasable) {
      const unit = unitPrice(cfg);
      byId('product-total').textContent = money(unit * ctx.qty);
      byId('product-unit').textContent = `${money(unit)} c/u`;
    } else if (p.type === 'arma') {
      byId('product-total').textContent = money(unitPrice(cfg));
      byId('product-unit').textContent = 'Más el precio base por confirmar';
    }

    $('#product-stepper [data-step="-1"]').disabled = ctx.qty <= 1;
    $('#product-stepper [data-step="1"]').disabled = ctx.qty >= MAX_QTY;
  }

  function replaceProductUrl() {
    const ctx = state.product;
    if (!ctx || !isPizzaLike(ctx.p)) return;
    window.history.replaceState(null, '', productHref(ctx.p.id, ctx.style, ctx.size, ctx.editId));
  }

  function setProductQty(value) {
    const ctx = state.product;
    if (!ctx) return;
    ctx.qty = clamp(Number.isFinite(value) ? value : 1, 1, MAX_QTY);
    byId('product-qty').value = String(ctx.qty);
    updateProductView();
  }

  function handleProductSubmit(e) {
    e.preventDefault();
    const ctx = state.product;
    if (!ctx) return;
    const { p } = ctx;
    if (!isPurchasable(p) || state.orderMode === 'consultar') return;

    const line = {
      lineId: ctx.editId || uid(),
      id: p.id,
      style: isPizza(p) ? ctx.style : null,
      size: isPizza(p) ? ctx.size : null,
      variant: p.variants ? variantFor(p, ctx.variant).id : null,
      toppings: isPizza(p) ? sortToppings(ctx.toppings) : [],
      extras: onlineExtras(p).filter((x) => ctx.extras.has(x.id)).map((x) => x.id),
      notes: ctx.notes.trim().slice(0, 200),
      qty: ctx.qty
    };

    if (ctx.editId) {
      const index = state.cart.findIndex((l) => l.lineId === ctx.editId);
      /* Si el cambio la deja igual a otra línea, se suman en una sola */
      const twin = state.cart.find((l) => l.lineId !== ctx.editId && lineKey(l) === lineKey(line));
      if (twin) {
        twin.qty = clamp(twin.qty + line.qty, 1, MAX_QTY);
        if (index > -1) state.cart.splice(index, 1);
      } else if (index > -1) {
        state.cart[index] = line;
      } else {
        state.cart.push(line);
      }
      persist();
      updateCartBadge(false);
      toast('Cambios guardados', { link: false });
      navigate('#carrito');
      return;
    }

    addLine(line);
    toast('Agregado al carrito');
  }

  function bindProduct() {
    const form = byId('product-form');

    form.addEventListener('change', (e) => {
      const ctx = state.product;
      if (!ctx) return;
      const t = e.target;
      if (t.name === 'estilo') {
        ctx.style = t.value;
        replaceProductUrl();
      } else if (t.name === 'tamano') {
        ctx.size = t.value;
        replaceProductUrl();
      } else if (t.name === 'toppings') {
        if (t.checked) ctx.toppings.add(t.value); else ctx.toppings.delete(t.value);
      } else if (t.name === 'variante') {
        ctx.variant = t.value;
      } else if (t.name === 'extras') {
        if (t.checked) ctx.extras.add(t.value); else ctx.extras.delete(t.value);
      } else if (t.id === 'product-qty') {
        setProductQty(parseInt(t.value, 10));
        return;
      } else {
        return;
      }
      updateProductView();
    });

    byId('product-notes').addEventListener('input', (e) => {
      if (state.product) state.product.notes = e.target.value;
      updateNotesCount();
    });

    byId('product-qty').addEventListener('input', (e) => {
      const n = parseInt(e.target.value, 10);
      if (Number.isFinite(n) && n >= 1 && state.product) {
        state.product.qty = clamp(n, 1, MAX_QTY);
        updateProductView();
      }
    });

    byId('product-stepper').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-step]');
      if (!btn || !state.product) return;
      setProductQty(state.product.qty + Number(btn.dataset.step));
    });

    form.addEventListener('submit', handleProductSubmit);
  }

  /* ===============================================================
     10. P04 · Carrito
     =============================================================== */
  let undoTimer = 0;

  function renderCartLine(line) {
    const p = PRODUCTS.get(line.id);
    const li = clone('tpl-cart-line');
    li.dataset.lineId = line.lineId;
    slot(li, 'thumb').append(mediaNode(p, line.style, ''));
    slot(li, 'name').textContent = p.name;
    slot(li, 'variant').textContent = variantText(line);
    slot(li, 'extras').textContent = extrasText(line);
    slot(li, 'notes').textContent = line.notes ? `Nota: ${line.notes}` : '';
    const unit = unitPrice(line);
    slot(li, 'unit').textContent = `${money(unit)} c/u`;
    slot(li, 'qty').textContent = String(line.qty);
    slot(li, 'total').textContent = money(unit * line.qty);

    const dec = $('[data-action="dec"]', li);
    const inc = $('[data-action="inc"]', li);
    dec.disabled = line.qty <= 1;
    inc.disabled = line.qty >= MAX_QTY;
    dec.setAttribute('aria-label', `Disminuir cantidad de ${p.name}`);
    inc.setAttribute('aria-label', `Aumentar cantidad de ${p.name}`);
    $('[data-action="edit"]', li).setAttribute('aria-label', `Editar ${p.name}`);
    $('[data-action="remove"]', li).setAttribute('aria-label', `Eliminar ${p.name} del carrito`);
    return li;
  }

  function renderCrossSell() {
    const cards = D.CROSS_SELL.map((id) => {
      const p = PRODUCTS.get(id);
      const el = clone('tpl-crosssell');
      slot(el, 'media').append(mediaNode(p, null, ''));
      slot(el, 'name').textContent = p.name;
      slot(el, 'price').textContent = money(p.price);
      const add = slot(el, 'add');
      add.dataset.add = p.id;
      add.setAttribute('aria-label', `Agregar ${p.name} al carrito`);
      return el;
    });
    byId('cross-sell').replaceChildren(...cards);
  }

  function renderCartSummary() {
    $$('input[name="cart-modalidad"]').forEach((r) => { r.checked = r.value === state.fulfillment; });
    const subtotal = cartSubtotal();
    const delivery = state.fulfillment === 'entrega';
    byId('summary-subtotal').textContent = money(subtotal);
    byId('summary-shipping').textContent = delivery ? 'Por confirmar' : money(0);
    byId('summary-total').textContent = money(subtotal);
    byId('summary-note').textContent = delivery
      ? `El costo de envío${state.deliveryCp ? ` al C.P. ${state.deliveryCp}` : ''} se confirmará con el restaurante y no está incluido en el total provisional.`
      : 'Recoger en HomeSlice no tiene costo de envío.';
  }

  function renderCart() {
    const hasItems = state.cart.length > 0;
    byId('cart-layout').hidden = !hasItems;
    byId('cart-empty').hidden = hasItems;
    byId('cart-lines').replaceChildren(...state.cart.map(renderCartLine));
    if (hasItems) {
      renderCrossSell();
      renderCartSummary();
    }
  }

  function focusLineControl(lineId, action) {
    const li = $(`.cart-line[data-line-id="${lineId}"]`);
    if (!li) return;
    let target = $(`[data-action="${action}"]`, li);
    if (target && target.disabled) target = $(`[data-action="${action === 'inc' ? 'dec' : 'inc'}"]`, li);
    if (target) target.focus();
  }

  function hideUndo() {
    window.clearTimeout(undoTimer);
    byId('undo-banner').hidden = true;
    state.lastRemoved = null;
  }

  function scheduleUndoHide() {
    window.clearTimeout(undoTimer);
    undoTimer = window.setTimeout(() => {
      if (byId('undo-banner').contains(document.activeElement)) scheduleUndoHide();
      else hideUndo();
    }, 10000);
  }

  function removeLine(lineId) {
    const index = state.cart.findIndex((l) => l.lineId === lineId);
    if (index === -1) return;
    const [line] = state.cart.splice(index, 1);
    state.lastRemoved = { line, index };
    persist();
    updateCartBadge(false);
    renderCart();
    byId('undo-text').textContent = `Eliminaste ${PRODUCTS.get(line.id).name} del carrito.`;
    byId('undo-banner').hidden = false;
    byId('undo-btn').focus();
    scheduleUndoHide();
  }

  function undoRemove() {
    const removed = state.lastRemoved;
    if (!removed) return;
    state.cart.splice(Math.min(removed.index, state.cart.length), 0, removed.line);
    persist();
    updateCartBadge(false);
    hideUndo();
    renderCart();
    focusLineControl(removed.line.lineId, 'edit');
  }

  function bindCart() {
    byId('cart-lines').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      const li = e.target.closest('.cart-line');
      if (!btn || !li) return;
      const line = state.cart.find((l) => l.lineId === li.dataset.lineId);
      if (!line) return;
      const action = btn.dataset.action;

      if (action === 'inc' || action === 'dec') {
        line.qty = clamp(line.qty + (action === 'inc' ? 1 : -1), 1, MAX_QTY);
        persist();
        updateCartBadge(false);
        renderCart();
        focusLineControl(line.lineId, action);
      } else if (action === 'edit') {
        navigate(productHref(line.id, line.style, line.size, line.lineId));
      } else if (action === 'remove') {
        removeLine(line.lineId);
      }
    });

    byId('undo-btn').addEventListener('click', undoRemove);

    $$('input[name="cart-modalidad"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        setFulfillment(radio.value);
        renderCartSummary();
      });
    });
  }

  /* ===============================================================
     11. Validación de formularios (checkout, reservación, evento)
     =============================================================== */
  const val = (id) => byId(id).value.trim();

  function setFieldError(errId, message, inputs) {
    const err = byId(errId);
    if (message) {
      err.textContent = message;
      err.hidden = false;
      inputs.forEach((i) => i.setAttribute('aria-invalid', 'true'));
    } else {
      err.textContent = '';
      err.hidden = true;
      inputs.forEach((i) => i.removeAttribute('aria-invalid'));
    }
  }

  function renderErrorSummary(boxId, listId, errors) {
    const box = byId(boxId);
    const list = byId(listId);
    if (!errors.length) {
      box.hidden = true;
      list.replaceChildren();
      return;
    }
    list.replaceChildren(...errors.map((err) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${err.target.id}`;
      a.dataset.focus = err.target.id;
      a.textContent = err.message;
      li.append(a);
      return li;
    }));
    box.hidden = false;
  }

  function runRules(rules, boxId, listId) {
    const errors = [];
    rules.forEach((rule) => {
      const inputs = rule.inputs();
      const active = rule.when ? rule.when() : true;
      const message = active ? rule.check() : '';
      setFieldError(rule.err, message, inputs);
      if (message) errors.push({ message, target: rule.focus ? rule.focus() : inputs[0] });
    });
    renderErrorSummary(boxId, listId, errors);
    return errors;
  }

  function focusField(id) {
    const el = byId(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - scrollOffset() - 48;
    scrollToY(Math.max(0, y), false);
    el.focus({ preventScroll: true });
  }

  function showErrorSummary(boxId) {
    const box = byId(boxId);
    scrollToElement(box, false);
    box.focus({ preventScroll: true });
  }

  function clearFormErrors(form) {
    $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
    $$('.field-error', form).forEach((el) => { el.textContent = ''; el.hidden = true; });
    $$('.error-summary', form).forEach((el) => { el.hidden = true; });
    $$('.error-summary__list', form).forEach((el) => el.replaceChildren());
  }

  const nameRule = (id, err, message) => ({
    err, inputs: () => [byId(id)], check: () => (val(id).length >= 2 ? '' : message)
  });
  const phoneRule = (id, err) => ({
    err,
    inputs: () => [byId(id)],
    check: () => {
      const d = digitsOnly(val(id));
      if (!d) return 'Escribe tu teléfono.';
      return d.length === 10 ? '' : 'El teléfono debe tener 10 dígitos.';
    }
  });
  const emailRule = (id, err) => ({
    err,
    inputs: () => [byId(id)],
    check: () => {
      const v = val(id);
      if (!v) return 'Escribe tu correo electrónico.';
      return EMAIL_RE.test(v) ? '' : 'Escribe un correo válido, por ejemplo nombre@correo.com.';
    }
  });
  const dateRule = (id, err) => ({
    err,
    inputs: () => [byId(id)],
    check: () => {
      const v = val(id);
      if (!v) return 'Elige una fecha.';
      if (!ISO_DATE_RE.test(v)) return 'Escribe una fecha válida.';
      return v >= todayISO() ? '' : 'Elige una fecha a partir de hoy.';
    }
  });
  const timeRule = (id, err) => ({
    err,
    inputs: () => [byId(id)],
    check: () => {
      const select = byId(id);
      if (!select.value) return 'Elige una hora.';
      const option = select.selectedOptions[0];
      return option && option.disabled ? 'Elige un horario dentro del horario de servicio.' : '';
    }
  });

  /* ===============================================================
     12. P05 · Checkout simulado
     =============================================================== */
  const isDelivery = () => state.fulfillment === 'entrega';
  const payRadios = () => $$('input[name="pago"]');

  const CHECKOUT_RULES = [
    { err: 'err-calle', inputs: () => [byId('co-calle')], when: isDelivery, check: () => (val('co-calle').length >= 2 ? '' : 'Escribe la calle de entrega.') },
    { err: 'err-num-ext', inputs: () => [byId('co-num-ext')], when: isDelivery, check: () => (val('co-num-ext') ? '' : 'Escribe el número exterior.') },
    { err: 'err-colonia', inputs: () => [byId('co-colonia')], when: isDelivery, check: () => (val('co-colonia').length >= 2 ? '' : 'Escribe la colonia.') },
    {
      err: 'err-cp',
      inputs: () => [byId('co-cp')],
      when: isDelivery,
      check: () => {
        const v = val('co-cp');
        if (!v) return 'Escribe el código postal.';
        return /^\d{5}$/.test(v) ? '' : 'El código postal debe tener 5 dígitos.';
      }
    },
    nameRule('co-nombre', 'err-nombre', 'Escribe tu nombre.'),
    phoneRule('co-telefono', 'err-telefono'),
    emailRule('co-correo', 'err-correo'),
    {
      err: 'err-pago',
      inputs: payRadios,
      focus: () => payRadios().find((r) => !r.disabled),
      check: () => (payRadios().some((r) => r.checked && !r.disabled) ? '' : 'Elige un método de pago.')
    },
    {
      err: 'err-revision',
      inputs: () => [byId('co-revision')],
      check: () => (byId('co-revision').checked ? '' : 'Confirma que revisaste los datos de tu pedido de demostración.')
    }
  ];

  const validateCheckout = () => runRules(CHECKOUT_RULES, 'checkout-errors', 'checkout-errors-list');

  function miniLine(snapshot) {
    const li = clone('tpl-mini-line');
    slot(li, 'qty').textContent = `${snapshot.qty}×`;
    slot(li, 'name').textContent = snapshot.name;
    slot(li, 'variant').textContent = snapshot.details;
    slot(li, 'total').textContent = money(snapshot.total);
    return li;
  }

  function syncCheckoutMode() {
    const f = state.fulfillment;
    $$('input[name="modalidad"]').forEach((r) => { r.checked = r.value === f; });
    byId('pickup-info').hidden = f !== 'recoger';
    byId('delivery-fields').hidden = f !== 'entrega';
    payRadios().forEach((r) => {
      const row = r.closest('[data-pay-mode]');
      const disabled = Boolean(row) && row.dataset.payMode !== f;
      r.disabled = disabled;
      if (disabled && r.checked) r.checked = false;
    });
    byId('checkout-shipping').textContent = f === 'entrega' ? 'Por confirmar' : money(0);
  }

  function renderCheckout() {
    if (state.orderMode === 'consultar') setOrderMode(state.fulfillment);
    syncCheckoutMode();
    const cp = byId('co-cp');
    if (!cp.value && state.deliveryCp) cp.value = state.deliveryCp;
    byId('checkout-lines').replaceChildren(...state.cart.map((l) => miniLine(snapshotLine(l))));
    const subtotal = cartSubtotal();
    byId('checkout-subtotal').textContent = money(subtotal);
    byId('checkout-total').textContent = money(subtotal);
    byId('checkout-bake-note').hidden = !cartHasDeepDish();
    if (state.forms.checkout) validateCheckout();
  }

  function placeOrder() {
    const f = state.fulfillment;
    const payment = payRadios().find((r) => r.checked);
    const order = {
      id: D.DEMO.orderId,
      createdAt: new Date().toISOString(),
      fulfillment: f,
      contact: {
        nombre: val('co-nombre'),
        telefono: digitsOnly(val('co-telefono')),
        correo: val('co-correo')
      },
      address: f === 'entrega' ? {
        calle: val('co-calle'),
        numExt: val('co-num-ext'),
        numInt: val('co-num-int'),
        colonia: val('co-colonia'),
        cp: val('co-cp'),
        referencias: val('co-referencias')
      } : null,
      payment: payment ? payment.value : 'tarjeta',
      lines: state.cart.map(snapshotLine),
      subtotal: cartSubtotal(),
      deepDish: cartHasDeepDish()
    };
    state.lastOrder = order;
    state.cart = [];
    state.forms.checkout = false;
    if (order.address) state.deliveryCp = order.address.cp;
    persist();
    updateCartBadge(false);
    byId('co-revision').checked = false;
    navigate('#confirmacion');
  }

  function bindCheckout() {
    const form = byId('checkout-form');

    $$('input[name="modalidad"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        setFulfillment(radio.value);
        syncCheckoutMode();
        if (state.forms.checkout) validateCheckout();
      });
    });

    const revalidate = () => { if (state.forms.checkout) validateCheckout(); };
    form.addEventListener('input', revalidate);
    form.addEventListener('change', revalidate);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!state.cart.length) {
        navigate('#carrito');
        return;
      }
      state.forms.checkout = true;
      const errors = validateCheckout();
      if (errors.length) {
        showErrorSummary('checkout-errors');
        return;
      }
      placeOrder();
    });
  }

  /* ===============================================================
     13. P06 · Confirmación y comprobante
     =============================================================== */
  function formatAddress(a) {
    let text = `${a.calle} ${a.numExt}`;
    if (a.numInt) text += `, int. ${a.numInt}`;
    text += `, Col. ${a.colonia}, C.P. ${a.cp}`;
    if (a.referencias) text += `. Referencias: ${a.referencias}`;
    return text;
  }

  function renderConfirmation() {
    const o = state.lastOrder;
    byId('confirm-content').hidden = !o;
    byId('confirm-empty').hidden = Boolean(o);
    if (!o) return;

    const delivery = o.fulfillment === 'entrega';
    byId('receipt-id').textContent = `Pedido #${o.id} (ejemplo)`;
    byId('receipt-date').textContent = dateTimeFmt.format(new Date(o.createdAt));
    byId('receipt-mode').textContent = delivery ? 'Entrega a domicilio' : 'Recoger en HomeSlice';
    byId('receipt-contact').textContent = `${o.contact.nombre} · ${formatPhone(o.contact.telefono)}`;
    $('dt', byId('receipt-address-row')).textContent = delivery ? 'Entregar en' : 'Recoger en';
    byId('receipt-address').textContent = delivery ? formatAddress(o.address) : D.RESTAURANT.address;
    byId('receipt-payment').textContent = PAYMENT_LABELS[o.payment] || PAYMENT_LABELS.tarjeta;
    byId('receipt-lines').replaceChildren(...o.lines.map(miniLine));
    byId('receipt-subtotal').textContent = money(o.subtotal);
    byId('receipt-shipping').textContent = delivery ? 'Por confirmar' : money(0);
    byId('receipt-total').textContent = delivery ? `${money(o.subtotal)} + envío` : money(o.subtotal);
    byId('receipt-bake-note').hidden = !o.deepDish;
  }

  function resetAfterOrder() {
    state.cart = [];
    state.lastOrder = null;
    state.forms.checkout = false;
    const form = byId('checkout-form');
    form.reset();
    clearFormErrors(form);
    persist();
    updateCartBadge(false);
    navigate('#inicio');
  }

  /* ===============================================================
     14. P07 · Reservaciones y eventos privados
     =============================================================== */
  /** Deshabilita horarios fuera de servicio y, si la fecha es hoy, los que ya pasaron. */
  function updateTimeSlots(dateId, selectId) {
    const iso = byId(dateId).value;
    const select = byId(selectId);
    let close = null;
    let earliest = null;
    if (ISO_DATE_RE.test(iso)) {
      close = toMinutes(D.RESTAURANT.hours.close[parseISODate(iso).getDay()]);
      if (iso === todayISO()) {
        const now = new Date();
        earliest = now.getHours() * 60 + now.getMinutes() + 30;
      }
    }
    Array.from(select.options).forEach((option) => {
      if (!option.value) return;
      const m = toMinutes(option.value);
      option.disabled = (close !== null && m >= close) || (earliest !== null && m < earliest);
    });
    const selected = select.selectedOptions[0];
    if (selected && selected.disabled) select.value = '';
  }

  function prepareReservations() {
    const min = todayISO();
    byId('res-fecha').min = min;
    byId('ev-fecha').min = min;
    updateTimeSlots('res-fecha', 'res-hora');
    updateTimeSlots('ev-fecha', 'ev-hora');
  }

  const RESERVA_RULES = [
    dateRule('res-fecha', 'err-res-fecha'),
    timeRule('res-hora', 'err-res-hora'),
    {
      err: 'err-res-personas',
      inputs: () => [byId('res-personas')],
      check: () => {
        const n = Number(val('res-personas'));
        return n >= 1 && n <= D.DEMO.maxPartySize ? '' : 'En línea puedes reservar para 1 a 6 personas.';
      }
    },
    nameRule('res-nombre', 'err-res-nombre', 'Escribe tu nombre.'),
    phoneRule('res-telefono', 'err-res-telefono'),
    emailRule('res-correo', 'err-res-correo')
  ];

  const EVENTO_RULES = [
    {
      err: 'err-ev-personas',
      inputs: () => [byId('ev-personas')],
      check: () => {
        const raw = val('ev-personas');
        const n = Number(raw);
        if (!raw || !Number.isInteger(n)) return 'Escribe el número de personas.';
        if (n < D.DEMO.minEventSize) return 'Para eventos privados el mínimo es de 20 personas.';
        if (n > D.DEMO.maxEventSize) return `Para más de ${D.DEMO.maxEventSize} personas, llámanos al ${D.RESTAURANT.phone}.`;
        return '';
      }
    },
    {
      err: 'err-ev-tipo',
      inputs: () => [byId('ev-tipo')],
      check: () => (val('ev-tipo') ? '' : 'Elige el tipo de evento.')
    },
    dateRule('ev-fecha', 'err-ev-fecha'),
    timeRule('ev-hora', 'err-ev-hora'),
    nameRule('ev-nombre', 'err-ev-nombre', 'Escribe el nombre de contacto.'),
    phoneRule('ev-telefono', 'err-ev-telefono'),
    emailRule('ev-correo', 'err-ev-correo')
  ];

  function fillResultRows(listId, rows) {
    byId(listId).replaceChildren(...rows.filter(Boolean).map(([term, value]) => {
      const row = clone('tpl-result-row');
      slot(row, 'term').textContent = term;
      slot(row, 'value').textContent = value;
      return row;
    }));
  }

  function showResult(formId, resultId) {
    byId(formId).hidden = true;
    const result = byId(resultId);
    result.hidden = false;
    scrollToElement(result, false);
    result.focus({ preventScroll: true });
  }

  function resetRequestForm(formId, resultId, key, firstFieldId) {
    const form = byId(formId);
    form.reset();
    clearFormErrors(form);
    state.forms[key] = false;
    byId(resultId).hidden = true;
    form.hidden = false;
    prepareReservations();
    byId(firstFieldId).focus();
  }

  function bindReservations() {
    const reservaForm = byId('reserva-form');
    const eventoForm = byId('evento-form');

    byId('res-fecha').addEventListener('change', () => updateTimeSlots('res-fecha', 'res-hora'));
    byId('ev-fecha').addEventListener('change', () => updateTimeSlots('ev-fecha', 'ev-hora'));

    const live = (form, key, rules, boxId, listId) => {
      const run = () => { if (state.forms[key]) runRules(rules, boxId, listId); };
      form.addEventListener('input', run);
      form.addEventListener('change', run);
    };
    live(reservaForm, 'reserva', RESERVA_RULES, 'reserva-errors', 'reserva-errors-list');
    live(eventoForm, 'evento', EVENTO_RULES, 'evento-errors', 'evento-errors-list');

    reservaForm.addEventListener('submit', (e) => {
      e.preventDefault();
      updateTimeSlots('res-fecha', 'res-hora');
      state.forms.reserva = true;
      const errors = runRules(RESERVA_RULES, 'reserva-errors', 'reserva-errors-list');
      if (errors.length) {
        showErrorSummary('reserva-errors');
        return;
      }
      const record = {
        fecha: val('res-fecha'),
        hora: val('res-hora'),
        personas: Number(val('res-personas')),
        nombre: val('res-nombre'),
        telefono: digitsOnly(val('res-telefono')),
        correo: val('res-correo'),
        comentarios: val('res-comentarios'),
        createdAt: new Date().toISOString()
      };
      state.reservations = [...state.reservations, record].slice(-20);
      persist();
      fillResultRows('reserva-result-list', [
        ['Fecha', formatDate(record.fecha)],
        ['Hora', `${record.hora} h`],
        ['Personas', plural(record.personas, 'persona', 'personas')],
        ['A nombre de', record.nombre],
        ['Teléfono', formatPhone(record.telefono)],
        ['Correo', record.correo],
        record.comentarios ? ['Comentarios', record.comentarios] : null
      ]);
      state.forms.reserva = false;
      showResult('reserva-form', 'reserva-result');
    });

    eventoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      updateTimeSlots('ev-fecha', 'ev-hora');
      state.forms.evento = true;
      const errors = runRules(EVENTO_RULES, 'evento-errors', 'evento-errors-list');
      if (errors.length) {
        showErrorSummary('evento-errors');
        return;
      }
      const record = {
        personas: Number(val('ev-personas')),
        tipo: val('ev-tipo'),
        fecha: val('ev-fecha'),
        hora: val('ev-hora'),
        nombre: val('ev-nombre'),
        telefono: digitsOnly(val('ev-telefono')),
        correo: val('ev-correo'),
        comentarios: val('ev-comentarios'),
        createdAt: new Date().toISOString()
      };
      state.events = [...state.events, record].slice(-20);
      persist();
      byId('evento-result-title').textContent = `Solicitud de cotización #${D.DEMO.eventId} (ejemplo)`;
      fillResultRows('evento-result-list', [
        ['Personas', plural(record.personas, 'persona', 'personas')],
        ['Tipo de evento', record.tipo],
        ['Fecha', formatDate(record.fecha)],
        ['Hora de inicio', `${record.hora} h`],
        ['Contacto', record.nombre],
        ['Teléfono', formatPhone(record.telefono)],
        ['Correo', record.correo],
        record.comentarios ? ['Comentarios', record.comentarios] : null
      ]);
      state.forms.evento = false;
      showResult('evento-form', 'evento-result');
    });

    byId('reserva-again').addEventListener('click', () => resetRequestForm('reserva-form', 'reserva-result', 'reserva', 'res-fecha'));
    byId('evento-again').addEventListener('click', () => resetRequestForm('evento-form', 'evento-result', 'evento', 'ev-personas'));
  }

  /** Barra de anclas: marca la sección visible. */
  function updateJumpCurrent(forced) {
    if (state.route !== 'reservaciones') return;
    const ids = ['mesa', 'experiencias', 'eventos-privados'];
    let current = forced || 'mesa';
    if (!forced) {
      const offset = scrollOffset() + 24;
      ids.forEach((id) => { if (byId(id).getBoundingClientRect().top - offset <= 0) current = id; });
      const doc = document.documentElement;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) current = 'eventos-privados';
    }
    $$('.jump-bar__link').forEach((a) => {
      if (a.dataset.jump === current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  /* ===============================================================
     15. Modales, cajón móvil y acciones globales
     =============================================================== */
  function closeDrawer() {
    const drawer = byId('mobile-nav');
    if (drawer.open) drawer.close();
  }

  function openDialog(id) {
    const dialog = byId(id);
    if (!dialog || dialog.open) return;
    $$('dialog[open]').forEach((d) => d.close());
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    if (id === 'mobile-nav') byId('nav-toggle').setAttribute('aria-expanded', 'true');
  }

  function clearDemoData() {
    state.cart = [];
    state.lastOrder = null;
    state.reservations = [];
    state.events = [];
    state.deliveryCp = '';
    state.menu = { cat: 'todos', q: '', attrs: [] };
    state.forms = { checkout: false, reserva: false, evento: false };
    hideUndo();
    ['checkout-form', 'reserva-form', 'evento-form'].forEach((id) => {
      const form = byId(id);
      form.reset();
      clearFormErrors(form);
      form.hidden = false;
    });
    byId('reserva-result').hidden = true;
    byId('evento-result').hidden = true;
    byId('cp-input').value = '';
    byId('cp-result').textContent = '';
    setOrderMode('recoger');
    updateCartBadge(false);
    handleRoute({ quiet: true });
    /* Al final: los pasos anteriores vuelven a guardar el estado vacío */
    storage.clear();
    toast('Borramos los datos de la demostración guardados en este navegador.', { link: false });
  }

  /** Sustituye por «Fotografía pendiente» cualquier imagen de producto que no cargue. */
  function applyImageFallback(img) {
    if (!(img instanceof HTMLImageElement) || img.classList.contains('brand__logo') || img.dataset.fallback) return;
    if (!img.closest('.frame')) return;
    img.dataset.fallback = '1';
    img.replaceWith(clone('tpl-photo-fallback'));
  }

  function bindGlobal() {
    window.addEventListener('hashchange', () => handleRoute());

    document.addEventListener('error', (e) => applyImageFallback(e.target), true);

    document.addEventListener('click', (e) => {
      const opener = e.target.closest('[data-modal-open]');
      if (opener) {
        e.preventDefault();
        openDialog(opener.dataset.modalOpen);
        return;
      }

      const dismiss = e.target.closest('[data-modal-dismiss]');
      if (dismiss) {
        const dialog = dismiss.closest('dialog');
        if (dialog && dialog.open) dialog.close();
      }

      const add = e.target.closest('[data-add]');
      if (add) {
        addSimple(add.dataset.add);
        return;
      }

      const clear = e.target.closest('[data-action="clear-demo-data"]');
      if (clear) {
        clearDemoData();
        return;
      }

      /* Clic en el fondo de un <dialog> abierto: cerrar */
      if (e.target instanceof HTMLDialogElement && e.target.open) {
        const r = e.target.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!inside) e.target.close();
        return;
      }

      const link = e.target.closest('a[href^="#"]');
      if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (link.dataset.focus) {
        e.preventDefault();
        focusField(link.dataset.focus);
        return;
      }
      /* Un enlace al hash actual no dispara «hashchange»: se vuelve a procesar (p. ej. anclas) */
      if (link.getAttribute('href') === window.location.hash) {
        e.preventDefault();
        handleRoute();
      }
    });

    byId('mobile-nav').addEventListener('close', () => {
      byId('nav-toggle').setAttribute('aria-expanded', 'false');
    });

    $('.skip-link').addEventListener('click', (e) => {
      e.preventDefault();
      const main = byId('main');
      main.focus({ preventScroll: true });
      const screen = $(`.screen[data-screen="${state.route}"]`);
      if (screen) scrollToElement(screen, false);
    });

    byId('confirm-home').addEventListener('click', resetAfterOrder);

    /* Teléfonos y códigos postales: se aceptan espacios o guiones al escribir o pegar
       («55 1234-5678») y se conservan solo los dígitos. Se quita maxlength para que el
       navegador no recorte la entrada antes de limpiarla. */
    [['co-telefono', 10], ['res-telefono', 10], ['ev-telefono', 10], ['cp-input', 5], ['co-cp', 5]].forEach(([id, max]) => {
      const input = byId(id);
      input.removeAttribute('maxlength');
      input.addEventListener('input', () => {
        const clean = digitsOnly(input.value).slice(0, max);
        if (clean !== input.value) input.value = clean;
      });
    });

    byId('cart-count').addEventListener('animationend', (e) => e.currentTarget.classList.remove('is-bumped'));

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking || state.route !== 'reservaciones') return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        updateJumpCurrent();
      });
    }, { passive: true });
  }

  /* ===============================================================
     16. Arranque
     =============================================================== */
  function ensureIds() {
    payRadios().forEach((r) => { if (!r.id) r.id = `pago-${r.value}`; });
  }

  function hydrateStatic() {
    $$('.brand__logo').forEach((img) => {
      if (img.getAttribute('src') !== D.ASSETS.logo) img.src = assetUrl(D.ASSETS.logo);
    });
    /* Imágenes estáticas que fallaron antes de que este script se ejecutara */
    $$('.frame img').forEach((img) => {
      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) applyImageFallback(img);
    });
  }

  function init() {
    loadState();
    ensureIds();
    hydrateStatic();
    setOrderMode(state.orderMode);
    updateCartBadge(false);
    bindGlobal();
    bindMenu();
    bindProduct();
    bindCart();
    bindCheckout();
    bindReservations();
    prepareReservations();
    handleRoute({ initial: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* =================================================================
   Efectos del inicio (P01)
   · Entrada del hero, sello y cinta ligados al scroll, inclinación 3D,
     botones magnéticos, paralaje y laboratorio de pizza interactivo.
   · Sin reproducción automática en bucle: todo responde al scroll,
     al cursor o a un toque. Con «reducir movimiento» no se anima nada.
   ================================================================= */
(() => {
  'use strict';

  const D = window.HS_DATA;
  const home = document.getElementById('screen-inicio');
  if (!D || !home) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const byId = (id) => document.getElementById(id);
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const root = document.documentElement;
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fineQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  const motionOn = () => !reduceQuery.matches;
  const canHover = () => motionOn() && fineQuery.matches;
  const isHome = () => document.body.dataset.route === 'inicio';
  const money = (n) => `$${new Intl.NumberFormat('es-MX').format(n)} MXN`;
  const listFmt = new Intl.ListFormat('es', { style: 'long', type: 'conjunction' });

  /* ---------- Movimiento permitido ---------- */
  function syncMotion() {
    root.classList.toggle('fx', motionOn());
    if (!motionOn()) {
      $$('[data-fx-parallax]').forEach((el) => el.style.removeProperty('--py'));
      $$('[data-fx-marquee]').forEach((el) => { el.style.transform = ''; });
      const spin = byId('pizza-lab-spin');
      if (spin) spin.removeAttribute('transform');
      const ring = $('.hero__badge-ring');
      if (ring) ring.style.removeProperty('--spin');
    }
  }
  syncMotion();
  if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', () => { syncMotion(); update(); });

  /* ---------- 1. Abierto ahora (hora de la Ciudad de México) ---------- */
  const toMin = (hhmm) => {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  };

  function mexicoCityNow() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Mexico_City', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type).value;
    const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const hour = Number(get('hour')) % 24;
    return { day: days[get('weekday')], minutes: hour * 60 + Number(get('minute')) };
  }

  function renderOpenStatus() {
    const el = byId('hero-status');
    if (!el) return;
    const { day, minutes } = mexicoCityNow();
    const hours = D.RESTAURANT.hours;
    const open = toMin(hours.open);
    const close = toMin(hours.close[day]);
    const isOpen = minutes >= open && minutes < close;
    let label;
    let detail;
    if (isOpen) {
      label = 'Abierto ahora';
      detail = `cierra a las ${hours.close[day]}`;
    } else if (minutes < open) {
      label = 'Cerrado';
      detail = `abre hoy a las ${hours.open}`;
    } else {
      label = 'Cerrado';
      detail = `abre mañana a las ${hours.open}`;
    }
    const dot = document.createElement('span');
    dot.className = 'hero__status-dot';
    dot.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    const strong = document.createElement('strong');
    strong.textContent = label;
    text.append(strong, ` · ${detail}`);
    el.replaceChildren(dot, text);
    el.classList.toggle('is-open', isOpen);
    el.hidden = false;

    /* Día de hoy en las tablas de horario (lun–jue, vie–sáb, dom) */
    const rowIndex = day === 0 ? 2 : day <= 4 ? 0 : 1;
    $$('.hours-table tbody').forEach((tbody) => {
      $$('tr', tbody).forEach((tr, i) => {
        tr.classList.toggle('is-today', i === rowIndex);
        const th = $('th', tr);
        let tag = $('.hours-today', th);
        if (i === rowIndex && !tag) {
          tag = document.createElement('span');
          tag.className = 'hours-today';
          tag.textContent = 'Hoy';
          th.append(tag);
        } else if (i !== rowIndex && tag) {
          tag.remove();
        }
      });
    });
  }

  /* ---------- 2. Entrada del hero ---------- */
  function splitHeadline() {
    const h1 = byId('hero-title');
    if (!h1 || h1.dataset.split) return;
    const words = h1.textContent.trim().split(/\s+/);
    h1.textContent = '';
    words.forEach((word, i) => {
      const outer = document.createElement('span');
      outer.className = 'hero__word';
      const inner = document.createElement('span');
      inner.textContent = word;
      inner.style.setProperty('--i', String(i));
      outer.append(inner);
      h1.append(outer);
      if (i < words.length - 1) h1.append(' ');
    });
    h1.dataset.split = '1';
  }

  function playIntro() {
    const hero = $('.hero', home);
    if (!hero || !motionOn() || !isHome()) return;
    hero.classList.add('fx-intro');
    window.setTimeout(() => hero.classList.remove('fx-intro'), 2400);
  }

  /* ---------- 3. Inclinación 3D, foco de luz y botones magnéticos ---------- */
  function bindTilt(el, target, max, withSheen) {
    if (!el || !target) return;
    el.addEventListener('pointermove', (e) => {
      if (!canHover()) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      target.style.setProperty('--ry', `${(px * max * 2).toFixed(2)}deg`);
      target.style.setProperty('--rx', `${(-py * max * 2).toFixed(2)}deg`);
      if (withSheen) {
        el.style.setProperty('--sx', `${((px + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty('--sy', `${((py + 0.5) * 100).toFixed(1)}%`);
        el.classList.add('is-tilting');
      }
    });
    el.addEventListener('pointerleave', () => {
      target.style.removeProperty('--rx');
      target.style.removeProperty('--ry');
      el.classList.remove('is-tilting');
    });
  }

  function bindPointerEffects() {
    const heroMedia = byId('hero-media');
    bindTilt(heroMedia, heroMedia && $('.frame--hero', heroMedia), 5, true);
    $$('.style-card', home).forEach((card) => bindTilt(card, card, 3, false));

    $$('.hero__ctas .btn', home).forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        if (!canHover()) return;
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--mgx', `${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px`);
        btn.style.setProperty('--mgy', `${((e.clientY - r.top - r.height / 2) * 0.32).toFixed(1)}px`);
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.removeProperty('--mgx');
        btn.style.removeProperty('--mgy');
      });
    });

    $$('.category-card', home).forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (!canHover()) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ---------- 4. Conteo de opciones por categoría ---------- */
  function renderCategoryCounts() {
    const products = D.PRODUCTS;
    const pizzas = products.filter((p) => p.type === 'pizza').length;
    const toppings = D.TOPPINGS.estandar.length + D.TOPPINGS.premium.length;
    const byCategory = (cat) => products.filter((p) => p.category === cat).length;
    $$('.category-card', home).forEach((card) => {
      const href = card.getAttribute('href') || '';
      const cat = href.includes('id=ARMA') ? 'arma' : new URLSearchParams(href.split('?')[1] || '').get('cat');
      let text = '';
      if (cat === 'deep-dish' || cat === 'new-york') text = `${pizzas} pizzas`;
      else if (cat === 'arma') text = `${toppings} toppings`;
      else if (cat) text = `${byCategory(cat)} opciones`;
      if (!text || $('.category-card__count', card)) return;
      const tag = document.createElement('span');
      tag.className = 'category-card__count';
      tag.textContent = text;
      $('.category-card__body', card).append(tag);
    });
  }

  /* ---------- 5. Diámetros que crecen al aparecer ---------- */
  function observeSizeScales() {
    const scales = $$('.size-scale', home);
    let i = 0;
    scales.forEach((scale) => $$('.size-scale__disc', scale).forEach((disc) => disc.style.setProperty('--i', String(i++))));
    if (!('IntersectionObserver' in window)) {
      scales.forEach((s) => s.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        scales.forEach((s) => s.classList.add('is-in'));
        io.disconnect();
      });
    }, { threshold: 0.35 });
    scales.forEach((s) => io.observe(s));
  }

  /* ---------- 6. Experiencias: la foto sigue a la fila activa ---------- */
  function bindExperienceSwap() {
    const stack = byId('exp-stack');
    if (!stack) return;
    const items = $$('.exp-list__item[data-exp]', home);
    const activate = (li) => {
      $$('.exp-stack__img', stack).forEach((img) => img.classList.toggle('is-active', img.dataset.exp === li.dataset.exp));
      items.forEach((x) => x.classList.toggle('is-active', x === li));
    };
    items.forEach((li) => {
      li.addEventListener('pointerenter', () => activate(li));
      li.addEventListener('focusin', () => activate(li));
    });
  }

  /* ---------- 7. Laboratorio de pizza ---------- */
  const LAB = {
    pepperoni: { count: 9, seed: 11 },
    champinones: { count: 7, seed: 23 },
    'aceitunas-negras': { count: 9, seed: 37 },
    jalapeno: { count: 8, seed: 41 },
    albahaca: { count: 6, seed: 53 },
    pina: { count: 7, seed: 67 }
  };

  const el = (tag, attrs, parent) => {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
    if (parent) parent.append(node);
    return node;
  };

  const SHAPES = {
    pepperoni(g) {
      el('circle', { r: 17, fill: '#A3201A' }, g);
      el('circle', { r: 16, fill: 'none', stroke: '#7E150F', 'stroke-width': 2 }, g);
      [[-6, -4], [5, 3], [-2, 8], [7, -7]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 2.2, fill: '#6B110B', opacity: 0.55 }, g));
      el('ellipse', { cx: -5, cy: -8, rx: 6, ry: 3, fill: '#FFFFFF', opacity: 0.18 }, g);
    },
    champinones(g) {
      el('path', { d: 'M-15 3 C-15 -13 15 -13 15 3 Z', fill: '#D8C3A0', stroke: '#8B6E4C', 'stroke-width': 1.5 }, g);
      el('rect', { x: -5, y: 1, width: 10, height: 12, rx: 3, fill: '#EADBC0', stroke: '#8B6E4C', 'stroke-width': 1.2 }, g);
      el('path', { d: 'M-12 3 H12', stroke: '#8B6E4C', 'stroke-width': 1.2 }, g);
    },
    'aceitunas-negras'(g) {
      el('circle', { r: 8.5, fill: '#2B2522' }, g);
      el('circle', { r: 3.8, fill: '#B3311E' }, g);
      el('circle', { cx: -3, cy: -4, r: 1.8, fill: '#FFFFFF', opacity: 0.25 }, g);
    },
    jalapeno(g) {
      el('circle', { r: 10.5, fill: '#3E8B2C', stroke: '#2C6B1F', 'stroke-width': 1.2 }, g);
      el('circle', { r: 7, fill: '#BFDB8E' }, g);
      [[0, -3], [2.7, 1.6], [-2.7, 1.6]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 1.4, fill: '#F5EDC8' }, g));
    },
    albahaca(g) {
      el('path', { d: 'M0 -17 C12 -9 12 9 0 17 C-12 9 -12 -9 0 -17 Z', fill: '#2F7D32' }, g);
      el('path', { d: 'M0 -14 V14', stroke: '#1E5B21', 'stroke-width': 1.4 }, g);
      el('path', { d: 'M-5 -8 C-2 -10 0 -10 2 -9', stroke: '#6FB46F', 'stroke-width': 1.2, fill: 'none', opacity: 0.6 }, g);
    },
    pina(g) {
      el('path', { d: 'M-11 9 L0 -13 L11 9 Q0 14 -11 9 Z', fill: '#F6C443', stroke: '#DA9F1C', 'stroke-width': 1.3 }, g);
      el('path', { d: 'M-5 4 L0 -6 L5 4', stroke: '#E8AE2A', 'stroke-width': 1.1, fill: 'none' }, g);
    }
  };

  /* Posiciones fijas y sin encimarse, generadas con una semilla por ingrediente */
  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function layoutPieces() {
    const placed = [];
    const layout = {};
    Object.entries(LAB).forEach(([id, cfg]) => {
      const rand = seeded(cfg.seed);
      layout[id] = [];
      let tries = 0;
      while (layout[id].length < cfg.count && tries < 4000) {
        tries += 1;
        const angle = rand() * Math.PI * 2;
        const radius = Math.sqrt(rand()) * 122;
        const x = 200 + Math.cos(angle) * radius;
        const y = 200 + Math.sin(angle) * radius;
        const minDist = tries > 2500 ? 18 : 27;
        if (placed.every(([px, py]) => Math.hypot(px - x, py - y) >= minDist)) {
          placed.push([x, y]);
          layout[id].push({ x, y, rot: Math.round(rand() * 360) });
        }
      }
    });
    return layout;
  }

  function bindPizzaLab() {
    const controls = byId('pizza-lab-controls');
    const layer = byId('pizza-lab-toppings');
    const total = byId('pizza-lab-total');
    const reset = byId('pizza-lab-reset');
    const cta = byId('pizza-lab-cta');
    const stage = $('.pizza-lab__stage', home);
    if (!controls || !layer || !total || !cta) return;

    const layout = layoutPieces();
    const active = new Set();
    const names = {};
    D.TOPPINGS.estandar.concat(D.TOPPINGS.premium).forEach((t) => { names[t.id] = t.name; });
    const price = (id) => {
      const tier = D.TOPPINGS.premium.some((t) => t.id === id) ? 'premium' : 'estandar';
      return D.TOPPING_PRICES[tier].chica;
    };

    function addPieces(id) {
      layout[id].forEach((pos, i) => {
        const g = el('g', { class: 'pz-piece is-new', 'data-topping': id, transform: `translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)}) rotate(${pos.rot})` }, layer);
        g.style.setProperty('--d', `${i * 45}ms`);
        const body = el('g', { class: 'pz-piece__body' }, g);
        SHAPES[id](body);
      });
    }

    function removePieces(id) {
      $$(`.pz-piece[data-topping="${id}"]`, layer).forEach((g) => {
        g.classList.remove('is-new');
        g.classList.add('is-out');
        window.setTimeout(() => g.remove(), motionOn() ? 200 : 0);
      });
    }

    function renderSummary() {
      const ids = Object.keys(LAB).filter((id) => active.has(id));
      if (!ids.length) {
        total.textContent = 'Elige tus toppings favoritos';
      } else {
        const sum = ids.reduce((acc, id) => acc + price(id), 0);
        total.textContent = `${money(sum)} en toppings · pizza chica`;
      }
      reset.hidden = ids.length === 0;
      cta.href = ids.length ? `#producto?id=ARMA&toppings=${ids.join(',')}` : '#producto?id=ARMA';
      const list = listFmt.format(ids.map((id, i) => (i ? names[id].toLowerCase() : names[id])));
      cta.setAttribute('aria-label', ids.length ? `Arma tu pizza con ${list}` : 'Arma tu pizza');
    }

    function bump() {
      if (!stage || !motionOn()) return;
      stage.classList.remove('is-bump');
      void stage.offsetWidth;
      stage.classList.add('is-bump');
    }

    controls.addEventListener('click', (e) => {
      const chip = e.target.closest('.lab-chip');
      if (!chip) return;
      const id = chip.dataset.topping;
      if (active.has(id)) {
        active.delete(id);
        removePieces(id);
        chip.setAttribute('aria-pressed', 'false');
      } else {
        active.add(id);
        addPieces(id);
        chip.setAttribute('aria-pressed', 'true');
        window.setTimeout(bump, 420);
      }
      renderSummary();
    });

    reset.addEventListener('click', () => {
      [...active].forEach((id) => removePieces(id));
      active.clear();
      $$('.lab-chip', controls).forEach((chip) => chip.setAttribute('aria-pressed', 'false'));
      renderSummary();
      $('.lab-chip', controls).focus();
    });

    if (stage) stage.addEventListener('animationend', () => stage.classList.remove('is-bump'));
    controls.hidden = false;
    renderSummary();
  }

  /* ---------- 8. Cinta, sello, pizza y paralaje ligados al scroll ---------- */
  const marquees = $$('[data-fx-marquee]', home).map((row) => ({ row, dir: Number(row.dataset.fxMarquee) || 1, width: 0 }));
  let marqueeReady = false;

  function setupMarquees() {
    if (marqueeReady || !isHome()) return;
    marquees.forEach((m) => {
      const track = $('.marquee__track', m.row);
      m.row.querySelectorAll('.marquee__track[data-clone]').forEach((c) => c.remove());
      m.width = track.getBoundingClientRect().width;
      if (!m.width) return;
      const copies = Math.ceil((window.innerWidth * 2) / m.width) + 1;
      for (let i = 0; i < copies; i += 1) {
        const clone = track.cloneNode(true);
        clone.dataset.clone = '1';
        m.row.append(clone);
      }
    });
    marqueeReady = marquees.every((m) => m.width > 0);
  }

  const badgeRing = $('.hero__badge-ring', home);
  const pizzaSpin = byId('pizza-lab-spin');
  const parallaxGroups = $$('#philosophy-media', home);
  let ticking = false;

  function update() {
    ticking = false;
    const y = window.scrollY;
    const header = byId('site-header');
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (!isHome() || !motionOn()) return;

    setupMarquees();
    marquees.forEach((m) => {
      if (!m.width) return;
      const offset = (y * 0.55) % m.width;
      const x = m.dir < 0 ? -offset : offset - m.width;
      m.row.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    });

    if (badgeRing) badgeRing.style.setProperty('--spin', `${(y * 0.22).toFixed(1)}deg`);
    if (pizzaSpin) pizzaSpin.setAttribute('transform', `rotate(${(y * 0.06).toFixed(1)} 200 200)`);

    parallaxGroups.forEach((group) => {
      const r = group.getBoundingClientRect();
      if (r.bottom < -300 || r.top > window.innerHeight + 300) return;
      const distance = r.top + r.height / 2 - window.innerHeight / 2;
      $$('[data-fx-parallax]', group).forEach((node) => {
        node.style.setProperty('--py', `${(-distance * Number(node.dataset.fxParallax)).toFixed(1)}px`);
      });
    });
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  /* ---------- Arranque ---------- */
  function init() {
    renderOpenStatus();
    window.setInterval(renderOpenStatus, 60000);
    splitHeadline();
    playIntro();
    renderCategoryCounts();
    bindPointerEffects();
    observeSizeScales();
    bindExperienceSwap();
    bindPizzaLab();

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', () => { marqueeReady = false; requestUpdate(); });
    window.addEventListener('hashchange', () => window.requestAnimationFrame(requestUpdate));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { marqueeReady = false; requestUpdate(); });
    requestUpdate();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
