/* ==========================================================================
   NEXUS SUMMIT — LANDING PAGE
   3D speaker stage, track filters, agenda preview, live ticket pricing,
   venue, partners, gallery, testimonials, FAQ and reveal animations.
   ========================================================================== */
(function () {
  "use strict";

  var DATA = window.DATA || {};
  var Store = window.Store;
  if (!Store) return;

  var q = function (sel, root) { return (root || document).querySelector(sel); };
  var qa = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = Store.esc;
  var money = Store.money;

  var state = {
    speakerTrack: "All",
    expanded: false,
    previewDay: 1,
    testimonial: 0
  };

  function refresh() {
    if (window.lucide) window.lucide.createIcons();
    Store.initFade();
  }

  function speakerById(id) {
    return (DATA.speakers || []).filter(function (s) { return s.id === id; })[0] || null;
  }

  /* ------------------------------------------------------------------------
     Hero stage
     ------------------------------------------------------------------------ */
  function stageCard(speaker, index) {
    var i = index - 2;
    var z = Math.abs(i);
    return '' +
      '<a href="/speaker?id=' + encodeURIComponent(speaker.id) + '" class="stage-card' + (i === 0 ? " stage-card--lead" : "") + '" style="--i:' + i + ';--z:' + z + '" aria-label="' + esc(speaker.name) + ', ' + esc(speaker.role) + ' at ' + esc(speaker.company) + '">' +
        '<img src="' + esc(speaker.photoSmall) + '" alt="Portrait of ' + esc(speaker.name) + '" width="400" height="500" loading="eager" onerror="this.onerror=null;this.src=\'/assets/img/fallback-speaker.svg\'">' +
        '<span class="stage-card-meta"><strong>' + esc(speaker.name) + '</strong><span>' + esc(speaker.company) + '</span></span>' +
      '</a>';
  }

  function renderStage() {
    var order = [2, 3, 0, 1, 8];
    var picks = order.map(function (index) { return (DATA.speakers || [])[index]; }).filter(Boolean);
    var stage = q("#stage-inner");
    var flat = q("#stage-flat");
    if (stage) stage.innerHTML = picks.map(stageCard).join("");
    if (flat) {
      flat.innerHTML = picks.map(function (speaker) {
        return '' +
          '<a href="/speaker?id=' + encodeURIComponent(speaker.id) + '" aria-label="' + esc(speaker.name) + '">' +
            '<img src="' + esc(speaker.photoSmall) + '" alt="Portrait of ' + esc(speaker.name) + '" width="400" height="500" loading="eager" onerror="this.onerror=null;this.src=\'/assets/img/fallback-speaker.svg\'">' +
            '<span>' + esc(speaker.name) + '</span>' +
          '</a>';
      }).join("");
    }

    /* Mouse parallax, desktop pointer only */
    var wrap = q("[data-stage]");
    var inner = q("#stage-inner");
    if (!wrap || !inner) return;
    if (!window.matchMedia("(hover: hover)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var frame = null;
    var px = 0;
    var py = 0;

    wrapperMove();

    function wrapperMove() {
      wrap.addEventListener("pointermove", function (event) {
        if (window.innerWidth < 1024) return;
        var rect = wrap.getBoundingClientRect();
        px = (event.clientX - rect.left) / rect.width - 0.5;
        py = (event.clientY - rect.top) / rect.height - 0.5;
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = null;
          inner.style.setProperty("--ry", (px * 16).toFixed(2) + "deg");
          inner.style.setProperty("--rx", (-py * 9).toFixed(2) + "deg");
        });
      });
      wrap.addEventListener("pointerleave", function () {
        inner.style.setProperty("--ry", "0deg");
        inner.style.setProperty("--rx", "0deg");
      });
    }
  }

  /* ------------------------------------------------------------------------
     Marquee
     ------------------------------------------------------------------------ */
  function renderMarquee() {
    var track = q("#marquee-track");
    if (!track) return;
    var items = (DATA.tracks || []).map(function (t) {
      return '<li><span class="marquee-track-pill" style="background:' + t.color + '"></span>' + esc(t.name) + '</li><li class="spark" aria-hidden="true">✦</li>';
    }).join("");
    items += '<li>Dhaka</li><li class="spark" aria-hidden="true">✦</li>' +
      '<li>18–19 December 2026</li><li class="spark" aria-hidden="true">✦</li>' +
      '<li>2,400 builders</li><li class="spark" aria-hidden="true">✦</li>' +
      '<li>12 speakers</li><li class="spark" aria-hidden="true">✦</li>' +
      '<li>Workshops, not webinars</li><li class="spark" aria-hidden="true">✦</li>';

    track.innerHTML = '<ul class="marquee-list">' + items + '</ul><ul class="marquee-list" aria-hidden="true">' + items + '</ul>';
  }

  /* ------------------------------------------------------------------------
     Stats
     ------------------------------------------------------------------------ */
  function renderStats() {
    var box = q("#stats");
    if (!box || !DATA.stats) return;
    box.innerHTML = DATA.stats.map(function (stat) {
      return '' +
        '<div class="stat">' +
          '<p class="stat-num"><span data-count="' + stat.value + '">0</span>' + (stat.suffix ? '<sup>' + esc(stat.suffix) + '</sup>' : '') + '</p>' +
          '<p class="stat-label">' + esc(stat.label) + '</p>' +
          '<p class="stat-sub">' + esc(stat.sub) + '</p>' +
        '</div>';
    }).join("");

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var counters = qa("[data-count]", box);
    var finish = function () {
      counters.forEach(function (el) {
        el.textContent = Number(el.getAttribute("data-count")).toLocaleString("en-IN");
      });
    };
    if (reduce || !("IntersectionObserver" in window)) { finish(); return; }

    var played = false;
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting || played) return;
      played = true;
      io.disconnect();
      counters.forEach(function (el) {
        var target = Number(el.getAttribute("data-count"));
        var start = performance.now();
        var duration = 1100;
        var step = function (now) {
          var p = Math.min(1, (now - start) / duration);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toLocaleString("en-IN");
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.3 });
    io.observe(box);
  }

  /* ------------------------------------------------------------------------
     Speakers
     ------------------------------------------------------------------------ */
  function renderSpeakerFilters() {
    var box = q("#speaker-filters");
    if (!box) return;
    var options = [{ name: "All", color: "var(--muted)" }].concat((DATA.tracks || []).map(function (t) {
      return { name: t.name, color: t.color };
    }));
    box.innerHTML = options.map(function (option) {
      return '<button type="button" class="pill" data-speaker-filter="' + esc(option.name) + '" aria-pressed="' + (state.speakerTrack === option.name) + '">' +
        '<span class="dot" style="background:' + option.color + '"></span>' + esc(option.name) + '</button>';
    }).join("");
  }

  function speakerCard(speaker) {
    var topic = (speaker.topics && speaker.topics[0]) || "Speaker";
    return '' +
      '<article class="speaker-card tilt" data-tilt>' +
        '<div class="speaker-photo">' +
          '<a href="/speaker?id=' + encodeURIComponent(speaker.id) + '" aria-label="View ' + esc(speaker.name) + '\'s profile">' +
            '<img src="' + esc(speaker.photoSmall) + '" alt="Portrait of ' + esc(speaker.name) + '" width="400" height="500" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-speaker.svg\'">' +
          '</a>' +
          '<span class="speaker-track"><i style="--dot:' + Store.trackColor(speaker.track) + '"></i> ' + esc(speaker.track) + '</span>' +
          '<div class="speaker-socials">' +
            '<a href="' + esc(speaker.socials.linkedin) + '" target="_blank" rel="noopener" aria-label="' + esc(speaker.name) + ' on LinkedIn"><i data-lucide="linkedin"></i></a>' +
            '<a href="' + esc(speaker.socials.x) + '" target="_blank" rel="noopener" aria-label="' + esc(speaker.name) + ' on X"><i data-lucide="twitter"></i></a>' +
            '<a href="' + esc(speaker.socials.site) + '" target="_blank" rel="noopener" aria-label="' + esc(speaker.name) + ' website"><i data-lucide="globe"></i></a>' +
          '</div>' +
          '<div class="speaker-photo-meta">' +
            '<h3><a href="/speaker?id=' + encodeURIComponent(speaker.id) + '">' + esc(speaker.name) + '</a></h3>' +
            '<p>' + esc(speaker.role) + ', ' + esc(speaker.company) + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="speaker-body">' +
          '<span class="speaker-topic">' + esc(topic) + '</span>' +
          '<p class="speaker-role">' + speaker.sessionCount + ' session' + (speaker.sessionCount === 1 ? "" : "s") + ' · <a href="/speaker?id=' + encodeURIComponent(speaker.id) + '" class="font-medium text-ink hover:text-primary">View profile →</a></p>' +
        '</div>' +
      '</article>';
  }

  function bindTilt() {
    if (!window.matchMedia("(hover: hover)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    qa("[data-tilt]").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--ty", (x * 7).toFixed(2) + "deg");
        card.style.setProperty("--tx", (-y * 7).toFixed(2) + "deg");
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--ty", "0deg");
        card.style.setProperty("--tx", "0deg");
      });
    });
  }

  function renderSpeakers() {
    var grid = q("#speaker-grid");
    if (!grid) return;
    var all = DATA.speakers || [];
    var filtered = state.speakerTrack === "All" ? all : all.filter(function (s) { return s.track === state.speakerTrack; });
    var limit = state.expanded ? filtered.length : Math.min(8, filtered.length);
    var shown = filtered.slice(0, limit);

    grid.innerHTML = shown.map(speakerCard).join("") ||
      '<div class="empty-state" style="grid-column:1/-1"><span class="empty-icon"><i data-lucide="users"></i></span><h3>No speakers in this track yet</h3><p>Try another track — the full lineup is announced in October.</p></div>';

    var more = q("#speakers-more");
    if (more) {
      var canExpand = filtered.length > 8;
      more.style.display = canExpand ? "inline-flex" : "none";
      more.innerHTML = (state.expanded ? "Show fewer speakers " : "View all " + filtered.length + " speakers ") + '<i data-lucide="' + (state.expanded ? "arrow-up" : "arrow-down") + '"></i>';
    }

    renderSpeakerFilters();
    Store.syncStars();
    bindTilt();
    refresh();
  }

  /* ------------------------------------------------------------------------
     Agenda preview
     ------------------------------------------------------------------------ */
  function renderPreview(day) {
    state.previewDay = day;
    var list = q("#preview-list");
    if (!list) return;

    qa("[data-preview-day]").forEach(function (btn) {
      btn.setAttribute("aria-selected", String(Number(btn.getAttribute("data-preview-day")) === day));
    });

    var sessions = (DATA.sessions || [])
      .filter(function (s) { return s.day === day && s.type !== "Break"; })
      .sort(function (a, b) { return a.start.localeCompare(b.start); })
      .slice(0, 4);

    list.innerHTML = sessions.map(function (session) {
      var speakers = (session.speakerIds || []).map(function (id) { return speakerById(id); }).filter(Boolean);
      var names = speakers.map(function (s) { return s.name; }).join(", ");
      var saved = Store.isInAgenda(session.id);
      return '' +
        '<article class="preview-row" style="--track:' + Store.trackColor(session.track) + '">' +
          '<span class="track-bar" aria-hidden="true"></span>' +
          '<p class="preview-time">' + esc(session.start) + '<span>' + esc(session.end) + '</span></p>' +
          '<div>' +
            '<div class="flex flex-wrap items-center gap-2 mb-2">' +
              '<span class="type-tag" data-type="' + esc(session.type) + '">' + esc(session.type) + '</span>' +
              '<span class="type-tag"><span class="track-dot" style="--track:' + Store.trackColor(session.track) + '"></span>' + esc(session.track) + '</span>' +
            '</div>' +
            '<h3 class="preview-title"><a href="/agenda#' + esc(session.id) + '">' + esc(session.title) + '</a></h3>' +
            '<p class="preview-meta"><span class="inline-flex items-center gap-1.5"><i data-lucide="map-pin" class="h-3 w-3"></i> ' + esc(session.room) + '</span>' +
              (names ? '<span class="inline-flex items-center gap-1.5"><i data-lucide="mic-2" class="h-3 w-3"></i> ' + esc(names) + '</span>' : '') +
            '</p>' +
          '</div>' +
          '<button type="button" class="star-btn" data-star="' + esc(session.id) + '" aria-pressed="' + (saved ? "true" : "false") + '" aria-label="' + (saved ? "Remove from" : "Add to") + ' My Agenda"><i data-lucide="star"></i></button>' +
        '</article>';
    }).join("");

    Store.syncStars();
    refresh();
  }

  /* ------------------------------------------------------------------------
     Tickets
     ------------------------------------------------------------------------ */
  function renderTickets() {
    var grid = q("#ticket-grid");
    if (!grid) return;

    var earlyLabel = function (ticket) {
      if (!ticket.earlyBirdEnds) return "";
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Dhaka", day: "numeric", month: "short"
      }).format(new Date(ticket.earlyBirdEnds));
    };

    var list = DATA.tickets || [];
    var first = list.filter(function (t) { return t.earlyBirdEnds; })[0];
    var early = first ? Store.isEarlyBird(first) : false;
    var countdown = q("#early-countdown");
    var copy = q("#early-copy");

    if (countdown) {
      if (early) {
        countdown.style.display = "inline-flex";
        Store.startCountdown(countdown, first.earlyBirdEnds, {
          onDone: function () {
            renderTickets();
            Store.toast("Early-bird pricing has closed. Regular prices now apply.");
          }
        });
      } else {
        countdown.style.display = "none";
      }
    }
    if (copy) {
      copy.textContent = early
        ? "Prices switch to regular when the timer ends. Lock yours in now."
        : "Early-bird pricing has closed. Regular prices apply.";
    }

    grid.innerHTML = list.map(function (ticket, index) {
      var active = Store.isEarlyBird(ticket);
      var unit = Store.priceOf(ticket);
      var soldOut = Store.maxBundles(ticket) < 1;
      var pct = Store.seatPercent(ticket);
      var featured = !!ticket.featured;
      var spanClass = index < 3 ? " ticket-col-2" : " ticket-col-3";
      var priceBlock = active
        ? '<span class="ticket-price">' + money(unit) + '</span><span class="ticket-was">' + money(ticket.price) + '</span><span class="ticket-unit">/ ' + (ticket.groupSize > 1 ? "group of 5" : "pass") + '</span>'
        : '<span class="ticket-price">' + money(ticket.price) + '</span><span class="ticket-unit">/ ' + (ticket.groupSize > 1 ? "group of 5" : "pass") + '</span>';

      return '' +
        '<article class="ticket-card' + (featured ? " ticket--featured" : "") + spanClass + '" aria-labelledby="ticket-' + esc(ticket.id) + '">' +
          (featured ? '<span class="ticket-badge">Most popular</span>' : '') +
          '<p class="ticket-kicker">' + (active ? "Early bird · until " + earlyLabel(ticket) : "Standard price") + '</p>' +
          '<h3 class="ticket-name" id="ticket-' + esc(ticket.id) + '">' + esc(ticket.name) + '</h3>' +
          '<p class="ticket-tagline">' + esc(ticket.tagline) + '</p>' +
          '<div class="ticket-price-row">' + priceBlock + '</div>' +
          '<div class="ticket-seats">' +
            '<div class="seat-bar"><span class="seat-fill" style="--fill:' + (pct / 100).toFixed(3) + '"></span></div>' +
            '<div class="seat-meta"><span>' + esc(ticket.seatsLeft) + ' of ' + esc(ticket.seats) + ' seats left</span><span class="' + (pct > 85 ? "low" : "") + '">' + (soldOut ? "Sold out" : pct > 85 ? "Selling fast" : pct + "% claimed") + '</span></div>' +
          '</div>' +
          '<ul class="ticket-perks">' + ticket.perks.map(function (perk) {
            return '<li><i data-lucide="check"></i><span>' + esc(perk) + '</span></li>';
          }).join("") + '</ul>' +
          '<button type="button" class="btn btn-primary js-add mt-auto" data-add-ticket="' + esc(ticket.id) + '"' + (soldOut ? " disabled" : "") + '>' +
            (soldOut ? "Sold out" : "Add to bag") + ' <i data-lucide="' + (soldOut ? "x" : "ticket") + '"></i>' +
          '</button>' +
          '<p class="ticket-note">' + esc(ticket.note) + '</p>' +
        '</article>';
    }).join("");

    Store.syncStars();
    refresh();
  }

  /* ------------------------------------------------------------------------
     Venue
     ------------------------------------------------------------------------ */
  function renderVenue() {
    var venue = (DATA.event && DATA.event.venue) || {};
    var img = q("#venue-image");
    if (img && venue.image) {
      img.src = venue.image;
      img.alt = venue.imageAlt || venue.name || "";
    }

    var getting = q("#venue-getting");
    if (getting && venue.gettingThere) {
      getting.innerHTML = venue.gettingThere.map(function (row) {
        return '' +
          '<div class="info-row">' +
            '<span class="info-icon"><i data-lucide="' + esc(row.icon) + '"></i></span>' +
            '<div><strong>' + esc(row.title) + '</strong><p>' + esc(row.text) + '</p></div>' +
          '</div>';
      }).join("");
    }

    var hotels = q("#venue-hotels");
    if (hotels && venue.hotels) {
      hotels.innerHTML = venue.hotels.map(function (hotel) {
        return '' +
          '<div class="hotel-row">' +
            '<div><strong>' + esc(hotel.name) + '</strong><br><span>' + esc(hotel.distance) + ' · ' + esc(hotel.note) + '</span></div>' +
            '<em>' + esc(hotel.rate) + '</em>' +
          '</div>';
      }).join("");
    }

    var map = q('iframe[title^="Map showing"]');
    if (map && venue.mapQuery) {
      map.src = "https://maps.google.com/maps?q=" + encodeURIComponent(venue.mapQuery) + "&t=&z=15&ie=UTF8&iwloc=&output=embed";
    }
  }

  /* ------------------------------------------------------------------------
     Sponsors
     ------------------------------------------------------------------------ */
  function renderSponsors() {
    var box = q("#sponsor-tiers");
    if (!box) return;
    var tiers = ["Platinum", "Gold", "Silver"];
    box.innerHTML = tiers.map(function (tier) {
      var names = (DATA.sponsors || []).filter(function (s) { return s.tier === tier; });
      if (!names.length) return "";
      return '' +
        '<div class="sponsor-tier" data-tier="' + tier + '">' +
          '<p class="sponsor-tier-label">' + tier + '<span class="block mt-1 text-[0.55rem] tracking-normal normal-case text-muted">' + names.length + ' partners</span></p>' +
          '<div class="sponsor-names">' + names.map(function (sponsor) {
            return '<span class="sponsor-name" title="' + esc(sponsor.line) + '">' + esc(sponsor.name) + '</span>';
          }).join("") + '</div>' +
        '</div>';
    }).join("");
  }

  /* ------------------------------------------------------------------------
     Gallery
     ------------------------------------------------------------------------ */
  function renderGallery() {
    var box = q("#gallery");
    if (!box) return;
    var classes = ["g-a", "g-b", "g-c", "g-d", "g-e", "g-f"];
    box.innerHTML = (DATA.gallery || []).map(function (item, index) {
      return '' +
        '<figure class="g-item ' + classes[index % classes.length] + '">' +
          '<img src="' + esc(item.image) + '" alt="' + esc(item.alt) + '" width="1200" height="900" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-photo.svg\'">' +
          '<figcaption><strong>' + esc(item.caption) + '</strong><span>' + esc(item.meta) + '</span></figcaption>' +
        '</figure>';
    }).join("");
  }

  /* ------------------------------------------------------------------------
     Testimonials
     ------------------------------------------------------------------------ */
  function setTestimonial(index, animate) {
    var list = DATA.testimonials || [];
    if (!list.length) return;
    state.testimonial = (index + list.length) % list.length;
    var item = list[state.testimonial];
    var body = q("#testimonial-body");

    var apply = function () {
      var quote = q("#testimonial-quote");
      var name = q("#testimonial-name");
      var role = q("#testimonial-role");
      var avatar = q("#testimonial-avatar");
      var dots = q("#t-dots");
      if (quote) quote.textContent = "“" + item.quote + "”";
      if (name) name.textContent = item.name;
      if (role) role.textContent = item.role;
      if (avatar) {
        avatar.src = item.avatar;
        avatar.alt = item.avatarAlt || "";
        avatar.onerror = function () { avatar.onerror = null; avatar.src = "/assets/img/fallback-avatar.svg"; };
      }
      if (dots) {
        dots.innerHTML = list.map(function (_, i) {
          return '<button type="button" class="t-dot' + (i === state.testimonial ? " is-active" : "") + '" data-t-dot="' + i + '" aria-label="Show testimonial ' + (i + 1) + '"></button>';
        }).join("");
      }
      if (body) body.classList.remove("swapping");
      refresh();
    };

    if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (body) body.classList.add("swapping");
      setTimeout(apply, 180);
    } else {
      apply();
    }
  }

  /* ------------------------------------------------------------------------
     FAQ
     ------------------------------------------------------------------------ */
  function renderFaq() {
    var box = q("#faq-list");
    if (!box) return;
    box.innerHTML = (DATA.faq || []).map(function (item, index) {
      var open = index === 0;
      return '' +
        '<div class="acc-item' + (open ? " is-open" : "") + '">' +
          '<button type="button" class="acc-trigger" data-acc-trigger aria-expanded="' + open + '" aria-controls="faq-panel-' + index + '">' +
            '<span>' + esc(item.q) + '</span>' +
            '<span class="acc-icon"><i data-lucide="plus"></i></span>' +
          '</button>' +
          '<div class="acc-panel" id="faq-panel-' + index + '"><div><p>' + esc(item.a) + '</p></div></div>' +
        '</div>';
    }).join("");
    refresh();
  }

  function bindFaq() {
    var box = q("#faq-list");
    if (!box) return;
    box.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-acc-trigger]");
      if (!trigger) return;
      var item = trigger.closest(".acc-item");
      var isOpen = item.classList.contains("is-open");
      qa(".acc-item", box).forEach(function (other) {
        other.classList.remove("is-open");
        var btn = q("[data-acc-trigger]", other);
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll spy + reveal
     ------------------------------------------------------------------------ */
  function bindScrollSpy() {
    var links = qa('.nav-link[href^="#"]');
    if (!links.length || !("IntersectionObserver" in window)) return;
    var map = [];
    links.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      var section = document.getElementById(id);
      if (section) map.push({ link: link, section: section });
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        map.forEach(function (item) {
          item.link.classList.toggle("is-active", item.section === entry.target);
        });
      });
    }, { rootMargin: "-40% 0px -52% 0px", threshold: 0 });
    map.forEach(function (item) { io.observe(item.section); });

    window.addEventListener("scroll", function () {
      if (window.scrollY < 160) {
        map.forEach(function (item) { item.link.classList.remove("is-active"); });
      }
    }, { passive: true });
  }

  function bindReveal() {
    var items = qa(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function boot() {
    renderStage();
    renderMarquee();
    renderStats();
    renderSpeakerFilters();
    renderSpeakers();
    renderPreview(1);
    renderTickets();
    renderVenue();
    renderSponsors();
    renderGallery();
    setTestimonial(0, false);
    renderFaq();
    bindFaq();

    Store.startCountdown(q("#hero-countdown"), DATA.event.startDate);

    qa("[data-preview-day]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        renderPreview(Number(btn.getAttribute("data-preview-day")));
      });
    });

    var filters = q("#speaker-filters");
    if (filters) {
      filters.addEventListener("click", function (event) {
        var btn = event.target.closest("[data-speaker-filter]");
        if (!btn) return;
        state.speakerTrack = btn.getAttribute("data-speaker-filter");
        state.expanded = false;
        renderSpeakers();
      });
    }

    var more = q("#speakers-more");
    if (more) {
      more.addEventListener("click", function () {
        state.expanded = !state.expanded;
        renderSpeakers();
      });
    }

    var tPrev = q("#t-prev");
    var tNext = q("#t-next");
    var dots = q("#t-dots");
    if (tPrev) tPrev.addEventListener("click", function () { setTestimonial(state.testimonial - 1, true); });
    if (tNext) tNext.addEventListener("click", function () { setTestimonial(state.testimonial + 1, true); });
    if (dots) {
      dots.addEventListener("click", function (event) {
        var dot = event.target.closest("[data-t-dot]");
        if (dot) setTestimonial(Number(dot.getAttribute("data-t-dot")), true);
      });
    }

    var newsletter = q("#newsletter-form");
    if (newsletter) {
      newsletter.addEventListener("submit", function (event) {
        event.preventDefault();
        var email = q("#newsletter-email");
        if (!email || !email.value) return;
        Store.toast("You are on the list. The next note lands two weeks before the summit.");
        newsletter.reset();
      });
    }

    bindScrollSpy();
    bindReveal();
    Store.onAgendaChange(function () {
      Store.syncStars();
    });
    refresh();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
