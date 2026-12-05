/* DevPath preferences.
   Saved in localStorage under "devpath-prefs-v1" (separate from progress, which is "stack-school-v1").
   Part 1 runs immediately from <head> and applies the saved preferences to <html> before the page paints.
   Part 2 builds the Preferences dialog once the page has loaded.
   Open it with the gear in the left bar, "Preferences" on the Welcome page, or Ctrl/Cmd + , */
(function () {
  var KEY = 'devpath-prefs-v1';
  var PROGRESS_KEY = 'stack-school-v1';
  var DEFAULTS = {
    theme: 'dark',          // dark | light | system
    accent: 'green',        // green | blue | purple | orange | pink
    textSize: 100,          // percent of the normal lesson text size
    lineHeight: 'normal',   // compact | normal | relaxed
    width: 'normal',        // narrow | normal | wide | full
    explorer: 'normal',     // compact | normal | wide
    codeSize: 13,           // px
    codeWrap: false,        // wrap long code lines instead of scrolling sideways
    livePreview: false,     // re-run Try-it examples while typing
    answers: 'hidden',      // hidden | open : interview answers start hidden (practice) or open (revision)
    levels: { beg: true, int: true, adv: true, sc: true },
    hideLimited: false,     // hide "Limited support" rows in reference tables
    hideDone: false,        // hide completed lessons in the explorer
    arrowKeys: true,        // left/right arrows go to the previous/next lesson
    reduceMotion: 'system'  // system | on | off
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    var p = clone(DEFAULTS);
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      Object.keys(DEFAULTS).forEach(function (k) {
        if (!(k in saved)) return;
        if (k === 'levels') Object.keys(DEFAULTS.levels).forEach(function (l) { if (saved.levels && typeof saved.levels[l] === 'boolean') p.levels[l] = saved.levels[l]; });
        else if (typeof saved[k] === typeof DEFAULTS[k]) p[k] = saved[k];
      });
    } catch (e) { /* private mode or broken JSON: use defaults */ }
    return p;
  }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); return true; } catch (e) { return false; } }

  var prefs = load();
  var root = document.documentElement;
  var systemDark = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  var systemReduce = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;

  // ---------- Part 1: apply ----------
  var WIDTH = { narrow: ['720px', '64ch'], normal: ['860px', '72ch'], wide: ['1100px', '92ch'], full: ['none', 'none'] };
  var EXPLORER = { compact: '256px', normal: '304px', wide: '360px' };
  var LINE = { compact: '1.55', normal: '1.7', relaxed: '1.95' };
  function apply(p) {
    var theme = p.theme === 'system' ? (systemDark && systemDark.matches ? 'dark' : 'light') : p.theme;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-accent', p.accent);
    root.style.colorScheme = theme;
    root.style.setProperty('--p-text', String(p.textSize / 100));
    root.style.setProperty('--p-line', LINE[p.lineHeight] || LINE.normal);
    root.style.setProperty('--p-width', (WIDTH[p.width] || WIDTH.normal)[0]);
    root.style.setProperty('--p-measure', (WIDTH[p.width] || WIDTH.normal)[1]);
    root.style.setProperty('--exp-w', EXPLORER[p.explorer] || EXPLORER.normal);
    root.style.setProperty('--p-code', p.codeSize + 'px');
    var reduce = p.reduceMotion === 'on' || (p.reduceMotion === 'system' && systemReduce && systemReduce.matches);
    var flags = { 'p-wrap': p.codeWrap, 'p-hide-limited': p.hideLimited, 'p-hide-done': p.hideDone, 'p-reduce': reduce,
      'p-hide-beg': !p.levels.beg, 'p-hide-int': !p.levels.int, 'p-hide-adv': !p.levels.adv, 'p-hide-sc': !p.levels.sc };
    Object.keys(flags).forEach(function (c) { root.classList.toggle(c, !!flags[c]); });
  }
  apply(prefs);
  if (systemDark && systemDark.addEventListener) systemDark.addEventListener('change', function () { if (prefs.theme === 'system') apply(prefs); });
  if (systemReduce && systemReduce.addEventListener) systemReduce.addEventListener('change', function () { if (prefs.reduceMotion === 'system') apply(prefs); });

  // Other scripts can read the current preferences.
  window.DEVPATH_PREFS = { get: function () { return clone(prefs); } };

  // ---------- Part 2: behaviour that needs the page ----------
  function onReady(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  onReady(function () {
    var main = document.getElementById('main');
    var isMac = /Mac|iPhone|iPad/.test(navigator.platform);

    // Interview answers open by default ("revision mode").
    function openAnswers(scope) {
      if (prefs.answers !== 'open') return;
      (scope || document).querySelectorAll('details.qa').forEach(function (d) { d.open = true; });
    }
    if (main && window.MutationObserver) new MutationObserver(function () { openAnswers(main); }).observe(main, { childList: true });
    openAnswers(main);

    // Arrow keys: block the lesson navigation when switched off (capture phase runs before the site's handler).
    document.addEventListener('keydown', function (e) {
      if (prefs.arrowKeys || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      if (e.target.matches && e.target.matches('input, textarea, select, [contenteditable]')) return;
      e.stopImmediatePropagation();
    }, true);

    // Live preview in the Try-it panel.
    var code = document.getElementById('tryCode'), runBtn = document.getElementById('runBtn'), timer;
    if (code && runBtn) code.addEventListener('input', function () {
      if (!prefs.livePreview) return;
      clearTimeout(timer);
      timer = setTimeout(function () { runBtn.click(); }, 600);
    });

    // ================= the dialog =================
    var ICON = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    var SECTIONS = [
      { id: 'appearance', name: 'Appearance', icon: ICON('M12 3a9 9 0 1 0 9 9c0-.6-.5-1-1-1h-3a3 3 0 0 1-3-3V5c0-.6-.4-1-1-1zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01') },
      { id: 'reading', name: 'Reading', icon: ICON('M4 5h7a3 3 0 0 1 3 3v11a2 2 0 0 0-2-2H4zM20 5h-4a3 3 0 0 0-2 .8M20 5v12h-6') },
      { id: 'code', name: 'Code and Try it', icon: ICON('m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14') },
      { id: 'interview', name: 'Interview practice', icon: ICON('M4 5h16v11H9l-5 4zM8 9h8M8 12h5') },
      { id: 'navigation', name: 'Navigation', icon: ICON('M12 3v18M3 12h18M7 7l-4 5 4 5M17 7l4 5-4 5') },
      { id: 'data', name: 'Your data', icon: ICON('M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3') }
    ];

    // One setting = one row: label and help on the left, control on the right. data-k holds extra search words.
    function row(label, help, control, keys, wide) {
      return '<div class="ps-row' + (wide ? ' ps-wide' : '') + '" data-k="' + (label + ' ' + (help || '') + ' ' + (keys || '')).toLowerCase().replace(/<[^>]+>/g, '') + '">' +
        '<div class="ps-l"><b>' + label + '</b>' + (help ? '<small>' + help + '</small>' : '') + '</div><div class="ps-c">' + control + '</div></div>';
    }
    function themeCard(value, label) {
      return '<label class="tcard-p"><input type="radio" name="theme" value="' + value + '"><span class="tc-thumb tc-' + value + '" aria-hidden="true"><i class="a"></i><i class="s"></i><i class="m"><em></em><em></em><em></em></i></span><span class="tc-name">' + label + '</span></label>';
    }
    var ACCENTS = [['green', 'Green', '#3dd6a3'], ['blue', 'Blue', '#6ea8ff'], ['purple', 'Purple', '#b98af5'], ['orange', 'Orange', '#f59a50'], ['pink', 'Pink', '#f2799a']];

    // ---------- full-width building blocks (every section except Appearance) ----------
    var MOD = isMac ? '⌘' : 'Ctrl';
    function keysOf(title, help, keys) { return (title + ' ' + (help || '') + ' ' + (keys || '')).toLowerCase().replace(/<[^>]+>/g, ''); }
    // A titled block whose control spans the full panel width.
    function block(title, help, body, keys) {
      return '<div class="ps-row ps-block" data-k="' + keysOf(title, help, keys) + '"><div class="ps-l"><b>' + title + '</b>' + (help ? '<small>' + help + '</small>' : '') + '</div>' + body + '</div>';
    }
    // Radio choices as equal-width cards with a small drawing: [value, title, caption, visual]
    function cards(name, opts, aria, cls) {
      return '<div class="ocards ' + (cls || '') + '" role="radiogroup" aria-label="' + aria + '" style="--n:' + opts.length + '">' + opts.map(function (o) {
        return '<label class="ocard"><input type="radio" name="' + name + '" value="' + o[0] + '"><span class="oc-in"><span class="oc-vis" aria-hidden="true">' + o[3] + '</span>' +
          '<span class="oc-t">' + o[1] + '</span>' + (o[2] ? '<span class="oc-c">' + o[2] + '</span>' : '') + '<span class="oc-dot" aria-hidden="true"></span></span></label>';
      }).join('') + '</div>';
    }
    // An on/off setting as a full-width card: icon, text, switch. The whole card is clickable.
    function tcard(name, icon, title, help, keys) {
      return '<label class="ps-row tgcard" data-k="' + keysOf(title, help, keys) + '"><span class="tg-ic" aria-hidden="true">' + icon + '</span>' +
        '<span class="tg-t"><b>' + title + '</b><small>' + help + '</small></span><span class="sw-toggle"><input type="checkbox" name="' + name + '"><span aria-hidden="true"></span></span></label>';
    }
    // A full-width slider with step buttons, the value shown large, and labelled ends.
    function slider(name, min, max, step, outId, minus, plus, ariaMinus, ariaPlus, ticks, cls) {
      return '<div class="slider-p ' + (cls || '') + '"><button type="button" class="st-btn" data-step="' + name + '" data-d="-' + step + '" aria-label="' + ariaMinus + '" data-tip="' + ariaMinus + '">' + minus + '</button>' +
        '<div class="sl-track"><input type="range" name="' + name + '" min="' + min + '" max="' + max + '" step="' + step + '" aria-label="' + ariaMinus.replace(/^Smaller /, '') + ' size" data-tip="Drag to change ' + ariaMinus.replace(/^Smaller /, '').toLowerCase() + ' size">' +
        '<div class="sl-ticks" aria-hidden="true">' + ticks.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div></div>' +
        '<output id="' + outId + '"></output><button type="button" class="st-btn" data-step="' + name + '" data-d="' + step + '" aria-label="' + ariaPlus + '" data-tip="' + ariaPlus + '">' + plus + '</button></div>';
    }
    // Tiny drawings for the cards
    function vLines(gap) { return '<i class="v-lines" style="--g:' + gap + 'px"><b></b><b></b><b></b><b></b></i>'; }
    function vWidth(pct) { return '<i class="v-width" style="--w:' + pct + '%"><b></b><b></b><b></b></i>'; }
    function vExp(pct) { return '<i class="v-exp" style="--e:' + pct + '%"><b class="sd"></b><b class="bd"><em></em><em></em><em></em></b></i>'; }
    function vQa(open) { return '<i class="v-qa' + (open ? ' open' : '') + '"><b></b>' + (open ? '<em></em>' : '') + '<b></b>' + (open ? '<em></em>' : '') + '<b></b></i>'; }

    var PANELS = {
      appearance:
        '<div class="ps-row ps-wide" data-k="theme dark light system mode colour scheme"><div class="ps-l"><b>Theme</b><small>Follow system switches with your operating system\'s dark mode.</small></div>' +
        '<div class="ps-c tcards" role="radiogroup" aria-label="Theme">' + themeCard('dark', 'Dark') + themeCard('light', 'Light') + themeCard('system', 'Follow system') + '</div></div>' +
        row('Accent colour', 'Used for links, highlights, buttons and the status bar.',
          '<div class="swatches" role="radiogroup" aria-label="Accent colour">' + ACCENTS.map(function (a) {
            return '<label class="sw" title="' + a[1] + '"><input type="radio" name="accent" value="' + a[0] + '" aria-label="' + a[1] + '"><span style="--c:' + a[2] + '"></span></label>';
          }).join('') + '</div><span class="sw-name" aria-hidden="true"></span>', 'color green blue purple orange pink'),
      reading:
        '<div class="ps-preview" aria-hidden="true"><div class="pv-lesson"><h4>Closures in JavaScript</h4><p>A <b>closure</b> is a function that remembers the variables from the place where it was created, even after that code has finished running. Use <code>let</code> inside loops so each callback gets its own value.</p></div></div>' +
        block('Text size', 'Makes lesson text, code and tables bigger or smaller.',
          slider('textSize', 85, 140, 5, 'pTextOut', 'A−', 'A+', 'Smaller text', 'Larger text', ['85%', '100%', '140%'], 'big'), 'font zoom bigger smaller') +
        block('Line spacing', 'More space between lines can make long lessons easier to read.',
          cards('lineHeight', [['compact', 'Compact', 'More on screen', vLines(3)], ['normal', 'Normal', 'Balanced', vLines(5)], ['relaxed', 'Relaxed', 'Easier on the eyes', vLines(8)]], 'Line spacing'), 'line height') +
        block('Lesson width', 'How wide paragraphs can get on large screens.',
          cards('width', [['narrow', 'Narrow', 'Focused column', vWidth(42)], ['normal', 'Normal', 'Recommended', vWidth(60)], ['wide', 'Wide', 'More per line', vWidth(80)], ['full', 'Full', 'Use all space', vWidth(100)]], 'Lesson width'), 'measure column') +
        block('Explorer width', 'The list of topics and lessons on the left.',
          cards('explorer', [['compact', 'Compact', 'More room to read', vExp(18)], ['normal', 'Normal', 'Balanced', vExp(26)], ['wide', 'Wide', 'Longer titles', vExp(36)]], 'Explorer width'), 'sidebar') +
        tcard('hideDone', ICON('M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11'), 'Hide completed lessons', 'Only show what is left to learn in the explorer.', 'done finished explorer'),
      code:
        '<div class="ps-preview" aria-hidden="true"><pre class="pv-code"><code><span class="k">const</span> total = items.<span class="f">reduce</span>((sum, item) =&gt; sum + item.price * item.quantity, <span class="n">0</span>); <span class="c">// a long line to show wrapping</span></code></pre></div>' +
        block('Code text size', 'For code blocks, examples and the Try-it editor.',
          slider('codeSize', 11, 18, 1, 'pCodeOut', '−', '+', 'Smaller code', 'Larger code', ['11px', '13px', '18px']), 'font monospace') +
        '<div class="tgrid-p">' +
        tcard('codeWrap', ICON('M4 6h16M4 12h13a3 3 0 0 1 0 6h-4M15 16l-2 2 2 2M4 18h5'), 'Wrap long lines', 'No sideways scrolling. Line numbers hide while wrapping.', 'wrap scroll') +
        tcard('livePreview', ICON('M5 4v16l13-8z'), 'Live preview', 'Re-runs Try-it examples half a second after you stop typing.', 'try it run auto') +
        '</div>' +
        tcard('hideLimited', ICON('M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7zM9 12l2 2 4-4'), 'Only Baseline features in references', 'Hide "Limited support" rows in the complete reference tables, so you only see what works in every major browser.', 'browser support limited baseline'),
      interview:
        block('Answers', 'How answers appear on every interview page.',
          cards('answers', [['hidden', 'Practice', 'Answers stay closed. Say yours out loud first, then open and compare.', vQa(false)], ['open', 'Revision', 'Every answer is open, for a fast read-through before an interview.', vQa(true)]], 'Interview answers', 'tall'), 'hidden open reveal practice revision') +
        block('Show these questions', 'Untick a level to hide it everywhere.',
          '<div class="lvcards">' + [['beg', 'Beginner', 'Definitions and the basics every role needs.'], ['int', 'Intermediate', 'Everyday trade-offs and how things work.'], ['adv', 'Advanced', 'Internals, scale and design decisions.'], ['sc', 'Scenarios', 'Real situations: incidents, slowdowns, choices.']].map(function (l) {
            return '<label class="lvcard lv-' + l[0] + '"><input type="checkbox" name="level-' + l[0] + '"><span class="lv-in"><span class="lv-top"><i></i><b>' + l[1] + '</b><span class="lv-check" aria-hidden="true"></span></span><small>' + l[2] + '</small></span></label>';
          }).join('') + '</div>', 'level beginner intermediate advanced scenario filter'),
      navigation:
        tcard('arrowKeys', ICON('M5 12h14M9 8l-4 4 4 4M15 8l4 4-4 4'), 'Arrow keys change lesson', '<kbd>←</kbd> goes to the previous lesson and <kbd>→</kbd> to the next, when you are not typing.', 'keyboard shortcut') +
        block('Reduce motion', 'Turns off animations and smooth scrolling.',
          cards('reduceMotion', [['system', 'Follow system', 'Uses your device setting', ICON('M3 5h18v11H3zM8 20h8M12 16v4')], ['on', 'On', 'No animations', ICON('M8 5v14M16 5v14')], ['off', 'Off', 'Keep animations', ICON('M4 12h4l3-7 4 14 3-7h2')]], 'Reduce motion', 'icons'), 'animation accessibility') +
        block('Keyboard shortcuts', 'Work anywhere on the site.',
          '<div class="kgrid">' + [
            ['<kbd>/</kbd><span class="or">or</span><kbd>' + MOD + '</kbd><kbd>K</kbd>', 'Search lessons'],
            ['<kbd>' + MOD + '</kbd><kbd>,</kbd>', 'Open preferences'],
            ['<kbd>←</kbd><kbd>→</kbd>', 'Previous / next lesson'],
            ['<kbd>' + MOD + '</kbd><kbd>↵</kbd>', 'Run code in Try it'],
            ['<kbd>Esc</kbd>', 'Close dialogs and panels'],
            ['<kbd>Tab</kbd>', 'Move between controls']
          ].map(function (k) { return '<div class="kcard"><span class="keys">' + k[0] + '</span><span>' + k[1] + '</span></div>'; }).join('') + '</div>', 'keyboard shortcuts keys'),
      data:
        '<div class="stats-p" aria-live="polite"><div><b id="pStatDone">0</b><small>lessons completed</small></div><div><b id="pStatPct">0%</b><small>of the course</small></div><div><b id="pStatTabs">0</b><small>open tabs</small></div><div><b id="pStatSize">0 KB</b><small>stored in this browser</small></div></div>' +
        block('Back up or move your progress', 'Progress, tabs and preferences live only in this browser.',
          '<div class="acards">' +
          '<div class="acard"><span class="ac-ic" aria-hidden="true">' + ICON('M12 4v11M7 10l5 5 5-5M5 20h14') + '</span><span class="ac-t"><b>Export a backup</b><small>Download a small JSON file with your progress and preferences.</small></span><button type="button" class="btn-p" data-act="export">Export</button></div>' +
          '<div class="acard"><span class="ac-ic" aria-hidden="true">' + ICON('M12 20V9M7 14l5-5 5 5M5 4h14') + '</span><span class="ac-t"><b>Import a backup</b><small>Continue on this browser from a file you exported elsewhere.</small></span><label class="btn-p file-p"><input type="file" accept="application/json,.json" data-act="import"><span>Choose file</span></label></div>' +
          '</div>', 'export import backup file json') +
        '<div class="danger-p ps-row" data-k="reset delete clear progress danger"><span class="ac-ic" aria-hidden="true">' + ICON('M12 9v4M12 17h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z') + '</span>' +
        '<div class="ps-l"><b>Reset progress</b><small>Clears completed lessons, open tabs and pins. Preferences stay. This cannot be undone, so export first if unsure.</small></div>' +
        '<button type="button" class="btn-p danger" data-act="reset-progress">Reset progress…</button></div>'
    };

    var dlg = document.createElement('dialog');
    dlg.className = 'prefs';
    dlg.id = 'prefs';
    dlg.setAttribute('aria-labelledby', 'prefsTitle');
    dlg.innerHTML =
      '<form method="dialog" class="prefs-in" autocomplete="off">' +
      '<header class="ph"><div class="ph-t"><h2 id="prefsTitle">Preferences</h2><span class="saved" role="status" aria-live="polite"></span></div>' +
      '<label class="ps-search"><span class="sr">Search settings</span>' + ICON('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.5-3.5') +
      '<input type="search" placeholder="Search settings" aria-controls="psPanels"></label>' +
      '<button class="prefs-x" value="close" aria-label="Close preferences">' + ICON('M6 6l12 12M18 6 6 18') + '</button></header>' +
      '<div class="pb">' +
      '<nav class="pnav" role="tablist" aria-orientation="vertical" aria-label="Preference sections">' + SECTIONS.map(function (s, i) {
        return '<button type="button" role="tab" id="pt-' + s.id + '" aria-controls="pp-' + s.id + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-tab="' + s.id + '">' + s.icon + '<span>' + s.name + '</span></button>';
      }).join('') + '</nav>' +
      '<div class="ppanels" id="psPanels">' + SECTIONS.map(function (s, i) {
        return '<section class="pp" role="tabpanel" id="pp-' + s.id + '" aria-labelledby="pt-' + s.id + '"' + (i ? ' hidden' : '') + '><h3>' + s.name + '</h3>' + PANELS[s.id] + '</section>';
      }).join('') + '<p class="no-results" hidden>No settings match.</p></div>' +
      '</div>' +
      '<footer class="pf"><button type="button" class="btn-p ghost" data-act="reset-prefs">Restore defaults</button><span class="pf-msg" role="status" aria-live="polite"></span><button class="btn-p primary" value="close">Done</button></footer>' +
      '</form>';
    document.body.appendChild(dlg);

    var form = dlg.querySelector('form');
    var savedEl = dlg.querySelector('.saved'), msgEl = dlg.querySelector('.pf-msg');
    var tabs = [].slice.call(dlg.querySelectorAll('[role="tab"]')), panels = [].slice.call(dlg.querySelectorAll('[role="tabpanel"]'));
    var search = dlg.querySelector('.ps-search input'), noResults = dlg.querySelector('.no-results');
    var savedTimer;
    function say(t) { msgEl.textContent = t; }
    function flashSaved(ok) {
      savedEl.textContent = ok ? '✓ Saved' : 'Not saved: storage is blocked';
      savedEl.className = 'saved show' + (ok ? '' : ' err');
      clearTimeout(savedTimer);
      savedTimer = setTimeout(function () { savedEl.className = 'saved'; }, 1600);
    }

    // ----- tabs -----
    function selectTab(id, focus) {
      search.value = ''; filter('');
      tabs.forEach(function (t) { var on = t.getAttribute('data-tab') === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      panels.forEach(function (p) { p.hidden = p.id !== 'pp-' + id; });
      dlg.querySelector('.ppanels').scrollTop = 0;
      if (id === 'data') stats();
    }
    dlg.querySelector('.pnav').addEventListener('click', function (e) { var t = e.target.closest('[role="tab"]'); if (t) selectTab(t.getAttribute('data-tab')); });
    dlg.querySelector('.pnav').addEventListener('keydown', function (e) {
      var i = tabs.indexOf(document.activeElement); if (i < 0) return;
      var next = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      selectTab(tabs[(next + tabs.length) % tabs.length].getAttribute('data-tab'), true);
    });

    // ----- search across all sections -----
    function filter(q) {
      q = q.trim().toLowerCase();
      var any = false;
      panels.forEach(function (p, i) {
        var rows = [].slice.call(p.querySelectorAll('.ps-row')), hits = 0;
        rows.forEach(function (r) { var ok = !q || r.getAttribute('data-k').indexOf(q) >= 0; r.hidden = !ok; if (ok) hits++; });
        p.querySelectorAll('.ps-preview, .stats-p').forEach(function (x) { x.hidden = !!q; });
        if (q) p.hidden = hits === 0; else p.hidden = tabs[i].getAttribute('aria-selected') !== 'true';
        if (hits) any = true;
      });
      dlg.classList.toggle('searching', !!q);
      noResults.hidden = !q || any;
    }
    search.addEventListener('input', function () { filter(search.value); });
    search.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') e.preventDefault();                                    // Enter must not submit (close) the dialog
      if (e.key === 'Escape' && search.value) { e.preventDefault(); search.value = ''; filter(''); }
    });

    // ----- form <-> preferences -----
    var RADIOS = ['theme', 'accent', 'lineHeight', 'width', 'explorer', 'answers', 'reduceMotion'];
    var CHECKS = ['codeWrap', 'livePreview', 'hideLimited', 'hideDone', 'arrowKeys'];
    function fill() {
      RADIOS.forEach(function (n) { var r = form.querySelector('input[name="' + n + '"][value="' + prefs[n] + '"]'); if (r) r.checked = true; });
      form.textSize.value = prefs.textSize; form.codeSize.value = prefs.codeSize;
      CHECKS.forEach(function (n) { form[n].checked = !!prefs[n]; });
      Object.keys(prefs.levels).forEach(function (l) { form['level-' + l].checked = prefs.levels[l]; });
      outputs();
    }
    function outputs() {
      document.getElementById('pTextOut').textContent = form.textSize.value + '%';
      document.getElementById('pCodeOut').textContent = form.codeSize.value + 'px';
      var a = form.querySelector('input[name="accent"]:checked');
      dlg.querySelector('.sw-name').textContent = a ? a.getAttribute('aria-label') : '';
      // previews follow the controls
      var pv = dlg.querySelector('.pv-lesson');
      pv.style.fontSize = (15.5 * form.textSize.value / 100) + 'px';
      pv.style.lineHeight = LINE[(form.querySelector('input[name="lineHeight"]:checked') || {}).value] || LINE.normal;
      var pc = dlg.querySelector('.pv-code');
      pc.style.fontSize = form.codeSize.value + 'px';
      pc.classList.toggle('wrap', form.codeWrap.checked);
    }
    function read() {
      var p = clone(prefs);
      RADIOS.forEach(function (n) { var r = form.querySelector('input[name="' + n + '"]:checked'); if (r) p[n] = r.value; });
      p.textSize = Number(form.textSize.value); p.codeSize = Number(form.codeSize.value);
      CHECKS.forEach(function (n) { p[n] = form[n].checked; });
      Object.keys(p.levels).forEach(function (l) { p.levels[l] = form['level-' + l].checked; });
      return p;
    }
    function commit() {
      outputs();
      var was = prefs.answers;
      prefs = read();
      apply(prefs);
      flashSaved(save(prefs));
      if (prefs.answers !== was && main) main.querySelectorAll('details.qa').forEach(function (d) { d.open = prefs.answers === 'open'; });
    }
    form.addEventListener('input', function (e) { if (e.target.type !== 'file' && e.target !== search) commit(); });
    dlg.addEventListener('click', function (e) {
      var b = e.target.closest('[data-step]'); if (!b) return;
      var input = form[b.getAttribute('data-step')];
      input.value = Math.min(Number(input.max), Math.max(Number(input.min), Number(input.value) + Number(b.getAttribute('data-d'))));
      commit();
    });

    // ----- your data -----
    function stats() {
      var all = document.querySelectorAll('#panels .files a').length;
      var done = 0, tabsN = 0, size = 0;
      try {
        var st = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
        done = Object.keys(st.done || {}).filter(function (k) { return st.done[k]; }).length;
        tabsN = (st.tabs || []).length;
        size = (localStorage.getItem(PROGRESS_KEY) || '').length + (localStorage.getItem(KEY) || '').length;
      } catch (e) { /* storage blocked */ }
      document.getElementById('pStatDone').textContent = done.toLocaleString();
      document.getElementById('pStatDone').nextElementSibling.textContent = done === 1 ? 'lesson completed' : 'lessons completed';
      var pct = all ? 100 * done / all : 0;
      document.getElementById('pStatPct').textContent = pct > 0 && pct < 1 ? '<1%' : Math.round(pct) + '%';
      document.getElementById('pStatTabs').nextElementSibling.textContent = tabsN === 1 ? 'open tab' : 'open tabs';
      document.getElementById('pStatTabs').textContent = tabsN;
      document.getElementById('pStatSize').textContent = (size / 1024).toFixed(1) + ' KB';
    }
    function download(name, text) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
    }
    dlg.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b || b.type === 'file') return;
      var act = b.getAttribute('data-act');
      if (act === 'export') {
        var data = { app: 'devpath', version: 1, exportedAt: new Date().toISOString(), progress: null, prefs: prefs };
        try { data.progress = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}'); } catch (err) { data.progress = {}; }
        download('devpath-progress-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(data, null, 2));
        var n = Object.keys(data.progress.done || {}).length;
        say('Exported ' + n + ' completed lesson' + (n === 1 ? '' : 's') + ' and your preferences.');
      } else if (act === 'reset-progress') {
        if (!confirm('Reset all progress? Completed lessons, open tabs and pins will be cleared. Preferences stay. This cannot be undone (export first if unsure).')) return;
        try { localStorage.removeItem(PROGRESS_KEY); } catch (err) { /* ignore */ }
        location.reload();
      } else if (act === 'reset-prefs') {
        prefs = clone(DEFAULTS); apply(prefs); fill(); flashSaved(save(prefs));
        say('Preferences restored to the defaults.');
      }
    });
    form.querySelector('[data-act="import"]').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0]; if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var data;
        try { data = JSON.parse(reader.result); } catch (err) { say('That file is not valid JSON.'); return; }
        if (!data || data.app !== 'devpath' || typeof data.progress !== 'object' || data.progress === null || typeof (data.progress.done || {}) !== 'object') {
          say('That file is not a DevPath export.'); return;
        }
        var n = Object.keys(data.progress.done || {}).length;
        if (!confirm('Import ' + n + ' completed lessons from ' + (data.exportedAt || 'this file').slice(0, 10) + '? This replaces the progress in this browser.')) return;
        try {
          localStorage.setItem(PROGRESS_KEY, JSON.stringify(data.progress));
          if (data.prefs && typeof data.prefs === 'object') localStorage.setItem(KEY, JSON.stringify(data.prefs));
        } catch (err) { say('Could not save: this browser is blocking storage.'); return; }
        location.reload();
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // ----- open / close -----
    var opener = null;
    function openPrefs(section) {
      if (dlg.open) return;
      opener = document.activeElement;
      fill(); say(''); savedEl.className = 'saved';
      selectTab(typeof section === 'string' ? section : 'appearance');
      dlg.showModal();
      var sel = dlg.querySelector('[role="tab"][aria-selected="true"]'); if (sel) sel.focus();
    }
    dlg.addEventListener('close', function () { if (opener && opener.focus) opener.focus(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });   // click on the backdrop
    // Keys pressed inside the dialog never reach the lesson shortcuts behind it.
    dlg.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === ',') { e.preventDefault(); dlg.close(); }
      e.stopPropagation();
    });
    window.DEVPATH_PREFS.open = openPrefs;

    // Entry points: gear in the activity bar, any [data-open-prefs] element, and Ctrl/Cmd + ,
    var act = document.getElementById('act');
    if (act) {
      var gear = document.createElement('button');
      gear.type = 'button'; gear.className = 'ai prefs-gear'; gear.setAttribute('aria-label', 'Preferences');
      gear.setAttribute('data-tip', 'Preferences'); gear.setAttribute('data-tip-k', (isMac ? '⌘' : 'Ctrl') + ' ,'); gear.setAttribute('data-tip-pos', 'right');
      gear.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
      gear.addEventListener('click', function () { openPrefs(); });
      act.insertBefore(gear, act.querySelector('.pct') || null);
    }
    document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-open-prefs]'); if (t) openPrefs(t.getAttribute('data-open-prefs') || undefined); });
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === ',' && !dlg.open) { e.preventDefault(); openPrefs(); }
    });
  });
})();
