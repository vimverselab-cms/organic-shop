/* ============================================================
   MOUBAN — checkout
   Validates the form, saves the address, calculates delivery
   from CONFIG and hands the order to WhatsApp.
   ============================================================ */

(function () {
  "use strict";

  const form = document.getElementById("checkout-form");
  if (!form) return;

  const main = document.getElementById("checkout-main");
  const empty = document.getElementById("checkout-empty");
  const success = document.getElementById("checkout-success");
  const sumLines = document.querySelector("[data-sum-lines]");
  const sumSubtotal = document.querySelector("[data-sum-subtotal]");
  const sumDelivery = document.querySelector("[data-sum-delivery]");
  const sumTotal = document.querySelector("[data-sum-total]");
  const sumZone = document.querySelector("[data-sum-zone]");
  const savedBar = document.querySelector("[data-saved-bar]");
  const submitError = document.querySelector("[data-submit-error]");

  const fields = {
    name: document.getElementById("co-name"),
    phone: document.getElementById("co-phone"),
    address: document.getElementById("co-address"),
    area: document.getElementById("co-area"),
    district: document.getElementById("co-district"),
    note: document.getElementById("co-note"),
  };

  const DISTRICTS = [
    "Dhaka", "Faridpur", "Gazipur", "Gopalganj", "Kishoreganj", "Madaripur", "Manikganj", "Munshiganj",
    "Narayanganj", "Narsingdi", "Rajbari", "Shariatpur", "Tangail",
    "Chattogram", "Bandarban", "Brahmanbaria", "Chandpur", "Cumilla", "Cox's Bazar", "Feni", "Khagrachhari",
    "Lakshmipur", "Noakhali", "Rangamati",
    "Khulna", "Bagerhat", "Chuadanga", "Jashore", "Jhenaidah", "Kushtia", "Magura", "Meherpur", "Narail", "Satkhira",
    "Rajshahi", "Bogura", "Chapainawabganj", "Joypurhat", "Naogaon", "Natore", "Pabna", "Sirajganj",
    "Rangpur", "Dinajpur", "Gaibandha", "Kurigram", "Lalmonirhat", "Nilphamari", "Panchagarh", "Thakurgaon",
    "Barishal", "Barguna", "Bhola", "Jhalokathi", "Patuakhali", "Pirojpur",
    "Sylhet", "Habiganj", "Moulvibazar", "Sunamganj",
    "Mymensingh", "Jamalpur", "Netrokona", "Sherpur",
  ];

  let zone = "inside";
  let completed = false;
  let lastMessage = "";

  /* ---------- storage --------------------------------------- */
  function readSaved() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKeys.address);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function writeSaved(data) {
    try {
      localStorage.setItem(CONFIG.storageKeys.address, JSON.stringify(data));
    } catch (err) { /* private mode — the order still goes through */ }
  }

  function clearSaved() {
    try {
      localStorage.removeItem(CONFIG.storageKeys.address);
    } catch (err) { /* ignore */ }
  }

  /* ---------- districts & prefill ---------------------------- */
  fields.district.innerHTML = `<option value="">Choose a district</option>` +
    DISTRICTS.map((d) => `<option value="${d}">${d}</option>`).join("");

  const saved = readSaved();
  const savedZone = saved && saved.zone === "outside" ? "outside" : "inside";

  if (saved) {
    fields.name.value = saved.name || "";
    fields.phone.value = saved.phone || "";
    fields.address.value = saved.address || "";
    fields.area.value = saved.area || "";
    if (saved.district && DISTRICTS.includes(saved.district)) fields.district.value = saved.district;
    zone = savedZone;
    form.querySelectorAll('input[name="zone"]').forEach((radio) => {
      radio.checked = radio.value === zone;
    });
    if (savedBar) savedBar.hidden = false;
  }

  /* ---------- zones & totals -------------------------------- */
  function zoneInfo() {
    return zone === "inside"
      ? { label: "Inside Dhaka", fee: CONFIG.delivery.insideDhaka, short: "inside Dhaka" }
      : { label: "Outside Dhaka", fee: CONFIG.delivery.outsideDhaka, short: "outside Dhaka" };
  }

  function renderSummary() {
    if (completed) return;
    const rows = Cart.lines();
    if (!rows.length) {
      showEmpty();
      return;
    }
    if (main) main.hidden = false;
    if (empty) empty.hidden = true;
    if (success) success.hidden = true;

    sumLines.innerHTML = rows.map((line) => {
      const d = line.data;
      const meta = line.type === "combo" ? d.meta : `${line.weight} × ${line.qty}`;
      return `
        <div class="sum-line">
          <img src="${d.image}" alt="${escAttr(d.name)}" width="54" height="58" loading="lazy" onerror="this.onerror=null;this.src='/assets/img/fallback-product.svg'">
          <span>
            <span class="sl-name">${escHtml(d.name)}</span>
            <span class="sl-meta">${line.type === "combo" ? "Combo pack" : meta}</span>
          </span>
          <span class="sl-price">${money(d.price * line.qty)}</span>
        </div>`;
    }).join("");

    const info = zoneInfo();
    const subtotal = Cart.subtotal();
    const total = subtotal + info.fee;
    sumSubtotal.textContent = money(subtotal);
    sumDelivery.textContent = money(info.fee);
    sumTotal.textContent = money(total);
    if (sumZone) sumZone.textContent = `(${info.short})`;
    if (document.querySelector("[data-zone-inside]")) document.querySelector("[data-zone-inside]").textContent = money(CONFIG.delivery.insideDhaka);
    if (document.querySelector("[data-zone-outside]")) document.querySelector("[data-zone-outside]").textContent = money(CONFIG.delivery.outsideDhaka);
  }

  function showEmpty() {
    if (main) main.hidden = true;
    if (empty) empty.hidden = false;
    if (success) success.hidden = true;
    document.title = "Your bag is empty — Mouban";
    refreshIcons();
  }

  /* ---------- form ------------------------------------------ */
  function fieldOf(input) {
    return input ? input.closest(".field") : null;
  }

  function setError(input, ok, message) {
    if (!input) return ok;
    const field = fieldOf(input);
    if (!field) return ok;
    field.classList.toggle("is-invalid", !ok);
    input.setAttribute("aria-invalid", String(!ok));
    const error = field.querySelector(".error");
    if (error && message) {
      const text = error.querySelector("span");
      if (text) text.textContent = message;
    }
    return ok;
  }

  function validate() {
    const phone = fields.phone.value.replace(/[^0-9]/g, "");
    let ok = true;
    ok = setError(fields.name, fields.name.value.trim().length >= 2, "Please enter your full name.") && ok;
    ok = setError(fields.phone, /^01[3-9]\d{8}$/.test(phone), "Use a valid BD mobile, e.g. 01817807594.") && ok;
    ok = setError(fields.address, fields.address.value.trim().length >= 10, "Add a full street address with a landmark.") && ok;
    ok = setError(fields.area, fields.area.value.trim().length >= 2, "Please add your area or thana.") && ok;
    ok = setError(fields.district, !!fields.district.value, "Choose your district.") && ok;
    return ok;
  }

  function buildMessage(ref) {
    const info = zoneInfo();
    const rows = Cart.lines();
    const subtotal = Cart.subtotal();
    const total = subtotal + info.fee;
    const address = [fields.address.value.trim(), fields.area.value.trim(), fields.district.value]
      .filter(Boolean).join(", ");
    const note = fields.note.value.trim();

    const lines = [
      "🍯 NEW ORDER",
      `🔖 Ref: ${ref}`,
      "",
      `👤 Name: ${fields.name.value.trim()}`,
      `📞 Phone: ${fields.phone.value.replace(/[^0-9]/g, "")}`,
      `📍 Address: ${address}`,
      `🚚 Delivery: ${info.label} (${money(info.fee)})`,
    ];
    if (note) lines.push(`📝 Note: ${note}`);
    lines.push("", "🛒 Items:");
    rows.forEach((line, i) => {
      const d = line.data;
      if (line.type === "combo") {
        lines.push(`${i + 1}. Combo: ${d.name} [ID: ${line.id}] × ${line.qty} = ${money(d.price * line.qty)}`);
      } else {
        lines.push(`${i + 1}. ${d.name} (${line.weight}) [ID: ${line.id}] × ${line.qty} = ${money(d.price * line.qty)}`);
      }
    });
    lines.push(
      "",
      `Subtotal: ${money(subtotal)}`,
      `Delivery: ${money(info.fee)}`,
      `Total: ${money(total)}`,
      "Payment: Cash on Delivery",
      `Order time: ${new Date().toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}`
    );
    return { message: lines.join("\n"), total };
  }

  function orderRef() {
    const now = new Date();
    const stamp = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `${CONFIG.refPrefix}-${stamp}-${rand}`;
  }

  /* A small local record of the last 20 submissions — nothing leaves
     the browser. The authoritative copy is the WhatsApp message. */
  function saveHistory(record) {
    try {
      const raw = localStorage.getItem(CONFIG.storageKeys.orders);
      const list = raw ? JSON.parse(raw) : [];
      const history = Array.isArray(list) ? list : [];
      history.unshift(record);
      localStorage.setItem(CONFIG.storageKeys.orders, JSON.stringify(history.slice(0, 20)));
    } catch (err) { /* private mode — the order still reaches WhatsApp */ }
  }

  /* ---------- submit ---------------------------------------- */
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (submitError) submitError.hidden = true;
    if (!Cart.lines().length) {
      showEmpty();
      return;
    }
    if (!validate()) {
      if (submitError) submitError.hidden = false;
      const firstBad = form.querySelector(".field.is-invalid .input, .field.is-invalid .select, .field.is-invalid .textarea");
      if (firstBad) firstBad.focus();
      return;
    }

    const ref = orderRef();
    const built = buildMessage(ref);
    lastMessage = built.message.length > 1800
      ? `${built.message.slice(0, 1740)}\n… (message shortened — full list in your bag)`
      : built.message;

    writeSaved({
      name: fields.name.value.trim(),
      phone: fields.phone.value.replace(/[^0-9]/g, ""),
      address: fields.address.value.trim(),
      area: fields.area.value.trim(),
      district: fields.district.value,
      zone,
    });

    saveHistory({
      ref,
      at: new Date().toISOString(),
      name: fields.name.value.trim(),
      phone: fields.phone.value.replace(/[^0-9]/g, ""),
      items: Cart.lines().map((line) => ({
        id: line.id,
        name: line.data.name,
        weight: line.type === "combo" ? "set" : line.weight,
        qty: line.qty,
        price: line.data.price,
      })),
      subtotal: Cart.subtotal(),
      delivery: zoneInfo().fee,
      total: built.total,
    });

    const win = window.open(waLink(lastMessage), "_blank", "noopener");
    if (!win) {
      /* Pop-up blocked: still show the success screen with a manual link. */
      Cart.showToast("Pop-up blocked — use the WhatsApp button below", { kind: "wa", duration: 6000 });
    }

    completed = true;
    document.querySelector("[data-success-ref]").textContent = ref;
    const link = document.querySelector("[data-success-link]");
    if (link) link.href = waLink(lastMessage);
    if (main) main.hidden = true;
    if (empty) empty.hidden = true;
    if (success) {
      success.hidden = false;
      const focusTarget = success.querySelector("[data-success-focus]");
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }
    document.title = "Order prepared — Mouban";
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    Cart.clear();
    refreshIcons();
  });

  /* ---------- zone change ----------------------------------- */
  form.querySelectorAll('input[name="zone"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      zone = radio.value;
      renderSummary();
    });
  });

  /* ---------- clear saved details --------------------------- */
  document.querySelectorAll("[data-clear-saved]").forEach((btn) => {
    btn.addEventListener("click", () => {
      clearSaved();
      Object.values(fields).forEach((input) => {
        if (!input) return;
        if (input.tagName === "SELECT") input.value = "";
        else input.value = "";
        input.removeAttribute("aria-invalid");
        const field = fieldOf(input);
        if (field) field.classList.remove("is-invalid");
      });
      zone = "inside";
      form.querySelectorAll('input[name="zone"]').forEach((radio) => {
        radio.checked = radio.value === "inside";
      });
      if (savedBar) savedBar.hidden = true;
      renderSummary();
      Cart.showToast("Saved details cleared from this device");
      fields.name.focus();
    });
  });

  /* ---------- clear invalid state on input ------------------ */
  Object.values(fields).forEach((input) => {
    if (!input) return;
    const eventName = input.tagName === "SELECT" ? "change" : "input";
    input.addEventListener(eventName, () => {
      const field = fieldOf(input);
      if (field && field.classList.contains("is-invalid")) {
        field.classList.remove("is-invalid");
        input.removeAttribute("aria-invalid");
      }
      if (submitError) submitError.hidden = true;
    });
  });

  /* ---------- utilities ------------------------------------- */
  function escHtml(value) {
    return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function escAttr(value) {
    return escHtml(value).replace(/"/g, "&quot;");
  }
  function refreshIcons() {
    if (window.refreshIcons) window.refreshIcons();
    else if (window.lucide) window.lucide.createIcons();
  }

  /* ---------- boot ------------------------------------------ */
  Cart.onChange(renderSummary);
  renderSummary();
  refreshIcons();
})();
