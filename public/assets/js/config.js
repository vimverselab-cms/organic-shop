/* ============================================================
   MOUBAN — site configuration
   THIS IS THE ONLY FILE MOST OWNERS NEED TO EDIT.

   Everything commercial lives here: brand name, WhatsApp number,
   delivery charges, storage keys and contact details. No other
   file hardcodes these values — pages read them through CONFIG.
   ============================================================ */

const CONFIG = {
  /* Brand ---------------------------------------------------- */
  brandName: "Mouban",
  brandNameBn: "মৌবন",
  tagline: "Pure food, the way nature made it",
  since: "2019",

  /* Orders ---------------------------------------------------
     whatsappNumber: international format, digits only.
     No plus sign, no spaces, no dashes.
     Example: Bangladesh 01817-807594 becomes 8801817807594.     */
  whatsappNumber: "8801817807594",

  /* Reference prefix for order IDs, e.g. MB-261114-K7Q2 -------- */
  refPrefix: "MB",

  /* Currency -------------------------------------------------
     Prices are stored as plain numbers in products.js.          */
  currency: "৳",

  /* Delivery charges (BDT) ----------------------------------- */
  delivery: {
    insideDhaka: 70,
    outsideDhaka: 150,
  },

  /* Local storage keys --------------------------------------
     Change these only if you run two shops on one domain.       */
  storageKeys: {
    cart: "os_cart",
    address: "os_address",
    welcome: "os_welcome_seen",
    theme: "os.theme.v1",
    orders: "os_orders.v1",
  },

  /* Contact details shown in the footer, checkout and policy -- */
  phoneDisplay: "+880 1817 807594",
  email: "hello@mouban.com.bd",
  address: "House 27, Road 11, Banani, Dhaka 1213",
  hours: "Saturday – Thursday, 9:00 am – 8:00 pm",
  mapNote: "Deliveries across all 64 districts of Bangladesh",

  /* Social profiles — paste the shop's real URLs -------------- */
  socials: {
    facebook: "https://facebook.com/",
    instagram: "https://instagram.com/",
    youtube: "https://youtube.com/",
    tiktok: "https://tiktok.com/",
  },

  /* Pre-filled WhatsApp messages ------------------------------ */
  messages: {
    greeting: "Hi Mouban, I want to know about your products.",
    offers: "Hi Mouban, please add me to your WhatsApp offers list.",
    purity: "Hi Mouban, can you share the lab report for this batch?",
  },

  policyUpdated: "14 November 2026",
};

/* Keep CONFIG out of accidental global collisions in console. */
Object.freeze(CONFIG.delivery);
Object.freeze(CONFIG.storageKeys);
Object.freeze(CONFIG.messages);
