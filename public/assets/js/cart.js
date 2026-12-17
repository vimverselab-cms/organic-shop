/* ============================================================
   MOUBAN — bag (cart) engine
   Lines are keyed by product id + weight, or combo id.
   Everything persists in localStorage under CONFIG.storageKeys.cart.
   Exposes window.Cart for the page scripts.
   ============================================================ */

(function () {
  "use strict";

  const KEY = CONFIG.storageKeys.cart;
  const MAX_QTY = 20;
  const listeners = new Set();
  let items = load();
  let drawer, overlay, toastHost, lastFocus = null;

  /* ---------- storage ---------------------------------------- */
  function readStore() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function writeStore() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, items }));
    } catch (err) {
      /* file:// or private mode — the bag still works for this visit */
    }
  }

  function load() {
    const data = readStore();
    const list = Array.isArray(data) ? data : data && Array.isArray(data.items) ? data.items : [];
    return list
      .filter((line) => line && line.id && line.weight && (line.type === "combo" || line.type === "product"))
      .map((line) => ({
        key: line.key || keyFor(line.type, line.id, line.weight),
        type: line.type,
        id: line.id,
        weight: line.weight,
        qty: Math.min(MAX_QTY, Math.max(1, Number(line.qty) || 1)),
      }))
      .filter((line) => (line.type === "combo" ? !!getCombo(line.id) : !!getProduct(line.id)));
  }

  /* ---------- helpers ---------------------------------------- */
  function keyFor(type, id, weight) {
    return type === "combo" ? `combo:${id}` : `product:${id}:${weight}`;
  }

  function lineData(line) {
    if (line.type === "combo") {
      const combo = getCombo(line.id);
      if (!combo) return null;
      return {
        name: combo.name,
        nameBn: combo.nameBn,
        meta: `Combo · ${combo.items.length} jars`,
        price: combo.price,
        oldPrice: combo.oldPrice,
        image: combo.image,
        href: "/#combos",
      };
    }
    const product = getProduct(line.id);
    if (!product) return null;
    const variant = variantOf(product, line.weight);
    return {
      name: product.name,
      nameBn: product.nameBn,
      meta: `Weight · ${line.weight}`,
      price: variant.price,
      oldPrice: variant.oldPrice,
      image: product.images[0],
      href: `/product?id=${encodeURIComponent(product.id)}`,
    };
  }

  function count() {
    return items.reduce((sum, line) => sum + line.qty, 0);
  }

  function subtotal() {
    return items.reduce((sum, line) => {
      const data = lineData(line);
      return sum + (data ? data.price * line.qty : 0);
    }, 0);
  }

  function emit() {
    const detail = { items: items.map((i) => ({ ...i })), count: count(), subtotal: subtotal() };
    listeners.forEach((fn) => {
      try { fn(detail); } catch (err) { /* one bad listener must not break the bag */ }
    });
    window.dispatchEvent(new CustomEvent("cart:change", { detail }));
    renderBadge();
    renderDrawer();
  }

  /* ---------- bag mutations ---------------------------------- */
  function add(item, qty, options) {
    const opts = options || {};
    if (!item || !item.id) return;
    const type = item.type === "combo" ? "combo" : "product";
    if (type === "combo" && !getCombo(item.id)) return;
    if (type === "product" && !getProduct(item.id)) return;

    const weight = type === "combo" ? "set" : item.weight;
    if (type === "product" && !getProduct(item.id).variants.some((v) => v.weight === weight)) return;

    const key = keyFor(type, item.id, weight);
    const existing = items.find((line) => line.key === key);
    if (existing) {
      existing.qty = Math.min(MAX_QTY, existing.qty + Math.max(1, Number(qty) || 1));
    } else {
      items.push({ key, type, id: item.id, weight, qty: Math.min(MAX_QTY, Math.max(1, Number(qty) || 1)) });
    }
    writeStore();
    emit();
    bumpBadge();
    if (!opts.silent) {
      const data = lineData({ type, id: item.id, weight });
      showToast(`${data ? data.name : "Item"} added to your bag`, {
        action: "View bag",
        onAction: open,
      });
    }
  }

  function setQty(key, qty) {
    const line = items.find((i) => i.key === key);
    if (!line) return;
    const next = Math.max(0, Math.min(MAX_QTY, Number(qty) || 0));
    if (next === 0) return remove(key);
    line.qty = next;
    writeStore();
    emit();
  }

  function remove(key) {
    const before = items.length;
    items = items.filter((line) => line.key !== key);
    if (items.length === before) return;
    writeStore();
    emit();
    showToast("Removed from your bag");
  }

  function clear() {
    items = [];
    writeStore();
    emit();
  }

  function lines() {
    return items.map((line) => ({ ...line, data: lineData(line) })).filter((line) => line.data);
  }

  /* ---------- header badge ----------------------------------- */
  function renderBadge() {
    const total = count();
    document.querySelectorAll("[data-bag-count]").forEach((el) => {
      el.textContent = String(total);
      el.hidden = total === 0;
      el.setAttribute("aria-label", `${total} item${total === 1 ? "" : "s"} in bag`);
    });
    document.querySelectorAll("[data-open-bag]").forEach((btn) => {
      btn.setAttribute("aria-label", total ? `Open bag, ${total} item${total === 1 ? "" : "s"}` : "Open bag, empty");
    });
  }

  function bumpBadge() {
    document.querySelectorAll("[data-bag-count]").forEach((el) => {
      el.classList.remove("is-bumped");
      void el.offsetWidth;
      el.classList.add("is-bumped");
    });
  }

  /* ---------- drawer ----------------------------------------- */
  function buildDrawer() {
    overlay = document.createElement("div");
    overlay.className = "drawer-overlay";
    overlay.setAttribute("data-drawer-overlay", "");
    overlay.hidden = true;

    drawer = document.createElement("aside");
    drawer.className = "drawer";
    drawer.id = "bag-drawer";
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-labelledby", "bag-title");
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML = `
      <div class="drawer-head">
        <h2 id="bag-title">Your bag <span class="dh-count" data-drawer-count>0 items</span></h2>
        <button class="icon-btn" data-close-bag aria-label="Close bag">
          <i data-lucide="x"></i>
        </button>
      </div>
      <div class="drawer-body" data-drawer-body></div>
      <div class="drawer-foot" data-drawer-foot></div>`;

    document.body.append(overlay, drawer);
    overlay.addEventListener("click", close);
    drawer.querySelector("[data-close-bag]").addEventListener("click", close);
    drawer.addEventListener("click", onDrawerClick);
    drawer.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const focusables = Array.from(drawer.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'))
        .filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) close();
    });
  }

  function open(event) {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    if (!drawer) buildDrawer();
    lastFocus = document.activeElement;
    overlay.hidden = false;
    requestAnimationFrame(() => {
      overlay.classList.add("is-open");
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      document.body.classList.add("no-scroll");
    });
    renderDrawer();
    const closeBtn = drawer.querySelector("[data-close-bag]");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function close() {
    if (!drawer) return;
    overlay.classList.remove("is-open");
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    setTimeout(() => { if (overlay) overlay.hidden = true; }, 450);
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
  }

  function onDrawerClick(event) {
    const add = event.target.closest("[data-drawer-plus]");
    const sub = event.target.closest("[data-drawer-minus]");
    const del = event.target.closest("[data-drawer-remove]");
    if (add) setQty(add.dataset.key, Number(add.dataset.qty) + 1);
    if (sub) setQty(sub.dataset.key, Number(sub.dataset.qty) - 1);
    if (del) remove(del.dataset.key);
  }

  function renderDrawer() {
    if (!drawer) return;
    const body = drawer.querySelector("[data-drawer-body]");
    const foot = drawer.querySelector("[data-drawer-foot]");
    const badge = drawer.querySelector("[data-drawer-count]");
    const rows = lines();
    if (badge) badge.textContent = `${count()} item${count() === 1 ? "" : "s"}`;

    if (!rows.length) {
      body.innerHTML = `
        <div class="drawer-empty">
          <span class="de-icon"><i data-lucide="shopping-bag"></i></span>
          <h3>Your bag is empty</h3>
          <p>Start with a jar of honey or a kitchen combo — delivery is calculated at checkout.</p>
          <a class="btn btn-primary btn-sm" href="/#shop">Browse the pantry</a>
        </div>`;
      foot.innerHTML = "";
      refreshIcons(drawer);
      return;
    }

    body.innerHTML = rows.map((line) => {
      const d = line.data;
      return `
        <div class="cart-line">
          <a href="${d.href}" aria-label="${escapeAttr(d.name)}"><img src="${d.image}" alt="${escapeAttr(d.name)}" width="72" height="78" loading="lazy"></a>
          <div>
            <div class="cl-top">
              <div>
                <a class="cl-name" href="${d.href}">${d.name}</a>
                <div class="cl-meta">${line.type === "combo" ? d.meta : `Weight · ${line.weight}`}</div>
              </div>
              <button class="cl-remove" data-drawer-remove data-key="${line.key}" aria-label="Remove ${escapeAttr(d.name)}">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
            <div class="cl-bottom">
              <div class="stepper">
                <button data-drawer-minus data-key="${line.key}" data-qty="${line.qty}" aria-label="Decrease quantity" ${line.qty <= 1 ? "disabled" : ""}><i data-lucide="minus"></i></button>
                <span class="qty" aria-label="Quantity">${line.qty}</span>
                <button data-drawer-plus data-key="${line.key}" data-qty="${line.qty}" aria-label="Increase quantity" ${line.qty >= MAX_QTY ? "disabled" : ""}><i data-lucide="plus"></i></button>
              </div>
              <span class="cart-price">${money(d.price * line.qty)}</span>
            </div>
          </div>
        </div>`;
    }).join("");

    foot.innerHTML = `
      <div class="df-row"><span>Subtotal</span><span class="df-total">${money(subtotal())}</span></div>
      <p class="df-note">Delivery is added at checkout — inside Dhaka ${money(CONFIG.delivery.insideDhaka)}, outside ${money(CONFIG.delivery.outsideDhaka)}.</p>
      <a class="btn btn-primary btn-block" href="/checkout">Checkout <i data-lucide="arrow-right"></i></a>
      <button class="btn btn-ghost btn-block" data-continue-bag style="margin-top:.45rem">Continue shopping</button>`;
    foot.querySelector("[data-continue-bag]").addEventListener("click", close);
    refreshIcons(drawer);
  }

  /* ---------- toasts ----------------------------------------- */
  function ensureToastHost() {
    if (!toastHost) {
      toastHost = document.createElement("div");
      toastHost.id = "toast-host";
      toastHost.setAttribute("aria-live", "polite");
      toastHost.setAttribute("aria-atomic", "false");
      document.body.appendChild(toastHost);
    }
    return toastHost;
  }

  function showToast(message, options) {
    const opts = options || {};
    const host = ensureToastHost();
    const el = document.createElement("div");
    el.className = "toast" + (opts.kind === "wa" ? " is-wa" : "");
    el.innerHTML = `
      <i data-lucide="${opts.icon || (opts.kind === "wa" ? "message-circle" : "check-circle")}"></i>
      <span>${message}</span>`;
    if (opts.action) {
      const btn = document.createElement("button");
      btn.className = "t-action";
      btn.type = "button";
      btn.textContent = opts.action;
      btn.addEventListener("click", () => {
        dismiss();
        if (typeof opts.onAction === "function") opts.onAction();
      });
      el.appendChild(btn);
    }
    host.appendChild(el);
    refreshIcons(el);
    requestAnimationFrame(() => el.classList.add("is-in"));
    const timer = setTimeout(dismiss, opts.duration || 4200);
    function dismiss() {
      clearTimeout(timer);
      el.classList.remove("is-in");
      el.classList.add("is-out");
      setTimeout(() => el.remove(), 400);
    }
    return dismiss;
  }

  /* ---------- fly to bag ------------------------------------- */
  function flyToBag(source) {
    if (!source) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bag = document.querySelector("[data-open-bag]");
    const img = source.tagName === "IMG" ? source : source.querySelector("img");
    if (!bag || !img) return;
    const from = img.getBoundingClientRect();
    const to = bag.getBoundingClientRect();
    if (!from.width || !to.width) return;
    const clone = document.createElement("img");
    clone.src = img.currentSrc || img.src;
    clone.alt = "";
    clone.className = "fly-clone";
    clone.style.left = `${from.left}px`;
    clone.style.top = `${from.top}px`;
    clone.style.width = `${Math.min(from.width, 90)}px`;
    clone.style.height = `${Math.min(from.height, 90)}px`;
    document.body.appendChild(clone);
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    requestAnimationFrame(() => {
      clone.style.transform = `translate(${dx}px, ${dy}px) scale(.18) rotate(6deg)`;
      clone.style.opacity = "0.2";
    });
    setTimeout(() => clone.remove(), 760);
  }

  /* ---------- utilities -------------------------------------- */
  function refreshIcons(root) {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons({ root: root || document });
    }
  }

  function escapeAttr(value) {
    return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  function bindOpeners() {
    document.querySelectorAll("[data-open-bag]").forEach((btn) => {
      if (btn.dataset.bagBound) return;
      btn.dataset.bagBound = "1";
      btn.addEventListener("click", open);
    });
  }

  window.addEventListener("storage", (event) => {
    if (event.key !== KEY) return;
    items = load();
    emit();
  });

  document.addEventListener("DOMContentLoaded", () => {
    bindOpeners();
    renderBadge();
    if (document.querySelector("[data-open-bag]")) buildDrawer();
  });

  window.Cart = {
    add,
    remove,
    setQty,
    clear,
    open,
    close,
    count,
    subtotal,
    lines,
    showToast,
    flyToBag,
    onChange(fn) { listeners.add(fn); fn({ items: items.map((i) => ({ ...i })), count: count(), subtotal: subtotal() }); return () => listeners.delete(fn); },
  };
})();
