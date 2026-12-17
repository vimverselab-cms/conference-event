/* ==========================================================================
   NEXUS SUMMIT — SPEAKER PROFILE
   Reads ?id=... from event.js, renders the profile, their sessions and
   a designed not-found state. No fetch, so file:// works.
   ========================================================================== */
(function () {
  "use strict";

  var DATA = window.DATA || {};
  var Store = window.Store;
  if (!Store) return;

  var q = function (sel, root) { return (root || document).querySelector(sel); };
  var qa = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = Store.esc;

  var current = null;

  function refresh() {
    if (window.lucide) window.lucide.createIcons();
    Store.initFade();
  }

  function sessionById(id) {
    return (DATA.sessions || []).filter(function (s) { return s.id === id; })[0] || null;
  }

  function setMeta(selector, value) {
    var el = document.querySelector(selector);
    if (el) el.setAttribute("content", value);
  }

  /* ------------------------------------------------------------------------
     Session cards
     ------------------------------------------------------------------------ */
  function sessionCard(session) {
    var saved = Store.isInAgenda(session.id);
    var bodyId = "sp-session-" + session.id;
    var speakers = (session.speakerIds || []).map(function (id) {
      return (DATA.speakers || []).filter(function (s) { return s.id === id; })[0];
    }).filter(Boolean);

    return '' +
      '<article class="session-card" id="' + esc(session.id) + '" style="--track:' + Store.trackColor(session.track) + '">' +
        '<div class="session-head">' +
          '<div class="min-w-0">' +
            '<div class="session-tags">' +
              '<span class="type-tag" data-type="' + esc(session.type) + '">' + esc(session.type) + '</span>' +
              '<span class="type-tag"><span class="track-dot" style="--track:' + Store.trackColor(session.track) + '"></span>' + esc(session.track) + '</span>' +
              '<span class="type-tag">Day ' + session.day + ' · ' + esc(Store.dayLabel(session.day).split(",")[0]) + '</span>' +
            '</div>' +
            '<h3 class="session-title"><a href="/agenda#' + esc(session.id) + '">' + esc(session.title) + '</a></h3>' +
            '<div class="session-meta">' +
              '<span><i data-lucide="clock"></i> ' + esc(session.start) + '–' + esc(session.end) + '</span>' +
              '<span><i data-lucide="map-pin"></i> ' + esc(session.room) + '</span>' +
              (speakers.length > 1 ? '<span><i data-lucide="users"></i> ' + esc(speakers.map(function (s) { return s.name; }).join(", ")) + '</span>' : '') +
            '</div>' +
          '</div>' +
          '<button type="button" class="star-btn" data-star="' + esc(session.id) + '" aria-pressed="' + (saved ? "true" : "false") + '" aria-label="' + (saved ? "Remove from" : "Add to") + ' My Agenda"><i data-lucide="star"></i></button>' +
        '</div>' +
        '<div class="session-actions">' +
          '<button type="button" class="session-toggle" data-sp-toggle aria-expanded="false" aria-controls="' + esc(bodyId) + '">Details <i data-lucide="chevron-down"></i></button>' +
          '<a href="#" class="session-ics" data-sp-ics="' + esc(session.id) + '" aria-label="Download ' + esc(session.title) + ' as a calendar file"><i data-lucide="download"></i> .ics</a>' +
        '</div>' +
        '<div class="session-body" id="' + esc(bodyId) + '"><div><p>' + esc(session.description) + '</p></div></div>' +
      '</article>';
  }

  /* ------------------------------------------------------------------------
     Render
     ------------------------------------------------------------------------ */
  function render(speaker) {
    current = speaker;
    var sessions = (speaker.sessions || []).map(sessionById).filter(Boolean).sort(function (a, b) {
      if (a.day !== b.day) return a.day - b.day;
      return a.start.localeCompare(b.start);
    });
    var days = [];
    sessions.forEach(function (s) { if (days.indexOf(s.day) === -1) days.push(s.day); });
    var tracks = [];
    sessions.forEach(function (s) { if (s.track && tracks.indexOf(s.track) === -1) tracks.push(s.track); });

    var topics = (speaker.topics || []).map(function (topic) {
      return '<span class="topic-chip">' + esc(topic) + '</span>';
    }).join("");

    var socials = [
      { key: "linkedin", label: "LinkedIn", icon: "linkedin" },
      { key: "x", label: "X", icon: "twitter" },
      { key: "site", label: "Website", icon: "globe" }
    ].filter(function (social) { return speaker.socials && speaker.socials[social.key]; }).map(function (social) {
      return '<a href="' + esc(speaker.socials[social.key]) + '" target="_blank" rel="noopener">' +
        '<i data-lucide="' + social.icon + '"></i> ' + social.label + '</a>';
    }).join("");

    var index = (DATA.speakers || []).indexOf(speaker);
    var all = DATA.speakers || [];
    var prev = all[(index - 1 + all.length) % all.length];
    var next = all[(index + 1) % all.length];

    var other = [];
    for (var i = 1; i <= 4; i++) {
      var candidate = all[(index + i) % all.length];
      if (candidate && candidate.id !== speaker.id && other.indexOf(candidate) === -1) other.push(candidate);
    }

    var otherHTML = other.map(function (s) {
      return '<a class="other-speaker" href="/speaker?id=' + encodeURIComponent(s.id) + '">' +
        '<img src="' + esc(s.photoSmall) + '" alt="Portrait of ' + esc(s.name) + '" width="400" height="500" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-speaker.svg\'">' +
        '<span>' + esc(s.name) + '<span class="block text-[0.62rem] font-normal text-muted mt-0.5">' + esc(s.company) + '</span></span>' +
      '</a>';
    }).join("");

    var content = q("#speaker-content");
    content.innerHTML = '' +
      '<div class="wrap">' +
        '<div class="speaker-hero">' +
          '<div>' +
            '<div class="speaker-portrait">' +
              '<img src="' + esc(speaker.photo) + '" alt="Portrait of ' + esc(speaker.name) + ', ' + esc(speaker.role) + ' at ' + esc(speaker.company) + '" width="900" height="1100" onerror="this.onerror=null;this.src=\'/assets/img/fallback-speaker.svg\'">' +
              '<span class="speaker-portrait-label">' + esc(speaker.track) + ' · ' + esc(days.map(function (d) { return "Day " + d; }).join(" & ")) + '</span>' +
            '</div>' +
            '<div class="speaker-social-row">' + socials + '</div>' +
          '</div>' +
          '<div>' +
            '<p class="eyebrow">' + esc(speaker.track) + ' · Speaker</p>' +
            '<h1 class="display-1 mt-4">' + esc(speaker.name) + '</h1>' +
            '<p class="mt-3 text-[1.02rem] text-muted">' + esc(speaker.role) + ', <span class="font-medium text-ink">' + esc(speaker.company) + '</span></p>' +
            '<div class="mt-6 flex flex-wrap gap-2">' + topics + '</div>' +
            '<p class="lead mt-6">' + esc(speaker.bio) + '</p>' +
            '<div class="mt-8 flex flex-wrap gap-3">' +
              '<button type="button" class="btn btn-primary" data-add-speaker-sessions>Add their ' + sessions.length + ' session' + (sessions.length === 1 ? "" : "s") + ' <i data-lucide="star"></i></button>' +
              '<button type="button" class="btn btn-ghost" data-export-speaker><i data-lucide="download"></i> Download .ics</button>' +
            '</div>' +
            '<div class="mt-9 grid grid-cols-2 gap-4 border-t border-line pt-6 sm:grid-cols-3">' +
              '<div><p class="stat-num text-[1.6rem]">' + sessions.length + '</p><p class="stat-label">Session' + (sessions.length === 1 ? "" : "s") + '</p><p class="stat-sub">On the programme</p></div>' +
              '<div><p class="stat-num text-[1.6rem]">' + tracks.length + '</p><p class="stat-label">Track' + (tracks.length === 1 ? "" : "s") + '</p><p class="stat-sub">' + esc(tracks.join(", ") || speaker.track) + '</p></div>' +
              '<div class="col-span-2 sm:col-span-1"><p class="stat-num text-[1.6rem]">' + days.length + '</p><p class="stat-label">Day' + (days.length === 1 ? "" : "s") + '</p><p class="stat-sub">' + esc(days.map(function (d) { return "Day " + d; }).join(", ")) + '</p></div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="mt-16">' +
          '<div class="section-head">' +
            '<div><p class="eyebrow">On stage</p><h2 class="display-2 mt-3">' + esc(speaker.name.split(" ")[0]) + '\'s sessions</h2></div>' +
            '<a href="/agenda" class="link-arrow">Full programme <i data-lucide="arrow-right"></i></a>' +
          '</div>' +
          '<div class="session-list">' + sessions.map(sessionCard).join("") + '</div>' +
        '</div>' +

        '<div class="mt-16 border-t border-line pt-10">' +
          '<div class="flex flex-wrap items-end justify-between gap-4">' +
            '<div><p class="eyebrow">More from the lineup</p><h2 class="display-2 mt-3">Keep listening.</h2></div>' +
            '<a href="/#speakers" class="btn btn-ghost btn-sm">All speakers <i data-lucide="arrow-up-right"></i></a>' +
          '</div>' +
          '<div class="other-speakers mt-6">' + otherHTML + '</div>' +
        '</div>' +

        '<nav class="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6" aria-label="Speaker navigation">' +
          '<a href="/speaker?id=' + encodeURIComponent(prev.id) + '" class="link-arrow"><i data-lucide="arrow-left"></i> ' + esc(prev.name) + '</a>' +
          '<a href="/#speakers" class="text-[0.72rem] text-muted hover:text-ink">All 12 speakers</a>' +
          '<a href="/speaker?id=' + encodeURIComponent(next.id) + '" class="link-arrow">' + esc(next.name) + ' <i data-lucide="arrow-right"></i></a>' +
        '</nav>' +
      '</div>';

    content.style.display = "";

    var bar = q("#speaker-bar");
    if (bar) bar.style.display = "";
    document.body.classList.add("has-sticky");

    q("#speaker-breadcrumb").textContent = speaker.name;
    refresh();
    updateAddButtons(speaker);
    Store.syncStars();
  }

  function updateAddButtons(speaker) {
    if (!speaker) return;
    var sessions = (speaker.sessions || []).filter(Boolean);
    var allIn = sessions.length > 0 && sessions.every(function (id) { return Store.isInAgenda(id); });
    qa("[data-add-speaker-sessions]").forEach(function (btn) {
      if (allIn) {
        btn.innerHTML = '<i data-lucide="check"></i> All sessions in My Agenda';
        btn.classList.add("is-added");
      } else {
        btn.innerHTML = 'Add their ' + sessions.length + ' session' + (sessions.length === 1 ? "" : "s") + ' <i data-lucide="star"></i>';
        btn.classList.remove("is-added");
      }
    });
    refresh();
  }

  function showNotFound() {
    var content = q("#speaker-content");
    if (content) content.style.display = "none";
    var notFound = q("#speaker-not-found");
    if (notFound) notFound.style.display = "";
    var bar = q("#speaker-bar");
    if (bar) bar.style.display = "none";
    document.body.classList.remove("has-sticky");
    document.title = "Speaker not found — Nexus Summit 2026";
    setMeta('meta[name="description"]', "This speaker profile could not be found. Browse the full Nexus Summit 2026 lineup.");
    q("#speaker-breadcrumb").textContent = "Not found";
    refresh();
  }

  function bindNewsletter() {
    var newsletter = q("#newsletter-form");
    if (newsletter) {
      newsletter.addEventListener("submit", function (event) {
        event.preventDefault();
        Store.toast("You are on the list. The next note lands two weeks before the summit.");
        newsletter.reset();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function boot() {
    var id = "";
    try { id = new URLSearchParams(location.search).get("id") || ""; } catch (err) {}
    var speaker = (DATA.speakers || []).filter(function (s) { return s.id === id; })[0];

    if (!speaker) {
      showNotFound();
      bindNewsletter();
      return;
    }

    document.title = speaker.name + " — " + speaker.role + " at " + speaker.company + " | Nexus Summit 2026";
    var description = speaker.bio.slice(0, 155);
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', speaker.name + " — Nexus Summit 2026");
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:image"]', speaker.photo);
    setMeta('meta[property="og:url"]', location.href);
    setMeta('meta[name="twitter:title"]', speaker.name + " — Nexus Summit 2026");
    setMeta('meta[name="twitter:description"]', description);

    var jsonld = document.createElement("script");
    jsonld.type = "application/ld+json";
    jsonld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Person",
      "name": speaker.name,
      "jobTitle": speaker.role,
      "worksFor": { "@type": "Organization", "name": speaker.company },
      "description": speaker.bio,
      "image": speaker.photo,
      "url": location.href,
      "sameAs": [speaker.socials.linkedin, speaker.socials.x, speaker.socials.site].filter(Boolean)
    });
    document.head.appendChild(jsonld);

    render(speaker);

    var content = q("#speaker-content");
    content.addEventListener("click", function (event) {
      var toggle = event.target.closest("[data-sp-toggle]");
      if (toggle) {
        var card = toggle.closest(".session-card");
        var isOpen = card.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
        return;
      }

      var ics = event.target.closest("[data-sp-ics]");
      if (ics) {
        event.preventDefault();
        var session = sessionById(ics.getAttribute("data-sp-ics"));
        if (session) Store.downloadIcs([session], "nexus-summit-" + session.id + ".ics");
        return;
      }

      var add = event.target.closest("[data-add-speaker-sessions]");
      if (add) {
        event.preventDefault();
        Store.addSessions(speaker.sessions || []);
        updateAddButtons(speaker);
        return;
      }

      var exportBtn = event.target.closest("[data-export-speaker]");
      if (exportBtn) {
        event.preventDefault();
        var sessions = (speaker.sessions || []).map(sessionById).filter(Boolean);
        Store.downloadIcs(sessions, "nexus-summit-" + speaker.id + ".ics");
      }
    });

    Store.onAgendaChange(function () {
      updateAddButtons(speaker);
      Store.syncStars();
    });

    bindNewsletter();
    refresh();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
