/* ==========================================================================
   NEXUS SUMMIT — REGISTRATION
   One attendee form per pass, manual payment with a required TrxID,
   WhatsApp handoff, reference ID, printable passes with QR codes and
   a last-20 local history. No card, PIN or password fields.
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.CONFIG || {};
  var DATA = window.DATA || {};
  var Store = window.Store;
  if (!Store) return;

  var q = function (sel, root) { return (root || document).querySelector(sel); };
  var qa = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = Store.esc;
  var money = Store.money;

  var FIELD_KEYS = ["name", "email", "phone", "org", "designation", "tshirt", "dietary"];
  var SIZES = ["S", "M", "L", "XL", "XXL", "3XL"];
  var DIETS = ["No preference", "Halal", "Vegetarian", "Vegan", "Gluten-free", "Other"];

  var state = {
    method: "",
    values: [],
    done: false,
    submission: null
  };

  var paymentKeys = Object.keys(CFG.payment || {}).filter(function (key) {
    return CFG.payment[key];
  });

  function refresh() {
    if (window.lucide) window.lucide.createIcons();
    Store.initFade();
  }

  function pad(n) { return String(n).padStart(2, "0"); }

  /* ------------------------------------------------------------------------
     Seats + values
     ------------------------------------------------------------------------ */
  function seatTickets() {
    var seats = [];
    Store.entries().forEach(function (entry) {
      for (var i = 0; i < entry.seats; i++) seats.push(entry.ticket);
    });
    return seats;
  }

  function collectValues() {
    return qa("#attendee-forms .attendee-card").map(function (card) {
      var values = {};
      FIELD_KEYS.forEach(function (key) {
        var input = card.querySelector('[name="' + key + '"]');
        values[key] = input ? input.value.trim() : "";
      });
      return values;
    });
  }

  function emptyValues() {
    return { name: "", email: "", phone: "", org: "", designation: "", tshirt: "", dietary: "No preference" };
  }

  /* ------------------------------------------------------------------------
     Summary
     ------------------------------------------------------------------------ */
  function savings() {
    return Store.entries().reduce(function (sum, entry) {
      return sum + (entry.early ? (entry.ticket.price - entry.ticket.earlyBirdPrice) * entry.qty : 0);
    }, 0);
  }

  function renderSummary() {
    var entries = Store.entries();
    var lines = q("#summary-lines");
    var order = q("#order-lines");
    var passes = Store.count();

    if (lines) {
      lines.innerHTML = entries.map(function (entry) {
        var ticket = entry.ticket;
        var max = Store.maxBundles(ticket);
        var unitNote = entry.group > 1
          ? money(entry.unit) + " per group of " + entry.group + " · " + entry.seats + " seats"
          : money(entry.unit) + " per pass";
        return '' +
          '<div class="summary-line">' +
            '<div class="min-w-0">' +
              '<span class="name">' + esc(ticket.name) + '</span>' +
              '<span class="sub">' + unitNote + (entry.early ? " · early bird" : "") + '</span>' +
            '</div>' +
            '<div class="flex items-center gap-3">' +
              '<div class="qty-step">' +
                '<button type="button" data-reg-dec="' + esc(ticket.id) + '" aria-label="Decrease ' + esc(ticket.name) + '"><i data-lucide="minus"></i></button>' +
                '<span>' + entry.qty + '</span>' +
                '<button type="button" data-reg-inc="' + esc(ticket.id) + '" aria-label="Increase ' + esc(ticket.name) + '"' + (entry.qty >= max ? " disabled" : "") + '><i data-lucide="plus"></i></button>' +
              '</div>' +
              '<span class="font-semibold whitespace-nowrap">' + money(entry.total) + '</span>' +
            '</div>' +
          '</div>';
      }).join("");

      if (Store.serviceCharge() > 0) {
        lines.innerHTML += '<div class="summary-line"><span class="name">Service charge</span><span>' + money(Store.serviceCharge()) + '</span></div>';
      }
    }

    if (order) {
      order.innerHTML = entries.map(function (entry) {
        return '<div class="summary-line">' +
          '<div><span class="name">' + esc(entry.ticket.name) + ' × ' + entry.qty + '</span>' +
          '<span class="sub">' + entry.seats + ' seat' + (entry.seats === 1 ? "" : "s") + '</span></div>' +
          '<span class="font-semibold">' + money(entry.total) + '</span>' +
        '</div>';
      }).join("");
      if (Store.serviceCharge() > 0) {
        order.innerHTML += '<div class="summary-line"><span class="name">Service charge</span><span>' + money(Store.serviceCharge()) + '</span></div>';
      }
    }

    var seatsLabel = q("#summary-seats");
    if (seatsLabel) seatsLabel.textContent = passes + " pass" + (passes === 1 ? "" : "es") + " · " + passes + " attendee form" + (passes === 1 ? "" : "s");

    var total = money(Store.total());
    ["#summary-total", "#order-total", "#pay-amount", "#mobile-total"].forEach(function (sel) {
      var el = q(sel);
      if (el) el.textContent = total;
    });
    var amount = q("#amount-paid");
    if (amount) amount.value = total;

    var noteText = (CFG.charges && CFG.charges.note) || "Ticket prices include VAT and service charge.";
    if (savings() > 0) noteText = "You are saving " + money(savings()) + " with early-bird pricing. " + noteText;
    ["#summary-note", "#order-note"].forEach(function (sel) {
      var el = q(sel);
      if (el) el.textContent = noteText;
    });

    refresh();
  }

  /* ------------------------------------------------------------------------
     Attendee forms
     ------------------------------------------------------------------------ */
  function selectOptions(options, selected, placeholder) {
    return (placeholder ? '<option value="">' + esc(placeholder) + '</option>' : '') + options.map(function (option) {
      return '<option value="' + esc(option) + '"' + (option === selected ? " selected" : "") + '>' + esc(option) + '</option>';
    }).join("");
  }

  function fieldWrap(index, key, label, control, span, hint) {
    var id = "att-" + index + "-" + key;
    return '<div' + (span ? ' class="span-2"' : '') + '>' +
      '<label class="label" for="' + id + '">' + esc(label) + '</label>' +
      control.replace(/\{id\}/g, id) +
      '<p class="field-error" id="err-' + id + '"></p>' +
      (hint ? '<p class="hint mt-1">' + esc(hint) + '</p>' : '') +
    '</div>';
  }

  function renderAttendeeForms() {
    var box = q("#attendee-forms");
    if (!box) return;
    var seats = seatTickets();
    var values = state.values;

    box.innerHTML = seats.map(function (ticket, index) {
      var v = values[index] || emptyValues();
      var isLead = index === 0;
      var head = '' +
        '<div class="attendee-head">' +
          '<div class="attendee-title">' +
            '<span class="attendee-num">' + pad(index + 1) + '</span>' +
            '<div><strong>' + (isLead ? "Lead attendee" : "Attendee " + (index + 1)) + '</strong>' +
              '<span>' + (isLead ? "Main contact for this booking" : "Ticket: " + esc(ticket.name)) + '</span></div>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-2">' +
            '<span class="attendee-ticket">' + esc(ticket.name) + '</span>' +
            (index > 0 ? '<button type="button" class="copy-btn" data-copy-first="' + index + '"><i data-lucide="copy"></i> Copy attendee 1</button>' : '') +
          '</div>' +
        '</div>';

      var fields = '' +
        fieldWrap(index, "name", "Full name", '<input class="field" id="{id}" name="name" type="text" required autocomplete="name" placeholder="As it should appear on the pass" value="' + esc(v.name || "") + '">', true) +
        fieldWrap(index, "email", "Email", '<input class="field" id="{id}" name="email" type="email" inputmode="email" required autocomplete="email" placeholder="you@company.com" value="' + esc(v.email || "") + '">') +
        fieldWrap(index, "phone", "Phone", '<input class="field" id="{id}" name="phone" type="tel" inputmode="tel" required autocomplete="tel" placeholder="01XXXXXXXXX" value="' + esc(v.phone || "") + '">') +
        fieldWrap(index, "org", "Organisation", '<input class="field" id="{id}" name="org" type="text" required autocomplete="organization" placeholder="Company or institution" value="' + esc(v.org || "") + '">') +
        fieldWrap(index, "designation", "Designation", '<input class="field" id="{id}" name="designation" type="text" required autocomplete="organization-title" placeholder="Your role" value="' + esc(v.designation || "") + '">') +
        fieldWrap(index, "tshirt", "T-shirt size", '<select class="field" id="{id}" name="tshirt" required>' + selectOptions(SIZES, v.tshirt || "", "Select size") + '</select>') +
        fieldWrap(index, "dietary", "Dietary preference", '<select class="field" id="{id}" name="dietary">' + selectOptions(DIETS, v.dietary || "No preference") + '</select>');

      return '<div class="attendee-card" data-attendee-card="' + index + '">' + head + '<div class="form-grid">' + fields + '</div></div>';
    }).join("");

    refresh();
  }

  /* ------------------------------------------------------------------------
     Saved people
     ------------------------------------------------------------------------ */
  function renderSavedPeople() {
    var wrap = q("#saved-people-wrap");
    var strip = q("#saved-people");
    if (!wrap || !strip) return;
    var people = Store.savedPeople();
    wrap.style.display = people.length ? "" : "none";

    strip.innerHTML = people.map(function (person, index) {
      return '<div class="saved-person">' +
        '<strong>' + esc(person.name || "Saved attendee") + '</strong>' +
        '<span>' + esc([person.org, person.designation].filter(Boolean).join(" · ") || "No organisation") + '</span>' +
        '<span>' + esc(person.phone || person.email || "") + '</span>' +
        '<div class="saved-actions">' +
          '<button type="button" data-use-person="' + index + '">Use this</button>' +
          '<button type="button" class="del" data-del-person="' + index + '">Remove</button>' +
        '</div>' +
      '</div>';
    }).join("");
    refresh();
  }

  function fillAttendee(index, person) {
    var card = qa(".attendee-card")[index];
    if (!card) return;
    FIELD_KEYS.forEach(function (key) {
      var input = card.querySelector('[name="' + key + '"]');
      if (input && person[key] != null) {
        input.value = person[key];
        input.removeAttribute("aria-invalid");
        var err = input.parentElement.querySelector(".field-error");
        if (err) { err.textContent = ""; err.classList.remove("is-shown"); }
      }
    });
    card.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ------------------------------------------------------------------------
     Payment
     ------------------------------------------------------------------------ */
  function renderPaymentMethods() {
    var box = q("#pay-methods");
    if (!box) return;
    var icons = { bkash: "smartphone", nagad: "smartphone", rocket: "smartphone", bank: "building-2" };
    box.innerHTML = paymentKeys.map(function (key) {
      var method = CFG.payment[key];
      var label = method.label || key;
      var note = method.note || (key === "bank" ? "Bank transfer" : "Manual payment");
      return '<label class="pay-option">' +
        '<input type="radio" name="pay-method" value="' + esc(key) + '"' + (key === state.method ? " checked" : "") + '>' +
        '<span class="pay-card"><strong><i data-lucide="' + (icons[key] || "wallet") + '"></i> ' + esc(label) + '</strong><span>' + esc(note) + '</span></span>' +
      '</label>';
    }).join("");
    refresh();
  }

  function methodLabel(key) {
    return (CFG.payment && CFG.payment[key] && CFG.payment[key].label) || key;
  }

  function renderPayDetail() {
    var box = q("#pay-detail");
    if (!box) return;
    var method = CFG.payment[state.method];
    if (!method) { box.innerHTML = ""; return; }
    var total = money(Store.total());
    var label = method.label || state.method;

    if (state.method === "bank") {
      box.innerHTML = '' +
        '<div class="pay-detail flex-col items-stretch gap-2">' +
          '<div class="grid gap-1.5 text-[0.76rem]">' +
            '<span><span class="text-muted">Bank</span> <strong class="font-mono">' + esc(method.name || "") + '</strong></span>' +
            '<span><span class="text-muted">Account name</span> <strong class="font-mono">' + esc(method.accountName || "") + '</strong></span>' +
            '<span><span class="text-muted">Account number</span> <strong class="font-mono">' + esc(method.account || "") + '</strong></span>' +
            '<span><span class="text-muted">Branch</span> <strong class="font-mono">' + esc(method.branch || "") + '</strong></span>' +
            '<span><span class="text-muted">Routing</span> <strong class="font-mono">' + esc(method.routing || "") + '</strong></span>' +
          '</div>' +
          '<button type="button" class="copy-inline self-start" data-copy="' + esc(method.account || "") + '"><i data-lucide="copy"></i> Copy account number</button>' +
        '</div>' +
        '<p class="hint mt-2">Transfer <strong class="text-ink">' + total + '</strong> and use your phone number as the narration. Then paste the bank reference below.</p>';
    } else {
      box.innerHTML = '' +
        '<div class="pay-detail">' +
          '<div><span class="block text-[0.6rem] uppercase tracking-[0.12em] text-muted">' + esc(label) + ' · Send Money</span>' +
            '<strong>' + esc(method.number || "") + '</strong></div>' +
          '<button type="button" class="copy-inline" data-copy="' + esc(method.number || "") + '"><i data-lucide="copy"></i> Copy</button>' +
        '</div>' +
        '<p class="hint mt-2">Open ' + esc(label) + ', choose <strong class="text-ink">Send Money</strong> (not Payment), send <strong class="text-ink">' + total + '</strong> to the number above, then paste the TrxID below.</p>';
    }
    refresh();
  }

  /* ------------------------------------------------------------------------
     Flow visibility
     ------------------------------------------------------------------------ */
  function showForm() {
    var empty = q("#reg-empty");
    var form = q("#reg-form");
    var aside = q("#reg-aside");
    var steps = q("#reg-steps");
    var bar = q("#reg-bar");
    var layout = q("#reg-layout");
    document.body.classList.add("has-sticky");
    if (layout) layout.style.gridTemplateColumns = "";
    if (empty) empty.style.display = "none";
    if (form) form.style.display = "";
    if (aside) aside.style.display = "";
    if (steps) steps.style.display = "";
    if (bar) bar.style.display = "";
  }

  function showEmpty() {
    var empty = q("#reg-empty");
    var form = q("#reg-form");
    var aside = q("#reg-aside");
    var steps = q("#reg-steps");
    var bar = q("#reg-bar");
    document.body.classList.remove("has-sticky");
    if (form) form.style.display = "none";
    if (empty) empty.style.display = "";
    if (aside) aside.style.display = "none";
    if (steps) steps.style.display = "none";
    if (bar) bar.style.display = "none";
    refresh();
  }

  function renderFlow(preserve) {
    if (state.done) return;
    if (preserve) state.values = collectValues();
    var seats = seatTickets();
    if (!seats.length) {
      state.values = [];
      showEmpty();
      return;
    }
    state.values = seats.map(function (_, index) { return state.values[index] || emptyValues(); });
    showForm();
    renderSummary();
    renderAttendeeForms();
    renderSavedPeople();
    renderPayDetail();
    refresh();
  }

  /* ------------------------------------------------------------------------
     Validation
     ------------------------------------------------------------------------ */
  function clearErrors() {
    qa(".field").forEach(function (field) { field.removeAttribute("aria-invalid"); });
    qa(".field-error").forEach(function (error) {
      error.textContent = "";
      error.classList.remove("is-shown");
    });
    var box = q("#reg-error");
    if (box) box.classList.remove("is-shown");
    var agree = q("#agree");
    if (agree) agree.removeAttribute("aria-invalid");
  }

  function markError(input, message, messages, prefix) {
    if (!input) return;
    input.setAttribute("aria-invalid", "true");
    var wrapper = input.parentElement;
    var error = wrapper ? wrapper.querySelector(".field-error") : null;
    if (error) {
      error.textContent = message;
      error.classList.add("is-shown");
    }
    messages.push((prefix ? prefix + ": " : "") + message);
  }

  function validate(values) {
    var messages = [];
    var firstInvalid = null;

    values.forEach(function (value, index) {
      var card = qa(".attendee-card")[index];
      if (!card) return;
      var prefix = "Attendee " + (index + 1);
      var name = card.querySelector('[name="name"]');
      var email = card.querySelector('[name="email"]');
      var phone = card.querySelector('[name="phone"]');
      var org = card.querySelector('[name="org"]');
      var designation = card.querySelector('[name="designation"]');
      var tshirt = card.querySelector('[name="tshirt"]');

      if (!value.name || value.name.length < 2) {
        markError(name, "Please enter the attendee's full name", messages, prefix);
        firstInvalid = firstInvalid || name;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) {
        markError(email, "Please enter a valid email address", messages, prefix);
        firstInvalid = firstInvalid || email;
      }
      var phoneClean = value.phone.replace(/[^\d+]/g, "");
      if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(phoneClean)) {
        markError(phone, "Enter a valid Bangladeshi mobile number (01XXXXXXXXX)", messages, prefix);
        firstInvalid = firstInvalid || phone;
      }
      if (!value.org) {
        markError(org, "Please enter the organisation", messages, prefix);
        firstInvalid = firstInvalid || org;
      }
      if (!value.designation) {
        markError(designation, "Please enter the designation", messages, prefix);
        firstInvalid = firstInvalid || designation;
      }
      if (!value.tshirt) {
        markError(tshirt, "Please choose a t-shirt size", messages, prefix);
        firstInvalid = firstInvalid || tshirt;
      }
    });

    var trxid = q("#trxid");
    var trxValue = trxid ? trxid.value.trim() : "";
    if (!/^[A-Za-z0-9-]{6,30}$/.test(trxValue)) {
      markError(trxid, "Enter the transaction ID exactly as it appears in your payment SMS", messages);
      firstInvalid = firstInvalid || trxid;
    }

    var agree = q("#agree");
    if (!agree || !agree.checked) {
      var agreeError = q("#err-agree");
      if (agreeError) {
        agreeError.textContent = "Please agree to the terms and privacy policy";
        agreeError.classList.add("is-shown");
      }
      if (agree) agree.setAttribute("aria-invalid", "true");
      messages.push("Please agree to the terms and privacy policy");
      firstInvalid = firstInvalid || agree;
    }

    if (messages.length) {
      var box = q("#reg-error");
      if (box) {
        box.classList.add("is-shown");
        box.querySelector("strong").textContent = messages.length + " thing" + (messages.length === 1 ? "" : "s") + " need attention";
        box.querySelector("ul").innerHTML = messages.map(function (message) {
          return "<li>" + esc(message) + "</li>";
        }).join("");
        box.scrollIntoView({ behavior: "smooth", block: "center" });
        box.focus({ preventScroll: true });
      }
      if (firstInvalid) {
        setTimeout(function () { firstInvalid.focus({ preventScroll: true }); }, 350);
      }
      Store.toast("Please fix the highlighted fields", "danger");
      return null;
    }

    return {
      values: values,
      trx: trxValue,
      method: selectedMethod()
    };
  }

  function selectedMethod() {
    var checked = q('input[name="pay-method"]:checked');
    return checked ? checked.value : (state.method || paymentKeys[0] || "bkash");
  }

  /* ------------------------------------------------------------------------
     WhatsApp message
     ------------------------------------------------------------------------ */
  function buildMessage(ref, values, methodKey, trx, compact) {
    var method = methodLabel(methodKey);
    var max = compact ? 4 : 8;
    var lines = [];
    lines.push("🎟️ CONFERENCE REGISTRATION — Ref: " + ref);
    lines.push("Event: " + (CFG.eventName || DATA.event.name || "Nexus Summit 2026"));
    lines.push("");
    lines.push("🎫 Tickets:");
    Store.entries().forEach(function (entry, index) {
      lines.push((index + 1) + ". " + entry.ticket.name + " [" + entry.ticket.code + "] × " + entry.qty + " = " + money(entry.total));
    });
    lines.push("");
    lines.push("👥 Attendees:");
    values.slice(0, max).forEach(function (attendee, index) {
      var line = (index + 1) + ". " + attendee.name + " — " + attendee.org + ", " + attendee.designation +
        " — 📞 " + attendee.phone + " — ✉️ " + attendee.email;
      if (compact && line.length > 120) line = line.slice(0, 117) + "…";
      lines.push(line);
    });
    if (values.length > max) {
      lines.push("+ " + (values.length - max) + " more attendees — see the printed passes");
    }
    lines.push("");
    lines.push("Total: " + money(Store.total()));
    lines.push("💳 Paid via: " + method + " · TrxID: " + trx);
    lines.push("Time: " + Store.formatNow());
    return lines.join("\n");
  }

  /* ------------------------------------------------------------------------
     Success, passes, history
     ------------------------------------------------------------------------ */
  function renderPasses() {
    var submission = state.submission;
    var list = q("#pass-list");
    if (!submission || !list) return;
    var venue = (DATA.event && DATA.event.venue) || {};
    var eventName = (CFG.eventName || DATA.event.name || "Nexus Summit 2026");
    var dates = Store.dateRange();
    var total = submission.attendees.length;

    list.innerHTML = submission.attendees.map(function (attendee, index) {
      var ticket = submission.ticketsBySeat[index] || submission.ticketsBySeat[0] || { name: "Pass", code: "NX" };
      var passId = submission.ref + "-" + pad(index + 1);
      return '' +
        '<article class="pass">' +
          '<div class="pass-head">' +
            '<div class="pass-brand"><img src="/assets/img/logo-mark.svg" alt="" width="22" height="22"> ' + esc(eventName) + '</div>' +
            '<span class="pass-status">Pending verification</span>' +
          '</div>' +
          '<p class="pass-name">' + esc(attendee.name) + '</p>' +
          '<p class="pass-role">' + esc(attendee.org) + ' · ' + esc(attendee.designation) + '</p>' +
          '<div class="pass-grid">' +
            '<div>' +
              '<div class="pass-detail-row">' +
                '<span><strong>Ticket</strong> ' + esc(ticket.name) + '</span>' +
                '<span><strong>Pass ID</strong> ' + esc(passId) + '</span>' +
              '</div>' +
              '<div class="pass-detail-row">' +
                '<span><strong>Dates</strong> ' + esc(dates) + '</span>' +
                '<span><strong>Venue</strong> ' + esc(venue.short || "BICC") + ', ' + esc(DATA.event.city || "Dhaka") + '</span>' +
              '</div>' +
              '<div class="pass-detail-row">' +
                '<span class="break-all"><strong>Email</strong> ' + esc(attendee.email) + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="pass-qr" data-pass-qr="' + esc(submission.ref) + '" aria-label="QR code for reference ' + esc(submission.ref) + '"></div>' +
          '</div>' +
          '<div class="pass-footer">' +
            '<span>' + esc(eventName) + ' · Non-transferable · Bring photo ID</span>' +
            '<span>Pass ' + (index + 1) + ' of ' + total + '</span>' +
          '</div>' +
        '</article>';
    }).join("");

    qa("[data-pass-qr]", list).forEach(function (element) {
      var ref = element.getAttribute("data-pass-qr");
      if (window.QRCode) {
        new window.QRCode(element, {
          text: ref,
          width: 92,
          height: 92,
          colorDark: "#0A0A14",
          colorLight: "#FFFFFF",
          correctLevel: window.QRCode.CorrectLevel.M
        });
      } else {
        element.textContent = ref;
      }
    });

    refresh();
  }

  function renderHistory() {
    var panel = q("#reg-history");
    if (!panel) return;
    var history = Store.getHistory().slice(0, 4);
    if (!history.length) {
      panel.style.display = "none";
      return;
    }
    panel.style.display = "";
    panel.innerHTML = '<p class="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted">Recent registrations on this device</p>' +
      history.map(function (item) {
        return '<div class="history-row"><span class="ref">' + esc(item.ref) + '</span>' +
          '<span>' + esc(Store.formatShort(item.at)) + ' · ' + money(item.total) + ' · ' + esc(item.method || "") + '</span></div>';
      }).join("");
    refresh();
  }

  function showSuccess() {
    var form = q("#reg-form");
    var empty = q("#reg-empty");
    var aside = q("#reg-aside");
    var steps = q("#reg-steps");
    var bar = q("#reg-bar");
    var success = q("#reg-success");
    var submission = state.submission;
    if (!submission || !success) return;

    if (form) form.style.display = "none";
    if (empty) empty.style.display = "none";
    if (aside) aside.style.display = "none";
    if (steps) steps.style.display = "none";
    if (bar) bar.style.display = "none";
    document.body.classList.remove("has-sticky");
    var layout = q("#reg-layout");
    if (layout) layout.style.gridTemplateColumns = "1fr";

    success.style.display = "";
    success.setAttribute("tabindex", "-1");

    var ref = q("#ref-id");
    if (ref) ref.textContent = submission.ref;
    var again = q("#wa-again");
    if (again) again.href = submission.url;

    renderPasses();
    renderHistory();
    refresh();
    document.title = "Registered · " + submission.ref + " — Nexus Summit 2026";

    setTimeout(function () {
      success.scrollIntoView({ behavior: "smooth", block: "start" });
      success.focus({ preventScroll: true });
    }, 80);
  }

  /* ------------------------------------------------------------------------
     Submit
     ------------------------------------------------------------------------ */
  function onSubmit(event) {
    event.preventDefault();
    if (state.done) return;
    clearErrors();

    var values = collectValues();
    var checked = validate(values);
    if (!checked) return;

    var ref = Store.refId();
    var method = checked.method;
    var trx = checked.trx;
    var message = buildMessage(ref, values, method, trx, false);
    if (message.length > 1750) message = buildMessage(ref, values, method, trx, true);
    if (message.length > 1750) message = message.slice(0, 1750);

    var url = Store.whatsappLink(message);
    var ticketsBySeat = seatTickets().map(function (ticket) {
      return { id: ticket.id, name: ticket.name, code: ticket.code };
    });
    var total = Store.total();
    var seats = Store.count();
    var saveCheck = q("#save-details");

    if (saveCheck && saveCheck.checked) {
      values.forEach(function (attendee) { Store.savePerson(attendee); });
      if (values[0]) Store.saveAttendee(values[0]);
    }

    state.done = true;
    state.submission = {
      ref: ref,
      attendees: values,
      ticketsBySeat: ticketsBySeat,
      method: method,
      methodLabel: methodLabel(method),
      trx: trx,
      total: total,
      seats: seats,
      url: url,
      at: new Date().toISOString()
    };

    Store.addHistory({
      ref: ref,
      at: state.submission.at,
      total: total,
      seats: seats,
      method: methodLabel(method)
    });

    var submit = q("#submit-btn");
    if (submit) {
      submit.disabled = true;
      submit.innerHTML = '<i data-lucide="loader" class="spin"></i> Opening WhatsApp…';
      refresh();
    }

    window.open(url, "_blank", "noopener");

    Store.clear();

    setTimeout(function () {
      showSuccess();
    }, 420);
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function boot() {
    state.method = paymentKeys[0] || "";
    state.values = [];

    var saved = Store.getAttendee();
    if (saved) state.values = [saved];

    renderPaymentMethods();

    var form = q("#reg-form");
    if (form) form.addEventListener("submit", onSubmit);

    var summaryLines = q("#summary-lines");
    if (summaryLines) {
      summaryLines.addEventListener("click", function (event) {
        var inc = event.target.closest("[data-reg-inc]");
        var dec = event.target.closest("[data-reg-dec]");
        if (inc) {
          var incId = inc.getAttribute("data-reg-inc");
          Store.setQty(incId, (Store.entries().filter(function (e) { return e.id === incId; })[0] || {}).qty + 1 || 1);
          return;
        }
        if (dec) {
          var decId = dec.getAttribute("data-reg-dec");
          var entry = Store.entries().filter(function (e) { return e.id === decId; })[0];
          if (entry) Store.setQty(decId, entry.qty - 1);
        }
      });
    }

    var attendeeBox = q("#attendee-forms");
    if (attendeeBox) {
      attendeeBox.addEventListener("click", function (event) {
        var copyBtn = event.target.closest("[data-copy-first]");
        if (!copyBtn) return;
        var targetIndex = Number(copyBtn.getAttribute("data-copy-first"));
        var first = qa(".attendee-card")[0];
        var target = qa(".attendee-card")[targetIndex];
        if (!first || !target) return;
        FIELD_KEYS.forEach(function (key) {
          var from = first.querySelector('[name="' + key + '"]');
          var to = target.querySelector('[name="' + key + '"]');
          if (from && to) to.value = from.value;
        });
        Store.toast("Copied attendee 1's details");
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }

    var savedStrip = q("#saved-people");
    if (savedStrip) {
      savedStrip.addEventListener("click", function (event) {
        var use = event.target.closest("[data-use-person]");
        var del = event.target.closest("[data-del-person]");
        var people = Store.savedPeople();

        if (use) {
          var person = people[Number(use.getAttribute("data-use-person"))];
          if (!person) return;
          var cards = qa(".attendee-card");
          var target = cards.filter(function (card) {
            var name = card.querySelector('[name="name"]');
            return name && !name.value.trim();
          })[0];
          if (!target) {
            Store.toast("All attendee forms already have a name", "danger");
            return;
          }
          var index = Number(target.getAttribute("data-attendee-card"));
          fillAttendee(index, person);
          Store.toast("Filled attendee " + (index + 1) + "'s details");
          return;
        }

        if (del) {
          var personToRemove = people[Number(del.getAttribute("data-del-person"))];
          if (!personToRemove) return;
          Store.removePerson(personToRemove.phone);
          renderSavedPeople();
          Store.toast("Saved details removed");
        }
      });
    }

    var clearSaved = q("#clear-saved");
    if (clearSaved) {
      clearSaved.addEventListener("click", function () {
        Store.clearAttendee();
        renderSavedPeople();
        Store.toast("Saved details cleared from this browser");
      });
    }

    document.addEventListener("change", function (event) {
      if (event.target && event.target.name === "pay-method") {
        state.method = event.target.value;
        renderPayDetail();
      }
    });

    if (form) {
      form.addEventListener("input", function (event) {
        var field = event.target.closest(".field");
        if (!field) return;
        field.removeAttribute("aria-invalid");
        var error = field.parentElement.querySelector(".field-error");
        if (error) { error.textContent = ""; error.classList.remove("is-shown"); }
        var agreeError = q("#err-agree");
        if (event.target.id === "agree" && agreeError) { agreeError.textContent = ""; agreeError.classList.remove("is-shown"); }
      });
    }

    document.addEventListener("click", function (event) {
      var copyTarget = event.target.closest("[data-copy-target]");
      if (copyTarget && !copyTarget.hasAttribute("data-copy")) {
        event.preventDefault();
        var target = q(copyTarget.getAttribute("data-copy-target"));
        if (target) Store.copyText((target.textContent || "").trim(), copyTarget);
      }
    });

    ["#print-passes", "#print-passes-2"].forEach(function (selector) {
      var btn = q(selector);
      if (btn) btn.addEventListener("click", function () { window.print(); });
    });

    var newsletter = q("#newsletter-form");
    if (newsletter) {
      newsletter.addEventListener("submit", function (event) {
        event.preventDefault();
        Store.toast("You are on the list. The next note lands two weeks before the summit.");
        newsletter.reset();
      });
    }

    Store.onChange(function () {
      if (state.done) return;
      renderFlow(true);
    });

    renderFlow(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
