/* tooltip.js: one tooltip style for the whole site.
   Shows on hover (after a short delay) and on keyboard focus for:
   - [data-tip]            text of the tooltip; [data-tip-k] adds a shortcut chip; [data-tip-pos] = right | left | top | bottom
   - [title]               moved to data-tip on first hover, so the browser's own tooltip never doubles it
   - .ai > .tip            activity bar labels (shown to the right)
   - cut-off text          anything shortened with "…" (text-overflow: ellipsis or line-clamp) shows its full text
   - icon-only buttons     fall back to their aria-label */
(function () {
  if (typeof document === 'undefined' || !document.addEventListener) return;
  var tip, txt, kbd, cur = null, showT = 0, hideT = 0, warmUntil = 0;
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  var INTERACTIVE = 'a[href],button,[role="button"],[role="tab"],[role="menuitem"],[role="option"],summary,label,input,select,textarea,[tabindex]';

  function build() {
    tip = document.createElement('div');
    tip.id = 'tooltip'; tip.className = 'tooltip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true;
    tip.innerHTML = '<span class="tt-t"></span><kbd class="tt-k" hidden></kbd><i class="tt-a"></i>';
    document.body.appendChild(tip);
    txt = tip.querySelector('.tt-t'); kbd = tip.querySelector('.tt-k');
  }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function visibleText(el) {
    var c = el.cloneNode(true);
    [].forEach.call(c.querySelectorAll('.tip,svg,[aria-hidden="true"],.sr-only'), function (n) { n.remove(); });
    return clean(c.textContent);
  }
  function truncated(n) {
    if (!n || n.nodeType !== 1 || !n.textContent.trim()) return false;
    var cs = getComputedStyle(n);
    if (cs.textOverflow === 'ellipsis' && n.scrollWidth > n.clientWidth + 1) return true;
    if ((cs.webkitLineClamp && cs.webkitLineClamp !== 'none') && n.scrollHeight > n.clientHeight + 1) return true;
    return false;
  }
  // Keyboard keys spelled out: "⌘K" -> "Cmd + K"
  var KEYS = { '⌘': isMac ? 'Cmd' : 'Ctrl', 'Ctrl': 'Ctrl', '⇧': 'Shift', '⌥': isMac ? 'Option' : 'Alt', '↵': 'Enter', '⏎': 'Enter', '←': 'Left arrow', '→': 'Right arrow', '↑': 'Up arrow', '↓': 'Down arrow', '/': 'Slash (/)', ',': 'Comma (,)', 'esc': 'Esc', 'Esc': 'Esc', 'Tab': 'Tab' };
  function spell(k) {
    k = clean(k);
    if (KEYS[k]) return KEYS[k];
    var parts = k.match(/Ctrl|Esc|Tab|[⌘⇧⌥↵⏎←→↑↓]|[^⌘⇧⌥↵⏎←→↑↓]/g) || [k];
    return parts.map(function (x) { return KEYS[x] || x.toUpperCase(); }).join(' + ');
  }
  // What a key hint does: the control it sits in, the label next to it, or its row.
  function kbdTip(k) {
    var keys = [k], n = k.nextElementSibling;
    while (n && n.tagName === 'KBD') { keys.push(n); n = n.nextElementSibling; }
    var p = k.previousElementSibling;
    while (p && p.tagName === 'KBD') { keys.unshift(p); p = p.previousElementSibling; }
    var combo = keys.map(function (x) { return spell(x.textContent); }).join(' + ');
    var ctx = '', host = k.closest('a,button,[role="button"],[role="option"]');
    if (host) ctx = visibleText(host).replace(clean(k.textContent), '').trim();
    if (!ctx && n && n.tagName === 'SPAN' && !n.classList.contains('or')) ctx = clean(n.textContent);
    if (!ctx && k.parentElement) {
      var c = k.parentElement.cloneNode(true); [].forEach.call(c.querySelectorAll('kbd,.or,svg'), function (x) { x.remove(); });
      ctx = clean(c.textContent); if (ctx.length > 40) ctx = '';
    }
    if (ctx) ctx = ctx.charAt(0).toUpperCase() + ctx.slice(1);
    return ctx ? ctx + ': press ' + combo : 'Press ' + combo;
  }
  function iconish(s) { return !s || /^[^A-Za-z0-9]{1,2}$/.test(s); }
  // The element whose tooltip applies, and its text.
  function resolve(start) {
    if (!start || !start.closest || start.closest('#tooltip')) return null;
    if (start.closest('[data-tip-off]')) return null;
    var kb = start.closest('kbd');
    if (kb && !kb.hasAttribute('data-tip')) return { el: kb, text: kbdTip(kb) };
    // 1. explicit tooltips (nearest wins)
    var el = start.closest('[data-tip],[title]:not(svg):not(iframe):not(html),.ai');
    if (el && el.hasAttribute('title')) {
      var t = el.getAttribute('title');
      el.removeAttribute('title');
      if (t) el.setAttribute('data-tip', t);   // a fresh title (code may update it) always wins
      if (t && iconish(visibleText(el)) && !el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby')) el.setAttribute('aria-label', t);
    }
    if (el && el.classList.contains('ai') && !el.hasAttribute('data-tip')) {
      var s = el.querySelector('.tip');
      if (s) { el.setAttribute('data-tip', clean(s.textContent)); el.setAttribute('data-tip-pos', 'right'); }
      else if (el.getAttribute('aria-label')) { el.setAttribute('data-tip', el.getAttribute('aria-label')); el.setAttribute('data-tip-pos', 'right'); }
    }
    if (el && el.getAttribute('data-tip')) {
      var same = clean(el.getAttribute('data-tip')) === visibleText(el) && !el.getAttribute('data-tip-k');
      var cut = truncated(el) || [].slice.call(el.querySelectorAll('*')).some(truncated);
      // A tooltip that repeats text you can already read in full adds nothing: skip it.
      if (!same || cut) return { el: el, text: el.getAttribute('data-tip'), k: el.getAttribute('data-tip-k'), pos: el.getAttribute('data-tip-pos') };
      return null;
    }
    // 2. text cut off with "…": show the full text
    var n = start;
    for (var i = 0; n && i < 4 && n !== document.body; i++, n = n.parentElement) {
      if (truncated(n)) return { el: n, text: clean(n.textContent) };
      if (n.matches && n.matches(INTERACTIVE)) {
        var inner = [].slice.call(n.querySelectorAll('*')).filter(truncated)[0];
        if (inner) return { el: n, text: clean(inner.textContent) };
        break;
      }
    }
    // 3. icon-only controls: use their accessible name
    var ctl = start.closest(INTERACTIVE);
    if (ctl && !ctl.matches('input,select,textarea,label') && iconish(visibleText(ctl))) {
      var name = ctl.getAttribute('aria-label') || (ctl.getAttribute('aria-labelledby') && clean((document.getElementById(ctl.getAttribute('aria-labelledby')) || {}).textContent));
      if (name) return { el: ctl, text: name };
    }
    return null;
  }

  function place(el, pos) {
    var r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    tip.style.left = '0px'; tip.style.top = '0px';
    var w = tip.offsetWidth, h = tip.offsetHeight, gap = 8, x, y;
    if (!pos) pos = r.bottom + gap + h <= H - 4 ? 'bottom' : 'top';
    if (pos === 'right' && r.right + gap + w > W - 4) pos = 'left';
    if (pos === 'left' && r.left - gap - w < 4) pos = 'right';
    if (pos === 'top' && r.top - gap - h < 4) pos = 'bottom';
    if (pos === 'bottom' && r.bottom + gap + h > H - 4) pos = 'top';
    if (pos === 'right' || pos === 'left') {
      x = pos === 'right' ? r.right + gap : r.left - gap - w;
      y = Math.max(4, Math.min(r.top + r.height / 2 - h / 2, H - h - 4));
      tip.style.setProperty('--ay', (r.top + r.height / 2 - y) + 'px');
    } else {
      x = Math.max(6, Math.min(r.left + r.width / 2 - w / 2, W - w - 6));
      y = pos === 'bottom' ? r.bottom + gap : r.top - gap - h;
      tip.style.setProperty('--ax', (r.left + r.width / 2 - x) + 'px');
    }
    tip.dataset.pos = pos;
    tip.style.left = Math.round(x) + 'px'; tip.style.top = Math.round(y) + 'px';
  }
  function show(info) {
    if (!tip) build();
    cur = info.el;
    txt.textContent = info.text;
    var k = info.k;
    if (k) { kbd.textContent = k.replace(/Mod/g, isMac ? '⌘' : 'Ctrl'); kbd.hidden = false; } else kbd.hidden = true;
    tip.hidden = false; tip.classList.remove('in');
    place(info.el, info.pos);
    void tip.offsetWidth; tip.classList.add('in');
  }
  function hide() {
    clearTimeout(showT); cur = null;
    if (tip && !tip.hidden) { tip.hidden = true; warmUntil = Date.now() + 400; }
  }
  function want(start, delay) {
    var info = resolve(start);
    clearTimeout(hideT);
    if (!info) { if (cur) hide(); return; }
    if (info.el === cur) return;
    clearTimeout(showT);
    if (cur || Date.now() < warmUntil) { show(info); return; }
    showT = setTimeout(function () { if (info.el.isConnected) show(info); }, delay);
  }

  document.addEventListener('pointerover', function (e) {
    if (e.pointerType === 'touch') return;
    want(e.target, 450);
  }, true);
  document.addEventListener('pointerout', function (e) {
    if (!cur && !showT) return;
    var to = e.relatedTarget;
    if (cur && to && cur.contains(to)) return;
    clearTimeout(showT); showT = 0;
    hideT = setTimeout(function () { if (cur) hide(); }, 60);
  }, true);
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (t.matches && t.matches(':focus-visible') && !t.matches('input:not([type=range]):not([type=radio]):not([type=checkbox]),textarea')) want(t, 250);
  });
  document.addEventListener('focusout', hide);
  document.addEventListener('pointerdown', hide, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) hide(); }, true);
  addEventListener('scroll', hide, true);
  addEventListener('resize', hide);
  addEventListener('hashchange', hide);
  addEventListener('blur', hide);
  // Content re-renders can remove the element under the tooltip.
  new MutationObserver(function () { if (cur && !cur.isConnected) hide(); }).observe(document.documentElement, { childList: true, subtree: true });
  window.DevTip = { hide: hide, resolve: function (el) { var r = resolve(el); return r && r.text; } };
})();
