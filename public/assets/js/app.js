/* ============================================================
   MOUBAN — shared UI + landing page behaviour
   Runs on every page. Landing-only blocks check for their
   containers first, so the same file is safe everywhere.
   ============================================================ */

(function () {
  "use strict";

  const has = (sel) => !!document.querySelector(sel);
  const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = () => window.matchMedia("(pointer: fine)").matches;

  window.waLink = function waLink(message) {
    return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message || CONFIG.messages.greeting)}`;
  };

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  /* ------------------------------------------------------------
     1. Config hydration — visible brand, contacts, policies
     ------------------------------------------------------------ */
  function hydrateConfig() {
    document.querySelectorAll("[data-brand]").forEach((el) => (el.textContent = CONFIG.brandName));
    document.querySelectorAll("[data-brand-bn]").forEach((el) => (el.textContent = CONFIG.brandNameBn));
    document.querySelectorAll("[data-tagline]").forEach((el) => (el.textContent = CONFIG.tagline));
    document.querySelectorAll("[data-since]").forEach((el) => (el.textContent = CONFIG.since));
    document.querySelectorAll("[data-email]").forEach((el) => {
      el.textContent = CONFIG.email;
      if (el.tagName === "A") el.href = `mailto:${CONFIG.email}`;
    });
    document.querySelectorAll("[data-phone]").forEach((el) => {
      el.textContent = CONFIG.phoneDisplay;
      if (el.tagName === "A") el.href = `tel:+${CONFIG.whatsappNumber}`;
    });
    document.querySelectorAll("[data-address]").forEach((el) => (el.textContent = CONFIG.address));
    document.querySelectorAll("[data-hours]").forEach((el) => (el.textContent = CONFIG.hours));
    document.querySelectorAll("[data-map-note]").forEach((el) => (el.textContent = CONFIG.mapNote));
    document.querySelectorAll("[data-delivery-in]").forEach((el) => (el.textContent = money(CONFIG.delivery.insideDhaka)));
    document.querySelectorAll("[data-delivery-out]").forEach((el) => (el.textContent = money(CONFIG.delivery.outsideDhaka)));
    document.querySelectorAll("[data-wa-number]").forEach((el) => (el.textContent = `+${CONFIG.whatsappNumber}`));
    document.querySelectorAll("[data-policy-date]").forEach((el) => (el.textContent = CONFIG.policyUpdated));
    document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = String(new Date().getFullYear())));

    document.querySelectorAll("[data-social]").forEach((a) => {
      const key = a.dataset.social;
      if (CONFIG.socials[key]) {
        a.href = CONFIG.socials[key];
        a.target = "_blank";
        a.rel = "noopener";
      }
    });

    document.querySelectorAll("[data-wa-link]").forEach((a) => {
      a.href = waLink(a.dataset.waMsg || CONFIG.messages.greeting);
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  /* ------------------------------------------------------------
     2. Header, mobile menu, search, bubble, back-to-top
     ------------------------------------------------------------ */
  const NAV_ITEMS = [
    { label: "Shop", href: "/#shop", hint: "The full pantry" },
    { label: "Honey", href: "/?cat=Honey#shop", hint: "Raw & single-source" },
    { label: "Ghee & Oil", href: "/?cat=Ghee%20%26%20Oil#shop", hint: "Slow-simmered, cold-pressed" },
    { label: "Dates & Nuts", href: "/?cat=Dates%20%26%20Nuts#shop", hint: "Hand-sorted" },
    { label: "Combos", href: "/#combos", hint: "Save on sets" },
    { label: "Our Story", href: "/#story", hint: "Farm to home" },
  ];

  let menuOpen = false;
  let searchOpen = false;
  let menuEl, searchEl, lastMenuFocus, lastSearchFocus;

  function lockScroll() {
    document.body.classList.add("no-scroll");
  }
  function unlockScroll() {
    if (!menuOpen && !searchOpen && !document.querySelector(".drawer.is-open")) {
      document.body.classList.remove("no-scroll");
    }
  }

  /* ------------------------------------------------------------
     2a. Light / dark theme — shared by every page
     ------------------------------------------------------------ */
  const THEME_KEY = CONFIG.storageKeys.theme;
  const THEME_META = { light: "#FBF5E9", dark: "#101D16" };

  function currentTheme() {
    return document.documentElement.classList.contains("dark") ? "dark" : "light";
  }

  function applyTheme(theme, animate) {
    const dark = theme === "dark";
    if (animate && !reduceMotion()) {
      document.documentElement.classList.add("is-theme-fading");
      clearTimeout(applyTheme._timer);
      applyTheme._timer = setTimeout(() => {
        document.documentElement.classList.remove("is-theme-fading");
      }, 320);
    }
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    try { localStorage.setItem(THEME_KEY, theme); } catch (err) { /* private mode */ }
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute("content", THEME_META[theme]);
    });
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(dark));
      const label = dark ? "Switch to light theme" : "Switch to dark theme";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    });
    document.querySelectorAll("[data-theme-state]").forEach((el) => {
      el.textContent = dark ? "Dark" : "Light";
    });
  }

  function initTheme() {
    applyTheme(currentTheme(), false);
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      if (btn.dataset.themeBound) return;
      btn.dataset.themeBound = "1";
      btn.addEventListener("click", () => {
        applyTheme(currentTheme() === "dark" ? "light" : "dark", true);
      });
    });
  }

  const themeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  if (typeof themeQuery.addEventListener === "function") {
    themeQuery.addEventListener("change", (event) => {
      let saved = null;
      try { saved = localStorage.getItem(THEME_KEY); } catch (err) { saved = null; }
      if (!saved) applyTheme(event.matches ? "dark" : "light", false);
    });
  }

  function themeToggleMarkup() {
    return `
      <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark theme" aria-pressed="false" title="Switch to dark theme">
        <span class="tt-icons" aria-hidden="true">
          <svg class="tt-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          <svg class="tt-moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>
        </span>
      </button>`;
  }

  function buildMenu() {
    menuEl = document.createElement("div");
    menuEl.className = "mobile-menu";
    menuEl.id = "mobile-menu";
    menuEl.setAttribute("role", "dialog");
    menuEl.setAttribute("aria-modal", "true");
    menuEl.setAttribute("aria-label", "Menu");
    menuEl.innerHTML = `
      <div class="mm-top">
        <a class="brand" href="/" aria-label="${esc(CONFIG.brandName)} home">
          <span class="brand-mark"><i data-lucide="leaf"></i></span>
          <span class="brand-type">
            <span class="brand-name">${esc(CONFIG.brandName)}</span>
            <span class="brand-sub">${esc(CONFIG.brandNameBn)} · pure pantry</span>
          </span>
        </a>
        <button class="icon-btn" data-close-menu aria-label="Close menu"><i data-lucide="x"></i></button>
      </div>
      <nav aria-label="Mobile">
        ${NAV_ITEMS.map((item) => `<a href="${item.href}">${item.label}<span>${item.hint}</span></a>`).join("")}
      </nav>
      <div class="mm-foot">
        <div class="mm-theme">
          <span>
            <span class="mm-theme-label">Appearance</span>
            <span class="mm-theme-hint">Currently <span data-theme-state>Light</span> · saved on this device</span>
          </span>
          ${themeToggleMarkup()}
        </div>
        <a href="${waLink(CONFIG.messages.greeting)}" target="_blank" rel="noopener">Order on WhatsApp · +${esc(CONFIG.whatsappNumber)}</a>
        <span>${esc(CONFIG.hours)}</span>
        <div class="socials">
          <a href="${esc(CONFIG.socials.facebook)}" target="_blank" rel="noopener" aria-label="Facebook" data-social="facebook"><i data-lucide="facebook"></i></a>
          <a href="${esc(CONFIG.socials.instagram)}" target="_blank" rel="noopener" aria-label="Instagram" data-social="instagram"><i data-lucide="instagram"></i></a>
          <a href="${esc(CONFIG.socials.youtube)}" target="_blank" rel="noopener" aria-label="YouTube" data-social="youtube"><i data-lucide="youtube"></i></a>
        </div>
      </div>`;
    document.body.appendChild(menuEl);
    initTheme();
    menuEl.querySelector("[data-close-menu]").addEventListener("click", closeMenu);
    menuEl.querySelectorAll("nav a").forEach((a) => a.addEventListener("click", closeMenu));
    menuEl.addEventListener("keydown", trapTab);
  }

  function openMenu(event) {
    if (event) event.preventDefault();
    if (!menuEl) buildMenu();
    lastMenuFocus = document.activeElement;
    refreshIcons();
    menuOpen = true;
    menuEl.classList.add("is-open");
    lockScroll();
    const btn = document.querySelector("[data-open-menu]");
    if (btn) btn.setAttribute("aria-expanded", "true");
    const first = menuEl.querySelector("a, button");
    if (first) first.focus({ preventScroll: true });
  }

  function closeMenu() {
    if (!menuEl) return;
    menuOpen = false;
    menuEl.classList.remove("is-open");
    unlockScroll();
    const btn = document.querySelector("[data-open-menu]");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (lastMenuFocus && lastMenuFocus.focus) lastMenuFocus.focus({ preventScroll: true });
  }

  function buildSearch() {
    searchEl = document.createElement("div");
    searchEl.className = "search-panel";
    searchEl.id = "search-panel";
    searchEl.setAttribute("role", "dialog");
    searchEl.setAttribute("aria-modal", "true");
    searchEl.setAttribute("aria-label", "Search the pantry");
    searchEl.innerHTML = `
      <div class="wrap">
        <div class="search-top">
          <div class="search-field">
            <i data-lucide="search" class="w-5 h-5 text-[#6f6a59]"></i>
            <input type="search" id="site-search" placeholder="Search honey, ghee, dates…" aria-label="Search products" autocomplete="off">
          </div>
          <button class="icon-btn" data-close-search aria-label="Close search"><i data-lucide="x"></i></button>
        </div>
        <div class="search-suggest" data-search-suggest>
          ${["Honey", "Ghee", "Dates", "Nuts", "Tea", "Combos"].map((t) => `<button class="pill" type="button" data-suggest="${t}">${t}</button>`).join("")}
        </div>
        <div class="search-results" data-search-results aria-live="polite"></div>
      </div>`;
    document.body.appendChild(searchEl);
    const input = searchEl.querySelector("#site-search");
    const results = searchEl.querySelector("[data-search-results]");
    searchEl.querySelector("[data-close-search]").addEventListener("click", closeSearch);
    searchEl.addEventListener("keydown", trapTab);
    searchEl.querySelectorAll("[data-suggest]").forEach((btn) => {
      btn.addEventListener("click", () => {
        input.value = btn.dataset.suggest;
        runSearch(input.value);
      });
    });
    let timer;
    input.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => runSearch(input.value), 120);
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        const first = results.querySelector("a");
        if (first) {
          event.preventDefault();
          first.click();
        }
      }
    });
    runSearch("");
  }

  function searchIndex() {
    const products = PRODUCTS.map((p) => ({
      type: "product",
      name: p.name,
      bn: p.nameBn,
      meta: `${p.category} · ${p.origin}`,
      price: minPrice(p),
      image: p.images[0],
      href: `/product?id=${encodeURIComponent(p.id)}`,
      haystack: `${p.name} ${p.nameBn} ${p.category} ${p.origin} ${p.benefits.join(" ")}`.toLowerCase(),
    }));
    const combos = COMBOS.map((c) => ({
      type: "combo",
      name: c.name,
      bn: c.nameBn,
      meta: "Combo pack",
      price: c.price,
      image: c.image,
      href: "/#combos",
      haystack: `${c.name} ${c.nameBn} combo pack`.toLowerCase(),
    }));
    return products.concat(combos);
  }

  function runSearch(query) {
    if (!searchEl) return;
    const results = searchEl.querySelector("[data-search-results]");
    const q = String(query || "").trim().toLowerCase();
    if (!q) {
      results.innerHTML = `<p class="search-empty">Type a product, category or origin — or try one of the suggestions above.</p>`;
      return;
    }
    const hits = searchIndex().filter((item) => item.haystack.includes(q)).slice(0, 8);
    if (!hits.length) {
      results.innerHTML = `
        <div class="search-empty">
          <p>No jars match “${esc(query)}”.</p>
          <a class="btn btn-ghost btn-sm" href="${waLink(`Hi ${CONFIG.brandName}, do you have ${query}?`)}" target="_blank" rel="noopener">Ask us on WhatsApp</a>
        </div>`;
      return;
    }
    results.innerHTML = hits.map((hit) => `
      <a class="search-hit" href="${hit.href}">
        <img src="${imageAtSize(hit.image, 160)}" alt="${esc(hit.name)}" width="62" height="62" loading="lazy">
        <span>
          <span class="sh-name">${esc(hit.name)}</span>
          <span class="sh-meta">${esc(hit.meta)}</span>
        </span>
        <span class="ml-auto shrink-0 font-semibold text-sm">${money(hit.price)}</span>
      </a>`).join("");
    refreshIcons();
  }

  function openSearch(event) {
    if (event) event.preventDefault();
    if (!searchEl) buildSearch();
    lastSearchFocus = document.activeElement;
    searchOpen = true;
    searchEl.classList.add("is-open");
    lockScroll();
    const input = searchEl.querySelector("#site-search");
    input.value = "";
    runSearch("");
    setTimeout(() => input.focus({ preventScroll: true }), 180);
    refreshIcons();
  }

  function closeSearch() {
    if (!searchEl) return;
    searchOpen = false;
    searchEl.classList.remove("is-open");
    unlockScroll();
    if (lastSearchFocus && lastSearchFocus.focus) lastSearchFocus.focus({ preventScroll: true });
  }

  function trapTab(event) {
    if (event.key !== "Tab") return;
    const scope = event.currentTarget;
    const focusables = Array.from(scope.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'))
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
  }

  function buildWhatsAppBubble() {
    const bubble = document.createElement("a");
    bubble.className = "wa-bubble";
    bubble.href = waLink(CONFIG.messages.greeting);
    bubble.target = "_blank";
    bubble.rel = "noopener";
    bubble.setAttribute("aria-label", "Chat with us on WhatsApp about purity");
    bubble.innerHTML = `
      <span class="wa-tip" data-wa-tip>Ask about purity</span>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.78 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.02A9.82 9.82 0 0 0 12.04 2Zm0 18.02h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.37c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.22-8.23 8.22Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.47c-.16 0-.43.06-.65.31-.23.25-.85.83-.85 2.02 0 1.19.87 2.34.99 2.5.12.17 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.51.58.18 1.11.16 1.53.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.17-.47-.29Z"/></svg>`;
    document.body.appendChild(bubble);

    let seen = false;
    try {
      seen = localStorage.getItem(CONFIG.storageKeys.welcome) === "1";
    } catch (err) { /* storage blocked */ }
    if (!seen && !reduceMotion()) {
      setTimeout(() => {
        const tip = bubble.querySelector("[data-wa-tip]");
        if (!tip) return;
        tip.classList.add("is-shown");
        setTimeout(() => tip.classList.remove("is-shown"), 6500);
        try { localStorage.setItem(CONFIG.storageKeys.welcome, "1"); } catch (err) { /* ignore */ }
      }, 4000);
    }
  }

  function buildBackTop() {
    const btn = document.createElement("button");
    btn.id = "backtop";
    btn.type = "button";
    btn.setAttribute("aria-label", "Back to top");
    btn.innerHTML = `<i data-lucide="arrow-up"></i>`;
    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
    });
    document.body.appendChild(btn);
    const onScroll = () => btn.classList.toggle("is-shown", window.scrollY > 720);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function bindChrome() {
    document.querySelectorAll("[data-open-menu]").forEach((btn) => btn.addEventListener("click", openMenu));
    document.querySelectorAll("[data-open-search]").forEach((btn) => btn.addEventListener("click", openSearch));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (searchOpen) closeSearch();
        if (menuOpen) closeMenu();
      }
      if (event.key === "/" && !searchOpen && !menuOpen) {
        const tag = (document.activeElement && document.activeElement.tagName) || "";
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          event.preventDefault();
          openSearch();
        }
      }
    });

    const head = document.querySelector("[data-head]");
    if (head) {
      const onScroll = () => head.classList.toggle("is-stuck", window.scrollY > 8);
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
  }

  /* ------------------------------------------------------------
     3. Motion: reveal, tilt, parallax, timeline
     ------------------------------------------------------------ */
  function initReveal() {
    const nodes = document.querySelectorAll("[data-reveal]");
    if (reduceMotion() || !("IntersectionObserver" in window)) {
      nodes.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    nodes.forEach((el) => io.observe(el));
  }

  function initTilt() {
    if (!finePointer() || reduceMotion()) return;
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      const inner = card.querySelector("[data-tilt-inner]") || card;
      let frame = 0;
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          inner.style.setProperty("--ry", `${(px - 0.5) * 7}deg`);
          inner.style.setProperty("--rx", `${(0.5 - py) * 6}deg`);
          inner.style.setProperty("--gx", `${px * 100}%`);
          inner.style.setProperty("--gy", `${py * 100}%`);
          inner.style.setProperty("--glare", "1");
        });
      });
      card.addEventListener("pointerleave", () => {
        cancelAnimationFrame(frame);
        inner.style.setProperty("--ry", "0deg");
        inner.style.setProperty("--rx", "0deg");
        inner.style.setProperty("--glare", "0");
      });
    });
  }

  function initParallax() {
    const stage = document.querySelector("[data-parallax-stage]");
    if (!stage || reduceMotion() || !finePointer()) return;
    const layers = Array.from(stage.querySelectorAll("[data-depth]"));
    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    function loop() {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      layers.forEach((el) => {
        const depth = Number(el.dataset.depth) || 0.1;
        el.style.transform = `translate3d(${currentX * depth}px, ${currentY * depth}px, 0)`;
      });
      if (Math.abs(targetX - currentX) > 0.2 || Math.abs(targetY - currentY) > 0.2) {
        frame = requestAnimationFrame(loop);
      } else {
        frame = 0;
      }
    }

    stage.addEventListener("pointermove", (event) => {
      const rect = stage.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 34;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 26;
      if (!frame) frame = requestAnimationFrame(loop);
    });
    stage.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      if (!frame) frame = requestAnimationFrame(loop);
    });
  }

  function initTimeline() {
    const track = document.querySelector("[data-story-track]");
    const path = track && track.querySelector("path");
    if (!track || !path || reduceMotion()) return;
    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;
    let ticking = false;
    function update() {
      ticking = false;
      const rect = track.getBoundingClientRect();
      const viewport = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (viewport * 0.82 - rect.top) / (rect.height + viewport * 0.2)));
      path.style.strokeDashoffset = `${length * (1 - progress)}`;
      path.style.strokeDasharray = "2 10";
      path.style.opacity = progress > 0.02 ? "1" : "0.35";
    }
    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  /* ------------------------------------------------------------
     4. Shop
     ------------------------------------------------------------ */
  const SHOP_TABS = [
    { label: "All", cats: null },
    { label: "Honey", cats: ["Honey"] },
    { label: "Ghee & Oil", cats: ["Ghee", "Oil"] },
    { label: "Dates & Nuts", cats: ["Dates", "Nuts & Seeds"] },
    { label: "Rice & Pulses", cats: ["Rice & Pulses"] },
    { label: "Spices", cats: ["Spices"] },
    { label: "Tea", cats: ["Tea"] },
  ];

  const shop = {
    tab: 0,
    weight: "All",
    maxPrice: 0,
    query: "",
    sort: "featured",
    shown: 8,
  };

  function initShop() {
    const grid = document.getElementById("product-grid");
    if (!grid) return;

    const tabsWrap = document.querySelector("[data-shop-tabs]");
    const weightsWrap = document.querySelector("[data-weight-filter]");
    const range = document.getElementById("price-range");
    const priceOut = document.querySelector("[data-price-value]");
    const searchInput = document.getElementById("shop-search");
    const sortSelect = document.getElementById("shop-sort");
    const loadMore = document.getElementById("load-more");
    const countEl = document.querySelector("[data-shop-count]");
    const resetBtn = document.querySelector("[data-shop-reset]");

    const ceiling = Math.ceil(Math.max(...PRODUCTS.map((p) => maxPrice(p))) / 100) * 100;
    shop.maxPrice = ceiling;

    tabsWrap.innerHTML = SHOP_TABS.map((tab, i) =>
      `<button class="tab" type="button" role="tab" aria-controls="product-grid" aria-selected="${i === 0}" data-tab="${i}">${tab.label}</button>`
    ).join("");

    weightsWrap.innerHTML = ["All", "250g", "500g", "1kg"].map((w) =>
      `<button class="pill weight-pill" data-weight="${w}" aria-pressed="${w === "All"}">${w === "All" ? "All weights" : w}</button>`
    ).join("");

    const param = new URLSearchParams(location.search).get("cat");
    if (param) {
      const idx = SHOP_TABS.findIndex((t) => t.label.toLowerCase() === param.toLowerCase());
      if (idx >= 0) {
        shop.tab = idx;
        tabsWrap.querySelectorAll("[data-tab]").forEach((btn) => btn.setAttribute("aria-selected", String(Number(btn.dataset.tab) === idx)));
      } else {
        const catIdx = SHOP_TABS.findIndex((t) => t.cats && t.cats.some((c) => c.toLowerCase() === param.toLowerCase()));
        if (catIdx >= 0) {
          shop.tab = catIdx;
          tabsWrap.querySelectorAll("[data-tab]").forEach((btn) => btn.setAttribute("aria-selected", String(Number(btn.dataset.tab) === catIdx)));
        }
      }
    }

    function filtered() {
      const tab = SHOP_TABS[shop.tab];
      let list = PRODUCTS.slice();
      if (tab.cats) list = list.filter((p) => tab.cats.includes(p.category));
      if (shop.weight !== "All") list = list.filter((p) => p.variants.some((v) => v.weight === shop.weight));
      list = list.filter((p) => minPrice(p) <= shop.maxPrice);
      if (shop.query) {
        const q = shop.query.toLowerCase();
        list = list.filter((p) => `${p.name} ${p.nameBn} ${p.category} ${p.origin}`.toLowerCase().includes(q));
      }
      if (shop.sort === "price-asc") list.sort((a, b) => minPrice(a) - minPrice(b));
      else if (shop.sort === "price-desc") list.sort((a, b) => minPrice(b) - minPrice(a));
      else if (shop.sort === "rating") list.sort((a, b) => b.rating - a.rating);
      else list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);
      return list;
    }

    function cardMarkup(product) {
      const selected = product.variants[0];
      const renderPrice = (variant) => {
        const old = variant.oldPrice ? `<span class="price-old">${money(variant.oldPrice)}</span>` : "";
        const save = discountPercent(variant.price, variant.oldPrice);
        return `<span class="price">${money(variant.price)}</span>${old}${save ? `<span class="save-note">−${save}%</span>` : ""}`;
      };
      return `
        <article class="p-card" data-card="${esc(product.id)}" data-selected-weight="${esc(selected.weight)}" data-reveal>
          <div class="p-card-inner" data-tilt-inner>
            <div class="p-shot">
              <img src="${imageAtSize(product.images[0], 640)}" alt="${esc(product.name)}" width="640" height="512" loading="lazy" class="img-fade" data-img>
              <span class="p-badges">
                <span class="chip ${product.badge === "Best seller" ? "chip-honey" : "chip-forest"}">${esc(product.badge)}</span>
                ${saveChip(product)}
              </span>
              <button class="p-quick" type="button" data-quick-add data-id="${esc(product.id)}" aria-label="Add ${esc(product.name)} to bag">
                <i data-lucide="plus"></i>
              </button>
            </div>
            <div class="p-body">
              <div class="p-kicker"><span>${esc(product.category)}</span><span class="rating"><i data-lucide="star"></i>${product.rating.toFixed(1)} <span class="r-count">(${product.reviews})</span></span></div>
              <h3 class="p-name"><a href="/product?id=${encodeURIComponent(product.id)}">${esc(product.name)}</a></h3>
              <p class="p-bn bn">${esc(product.nameBn)}</p>
              <div class="p-weights">
                ${product.variants.map((v) => `<button class="pill" type="button" data-choose-weight="${esc(v.weight)}" aria-pressed="${v.weight === selected.weight}">${esc(v.weight)}</button>`).join("")}
              </div>
              <div class="p-foot">
                <div class="p-price" data-price-box>${renderPrice(selected)}</div>
                <span class="p-unit" data-unit>per ${esc(selected.weight)}</span>
              </div>
            </div>
          </div>
        </article>`;
    }

    function saveChip(product) {
      const best = product.variants.reduce((acc, v) => {
        const d = discountPercent(v.price, v.oldPrice);
        return d > acc ? d : acc;
      }, 0);
      return best ? `<span class="chip chip-terra">Save ${best}%</span>` : "";
    }

    function render() {
      const list = filtered();
      const slice = list.slice(0, shop.shown);
      grid.innerHTML = slice.length
        ? slice.map(cardMarkup).join("")
        : `<div class="shop-empty">
             <span class="se-icon"><i data-lucide="search-x"></i></span>
             <h3>No jars in this filter</h3>
             <p>Try a wider price, another weight or clear the search.</p>
             <button class="btn btn-primary btn-sm" data-shop-reset>Clear filters</button>
           </div>`;
      if (countEl) countEl.innerHTML = `Showing <b>${slice.length}</b> of <b>${list.length}</b> ${list.length === 1 ? "product" : "products"}`;
      if (loadMore) {
        loadMore.hidden = shop.shown >= list.length;
        loadMore.textContent = "Load more jars";
      }
      const emptyReset = grid.querySelector("[data-shop-reset]");
      if (emptyReset) emptyReset.addEventListener("click", resetAll);
      grid.querySelectorAll("[data-img]").forEach((img) => {
        if (img.complete) img.classList.add("is-loaded");
        else img.addEventListener("load", () => img.classList.add("is-loaded"), { once: true });
        img.addEventListener("error", () => {
          img.src = "/assets/img/fallback-product.svg";
          img.classList.add("is-loaded");
        }, { once: true });
      });
      refreshIcons();
      initReveal();
      initTilt();
    }

    function resetAll() {
      shop.tab = 0;
      shop.weight = "All";
      shop.maxPrice = ceiling;
      shop.query = "";
      shop.sort = "featured";
      shop.shown = 8;
      if (range) range.value = String(ceiling);
      if (priceOut) priceOut.textContent = "Any price";
      if (searchInput) searchInput.value = "";
      if (sortSelect) sortSelect.value = "featured";
      tabsWrap.querySelectorAll("[data-tab]").forEach((btn) => btn.setAttribute("aria-selected", String(btn.dataset.tab === "0")));
      weightsWrap.querySelectorAll("[data-weight]").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.weight === "All")));
      render();
    }

    tabsWrap.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-tab]");
      if (!btn) return;
      shop.tab = Number(btn.dataset.tab);
      shop.shown = 8;
      tabsWrap.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
      render();
    });

    weightsWrap.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-weight]");
      if (!btn) return;
      shop.weight = btn.dataset.weight;
      shop.shown = 8;
      weightsWrap.querySelectorAll("[data-weight]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      render();
    });

    if (range) {
      range.min = "100";
      range.max = String(ceiling);
      range.step = "50";
      range.value = String(ceiling);
      range.addEventListener("input", () => {
        shop.maxPrice = Number(range.value);
        shop.shown = 8;
        if (priceOut) priceOut.textContent = shop.maxPrice >= ceiling ? "Any price" : `Up to ${money(shop.maxPrice)}`;
        render();
      });
    }

    let searchTimer;
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
          shop.query = searchInput.value.trim();
          shop.shown = 8;
          render();
        }, 160);
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        shop.sort = sortSelect.value;
        render();
      });
    }

    if (loadMore) {
      loadMore.addEventListener("click", () => {
        shop.shown += 8;
        render();
      });
    }

    document.querySelectorAll("[data-shop-clear]").forEach((btn) => btn.addEventListener("click", resetAll));

    grid.addEventListener("click", (event) => {
      const quick = event.target.closest("[data-quick-add]");
      if (quick) {
        event.preventDefault();
        const card = quick.closest("[data-card]");
        const weight = card.dataset.selectedWeight;
        Cart.add({ type: "product", id: quick.dataset.id, weight }, 1);
        Cart.flyToBag(card.querySelector("[data-img]"));
        return;
      }
      const pill = event.target.closest("[data-choose-weight]");
      if (pill) {
        event.preventDefault();
        event.stopPropagation();
        const card = pill.closest("[data-card]");
        const product = getProduct(card.dataset.card);
        const variant = variantOf(product, pill.dataset.chooseWeight);
        card.dataset.selectedWeight = variant.weight;
        card.querySelectorAll("[data-choose-weight]").forEach((b) => b.setAttribute("aria-pressed", String(b === pill)));
        const box = card.querySelector("[data-price-box]");
        const old = variant.oldPrice ? `<span class="price-old">${money(variant.oldPrice)}</span>` : "";
        const save = discountPercent(variant.price, variant.oldPrice);
        box.innerHTML = `<span class="price">${money(variant.price)}</span>${old}${save ? `<span class="save-note">−${save}%</span>` : ""}`;
        const unit = card.querySelector("[data-unit]");
        if (unit) unit.textContent = `per ${variant.weight}`;
      }
    });

    render();
  }

  /* ------------------------------------------------------------
     5. Combos
     ------------------------------------------------------------ */
  function initCombos() {
    const grid = document.getElementById("combo-grid");
    if (!grid) return;
    grid.innerHTML = COMBOS.map((combo) => {
      const save = combo.oldPrice - combo.price;
      const items = combo.items.map((item) => {
        const p = getProduct(item.productId);
        return `<span>${esc(p.name)} · ${esc(item.weight)}</span>`;
      }).join("<br>");
      return `
        <article class="combo-card" data-combo="${esc(combo.id)}" data-reveal>
          <div class="combo-shot">
            <img src="${imageAtSize(combo.image, 520)}" alt="${esc(combo.name)}" width="520" height="580" loading="lazy">
            <span class="combo-save"><span class="chip chip-honey">Save ${money(save)}</span></span>
          </div>
          <div class="combo-body">
            <span class="text-[0.62rem] uppercase tracking-[0.16em] text-[#6f6a59] font-semibold">${combo.items.length} jars · gift-ready</span>
            <h3>${esc(combo.name)}</h3>
            <p class="text-[0.78rem] text-[#6f6a59] leading-relaxed">${esc(combo.description)}</p>
            <div class="combo-items">${items}</div>
            <div class="combo-foot">
              <div class="combo-price">${money(combo.price)}<small>was ${money(combo.oldPrice)}</small></div>
              <button class="combo-add" type="button" data-add-combo="${esc(combo.id)}">
                <i data-lucide="plus"></i> Add set
              </button>
            </div>
          </div>
        </article>`;
    }).join("");

    grid.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-add-combo]");
      if (!btn) return;
      Cart.add({ type: "combo", id: btn.dataset.addCombo }, 1);
      Cart.flyToBag(btn.closest("[data-combo]").querySelector("img"));
    });
    refreshIcons();
    initReveal();
  }

  /* ------------------------------------------------------------
     6. Subscription request
     ------------------------------------------------------------ */
  function initSubscription() {
    const form = document.getElementById("subscription-form");
    if (!form) return;

    const itemsWrap = document.querySelector("[data-sub-items]");
    const freqWrap = document.querySelector("[data-sub-frequency]");
    const totalOut = document.querySelector("[data-sub-total]");
    const startInput = form.querySelector('[name="start"]');
    const chosen = new Map();

    const saved = readSavedAddress();

    if (startInput) {
      const d = new Date();
      d.setDate(d.getDate() + 4);
      startInput.value = d.toISOString().slice(0, 10);
      startInput.min = new Date().toISOString().slice(0, 10);
    }
    const nameInput = form.querySelector('[name="sub-name"]');
    const phoneInput = form.querySelector('[name="sub-phone"]');
    const addressInput = form.querySelector('[name="sub-address"]');
    if (saved) {
      if (nameInput && saved.name) nameInput.value = saved.name;
      if (phoneInput && saved.phone) phoneInput.value = saved.phone;
      if (addressInput) {
        addressInput.value = [saved.address, saved.area, saved.district].filter(Boolean).join(", ");
      }
    }

    itemsWrap.innerHTML = SUBSCRIPTION_IDS.map((id) => {
      const p = getProduct(id);
      if (!p) return "";
      const first = p.variants[0];
      return `
        <label class="sub-item" data-sub-row="${esc(p.id)}">
          <input class="sub-check" type="checkbox" value="${esc(p.id)}" aria-label="Add ${esc(p.name)} to subscription">
          <span>
            <span class="si-name">${esc(p.name)}</span>
            <span class="si-bn bn">${esc(p.nameBn)}</span>
          </span>
          <span class="si-w">
            <select class="select" data-sub-weight="${esc(p.id)}" aria-label="Weight for ${esc(p.name)}" disabled>
              ${p.variants.map((v) => `<option value="${esc(v.weight)}">${esc(v.weight)} · ${money(v.price)}</option>`).join("")}
            </select>
          </span>
        </label>`;
    }).join("");

    function updateTotal() {
      let total = 0;
      chosen.forEach((row) => {
        const p = getProduct(row.id);
        const v = variantOf(p, row.weight);
        total += v.price;
      });
      if (totalOut) totalOut.textContent = total ? money(total) : money(0);
    }

    itemsWrap.addEventListener("change", (event) => {
      const row = event.target.closest("[data-sub-row]");
      if (!row) return;
      const id = row.dataset.subRow;
      const p = getProduct(id);
      const select = row.querySelector("[data-sub-weight]");
      if (event.target.matches(".sub-check")) {
        if (event.target.checked) {
          select.disabled = false;
          chosen.set(id, { id, weight: select.value });
        } else {
          select.disabled = true;
          chosen.delete(id);
        }
      }
      if (event.target.matches("[data-sub-weight]")) {
        chosen.set(id, { id, weight: select.value });
      }
      if (p) updateTotal();
    });

    freqWrap.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-freq]");
      if (!btn) return;
      freqWrap.querySelectorAll("[data-freq]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let valid = true;
      valid = validateField(nameInput, nameInput.value.trim().length >= 2, "Please tell us your name.") && valid;
      valid = validateField(phoneInput, /^01[3-9]\d{8}$/.test(phoneInput.value.replace(/[^0-9]/g, "")), "Use a valid BD mobile, e.g. 01817807594.") && valid;
      valid = validateField(addressInput, addressInput.value.trim().length >= 10, "Add a delivery address with area and district.") && valid;

      if (!chosen.size) {
        Cart.showToast("Pick at least one item for the subscription");
        itemsWrap.focus();
        return;
      }
      if (!valid) {
        const bad = form.querySelector(".field.is-invalid .input, .field.is-invalid .textarea");
        if (bad) bad.focus();
        return;
      }

      const freqBtn = freqWrap.querySelector('[data-freq][aria-pressed="true"]');
      const freq = freqBtn ? freqBtn.dataset.freq : "Monthly";
      const start = startInput && startInput.value ? startInput.value : "";
      const lines = [];
      chosen.forEach((row) => {
        const p = getProduct(row.id);
        lines.push(`${p.name} — ${row.weight}`);
      });

      const message = [
        "🍯 MONTHLY SUBSCRIPTION REQUEST",
        "",
        `👤 Name: ${nameInput.value.trim()}`,
        `📞 Phone: ${phoneInput.value.trim()}`,
        `📍 Address: ${addressInput.value.trim()}`,
        `🔁 Frequency: ${freq}`,
        start ? `📅 Start: ${formatDate(start)}` : null,
        "",
        "🧺 Items:",
        ...lines.map((line, i) => `${i + 1}. ${line}`),
        "",
        `Estimated per delivery: ${totalOut ? totalOut.textContent : ""}`,
        "Please confirm availability and the monthly total.",
      ].filter((line) => line !== null).join("\n");

      window.open(waLink(message), "_blank", "noopener");
      const done = document.querySelector("[data-sub-success]");
      if (done) {
        done.hidden = false;
        done.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "nearest" });
        done.focus({ preventScroll: true });
      }
      Cart.showToast("Request ready — press send in WhatsApp", { kind: "wa", duration: 6000 });
    });

    function updateRowState() {
      updateTotal();
    }
    updateRowState();
  }

  /* ------------------------------------------------------------
     6b. Category counts, reviews, journal
     ------------------------------------------------------------ */
  function initCategoryTiles() {
    document.querySelectorAll("[data-cat-count]").forEach((el) => {
      const cat = el.dataset.catCount;
      const n = PRODUCTS.filter((p) => p.category === cat).length;
      el.textContent = `${n} product${n === 1 ? "" : "s"}`;
    });
  }

  function starsMarkup(rating, count) {
    const full = Math.round(rating);
    return Array.from({ length: count || 5 }, (_, i) =>
      `<i data-lucide="star" ${i < full ? 'class="is-filled"' : 'style="opacity:.28"'}></i>`
    ).join("");
  }

  function initReviews() {
    const score = document.querySelector("[data-review-score]");
    if (!score) return;
    const feature = document.querySelector("[data-review-feature]");
    const row = document.querySelector("[data-review-row]");
    const totalReviews = PRODUCTS.reduce((sum, p) => sum + p.reviews, 0);
    const average = (PRODUCTS.reduce((sum, p) => sum + p.rating * p.reviews, 0) / totalReviews).toFixed(1);
    const lead = REVIEWS[0];

    score.innerHTML = `
      <span class="rs-num">${average}</span>
      <span class="stars" aria-label="${average} out of 5 stars">${starsMarkup(Number(average))}</span>
      <p><b class="text-forest">${groupBD(totalReviews)}</b> product reviews from verified deliveries.</p>
      <span class="chip chip-light mt-1">Collected on WhatsApp</span>`;

    if (feature) {
      feature.innerHTML = `
        <blockquote>“${esc(lead.quote)}”</blockquote>
        <div class="rq-meta">
          <img src="${esc(lead.avatar)}" alt="${esc(lead.name)}" width="42" height="42" loading="lazy" onerror="this.onerror=null;this.src='/assets/img/fallback-avatar.svg'">
          <span><b>${esc(lead.name)}</b><span>${esc(lead.city)} · ${esc(lead.product)}</span></span>
        </div>`;
    }

    if (row) {
      row.innerHTML = REVIEWS.slice(1).map((review) => `
        <article class="review-card">
          <span class="rc-stars" aria-label="${review.rating} out of 5 stars">${starsMarkup(review.rating)}</span>
          <p>“${esc(review.quote)}”</p>
          <div class="rc-person">
            <img src="${esc(review.avatar)}" alt="${esc(review.name)}" width="30" height="30" loading="lazy" onerror="this.onerror=null;this.src='/assets/img/fallback-avatar.svg'">
            <span><b>${esc(review.name)}</b><span>${esc(review.city)}</span></span>
          </div>
        </article>`).join("");
    }
    refreshIcons();
  }

  function initJournal() {
    const grid = document.querySelector("[data-journal]");
    if (!grid) return;
    grid.innerHTML = ARTICLES.map((article, i) => `
      <a class="journal-card ${i === 0 ? "is-lead" : ""}" href="${esc(article.href)}" data-reveal>
        <span class="jc-shot">
          <img src="${imageAtSize(article.image, 760)}" alt="${esc(article.title)}" width="760" height="475" loading="lazy" onerror="this.onerror=null;this.src='/assets/img/fallback-product.svg'">
        </span>
        <span class="jc-body">
          <span class="jc-meta">${esc(article.category)} · ${esc(article.read)}</span>
          <h3>${esc(article.title)}</h3>
          <p>${esc(article.excerpt)}</p>
          <span class="jc-link">Read the note <i data-lucide="arrow-right"></i></span>
        </span>
      </a>`).join("");
    refreshIcons();
    initReveal();
  }

  /* ------------------------------------------------------------
     7. Purity flip cards, FAQ, policy tabs
     ------------------------------------------------------------ */
  function initFlips() {
    document.querySelectorAll(".flip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".flip");
        const flipped = card.classList.toggle("is-flipped");
        btn.setAttribute("aria-expanded", String(flipped));
      });
    });
  }

  function initFaq() {
    document.querySelectorAll(".faq-q").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        const isOpen = item.classList.contains("is-open");
        document.querySelectorAll(".faq-item.is-open").forEach((other) => {
          other.classList.remove("is-open");
          other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
          other.querySelector(".faq-a").style.maxHeight = "0px";
        });
        if (!isOpen) {
          item.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
          const panel = item.querySelector(".faq-a");
          panel.style.maxHeight = `${panel.scrollHeight + 8}px`;
        }
      });
    });
  }

  function initPolicy() {
    const nav = document.querySelector("[data-policy-nav]");
    const sections = Array.from(document.querySelectorAll("[data-policy-section]"));
    if (!nav || !sections.length) return;

    function activate(id, shouldScroll) {
      const target = sections.find((s) => s.id === id) || sections[0];
      sections.forEach((s) => (s.hidden = s !== target));
      nav.querySelectorAll("a").forEach((a) => a.setAttribute("aria-current", String(a.hash === `#${target.id}`)));
      if (shouldScroll) {
        const top = target.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top, behavior: reduceMotion() ? "auto" : "smooth" });
      }
    }

    nav.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link) return;
      event.preventDefault();
      const id = link.hash.replace("#", "");
      try { history.replaceState(null, "", `#${id}`); } catch (err) { /* file:// may block history */ }
      activate(id, true);
    });

    window.addEventListener("hashchange", () => activate(location.hash.replace("#", ""), true));
    activate(location.hash.replace("#", "") || sections[0].id, false);
  }

  /* ------------------------------------------------------------
     8. Small shared form helpers
     ------------------------------------------------------------ */
  function readSavedAddress() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKeys.address);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function validateField(input, condition, message) {
    if (!input) return true;
    const field = input.closest(".field");
    if (!field) return condition;
    const error = field.querySelector(".error");
    field.classList.toggle("is-invalid", !condition);
    input.setAttribute("aria-invalid", String(!condition));
    if (error && message) error.textContent = message;
    return condition;
  }

  function formatDate(value) {
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  }

  /* ------------------------------------------------------------
     boot
     ------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    hydrateConfig();
    buildWhatsAppBubble();
    buildBackTop();
    bindChrome();
    initReveal();
    initParallax();
    initCategoryTiles();
    initShop();
    initCombos();
    initReviews();
    initJournal();
    initSubscription();
    initFlips();
    initFaq();
    initPolicy();
    initTimeline();
    document.querySelectorAll("[data-img]").forEach((img) => {
      if (img.complete) img.classList.add("is-loaded");
      else img.addEventListener("load", () => img.classList.add("is-loaded"), { once: true });
    });
    refreshIcons();
  });

  window.validateField = validateField;
  window.readSavedAddress = readSavedAddress;
  window.formatDate = formatDate;
  window.refreshIcons = refreshIcons;
})();
