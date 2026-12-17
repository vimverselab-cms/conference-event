/* ==========================================================================
   NEXUS SUMMIT — OWNER CONFIG
   This is the only file you need to touch for brand, contact, payment and
   storage details. Every page reads these values through CONFIG.
   ========================================================================== */

const CONFIG = {
  /* ---- Identity -------------------------------------------------------- */
  eventName: "NEXUS SUMMIT 2026",
  shortName: "Nexus Summit",
  edition: "4th edition",
  refPrefix: "NX",

  /* ---- Contact --------------------------------------------------------- */
  // International format, digits only. Used for every WhatsApp link.
  whatsappNumber: "8801817807594",
  phone: "+880 1817 807594",
  email: "hello@nexussummit.com",
  address: "Bangabandhu International Conference Center, Agargaon, Dhaka 1207",

  /* ---- Money ----------------------------------------------------------- */
  currency: "৳",
  charges: {
    // Flat service charge added per registration at checkout (0 = free).
    service: 0,
    note: "Ticket prices include VAT and service charge."
  },

  /* ---- Manual payment accounts ---------------------------------------- */
  // Attendees pay manually, then paste the transaction ID. Never ask for
  // card numbers, PINs or passwords.
  payment: {
    bkash: {
      label: "bKash",
      number: "01711 234 567",
      note: "Send Money · Personal"
    },
    nagad: {
      label: "Nagad",
      number: "01911 234 567",
      note: "Send Money · Personal"
    },
    rocket: {
      label: "Rocket",
      number: "017112345671",
      note: "Send Money · Personal"
    },
    bank: {
      label: "Bank transfer",
      name: "BRAC Bank",
      accountName: "Nexus Events Ltd.",
      account: "1501 204 556 7890",
      branch: "Gulshan Branch, Dhaka",
      routing: "060260123",
      note: "Use your reference ID as the transfer narration."
    }
  },

  /* ---- Browser storage ------------------------------------------------ */
  // Versioned keys. Changing a key resets that piece of local data.
  storageKeys: {
    cart: "nx.bag.v1",
    attendee: "nx.attendee.v1",
    people: "nx.people.v1",
    myAgenda: "nx.myAgenda.v1",
    history: "nx.history.v1",
    theme: "nx.theme.v1",
    hint: "nx.waHint.v1"
  },

  /* ---- Social links (replace with your own profiles) ------------------ */
  social: {
    facebook: "https://www.facebook.com/",
    instagram: "https://www.instagram.com/",
    youtube: "https://www.youtube.com/",
    tiktok: "https://www.tiktok.com/",
    linkedin: "https://www.linkedin.com/"
  }
};

/* Expose for classic scripts and for the inline theme bootstrap in <head>. */
window.CONFIG = CONFIG;
