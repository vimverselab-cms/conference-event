/* ==========================================================================
   NEXUS SUMMIT — AGENDA
   Day tabs, track/type/search filters, My Agenda with clash detection,
   session expansion and client-side .ics export.
   ========================================================================== */
(function () {
  "use strict";

  var DATA = window.DATA || {};
  var Store = window.Store;
  if (!Store) return;

  var q = function (sel, root) { return (root || document).querySelector(sel); };
  var qa = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = Store.esc;

  var state = {
    view: "1",
    track: "all",
    type: "all",
    query: "",
    expanded: {}
  };

  var searchTimer = null;
  var clearArmed = false;

  function refresh() {
    if (window.lucide) window.lucide.createIcons();
    Store.initFade();
  }

  function speakerById(id) {
    return (DATA.speakers || []).filter(function (s) { return s.id === id; })[0] || null;
  }

  function timeLabel(session) {
    return session.start + "–" + session.end;
  }

  function minutes(time) {
    var parts = String(time).split(":");
    return Number(parts[0]) * 60 + Number(parts[1]);
  }

  /* ------------------------------------------------------------------------
     Filtering
     ------------------------------------------------------------------------ */
  function matches(session) {
    if (state.query) {
      var speakers = (session.speakerIds || []).map(function (id) {
        var sp = speakerById(id);
        return sp ? sp.name + " " + sp.company : "";
      }).join(" ");
      var haystack = [session.title, session.description, session.track, session.room, session.type, speakers].join(" ").toLowerCase();
      if (haystack.indexOf(state.query.toLowerCase()) === -1) return false;
    }
    if (state.track !== "all" && session.track !== state.track) return false;
    if (state.type !== "all" && session.type !== state.type) return false;
    if (state.view === "my" && !Store.isInAgenda(session.id)) return false;
    return true;
  }

  function detectClashes(sessions) {
    var byDay = {};
    sessions.filter(function (s) { return s.type !== "Break"; }).forEach(function (s) {
      if (!byDay[s.day]) byDay[s.day] = [];
      byDay[s.day].push(s);
    });
    var ids = {};
    var pairs = [];
    Object.keys(byDay).forEach(function (day) {
      var list = byDay[day].slice().sort(function (a, b) { return a.start.localeCompare(b.start); });
      for (var i = 0; i < list.length; i++) {
        for (var j = i + 1; j < list.length; j++) {
          if (minutes(list[j].start) < minutes(list[i].end) && minutes(list[j].end) > minutes(list[i].start)) {
            ids[list[i].id] = true;
            ids[list[j].id] = true;
            pairs.push({ a: list[i], b: list[j] });
          }
        }
      }
    });
    return { ids: ids, pairs: pairs };
  }

  /* ------------------------------------------------------------------------
     Rendering
     ------------------------------------------------------------------------ */
  function isLive(session) {
    var now = Date.now();
    return Store.sessionStart(session).getTime() <= now && Store.sessionEnd(session).getTime() > now;
  }

  function sessionCard(session, clashIds) {
    var speakers = (session.speakerIds || []).map(speakerById).filter(Boolean);
    var isBreak = session.type === "Break";
    var isClash = clashIds && clashIds[session.id];
    var live = !isBreak && isLive(session);
    var expanded = !!state.expanded[session.id];
    var bodyId = "session-body-" + session.id;

    var tags = '' +
      '<span class="type-tag" data-type="' + esc(session.type) + '">' + esc(session.type) + '</span>' +
      (session.track ? '<span class="type-tag"><span class="track-dot" style="--track:' + Store.trackColor(session.track) + '"></span>' + esc(session.track) + '</span>' : '') +
      (live ? '<span class="clash-tag" style="color:var(--primary);background:var(--primary-soft)">Live now</span>' : '') +
      (isClash ? '<span class="clash-tag"><i data-lucide="alert-triangle"></i> Clash</span>' : '');

    var meta = '' +
      '<div class="session-meta">' +
        '<span><i data-lucide="clock"></i> ' + esc(timeLabel(session)) + '</span>' +
        '<span><i data-lucide="map-pin"></i> ' + esc(session.room) + '</span>' +
        (speakers.length ? '<span><i data-lucide="users"></i> ' + esc(speakers.map(function (s) { return s.name; }).join(", ")) + '</span>' : '') +
      '</div>';

    var chips = speakers.map(function (s) {
      return '<a class="session-speaker" href="/speaker?id=' + encodeURIComponent(s.id) + '">' +
        '<img src="' + esc(s.photoSmall) + '" alt="" width="20" height="20" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-avatar.svg\'">' +
        esc(s.name) + '</a>';
    }).join("");

    return '' +
      '<article class="session-card' + (isBreak ? " is-break" : "") + (expanded ? " is-open" : "") + (live ? " is-live" : "") + '" id="' + esc(session.id) + '" style="--track:' + Store.trackColor(session.track) + '">' +
        '<div class="session-head">' +
          '<div class="min-w-0">' +
            '<div class="session-tags">' + tags + '</div>' +
            '<h3 class="session-title">' + esc(session.title) + '</h3>' +
            meta +
          '</div>' +
          (isBreak ? '' : '<button type="button" class="star-btn" data-star="' + esc(session.id) + '" aria-pressed="' + (Store.isInAgenda(session.id) ? "true" : "false") + '" aria-label="' + (Store.isInAgenda(session.id) ? "Remove from" : "Add to") + ' My Agenda"><i data-lucide="star"></i></button>') +
        '</div>' +
        '<div class="session-actions">' +
          '<button type="button" class="session-toggle" data-session-toggle aria-expanded="' + (expanded ? "true" : "false") + '" aria-controls="' + esc(bodyId) + '">Details <i data-lucide="chevron-down"></i></button>' +
          (isBreak ? '' : '<a href="#" class="session-ics" data-ics="' + esc(session.id) + '" aria-label="Download ' + esc(session.title) + ' as a calendar file"><i data-lucide="download"></i> .ics</a>') +
        '</div>' +
        '<div class="session-body" id="' + esc(bodyId) + '"><div>' +
          '<p>' + esc(session.description) + '</p>' +
          (chips ? '<div class="session-speakers">' + chips + '</div>' : '') +
        '</div></div>' +
      '</article>';
  }

  function slotHTML(sessions, clashIds) {
    var first = sessions[0];
    return '' +
      '<div class="slot">' +
        '<div class="slot-time' + (sessions.some(isLive) ? " slot-now" : "") + '">' + esc(first.start) + '<span>' + esc(first.end) + '</span></div>' +
        '<div class="slot-cards">' + sessions.map(function (session) { return sessionCard(session, clashIds); }).join("") + '</div>' +
      '</div>';
  }

  function groupByStart(sessions) {
    var map = {};
    sessions.forEach(function (session) {
      if (!map[session.start]) map[session.start] = [];
      map[session.start].push(session);
    });
    return Object.keys(map).sort().map(function (start) {
      return map[start].sort(function (a, b) {
        return (a.track || "").localeCompare(b.track || "");
      });
    });
  }

  function emptyMyAgendaHTML() {
    return '' +
      '<div class="empty-state my-agenda-empty">' +
        '<span class="empty-icon"><i data-lucide="calendar-plus"></i></span>' +
        '<h3>Your agenda is wide open</h3>' +
        '<p>Star a session on either day and it appears here. We will warn you about clashes and export the whole thing as a calendar file.</p>' +
        '<button type="button" class="btn btn-primary mt-5" data-browse-day="1">Browse day 1</button>' +
      '</div>';
  }

  function render() {
    var listEl = q("#agenda-list");
    var emptyEl = q("#agenda-empty");
    var countEl = q("#agenda-count");
    var chip = q("#query-chip");
    var queryText = q("#query-text");
    if (!listEl) return;

    qa("[data-day-tab]").forEach(function (tab) {
      tab.setAttribute("aria-selected", String(tab.getAttribute("data-day-tab") === state.view));
    });

    qa("[data-track-filter]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-track-filter") === state.track));
    });

    if (countEl) countEl.textContent = "Loading…";
    if (chip) chip.style.display = state.query ? "inline-flex" : "none";
    if (queryText) queryText.textContent = state.query;

    var totalDay = (DATA.sessions || []).filter(function (s) { return s.day === Number(state.view); }).length;

    if (state.view === "my" && Store.agendaIds().length === 0) {
      listEl.innerHTML = emptyMyAgendaHTML();
      if (emptyEl) emptyEl.style.display = "none";
      if (countEl) countEl.textContent = "No sessions in My Agenda yet";
      renderSidebar();
      Store.syncStars();
      refresh();
      return;
    }

    var visibleSessions = (DATA.sessions || []).filter(function (session) {
      if (state.view !== "my" && session.day !== Number(state.view)) return false;
      return matches(session);
    });
    var clashes = { ids: {}, pairs: [] };

    if (state.view === "my") {
      clashes = detectClashes(visibleSessions);
    }

    var filteredDay = (DATA.sessions || []).filter(function (s) { return s.day === Number(state.view); });
    var filtersActive = state.query || state.track !== "all" || state.type !== "all";

    if (!visibleSessions.length) {
      listEl.innerHTML = "";
      if (emptyEl) {
        emptyEl.style.display = "";
        emptyEl.querySelector("h3").textContent = state.view === "my" ? "No starred sessions match those filters" : "Nothing matches those filters";
      }
      if (countEl) countEl.textContent = state.view === "my" ? "0 sessions in My Agenda" : "0 of " + filteredDay.length + " sessions";
      renderSidebar();
      Store.syncStars();
      refresh();
      return;
    }

    if (emptyEl) emptyEl.style.display = "none";

    var html = "";
    if (state.view === "my") {
      if (clashes.pairs.length) {
        html += '<div class="clash-note mb-5" role="status">' +
          '<i data-lucide="alert-triangle"></i>' +
          '<div><strong class="block text-[0.76rem]">' + clashes.pairs.length + ' clash' + (clashes.pairs.length === 1 ? "" : "es") + ' in My Agenda</strong>' +
          '<p class="mt-1">' + clashes.pairs.slice(0, 3).map(function (pair) {
            return '“' + esc(pair.a.title) + '” and “' + esc(pair.b.title) + '” overlap on day ' + pair.a.day + '.';
          }).join("<br>") + (clashes.pairs.length > 3 ? "<br>+" + (clashes.pairs.length - 3) + " more." : "") + '</p></div></div>';
      }

      [1, 2].forEach(function (day) {
        var daySessions = visibleSessions.filter(function (s) { return s.day === day; });
        if (!daySessions.length) return;
        html += '<section class="agenda-day-group" aria-labelledby="my-day-' + day + '">' +
          '<h2 class="agenda-day-label" id="my-day-' + day + '">' + esc(Store.dayLabel(day)) + '<span>My Agenda · ' + daySessions.length + ' session' + (daySessions.length === 1 ? "" : "s") + '</span></h2>';
        groupByStart(daySessions).forEach(function (group) {
          html += slotHTML(group, clashes.ids);
        });
        html += '</section>';
      });

      if (countEl) countEl.textContent = visibleSessions.length + " session" + (visibleSessions.length === 1 ? "" : "s") + " in My Agenda" + (filtersActive ? " (filtered)" : "") + (clashes.pairs.length ? " · " + clashes.pairs.length + " clash" + (clashes.pairs.length === 1 ? "" : "es") : "");
    } else {
      var day = Number(state.view);
      html += '<section class="agenda-day-group" aria-labelledby="day-group-' + day + '">' +
        '<h2 class="agenda-day-label" id="day-group-' + day + '">' + esc(Store.dayLabel(day)) + '<span>' + esc((DATA.event.days || []).filter(function (d) { return d.n === day; })[0] ? (DATA.event.days || []).filter(function (d) { return d.n === day; })[0].date : "") + '</span></h2>';
      groupByStart(visibleSessions).forEach(function (group) {
        html += slotHTML(group, null);
      });
      html += '</section>';
      if (countEl) countEl.textContent = "Showing " + visibleSessions.length + " of " + filteredDay.length + " sessions on " + Store.dayLabel(day) + (filtersActive ? " · filters active" : "");
    }

    listEl.innerHTML = html;
    renderSidebar();
    Store.syncStars();
    refresh();
  }

  function renderSidebar() {
    var box = q("#side-agenda-list");
    var clashBox = q("#side-clash");
    var agenda = Store.agendaSessions();
    var clash = detectClashes(agenda);

    document.querySelectorAll("[data-agenda-count]").forEach(function (el) { el.textContent = agenda.length; });

    if (box) {
      box.innerHTML = agenda.length
        ? agenda.slice(0, 5).map(function (session) {
            return '<div class="side-session"><span class="time">D' + session.day + ' ' + esc(session.start) + '</span>' +
              '<span class="track-dot" style="--track:' + Store.trackColor(session.track) + '"></span>' +
              '<span class="title">' + esc(session.title) + '</span></div>';
          }).join("")
        : '<p class="side-note mt-3">Nothing saved yet. Use the star on any session.</p>';
    }

    if (clashBox) {
      clashBox.innerHTML = clash.pairs.length
        ? '<div class="clash-note"><i data-lucide="alert-triangle"></i><span><strong class="block text-[0.72rem]">' + clash.pairs.length + ' clash' + (clash.pairs.length === 1 ? "" : "es") + '</strong>' + esc(clash.pairs[0].a.title) + ' and ' + esc(clash.pairs[0].b.title) + ' overlap on day ' + clash.pairs[0].a.day + '.</span></div>'
        : "";
    }

    Store.syncStars();
    refresh();
  }

  function renderTrackFilters() {
    var box = q("#track-filters");
    if (!box) return;
    var options = [{ name: "all", label: "All tracks", color: "var(--muted)" }].concat((DATA.tracks || []).map(function (t) {
      return { name: t.name, label: t.name, color: t.color };
    }));
    box.innerHTML = options.map(function (option) {
      return '<button type="button" class="pill" data-track-filter="' + esc(option.name) + '" aria-pressed="' + (state.track === option.name) + '">' +
        (option.name !== "all" ? '<span class="dot" style="background:' + option.color + '"></span>' : '') + esc(option.label) + '</button>';
    }).join("");
  }

  /* ------------------------------------------------------------------------
     View + hash
     ------------------------------------------------------------------------ */
  function scrollToList() {
    var target = q(".agenda-layout");
    if (!target) return;
    var top = target.getBoundingClientRect().top + window.scrollY - 200;
    window.scrollTo({ top: Math.max(0, top), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  function setView(view, updateHash) {
    state.view = view;
    render();
    if (updateHash) {
      var hash = view === "my" ? "#my-agenda" : "#day-" + view;
      try { history.replaceState(null, "", hash); } catch (err) { location.hash = hash; }
      setTimeout(scrollToList, 60);
    }
  }

  function openSession(id) {
    var card = document.getElementById(id);
    if (!card) return;
    state.expanded[id] = true;
    card.classList.add("is-open");
    var toggle = card.querySelector("[data-session-toggle]");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
    setTimeout(function () {
      card.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
  }

  function handleHash() {
    var hash = (location.hash || "").replace("#", "");
    if (!hash) return;
    if (hash === "my-agenda") {
      setView("my", false);
      return;
    }
    var session = Store.sessionById(hash);
    if (session) {
      setView(String(session.day), false);
      openSession(session.id);
    }
  }

  /* ------------------------------------------------------------------------
     Now / next
     ------------------------------------------------------------------------ */
  function updateNowStrip() {
    var strip = q("#now-strip");
    if (!strip) return;
    var now = Date.now();
    var start = new Date(DATA.event.startDate).getTime();
    var end = new Date(DATA.event.endDate).getTime();
    var content = "";

    if (now < start) {
      var days = Math.ceil((start - now) / 86400000);
      var first = (DATA.sessions || []).filter(function (s) { return s.type !== "Break"; })
        .sort(function (a, b) { return Store.sessionStart(a) - Store.sessionStart(b); })[0];
      content = '<p><strong>Programme begins in ' + days + ' day' + (days === 1 ? "" : "s") + '.</strong> Day one opens at ' + esc(first.start) + ' with “' + esc(first.title) + '”.</p>' +
        '<a href="/#tickets" class="btn btn-ghost btn-sm">Get a pass <i data-lucide="arrow-up-right"></i></a>';
    } else if (now <= end) {
      var live = (DATA.sessions || []).filter(function (s) {
        return s.type !== "Break" && Store.sessionStart(s).getTime() <= now && Store.sessionEnd(s).getTime() > now;
      });
      var next = (DATA.sessions || []).filter(function (s) {
        return s.type !== "Break" && Store.sessionStart(s).getTime() > now;
      }).sort(function (a, b) { return Store.sessionStart(a) - Store.sessionStart(b); })[0];

      if (live.length) {
        content = '<p><strong>On now:</strong> “' + esc(live[0].title) + '” in ' + esc(live[0].room) + ' until ' + esc(live[0].end) + '.' +
          (next ? ' <span class="text-muted">Next at ' + esc(next.start) + ': “' + esc(next.title) + '”.</span>' : '') + '</p>';
      } else if (next) {
        content = '<p><strong>Next up:</strong> “' + esc(next.title) + '” at ' + esc(next.start) + ' in ' + esc(next.room) + '.</p>';
      } else {
        content = '<p><strong>That is day two wrapped.</strong> The closing party is on the Sky Lounge until 17:30.</p>';
      }
    } else {
      content = '<p><strong>The 2026 programme has wrapped.</strong> Recordings and slides land in attendee inboxes within two weeks.</p>' +
        '<a href="/#editions" class="btn btn-ghost btn-sm">See past editions</a>';
    }

    strip.innerHTML = content;
    refresh();
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function boot() {
    renderTrackFilters();
    renderSidebar();
    updateNowStrip();

    qa("[data-day-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        setView(tab.getAttribute("data-day-tab"), true);
      });
    });

    var filters = q("#track-filters");
    if (filters) {
      filters.addEventListener("click", function (event) {
        var btn = event.target.closest("[data-track-filter]");
        if (!btn) return;
        state.track = btn.getAttribute("data-track-filter");
        render();
      });
    }

    var type = q("#type-filter");
    if (type) {
      type.addEventListener("change", function () {
        state.type = type.value;
        render();
      });
    }

    var search = q("#agenda-search");
    var searchForm = q("#agenda-search-form");
    if (searchForm) searchForm.addEventListener("submit", function (event) { event.preventDefault(); });
    if (search) {
      search.addEventListener("input", function () {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(function () {
          state.query = search.value.trim();
          render();
        }, 120);
      });
    }

    var queryClear = q("#query-clear");
    if (queryClear) {
      queryClear.addEventListener("click", function () {
        state.query = "";
        if (search) search.value = "";
        render();
      });
    }

    var reset = q("#agenda-reset");
    if (reset) {
      reset.addEventListener("click", function () {
        state.track = "all";
        state.type = "all";
        state.query = "";
        if (search) search.value = "";
        if (type) type.value = "all";
        renderTrackFilters();
        render();
      });
    }

    qa("[data-reset-filters]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.track = "all";
        state.type = "all";
        state.query = "";
        if (search) search.value = "";
        if (type) type.value = "all";
        renderTrackFilters();
        render();
      });
    });

    qa("[data-jump-day]").forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        setView(btn.getAttribute("data-jump-day"), true);
        var toolbar = q(".agenda-toolbar");
        if (toolbar) toolbar.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    document.addEventListener("click", function (event) {
      var exportBtn = event.target.closest("[data-export-agenda]");
      if (exportBtn) {
        event.preventDefault();
        var agenda = Store.agendaSessions();
        if (!agenda.length) {
          Store.toast("Star a session first, then export", "danger");
          return;
        }
        Store.downloadIcs(agenda, "nexus-summit-2026-my-agenda.ics");
        return;
      }

      var ics = event.target.closest("[data-ics]");
      if (ics) {
        event.preventDefault();
        var session = Store.sessionById(ics.getAttribute("data-ics"));
        if (session) {
          Store.downloadIcs([session], "nexus-summit-" + session.id + ".ics");
        }
        return;
      }

      var toggle = event.target.closest("[data-session-toggle]");
      if (toggle) {
        var card = toggle.closest(".session-card");
        var open = card.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        if (open) state.expanded[card.id] = true; else delete state.expanded[card.id];
        return;
      }

      var browse = event.target.closest("[data-browse-day]");
      if (browse) {
        setView(browse.getAttribute("data-browse-day"), true);
      }
    });

    var clear = q("#clear-agenda");
    if (clear) {
      clear.addEventListener("click", function () {
        if (!Store.agendaIds().length) {
          Store.toast("My Agenda is already empty");
          return;
        }
        if (!clearArmed) {
          clearArmed = true;
          clear.textContent = "Tap again to clear everything";
          setTimeout(function () {
            clearArmed = false;
            clear.textContent = "Clear My Agenda";
          }, 3200);
          return;
        }
        Store.clearAgenda();
        clearArmed = false;
        clear.textContent = "Clear My Agenda";
        Store.toast("My Agenda cleared");
        if (state.view === "my") render();
      });
    }

    Store.onAgendaChange(function () {
      renderSidebar();
      if (state.view === "my") render();
    });

    var newsletter = q("#newsletter-form");
    if (newsletter) {
      newsletter.addEventListener("submit", function (event) {
        event.preventDefault();
        Store.toast("You are on the list. The next note lands two weeks before the summit.");
        newsletter.reset();
      });
    }

    window.addEventListener("hashchange", handleHash);

    var startHash = (location.hash || "").replace("#", "");
    if (startHash === "my-agenda") {
      setView("my", false);
    } else {
      var hashSession = startHash ? Store.sessionById(startHash) : null;
      if (hashSession) {
        state.view = String(hashSession.day);
        render();
        openSession(hashSession.id);
      } else {
        render();
      }
    }

    setInterval(updateNowStrip, 60000);
    refresh();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
