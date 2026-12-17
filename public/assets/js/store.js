/* ==========================================================================
   NEXUS SUMMIT — SHARED STORE
   Ticket bag, saved people, My Agenda, theme, overlays, toasts, WhatsApp,
   countdowns, calendar export. Every page loads this file once.
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.CONFIG || {};
  var DATA = window.DATA || { tickets: [], sessions: [], speakers: [], event: {} };
  var KEYS = CFG.storageKeys || {};
  var currency = CFG.currency || "৳";

  var bag = {};
  var listeners = [];
  var agendaListeners = [];

  var toastTimer = null;
  var activeOverlay = null;
  var lastFocus = null;
  var drawerHideTimer = null;

  /* ------------------------------------------------------------------------
     Safe storage
     ------------------------------------------------------------------------ */
  function key(name, fallback) {
    return KEYS[name] || fallback;
  }

  function readJSON(storageKey, fallback) {
    try {
      var raw = localStorage.getItem(storageKey);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (err) {
      return fallback;
    }
  }

  function writeJSON(storageKey, value) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function readRaw(storageKey) {
    try { return localStorage.getItem(storageKey); } catch (err) { return null; }
  }

  function writeRaw(storageKey, value) {
    try { localStorage.setItem(storageKey, value); } catch (err) {}
  }

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  var ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return ESCAPES[char];
    });
  }

  function money(amount) {
    var n = Number(amount);
    if (!isFinite(n)) n = 0;
    return currency + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });
  }

  function pad(n) { return String(n).padStart(2, "0"); }

  function ticketById(id) {
    return (DATA.tickets || []).filter(function (t) { return t.id === id; })[0] || null;
  }

  function tickets() { return DATA.tickets || []; }

  function isEarlyBird(ticket) {
    if (!ticket || !ticket.earlyBirdPrice || !ticket.earlyBirdEnds) return false;
    return Date.now() < new Date(ticket.earlyBirdEnds).getTime();
  }

  function priceOf(ticket) {
    if (!ticket) return 0;
    return isEarlyBird(ticket) ? ticket.earlyBirdPrice : ticket.price;
  }

  function groupSize(ticket) { return Math.max(1, Number(ticket && ticket.groupSize) || 1); }

  function maxBundles(ticket) {
    if (!ticket) return 0;
    var left = Math.max(0, Number(ticket.seatsLeft) || 0);
    var limit = Math.floor(left / groupSize(ticket));
    return Math.min(limit, groupSize(ticket) > 1 ? 4 : 10);
  }

  function seatPercent(ticket) {
    var total = Number(ticket.seats) || 0;
    var left = Number(ticket.seatsLeft) || 0;
    if (!total) return 0;
    return Math.min(100, Math.max(0, Math.round(((total - left) / total) * 100)));
  }

  function trackColor(trackName) {
    var found = (DATA.tracks || []).filter(function (t) { return t.name === trackName; })[0];
    return found ? found.color : "var(--primary)";
  }

  function sessionStart(session) {
    var day = (DATA.event.days || []).filter(function (d) { return d.n === session.day; })[0];
    if (!day) return new Date();
    return new Date(day.date + "T" + session.start + ":00+06:00");
  }

  function sessionEnd(session) {
    var day = (DATA.event.days || []).filter(function (d) { return d.n === session.day; })[0];
    if (!day) return new Date();
    return new Date(day.date + "T" + session.end + ":00+06:00");
  }

  function dayLabel(n) {
    var day = (DATA.event.days || []).filter(function (d) { return d.n === n; })[0];
    return day ? day.label : "Day " + n;
  }

  function dateRange() {
    var days = DATA.event.days || [];
    if (!days.length) return "";
    var first = new Date(days[0].date + "T12:00:00+06:00");
    var last = new Date(days[days.length - 1].date + "T12:00:00+06:00");
    var fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "long", year: "numeric" });
    if (days.length === 1) return fmt.format(first);
    var firstParts = fmt.formatToParts(first);
    var lastParts = fmt.formatToParts(last);
    var get = function (parts, type) { return (parts.filter(function (p) { return p.type === type; })[0] || {}).value || ""; };
    if (get(firstParts, "month") === get(lastParts, "month") && get(firstParts, "year") === get(lastParts, "year")) {
      return get(firstParts, "day") + "–" + get(lastParts, "day") + " " + get(firstParts, "month") + " " + get(firstParts, "year");
    }
    return fmt.format(first) + " – " + fmt.format(last);
  }

  function nowInDhaka() {
    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Dhaka",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false
    }).formatToParts(new Date());
    var out = {};
    parts.forEach(function (p) { if (p.type !== "literal") out[p.type] = p.value; });
    if (out.hour === "24") out.hour = "00";
    return out;
  }

  function formatNow() {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dhaka", day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: true
    }).format(new Date());
  }

  function formatShort(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dhaka", day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: true
    }).format(date);
  }

  /* ------------------------------------------------------------------------
     Reference IDs and WhatsApp
     ------------------------------------------------------------------------ */
  function refId() {
    var now = nowInDhaka();
    var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var suffix = "";
    for (var i = 0; i < 4; i++) suffix += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    var prefix = CFG.refPrefix || "NX";
    return prefix + "-" + now.year.slice(-2) + now.month + now.day + "-" + suffix;
  }

  function whatsappLink(message) {
    var number = String(CFG.whatsappNumber || "").replace(/\D/g, "");
    return "https://wa.me/" + number + "?text=" + encodeURIComponent(String(message || ""));
  }

  /* ------------------------------------------------------------------------
     Bag
     ------------------------------------------------------------------------ */
  function loadBag() {
    var stored = readJSON(key("cart", "nx.bag.v1"), {});
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) return;
    Object.keys(stored).forEach(function (id) {
      var qty = Math.floor(Number(stored[id]));
      var ticket = ticketById(id);
      if (!ticket || !isFinite(qty) || qty <= 0) return;
      var cap = Math.max(1, maxBundles(ticket));
      bag[id] = Math.min(qty, cap);
    });
  }

  function persistBag() {
    var plain = {};
    Object.keys(bag).forEach(function (id) { plain[id] = bag[id]; });
    writeJSON(key("cart", "nx.bag.v1"), plain);
  }

  function entries() {
    return Object.keys(bag).map(function (id) {
      var ticket = ticketById(id);
      if (!ticket) return null;
      var qty = bag[id];
      var unit = priceOf(ticket);
      return {
        id: id,
        ticket: ticket,
        qty: qty,
        seats: qty * groupSize(ticket),
        unit: unit,
        total: unit * qty,
        early: isEarlyBird(ticket),
        group: groupSize(ticket)
      };
    }).filter(Boolean);
  }

  function count() {
    return entries().reduce(function (sum, entry) { return sum + entry.seats; }, 0);
  }

  function bundleCount() {
    return entries().reduce(function (sum, entry) { return sum + entry.qty; }, 0);
  }

  function subtotal() {
    return entries().reduce(function (sum, entry) { return sum + entry.total; }, 0);
  }

  function serviceCharge() {
    return Number((CFG.charges && CFG.charges.service) || 0);
  }

  function total() {
    return subtotal() + serviceCharge();
  }

  function notify() {
    renderBagUI();
    listeners.forEach(function (fn) { fn(); });
  }

  function bumpBadge() {
    document.querySelectorAll("[data-bag-count]").forEach(function (badge) {
      badge.classList.remove("bump");
      void badge.offsetWidth;
      badge.classList.add("bump");
    });
  }

  function flyTo(sourceEl, targetEl) {
    if (!sourceEl || !targetEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var from = sourceEl.getBoundingClientRect();
    var to = targetEl.getBoundingClientRect();
    if (!to.width && !to.height) return;
    var startX = from.left + from.width / 2;
    var startY = from.top + from.height / 2;
    var endX = to.left + to.width / 2;
    var endY = to.top + to.height / 2;
    var dot = document.createElement("span");
    dot.className = "fly-dot";
    dot.style.left = startX - 8 + "px";
    dot.style.top = startY - 8 + "px";
    document.body.appendChild(dot);
    requestAnimationFrame(function () {
      dot.style.transform = "translate(" + (endX - startX) + "px," + (endY - startY) + "px) scale(.3)";
      dot.style.opacity = "0.2";
    });
    setTimeout(function () { dot.remove(); }, 700);
  }

  function bagTarget() {
    var candidates = document.querySelectorAll("[data-bag-target]");
    for (var i = 0; i < candidates.length; i++) {
      var rect = candidates[i].getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) return candidates[i];
    }
    return candidates[0] || null;
  }

  function add(id, qty, sourceEl) {
    var ticket = ticketById(id);
    if (!ticket) return false;
    qty = Math.max(1, Math.floor(Number(qty) || 1));
    var cap = maxBundles(ticket);
    if (cap < 1) {
      toast("This ticket is sold out", "danger");
      return false;
    }
    var current = bag[id] || 0;
    var next = Math.min(cap, current + qty);
    if (next === current) {
      toast("That is all we have left for " + ticket.name, "danger");
      return false;
    }
    bag[id] = next;
    persistBag();
    notify();
    bumpBadge();
    if (sourceEl) flyTo(sourceEl, bagTarget() || sourceEl);

    toast(ticket.name + (ticket.groupSize > 1 ? " bundle" : "") + " added to bag · " + count() + " pass" + (count() === 1 ? "" : "es"));

    if (sourceEl && sourceEl.classList.contains("js-add")) {
      if (!sourceEl.dataset.label) sourceEl.dataset.label = sourceEl.innerHTML;
      var width = sourceEl.getBoundingClientRect().width;
      sourceEl.style.minWidth = width + "px";
      sourceEl.classList.add("is-added");
      sourceEl.innerHTML = '<i data-lucide="check"></i> Added';
      if (window.lucide) window.lucide.createIcons();
      clearTimeout(sourceEl._addedTimer);
      sourceEl._addedTimer = setTimeout(function () {
        sourceEl.classList.remove("is-added");
        sourceEl.innerHTML = sourceEl.dataset.label;
        sourceEl.style.minWidth = "";
        if (window.lucide) window.lucide.createIcons();
      }, 1500);
    }
    return true;
  }

  function setQty(id, qty) {
    var ticket = ticketById(id);
    if (!ticket) return;
    qty = Math.floor(Number(qty) || 0);
    if (qty <= 0) {
      delete bag[id];
    } else {
      bag[id] = Math.min(qty, Math.max(1, maxBundles(ticket)));
    }
    persistBag();
    notify();
  }

  function remove(id) {
    if (!bag[id]) return;
    var ticket = ticketById(id);
    delete bag[id];
    persistBag();
    notify();
    if (ticket) toast(ticket.name + " removed from bag");
  }

  function clear() {
    bag = {};
    persistBag();
    notify();
  }

  function bagEmptyHTML() {
    return '' +
      '<div class="empty-state">' +
        '<span class="empty-icon"><i data-lucide="ticket"></i></span>' +
        '<h3>Your bag is empty</h3>' +
        '<p>Pick a pass and it will wait here while you look around.</p>' +
        '<a href="/#tickets" class="btn btn-primary mt-5" data-close-bag>Browse tickets</a>' +
      '</div>';
  }

  function bagRowHTML(entry) {
    var t = entry.ticket;
    var unitNote = entry.group > 1
      ? money(entry.unit) + " per group of " + entry.group
      : money(entry.unit) + " per pass";
    return '' +
      '<div class="bag-row">' +
        '<span class="bag-thumb"><i data-lucide="ticket"></i></span>' +
        '<div class="min-w-0 flex-1">' +
          '<div class="bag-line">' +
            '<div class="min-w-0">' +
              '<p class="bag-name">' + esc(t.name) + '</p>' +
              '<p class="bag-meta">' + esc(unitNote) + ' · ' + entry.seats + ' seat' + (entry.seats === 1 ? "" : "s") + '</p>' +
            '</div>' +
            '<button type="button" class="bag-remove" data-bag-remove="' + esc(t.id) + '" aria-label="Remove ' + esc(t.name) + ' from bag">' +
              '<i data-lucide="trash-2"></i>' +
            '</button>' +
          '</div>' +
          '<div class="mt-2.5 flex items-center justify-between gap-3">' +
            '<div class="qty-step">' +
              '<button type="button" data-bag-dec="' + esc(t.id) + '" aria-label="Decrease ' + esc(t.name) + ' quantity"><i data-lucide="minus"></i></button>' +
              '<span>' + entry.qty + '</span>' +
              '<button type="button" data-bag-inc="' + esc(t.id) + '" aria-label="Increase ' + esc(t.name) + ' quantity"' + (entry.qty >= maxBundles(t) ? " disabled" : "") + '><i data-lucide="plus"></i></button>' +
            '</div>' +
            '<span class="bag-total">' + money(entry.total) + '</span>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function renderBagUI() {
    var box = document.getElementById("bag-items");
    var list = entries();
    var passes = count();

    document.querySelectorAll("[data-bag-count]").forEach(function (badge) {
      badge.textContent = passes;
      badge.style.display = passes ? "inline-grid" : "none";
    });

    var subtitle = document.getElementById("bag-subtitle");
    if (subtitle) subtitle.textContent = passes ? passes + " pass" + (passes === 1 ? "" : "es") + " held" : "No tickets yet";

    if (box) box.innerHTML = list.length ? list.map(bagRowHTML).join("") : bagEmptyHTML();

    var foot = document.getElementById("bag-footer");
    if (foot) foot.style.display = list.length ? "block" : "none";

    var totalEl = document.getElementById("bag-subtotal");
    if (totalEl) totalEl.textContent = money(subtotal());

    var note = document.getElementById("bag-early-note");
    if (note) {
      var earlySaving = list.reduce(function (sum, entry) {
        var t = entry.ticket;
        return sum + (entry.early ? (t.price - t.earlyBirdPrice) * entry.qty : 0);
      }, 0);
      note.textContent = earlySaving > 0 ? "You are saving " + money(earlySaving) + " with early-bird pricing." : "Prices switch to regular at 30 November, 23:59.";
    }

    if (window.lucide) window.lucide.createIcons();
  }

  /* ------------------------------------------------------------------------
     Saved people
     ------------------------------------------------------------------------ */
  function savedPeople() {
    var list = readJSON(key("people", "nx.people.v1"), []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (p) {
      return p && typeof p === "object" && (p.name || p.phone || p.email);
    }).slice(0, 6);
  }

  function savePerson(person) {
    if (!person) return;
    var clean = {
      name: String(person.name || "").trim(),
      email: String(person.email || "").trim(),
      phone: String(person.phone || "").trim(),
      org: String(person.org || "").trim(),
      designation: String(person.designation || "").trim(),
      tshirt: String(person.tshirt || "").trim(),
      dietary: String(person.dietary || "").trim()
    };
    if (!clean.name && !clean.phone) return;
    var list = savedPeople().filter(function (p) {
      var samePhone = clean.phone && String(p.phone || "").trim() === clean.phone;
      var sameEmail = clean.email && String(p.email || "").trim().toLowerCase() === clean.email.toLowerCase();
      return !(samePhone || sameEmail);
    });
    list.unshift(clean);
    writeJSON(key("people", "nx.people.v1"), list.slice(0, 6));
  }

  function removePerson(phone) {
    var list = savedPeople().filter(function (p) { return String(p.phone || "") !== String(phone || ""); });
    writeJSON(key("people", "nx.people.v1"), list);
  }

  function getAttendee() {
    var saved = readJSON(key("attendee", "nx.attendee.v1"), null);
    return saved && typeof saved === "object" ? saved : null;
  }

  function saveAttendee(details) {
    if (!details) return;
    writeJSON(key("attendee", "nx.attendee.v1"), details);
    savePerson(details);
  }

  function clearAttendee() {
    try { localStorage.removeItem(key("attendee", "nx.attendee.v1")); } catch (err) {}
    try { localStorage.removeItem(key("people", "nx.people.v1")); } catch (err) {}
  }

  function getHistory() {
    var list = readJSON(key("history", "nx.history.v1"), []);
    return Array.isArray(list) ? list.filter(function (item) {
      return item && typeof item === "object" && item.ref;
    }).slice(0, 20) : [];
  }

  function addHistory(record) {
    if (!record || !record.ref) return;
    var list = getHistory();
    list.unshift(record);
    writeJSON(key("history", "nx.history.v1"), list.slice(0, 20));
  }

  /* ------------------------------------------------------------------------
     My Agenda
     ------------------------------------------------------------------------ */
  function sessionById(id) {
    return (DATA.sessions || []).filter(function (s) { return s.id === id; })[0] || null;
  }

  function agendaIds() {
    var ids = readJSON(key("myAgenda", "nx.myAgenda.v1"), []);
    if (!Array.isArray(ids)) return [];
    return ids.filter(function (id) {
      return typeof id === "string" && !!sessionById(id);
    });
  }

  function agendaSessions() {
    return agendaIds().map(sessionById).filter(Boolean).sort(function (a, b) {
      if (a.day !== b.day) return a.day - b.day;
      return a.start.localeCompare(b.start);
    });
  }

  function isInAgenda(id) { return agendaIds().indexOf(id) !== -1; }

  function notifyAgenda() {
    agendaListeners.forEach(function (fn) { fn(); });
  }

  function syncStars() {
    var ids = agendaIds();
    document.querySelectorAll("[data-star]").forEach(function (btn) {
      var id = btn.getAttribute("data-star");
      var on = ids.indexOf(id) !== -1;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.setAttribute("aria-label", (on ? "Remove " : "Add ") + "session to My Agenda");
      var text = btn.querySelector("[data-star-text]");
      if (text) text.textContent = on ? "In My Agenda" : "Add to My Agenda";
      var label = btn.querySelector("[data-star-label]");
      if (label) label.textContent = on ? "Saved" : "Save";
    });
    document.querySelectorAll("[data-agenda-count]").forEach(function (el) {
      el.textContent = ids.length;
      el.style.display = ids.length ? "inline-grid" : "none";
    });
  }

  function agendaTarget() {
    var candidates = document.querySelectorAll("[data-agenda-target]");
    for (var i = 0; i < candidates.length; i++) {
      var rect = candidates[i].getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) return candidates[i];
    }
    return candidates[0] || null;
  }

  function toggleAgenda(id) {
    var session = sessionById(id);
    if (!session) return false;
    var ids = agendaIds();
    var index = ids.indexOf(id);
    var added = index === -1;
    if (added) ids.push(id); else ids.splice(index, 1);
    writeJSON(key("myAgenda", "nx.myAgenda.v1"), ids);
    syncStars();
    notifyAgenda();

    var button = document.querySelector('[data-star="' + id + '"]');
    var target = agendaTarget();
    if (button && target) {
      target.classList.remove("bump");
      void target.offsetWidth;
      target.classList.add("bump");
      if (added) flyTo(button, target);
    }
    toast(added ? "Added to My Agenda · " + session.start : "Removed from My Agenda");
    return added;
  }

  function clearAgenda() {
    writeJSON(key("myAgenda", "nx.myAgenda.v1"), []);
    syncStars();
    notifyAgenda();
  }

  function addSessions(ids) {
    if (!Array.isArray(ids) || !ids.length) return 0;
    var current = agendaIds();
    var added = 0;
    ids.forEach(function (id) {
      if (!sessionById(id)) return;
      if (current.indexOf(id) === -1) {
        current.push(id);
        added += 1;
      }
    });
    if (!added) {
      toast("Already in My Agenda");
      return 0;
    }
    writeJSON(key("myAgenda", "nx.myAgenda.v1"), current);
    syncStars();
    notifyAgenda();
    toast(added + " session" + (added === 1 ? "" : "s") + " added to My Agenda");
    return added;
  }

  /* ------------------------------------------------------------------------
     Calendar export
     ------------------------------------------------------------------------ */
  function icsEscape(value) {
    return String(value == null ? "" : value)
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function icsFold(line) {
    var out = "";
    var current = line;
    while (current.length > 73) {
      out += current.slice(0, 73) + "\r\n ";
      current = current.slice(73);
    }
    return out + current;
  }

  function icsDateTime(session, time) {
    var day = (DATA.event.days || []).filter(function (d) { return d.n === session.day; })[0];
    if (!day) return "";
    return day.date.replace(/-/g, "") + "T" + time.replace(":", "") + "00";
  }

  function icsFor(sessionList) {
    var venue = DATA.event.venue || {};
    var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    var lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Nexus Summit//Programme//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:" + icsEscape(DATA.event.name || "Nexus Summit"),
      "X-WR-TIMEZONE:Asia/Dhaka",
      "BEGIN:VTIMEZONE",
      "TZID:Asia/Dhaka",
      "BEGIN:STANDARD",
      "DTSTART:19700101T000000",
      "TZOFFSETFROM:+0600",
      "TZOFFSETTO:+0600",
      "TZNAME:+06",
      "END:STANDARD",
      "END:VTIMEZONE"
    ];

    sessionList.forEach(function (session) {
      var speakers = (session.speakerIds || []).map(function (id) {
        var sp = (DATA.speakers || []).filter(function (s) { return s.id === id; })[0];
        return sp ? sp.name : "";
      }).filter(Boolean).join(", ");
      var description = session.description || "";
      if (speakers) description += "\n\nSpeakers: " + speakers;
      description += "\nTrack: " + (session.track || "General") + "\nSession ID: " + session.id;
      lines.push(
        "BEGIN:VEVENT",
        "UID:" + icsEscape(session.id) + "@nexussummit.local",
        "DTSTAMP:" + stamp,
        "DTSTART;TZID=Asia/Dhaka:" + icsDateTime(session, session.start),
        "DTEND;TZID=Asia/Dhaka:" + icsDateTime(session, session.end),
        "SUMMARY:" + icsEscape(session.title),
        "DESCRIPTION:" + icsEscape(description),
        "LOCATION:" + icsEscape((venue.name || "") + ", " + (venue.address || "")),
        "CATEGORIES:" + icsEscape(session.track || "Nexus Summit"),
        "STATUS:CONFIRMED",
        "END:VEVENT"
      );
    });

    lines.push("END:VCALENDAR");
    return lines.map(icsFold).join("\r\n") + "\r\n";
  }

  function downloadIcs(sessionList, filename) {
    if (!sessionList || !sessionList.length) {
      toast("No sessions selected yet", "danger");
      return;
    }
    var blob = new Blob([icsFor(sessionList)], { type: "text/calendar;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename || "nexus-summit-2026.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
    toast(sessionList.length > 1 ? "Calendar file ready · " + sessionList.length + " sessions" : "Calendar file ready");
  }

  /* ------------------------------------------------------------------------
     Theme
     ------------------------------------------------------------------------ */
  function currentTheme() {
    return document.documentElement.classList.contains("dark") ? "dark" : "light";
  }

  function applyTheme(theme, animate) {
    var dark = theme === "dark";
    if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.classList.add("theme-switching");
      setTimeout(function () { document.documentElement.classList.remove("theme-switching"); }, 320);
    }
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#07070F" : "#F6F4EF");

    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", dark ? "true" : "false");
      btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    });
    document.querySelectorAll("[data-theme-name]").forEach(function (el) {
      el.textContent = dark ? "Dark" : "Light";
    });
  }

  function toggleTheme() {
    var next = currentTheme() === "dark" ? "light" : "dark";
    applyTheme(next, true);
    writeRaw(key("theme", "nx.theme.v1"), next);
  }

  function initTheme() {
    var saved = readRaw(key("theme", "nx.theme.v1"));
    var theme = saved === "dark" || saved === "light"
      ? saved
      : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    applyTheme(theme, false);
  }

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */
  function toast(message, kind) {
    var el = document.getElementById("toast");
    if (!el) return;
    var icon = kind === "danger" ? "alert-triangle" : "check";
    el.className = "toast" + (kind === "danger" ? " is-danger" : "");
    el.innerHTML = '<i data-lucide="' + icon + '"></i><span></span>';
    el.querySelector("span").textContent = message;
    if (window.lucide) window.lucide.createIcons();
    void el.offsetWidth;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2800);
  }

  /* ------------------------------------------------------------------------
     Overlays
     ------------------------------------------------------------------------ */
  function focusables(container) {
    return Array.prototype.slice.call(container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) {
      return el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement;
    });
  }

  function openOverlay(el) {
    if (!el || activeOverlay === el) return;
    if (activeOverlay) {
      var previousFocus = lastFocus;
      closeOverlay(true);
      lastFocus = previousFocus || document.activeElement;
    } else {
      lastFocus = document.activeElement;
    }
    clearTimeout(drawerHideTimer);
    activeOverlay = el;
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    var scrim = document.getElementById("scrim");
    if (scrim) scrim.classList.add("is-open");
    document.body.classList.add("overlay-open");
    setTimeout(function () {
      var items = focusables(el);
      if (items.length) items[0].focus({ preventScroll: true });
    }, 60);
  }

  function closeOverlay(silent) {
    if (!activeOverlay) return;
    var el = activeOverlay;
    activeOverlay = null;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    var scrim = document.getElementById("scrim");
    if (scrim) scrim.classList.remove("is-open");
    document.body.classList.remove("overlay-open");
    if (lastFocus && document.body.contains(lastFocus) && !silent) {
      try { lastFocus.focus({ preventScroll: true }); } catch (err) {}
    }
    lastFocus = null;
  }

  function trapKeydown(event) {
    if (!activeOverlay) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeOverlay();
      return;
    }
    if (event.key !== "Tab") return;
    var items = focusables(activeOverlay);
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------------
     Chrome injection
     ------------------------------------------------------------------------ */
  function mountChrome() {
    if (document.getElementById("bag-drawer")) return;

    var waHref = whatsappLink("Hi, I have a question about the conference");
    var numberLabel = CFG.phone || "+" + (CFG.whatsappNumber || "");
    var menuLinks = [
      { href: "/#about", label: "About", tag: "01" },
      { href: "/#speakers", label: "Speakers", tag: "02" },
      { href: "/agenda", label: "Agenda", tag: "03" },
      { href: "/#tickets", label: "Tickets", tag: "04" },
      { href: "/#venue", label: "Venue", tag: "05" },
      { href: "/#sponsors", label: "Sponsors", tag: "06" },
      { href: "/#faq", label: "FAQ", tag: "07" },
      { href: "/policy", label: "Policies", tag: "08" }
    ];

    var html = '' +
      '<div id="scrim" class="scrim" data-close-overlay aria-hidden="true"></div>' +

      '<aside id="bag-drawer" class="drawer" role="dialog" aria-modal="true" aria-labelledby="bag-title" aria-hidden="true">' +
        '<div class="drawer-head">' +
          '<div>' +
            '<h2 id="bag-title">Your bag</h2>' +
            '<p id="bag-subtitle" class="text-[0.7rem] text-muted mt-0.5">No tickets yet</p>' +
          '</div>' +
          '<button type="button" class="icon-btn" data-close-bag aria-label="Close bag"><i data-lucide="x"></i></button>' +
        '</div>' +
        '<div class="drawer-body" id="bag-items"></div>' +
        '<div class="drawer-foot" id="bag-footer">' +
          '<p id="bag-early-note" class="text-[0.68rem] text-primary mb-2"></p>' +
          '<div class="flex items-baseline justify-between gap-3">' +
            '<span class="text-[0.8rem] text-muted">Subtotal</span>' +
            '<strong id="bag-subtotal" class="text-[1.25rem] tracking-tight">৳0</strong>' +
          '</div>' +
          '<p class="hint mt-1">Payment is arranged manually on WhatsApp. Nothing is charged here.</p>' +
          '<a href="/register" class="btn btn-primary btn-block mt-3">Register <i data-lucide="arrow-right"></i></a>' +
          '<p class="drawer-note"><i data-lucide="shield-check"></i> Tickets are held for 24 hours after verification. No card details are ever collected.</p>' +
        '</div>' +
      '</aside>' +

      '<aside id="menu-drawer" class="drawer drawer-left" role="dialog" aria-modal="true" aria-labelledby="menu-title" aria-hidden="true">' +
        '<div class="drawer-head">' +
          '<div class="logo-mini">' +
            '<span class="logo-mini-mark"><i data-lucide="sparkles"></i></span>' +
            '<span><span class="block text-[0.92rem] font-semibold tracking-tight">' + esc((CFG.shortName || "Nexus Summit").toUpperCase()) + '</span><span class="block text-[0.55rem] uppercase tracking-[0.24em] text-muted">' + esc(DATA.event.city || "Dhaka") + ' · ' + esc(dateRange()) + '</span></span>' +
          '</div>' +
          '<button type="button" class="icon-btn" data-close-menu aria-label="Close menu"><i data-lucide="x"></i></button>' +
        '</div>' +
        '<div class="drawer-body flex flex-col">' +
          '<nav aria-label="Mobile"><div class="menu-list">' +
            menuLinks.map(function (link) {
              return '<a class="menu-link" href="' + link.href + '" data-close-menu><span>' + link.label + '</span><small>' + link.tag + '</small></a>';
            }).join("") +
          '</div></nav>' +
          '<div class="mt-6 flex items-center justify-between gap-4 border-b border-line pb-4">' +
            '<div><p class="text-[0.82rem] font-semibold">Appearance</p><p class="text-[0.68rem] text-muted">Currently <span data-theme-name>Light</span></p></div>' +
            '<button type="button" class="theme-btn" data-theme-toggle aria-label="Switch theme">' +
              '<i data-lucide="sun" class="icon-sun"></i><i data-lucide="moon" class="icon-moon"></i>' +
            '</button>' +
          '</div>' +
          '<button type="button" class="flex w-full items-center justify-between gap-3 border-b border-line py-4 text-left" data-open-bag aria-label="Open ticket bag">' +
            '<span class="flex items-center gap-2 text-[0.85rem] font-semibold"><i data-lucide="ticket" class="h-4 w-4"></i> Your bag</span>' +
            '<span class="flex items-center gap-2 text-[0.7rem] text-muted"><span data-bag-count style="display:none">0</span> View <i data-lucide="arrow-right" class="h-3.5 w-3.5"></i></span>' +
          '</button>' +
          '<a href="/register" class="btn btn-primary btn-block mt-5">Register for the summit <i data-lucide="arrow-up-right"></i></a>' +
          '<div class="mt-5">' +
            '<a href="https://wa.me/' + esc(String(CFG.whatsappNumber || "").replace(/\D/g, "")) + '?text=' + encodeURIComponent("Hi, I have a question about the conference") + '" target="_blank" rel="noopener" class="btn btn-primary btn-block">' +
              '<i data-lucide="message-circle"></i> Ask on WhatsApp' +
            '</a>' +
            '<p class="hint mt-2 text-center">' + esc(numberLabel) + ' · replies 9am–9pm</p>' +
          '</div>' +
          '<div class="mt-auto pt-8 text-[0.66rem] text-muted">' +
            '<p>Nexus Summit · ' + esc(dateRange()) + '</p>' +
            '<p class="mt-1">' + esc((DATA.event.venue && DATA.event.venue.name) || "") + '</p>' +
          '</div>' +
        '</div>' +
      '</aside>' +

      '<div id="toast" class="toast" role="status" aria-live="polite"></div>' +

      '<a class="wa-bubble" id="wa-bubble" href="' + esc(waHref) + '" target="_blank" rel="noopener" aria-label="Chat with the Nexus Summit team on WhatsApp">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.371-.024-.52-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>' +
      '</a>' +
      '<div class="wa-tip" id="wa-tip" role="status">Questions about tickets? We reply in minutes.</div>';

    var host = document.createElement("div");
    host.innerHTML = html;
    while (host.firstChild) document.body.appendChild(host.firstChild);
  }

  /* ------------------------------------------------------------------------
     Countdown helper
     ------------------------------------------------------------------------ */
  function startCountdown(root, targetIso, options) {
    if (!root) return null;
    options = options || {};
    var end = new Date(targetIso).getTime();
    if (!isFinite(end)) end = Date.now();

    function setPart(part, value) {
      root.querySelectorAll('[data-cd="' + part + '"]').forEach(function (el) {
        if (el.textContent !== value) el.textContent = value;
      });
    }

    var timer = null;
    var finished = false;

    function tick() {
      var diff = end - Date.now();
      if (diff <= 0) {
        setPart("d", "00"); setPart("h", "00"); setPart("m", "00"); setPart("s", "00");
        root.setAttribute("data-done", "true");
        if (!finished && options.onDone) options.onDone();
        finished = true;
        clearInterval(timer);
        return;
      }
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor((diff % 86400000) / 3600000);
      var mins = Math.floor((diff % 3600000) / 60000);
      var secs = Math.floor((diff % 60000) / 1000);
      setPart("d", pad(days));
      setPart("h", pad(hours));
      setPart("m", pad(mins));
      setPart("s", pad(secs));
      if (options.onTick) options.onTick(diff);
    }

    tick();
    if (!finished) timer = setInterval(tick, 1000);
    return timer;
  }

  /* ------------------------------------------------------------------------
     Images
     ------------------------------------------------------------------------ */
  function initFade(scope) {
    var root = scope || document;
    root.querySelectorAll("img").forEach(function (img) {
      if (img.classList.contains("fade-img")) return;
      img.classList.add("fade-img");
      if (img.complete && img.naturalWidth) {
        img.classList.add("is-loaded");
      } else {
        img.addEventListener("load", function () { img.classList.add("is-loaded"); }, { once: true });
        img.addEventListener("error", function () { img.classList.add("is-loaded"); }, { once: true });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Global wiring
     ------------------------------------------------------------------------ */
  function bindGlobal() {
    document.addEventListener("click", function (event) {
      var target = event.target;

      var themeBtn = target.closest("[data-theme-toggle]");
      if (themeBtn) {
        event.preventDefault();
        toggleTheme();
        return;
      }

      var openBag = target.closest("[data-open-bag]");
      if (openBag) {
        event.preventDefault();
        openOverlay(document.getElementById("bag-drawer"));
        return;
      }

      var openMenu = target.closest("[data-open-menu]");
      if (openMenu) {
        event.preventDefault();
        openOverlay(document.getElementById("menu-drawer"));
        return;
      }

      var closer = target.closest("[data-close-bag], [data-close-menu], [data-close-overlay]");
      if (closer) {
        if (closer.tagName !== "A") event.preventDefault();
        closeOverlay();
        return;
      }

      var addBtn = target.closest("[data-add-ticket]");
      if (addBtn) {
        event.preventDefault();
        add(addBtn.getAttribute("data-add-ticket"), 1, addBtn);
        return;
      }

      var inc = target.closest("[data-bag-inc]");
      if (inc) {
        var incId = inc.getAttribute("data-bag-inc");
        var incTicket = ticketById(incId);
        if (incTicket) setQty(incId, (bag[incId] || 0) + 1);
        return;
      }

      var dec = target.closest("[data-bag-dec]");
      if (dec) {
        var decId = dec.getAttribute("data-bag-dec");
        setQty(decId, (bag[decId] || 0) - 1);
        return;
      }

      var rem = target.closest("[data-bag-remove]");
      if (rem) {
        remove(rem.getAttribute("data-bag-remove"));
        return;
      }

      var star = target.closest("[data-star]");
      if (star) {
        event.preventDefault();
        toggleAgenda(star.getAttribute("data-star"));
        return;
      }

      var copyBtn = target.closest("[data-copy]");
      if (copyBtn) {
        event.preventDefault();
        var value = copyBtn.getAttribute("data-copy");
        if (!value && copyBtn.getAttribute("data-copy-target")) {
          var source = document.querySelector(copyBtn.getAttribute("data-copy-target"));
          value = source ? (source.value || source.textContent || "") : "";
        }
        copyText(value, copyBtn);
        return;
      }
    });

    document.addEventListener("keydown", trapKeydown);

    window.addEventListener("scroll", function () {
      var header = document.querySelector(".site-header");
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
    }, { passive: true });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1024 && activeOverlay && activeOverlay.id === "menu-drawer") closeOverlay();
    });
  }

  function copyText(value, button) {
    if (!value) return;
    var done = function () {
      toast("Copied to clipboard");
      if (button) {
        var old = button.getAttribute("aria-label");
        button.setAttribute("aria-label", "Copied");
        setTimeout(function () { if (old) button.setAttribute("aria-label", old); }, 1600);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done).catch(function () { fallbackCopy(value, done); });
    } else {
      fallbackCopy(value, done);
    }
  }

  function fallbackCopy(value, done) {
    var input = document.createElement("textarea");
    input.value = value;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    try { document.execCommand("copy"); done(); } catch (err) { toast("Could not copy — select the text manually", "danger"); }
    input.remove();
  }

  /* ------------------------------------------------------------------------
     WhatsApp hint once
     ------------------------------------------------------------------------ */
  function maybeShowWaHint() {
    var hintKey = key("hint", "nx.waHint.v1");
    if (readRaw(hintKey) === "1") return;
    setTimeout(function () {
      var tip = document.getElementById("wa-tip");
      if (!tip || document.body.classList.contains("overlay-open")) return;
      tip.classList.add("is-visible");
      writeRaw(hintKey, "1");
      setTimeout(function () { tip.classList.remove("is-visible"); }, 6000);
    }, 4000);
  }

  /* ------------------------------------------------------------------------
     Config hydration — keeps the owner's details out of the HTML
     ------------------------------------------------------------------------ */
  function hydrateConfig() {
    var defaultMessage = "Hi, I have a question about the conference";

    document.querySelectorAll("[data-wa-link]").forEach(function (link) {
      var message = link.getAttribute("data-wa-msg") || defaultMessage;
      link.setAttribute("href", whatsappLink(message));
      if (!link.hasAttribute("target")) {
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener");
      }
    });

    document.querySelectorAll("[data-phone]").forEach(function (el) {
      if (CFG.phone) el.textContent = CFG.phone;
    });
    document.querySelectorAll("[data-phone-link]").forEach(function (el) {
      var digits = String(CFG.phone || "").replace(/[^\d+]/g, "");
      if (digits) el.setAttribute("href", "tel:" + digits);
    });
    document.querySelectorAll("[data-email]").forEach(function (el) {
      if (CFG.email) el.textContent = CFG.email;
    });
    document.querySelectorAll("[data-email-link]").forEach(function (el) {
      if (CFG.email) el.setAttribute("href", "mailto:" + CFG.email);
    });
    document.querySelectorAll("[data-address]").forEach(function (el) {
      if (CFG.address) el.textContent = CFG.address;
    });
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });

    var event = DATA.event || {};
    document.querySelectorAll("[data-event-dates]").forEach(function (el) { el.textContent = dateRange(); });
    document.querySelectorAll("[data-event-city]").forEach(function (el) { el.textContent = event.city || ""; });
    document.querySelectorAll("[data-event-edition]").forEach(function (el) { el.textContent = event.edition || ""; });
    document.querySelectorAll("[data-venue-name]").forEach(function (el) { el.textContent = (event.venue && event.venue.name) || ""; });
    document.querySelectorAll("[data-venue-address]").forEach(function (el) { el.textContent = (event.venue && event.venue.address) || ""; });
    document.querySelectorAll("[data-speaker-count]").forEach(function (el) {
      el.textContent = (DATA.speakers || []).length + " speakers";
    });
    document.querySelectorAll("[data-session-count]").forEach(function (el) {
      var content = (DATA.sessions || []).filter(function (s) { return s.type !== "Break"; }).length;
      el.textContent = content + " sessions";
    });
    document.querySelectorAll("[data-content-count]").forEach(function (el) {
      el.textContent = (DATA.sessions || []).filter(function (s) { return s.type !== "Break"; }).length;
    });
    document.querySelectorAll("[data-speaker-number]").forEach(function (el) {
      el.textContent = (DATA.speakers || []).length;
    });

    var firstTicket = tickets().filter(function (t) { return t.earlyBirdEnds; })[0];
    if (firstTicket) {
      var deadline = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Dhaka", day: "numeric", month: "long"
      }).format(new Date(firstTicket.earlyBirdEnds));
      document.querySelectorAll("[data-early-deadline]").forEach(function (el) { el.textContent = deadline; });
    }

    var mapLink = document.querySelector("[data-venue-map]");
    if (mapLink && event.venue && event.venue.mapQuery) {
      mapLink.setAttribute("href", "https://maps.google.com/?q=" + encodeURIComponent(event.venue.mapQuery));
    }
  }

  /* ------------------------------------------------------------------------
     Footer overlap + init
     ------------------------------------------------------------------------ */
  function watchFooter() {
    if (!("IntersectionObserver" in window)) return;
    var bottom = document.querySelector(".footer-bottom");
    if (!bottom) return;
    new IntersectionObserver(function (entries) {
      document.body.classList.toggle("at-footer", entries[0].isIntersecting);
    }, { rootMargin: "0px 0px -10px 0px" }).observe(bottom);
  }

  function init() {
    mountChrome();
    initTheme();
    hydrateConfig();
    loadBag();
    bindGlobal();
    renderBagUI();
    syncStars();
    initFade();
    maybeShowWaHint();
    watchFooter();
    if (window.lucide) window.lucide.createIcons();
    if (window.innerWidth > 0) {
      var header = document.querySelector(".site-header");
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
    }
  }

  /* ------------------------------------------------------------------------
     Public API
     ------------------------------------------------------------------------ */
  window.Store = {
    init: init,
    esc: esc,
    money: money,
    refId: refId,
    whatsappLink: whatsappLink,
    formatNow: formatNow,
    formatShort: formatShort,
    dateRange: dateRange,
    dayLabel: dayLabel,

    tickets: tickets,
    ticketById: ticketById,
    priceOf: priceOf,
    isEarlyBird: isEarlyBird,
    groupSize: groupSize,
    maxBundles: maxBundles,
    seatPercent: seatPercent,
    trackColor: trackColor,

    add: add,
    setQty: setQty,
    remove: remove,
    clear: clear,
    entries: entries,
    count: count,
    bundleCount: bundleCount,
    subtotal: subtotal,
    serviceCharge: serviceCharge,
    total: total,
    renderBagUI: renderBagUI,
    onChange: function (fn) { if (typeof fn === "function") listeners.push(fn); },
    openBag: function () { openOverlay(document.getElementById("bag-drawer")); },
    closeOverlay: closeOverlay,

    savedPeople: savedPeople,
    savePerson: savePerson,
    removePerson: removePerson,
    getAttendee: getAttendee,
    saveAttendee: saveAttendee,
    clearAttendee: clearAttendee,
    getHistory: getHistory,
    addHistory: addHistory,

    sessions: function () { return DATA.sessions || []; },
    sessionById: sessionById,
    sessionStart: sessionStart,
    sessionEnd: sessionEnd,
    agendaIds: agendaIds,
    agendaSessions: agendaSessions,
    isInAgenda: isInAgenda,
    toggleAgenda: toggleAgenda,
    addSessions: addSessions,
    clearAgenda: clearAgenda,
    syncStars: syncStars,
    onAgendaChange: function (fn) { if (typeof fn === "function") agendaListeners.push(fn); },
    downloadIcs: downloadIcs,

    toast: toast,
    applyTheme: applyTheme,
    currentTheme: currentTheme,
    startCountdown: startCountdown,
    initFade: initFade,
    initImages: initFade,
    copyText: copyText
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
