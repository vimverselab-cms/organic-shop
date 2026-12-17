/* ============================================================
   MOUBAN — product details page
   Reads ?id=<product-id>, renders the gallery, weight pricing,
   tabs, bundles, related jars and the WhatsApp enquiry.
   ============================================================ */

(function () {
  "use strict";

  const params = new URLSearchParams(location.search);
  const product = getProduct(params.get("id"));
  const detail = document.getElementById("product-detail");
  const notFound = document.getElementById("product-notfound");
  const relatedSection = document.getElementById("related");
  const sticky = document.querySelector("[data-sticky-buy]");

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function refresh() {
    if (window.refreshIcons) window.refreshIcons();
    else if (window.lucide) window.lucide.createIcons();
  }

  if (!product) {
    if (detail) detail.hidden = true;
    if (relatedSection) relatedSection.hidden = true;
    if (sticky) sticky.hidden = true;
    if (notFound) notFound.hidden = false;
    document.body.classList.remove("has-stickybar");
    document.title = "Jar not found — Mouban";
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", "That Mouban jar is no longer on the shelf. Browse the rest of the pantry or ask us on WhatsApp.");
    refresh();
    return;
  }

  const state = {
    weight: product.variants[0].weight,
    qty: 1,
    image: 0,
    tab: 0,
  };

  /* ---------- shared state helpers --------------------------- */
  function variant() {
    return variantOf(product, state.weight);
  }

  function priceRowHtml() {
    const v = variant();
    const save = discountPercent(v.price, v.oldPrice);
    return `
      <span class="price">${money(v.price)}</span>
      ${v.oldPrice ? `<span class="price-old">${money(v.oldPrice)}</span>` : ""}
      ${save ? `<span class="save-note">Save ${money(v.oldPrice - v.price)} · ${save}%</span>` : ""}
      <span class="chip chip-light">${esc(v.weight)} jar</span>`;
  }

  function orderMessage() {
    return [
      "🍯 ORDER ENQUIRY",
      "",
      `🛒 Item: ${product.name} (${state.weight}) [ID: ${product.id}]`,
      `🔢 Quantity: ${state.qty}`,
      `💰 Item total: ${money(variant().price * state.qty)}`,
      "",
      "Please confirm availability and the delivery charge for my area.",
    ].join("\n");
  }

  function syncSticky() {
    const p = document.querySelector("[data-sticky-price]");
    const w = document.querySelector("[data-sticky-weight]");
    const link = document.querySelector("[data-sticky-order]");
    if (p) p.textContent = money(variant().price * state.qty);
    if (w) w.textContent = `${state.weight} · ${state.qty} pcs`;
    if (link) {
      link.href = waLink(orderMessage());
      link.target = "_blank";
      link.rel = "noopener";
    }
  }

  /* ---------- render ---------------------------------------- */
  function renderHeader() {
    document.title = `${product.name} — Mouban`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", `${product.description} ${product.origin}. Lab tested, cash on delivery across Bangladesh.`);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDesc = document.querySelector('meta[property="og:description"]');
    const ogImage = document.querySelector('meta[property="og:image"]');
    if (ogTitle) ogTitle.setAttribute("content", `${product.name} — Mouban`);
    if (ogDesc) ogDesc.setAttribute("content", product.description);
    if (ogImage) ogImage.setAttribute("content", imageAtSize(product.images[0], 1200));
    const crumb = document.querySelector("[data-crumb]");
    if (crumb) crumb.textContent = product.name;

    document.querySelector("[data-category]").textContent = product.category;
    document.querySelector("[data-origin]").textContent = product.origin;
    document.querySelector("[data-name]").textContent = product.name;
    document.querySelector("[data-name-bn]").textContent = product.nameBn;
    document.querySelector("[data-rating-value]").textContent = product.rating.toFixed(1);
    document.querySelector("[data-review-count]").textContent = `(${product.reviews} reviews)`;
    const lab = document.querySelector("[data-lab]");
    if (lab) lab.hidden = !product.labTested;
    const short = product.description.split(". ")[0];
    document.querySelector("[data-short]").textContent = short.endsWith(".") ? short : `${short}.`;

    document.querySelector("[data-gm-badges]").innerHTML = `
      <span class="chip chip-honey">${esc(product.badge)}</span>
      <span class="chip chip-light">${esc(product.category)}</span>`;

    const schema = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description,
      image: product.images.map((img) => imageAtSize(img, 1200)),
      sku: product.id,
      category: product.category,
      brand: { "@type": "Brand", name: "Mouban" },
      countryOfOrigin: "BD",
      offers: {
        "@type": "Offer",
        priceCurrency: "BDT",
        price: minPrice(product),
        availability: "https://schema.org/InStock",
        url: `https://mouban.com.bd/product.html?id=${encodeURIComponent(product.id)}`,
        seller: { "@type": "Organization", name: "Mouban" },
      },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: product.rating,
        reviewCount: product.reviews,
      },
    };
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }

  function renderGallery() {
    const main = document.querySelector("[data-gallery-img]");
    const thumbs = document.querySelector("[data-gallery-thumbs]");
    const image = product.images[state.image];
    main.src = imageAtSize(image, 1100);
    main.alt = `${product.name} — photograph ${state.image + 1}`;
    main.classList.add("img-fade");
    if (main.complete) main.classList.add("is-loaded");
    else main.addEventListener("load", () => main.classList.add("is-loaded"), { once: true });
    main.onerror = () => {
      main.onerror = null;
      main.src = "/assets/img/fallback-product.svg";
      main.classList.add("is-loaded");
    };

    thumbs.innerHTML = product.images.map((img, i) => `
      <button type="button" data-thumb="${i}" aria-current="${i === state.image}" aria-label="Show photograph ${i + 1} of ${product.images.length}">
        <img src="${imageAtSize(img, 220)}" alt="" width="220" height="220" loading="lazy" onerror="this.onerror=null;this.src='/assets/img/fallback-product.svg'">
      </button>`).join("");
  }

  function renderWeights() {
    const wrap = document.querySelector("[data-weights]");
    wrap.innerHTML = product.variants.map((v) => `
      <button class="pill" type="button" data-weight-option="${esc(v.weight)}" aria-pressed="${v.weight === state.weight}">
        ${esc(v.weight)}
        ${v.oldPrice ? `<span class="wp-old">${money(v.oldPrice)}</span>` : ""}
      </button>`).join("");
    document.querySelector("[data-price-row]").innerHTML = priceRowHtml();
    const unit = document.querySelector("[data-unit]");
    if (unit) unit.textContent = `per ${state.weight}`;
    syncSticky();
  }

  function renderQty() {
    document.querySelector("[data-qty]").textContent = String(state.qty);
    const minus = document.querySelector("[data-qty-minus]");
    const plus = document.querySelector("[data-qty-plus]");
    if (minus) minus.disabled = state.qty <= 1;
    if (plus) plus.disabled = state.qty >= 20;
    syncSticky();
  }

  function renderTabs() {
    const tabs = [
      {
        label: "Description",
        html: `<p>${esc(product.description)}</p>
               <div class="pd-info-grid">
                 <div class="info-card"><h4><i data-lucide="map-pin"></i> Origin</h4><p>${esc(product.origin)}</p></div>
                 <div class="info-card"><h4><i data-lucide="flask-conical"></i> Testing</h4><p>${product.labTested ? "Every lot is moisture-checked and screened for added sugar in a Dhaka lab. The batch code is printed on the jar." : "Small-lot production with a batch code on every pack."}</p></div>
                 <div class="info-card"><h4><i data-lucide="package"></i> Packing</h4><p>Sealed glass jar, kraft padding, harvest card. Packed on the day it ships.</p></div>
                 <div class="info-card"><h4><i data-lucide="calendar"></i> Best before</h4><p>${esc(product.storage.split(".")[0])}.</p></div>
               </div>`,
      },
      {
        label: "Benefits",
        html: `<ul>${product.benefits.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`,
      },
      {
        label: "How to use",
        html: `<p>${esc(product.howToUse)}</p>
               <h3>How to store it</h3>
               <p>${esc(product.storage)}</p>`,
      },
      {
        label: "Purity test",
        html: `<p>${esc(product.purity)}</p>
               <div class="policy-callout mt-3">Ask for the lab report for your batch on WhatsApp — we'll send the PDF with the moisture and purity figures.</div>
               <a class="btn btn-ghost btn-sm mt-3" href="#" data-wa-link data-wa-msg="${esc(`Hi Mouban, can you send the lab report for ${product.name}?`)}">Request the lab report <i data-lucide="arrow-up-right"></i></a>`,
      },
      {
        label: "Delivery & returns",
        html: `<p>Inside Dhaka <b>${money(CONFIG.delivery.insideDhaka)}</b>, delivered next day. Outside Dhaka <b>${money(CONFIG.delivery.outsideDhaka)}</b>, usually 2–3 working days. Cash on delivery on every order.</p>
               <h3>If something is wrong</h3>
               <p>Photograph the jar and message us within 48 hours. We replace it on the next run or refund the item. Unopened jars can be returned within 7 days; food safety means we cannot take back an opened jar unless it is faulty.</p>
               <a class="text-sm font-semibold text-forest underline underline-offset-4" href="/policy#refund">Read the full refund policy</a>`,
      },
    ];

    const bar = document.querySelector("[data-tabbar]");
    bar.innerHTML = tabs.map((tab, i) => `
      <button type="button" role="tab" id="tab-${i}" aria-controls="tabpanel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
        ${tab.label}
      </button>`).join("");

    const panel = document.querySelector("[data-tabpanel]");
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", "tab-0");

    function selectTab(i, focus) {
      state.tab = i;
      bar.querySelectorAll("button").forEach((btn, index) => {
        btn.setAttribute("aria-selected", String(index === i));
        btn.tabIndex = index === i ? 0 : -1;
      });
      panel.innerHTML = tabs[i].html;
      panel.setAttribute("aria-labelledby", `tab-${i}`);
      if (focus) bar.querySelectorAll("button")[i].focus();
      refresh();
    }

    bar.addEventListener("click", (event) => {
      const btn = event.target.closest("button");
      if (!btn) return;
      selectTab(Number(btn.id.replace("tab-", "")), false);
    });
    bar.addEventListener("keydown", (event) => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let next = state.tab;
      if (event.key === "ArrowRight") next = (state.tab + 1) % tabs.length;
      if (event.key === "ArrowLeft") next = (state.tab - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      selectTab(next, true);
    });

    selectTab(0, false);
  }

  function partnerProduct() {
    const direct = getProduct(product.pairWith);
    if (direct && direct.id !== product.id) return direct;
    return PRODUCTS.find((p) => p.id !== product.id && p.category === product.category) ||
      PRODUCTS.find((p) => p.id !== product.id) || null;
  }

  function renderFbt() {
    const box = document.querySelector("[data-fbt]");
    const partner = partnerProduct();
    if (!box || !partner) return;
    box.hidden = false;
    const partnerWeight = partner.variants.some((v) => v.weight === "500g") ? "500g" : partner.variants[0].weight;
    const partnerVariant = variantOf(partner, partnerWeight);
    const total = variant().price * state.qty + partnerVariant.price;

    box.innerHTML = `
      <div class="fbt-head">
        <div>
          <span class="eyebrow">Often together</span>
          <h3 class="mt-1">Bought with this jar</h3>
        </div>
        <span class="text-xs text-muted">One parcel, one delivery charge</span>
      </div>
      <div class="fbt-items">
        <div class="fbt-line">
          <img src="${imageAtSize(product.images[0], 160)}" alt="${esc(product.name)}" width="52" height="52" loading="lazy" onerror="this.onerror=null;this.src='/assets/img/fallback-product.svg'">
          <span><span class="fl-name">${esc(product.name)}</span><span class="fl-meta">${esc(state.weight)} × ${state.qty}</span></span>
          <span class="fl-price">${money(variant().price * state.qty)}</span>
        </div>
        <div class="fbt-line">
          <img src="${imageAtSize(partner.images[0], 160)}" alt="${esc(partner.name)}" width="52" height="52" loading="lazy" onerror="this.onerror=null;this.src='/assets/img/fallback-product.svg'">
          <span><span class="fl-name">${esc(partner.name)}</span><span class="fl-meta">${esc(partnerWeight)} × 1</span></span>
          <span class="fl-price">${money(partnerVariant.price)}</span>
        </div>
      </div>
      <div class="fbt-total">
        <span class="text-sm text-muted">Both for <b class="font-display text-lg text-forest">${money(total)}</b></span>
        <button class="btn btn-primary btn-sm" type="button" data-add-both="${esc(partner.id)}" data-partner-weight="${esc(partnerWeight)}">
          Add both to bag <i data-lucide="plus"></i>
        </button>
      </div>`;
    refresh();
  }

  function renderRelated() {
    if (!relatedSection) return;
    const same = PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category);
    const extras = PRODUCTS.filter((p) => p.id !== product.id && p.category !== product.category && p.featured);
    const list = same.concat(extras).slice(0, 4);
    if (!list.length) return;
    relatedSection.hidden = false;
    const grid = document.getElementById("related-grid");
    grid.innerHTML = list.map((p) => `
      <article class="p-card is-in">
        <div class="p-card-inner">
          <div class="p-shot">
            <img src="${imageAtSize(p.images[0], 520)}" alt="${esc(p.name)}" width="520" height="416" loading="lazy" onerror="this.onerror=null;this.src='/assets/img/fallback-product.svg'">
            <span class="p-badges"><span class="chip chip-forest">${esc(p.category)}</span></span>
            <button class="p-quick" type="button" data-related-add="${esc(p.id)}" aria-label="Add ${esc(p.name)} to bag"><i data-lucide="plus"></i></button>
          </div>
          <div class="p-body">
            <div class="p-kicker"><span>${esc(p.origin)}</span><span class="rating"><i data-lucide="star"></i>${p.rating.toFixed(1)}</span></div>
            <h3 class="p-name"><a href="/product?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a></h3>
            <p class="p-bn bn">${esc(p.nameBn)}</p>
            <div class="p-foot">
              <div class="p-price"><span class="price">${money(minPrice(p))}</span></div>
              <span class="p-unit">from</span>
            </div>
          </div>
        </div>
      </article>`).join("");
    grid.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-related-add]");
      if (!btn) return;
      event.preventDefault();
      const p = getProduct(btn.dataset.relatedAdd);
      Cart.add({ type: "product", id: p.id, weight: p.variants[0].weight }, 1);
      Cart.flyToBag(btn.closest(".p-card").querySelector("img"));
    });
    refresh();
  }

  /* ---------- lightbox -------------------------------------- */
  const lightbox = document.querySelector("[data-lightbox]");
  const lbImg = document.querySelector("[data-lb-img]");
  const lbCount = document.querySelector("[data-lb-count]");

  function openLightbox(index) {
    state.image = index;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    updateLightbox();
    document.querySelector("[data-lb-close]").focus({ preventScroll: true });
    renderGallery();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    document.querySelector("[data-gallery-main]").focus?.({ preventScroll: true });
  }

  function updateLightbox() {
    lbImg.src = imageAtSize(product.images[state.image], 1600);
    lbImg.alt = `${product.name} — photograph ${state.image + 1} enlarged`;
    lbCount.textContent = `${state.image + 1} / ${product.images.length}`;
  }

  function stepLightbox(dir) {
    state.image = (state.image + dir + product.images.length) % product.images.length;
    updateLightbox();
    renderGallery();
  }

  /* ---------- interactions ---------------------------------- */
  function bind() {
    const galleryMain = document.querySelector("[data-gallery-main]");
    galleryMain.addEventListener("click", () => openLightbox(state.image));
    galleryMain.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(state.image);
      }
    });
    document.querySelector("[data-gallery-thumbs]").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-thumb]");
      if (!btn) return;
      state.image = Number(btn.dataset.thumb);
      renderGallery();
    });

    document.querySelector("[data-weights]").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-weight-option]");
      if (!btn) return;
      state.weight = btn.dataset.weightOption;
      document.querySelectorAll("[data-weight-option]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      document.querySelector("[data-price-row]").innerHTML = priceRowHtml();
      const unit = document.querySelector("[data-unit]");
      if (unit) unit.textContent = `per ${state.weight}`;
      syncSticky();
      renderFbt();
    });

    document.querySelector("[data-qty-minus]").addEventListener("click", () => {
      state.qty = Math.max(1, state.qty - 1);
      renderQty();
      renderFbt();
    });
    document.querySelector("[data-qty-plus]").addEventListener("click", () => {
      state.qty = Math.min(20, state.qty + 1);
      renderQty();
      renderFbt();
    });

    document.querySelector("[data-add]").addEventListener("click", () => {
      Cart.add({ type: "product", id: product.id, weight: state.weight }, state.qty);
      Cart.flyToBag(document.querySelector("[data-gallery-img]"));
    });
    document.querySelector("[data-order]").addEventListener("click", () => {
      window.open(waLink(orderMessage()), "_blank", "noopener");
    });
    const stickyAdd = document.querySelector("[data-sticky-add]");
    if (stickyAdd) stickyAdd.addEventListener("click", () => {
      Cart.add({ type: "product", id: product.id, weight: state.weight }, state.qty);
      Cart.flyToBag(document.querySelector("[data-gallery-img]"));
    });

    document.querySelector("[data-fbt]").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-add-both]");
      if (!btn) return;
      const partner = getProduct(btn.dataset.addBoth);
      Cart.add({ type: "product", id: product.id, weight: state.weight }, state.qty, { silent: true });
      Cart.add({ type: "product", id: partner.id, weight: btn.dataset.partnerWeight }, 1, { silent: true });
      Cart.showToast(`Added ${product.name} + ${partner.name}`, { action: "View bag", onAction: Cart.open });
      Cart.flyToBag(document.querySelector("[data-gallery-img]"));
    });

    document.querySelectorAll("[data-lb-close]").forEach((el) => el.addEventListener("click", closeLightbox));
    document.querySelector("[data-lb-prev]").addEventListener("click", () => stepLightbox(-1));
    document.querySelector("[data-lb-next]").addEventListener("click", () => stepLightbox(1));
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (event) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") stepLightbox(-1);
      if (event.key === "ArrowRight") stepLightbox(1);
      if (event.key === "Tab") {
        const focusables = Array.from(lightbox.querySelectorAll("button")).filter((b) => b.offsetParent !== null);
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });

    const actions = document.querySelector(".pd-actions");
    if (actions && sticky) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const show = !entry.isIntersecting && entry.boundingClientRect.top < 0;
          sticky.classList.toggle("is-shown", show);
          sticky.setAttribute("aria-hidden", String(!show));
        });
      }, { threshold: 0 });
      io.observe(actions);
    }
  }

  /* ---------- boot ------------------------------------------ */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  function boot() {
    renderHeader();
    renderGallery();
    renderWeights();
    renderQty();
    renderTabs();
    renderFbt();
    renderRelated();
    bind();
    refresh();
  }
})();
