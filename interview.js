/* Interview prep.
   1. Adds an "Interview Questions" lesson at the end of every topic that has data in window.SCHOOL_INTERVIEW
      (written by the iq-*.js files).
   2. Adds the "Interview Prep" track: how to answer, DSA coding patterns (iv-dsa.js), system design
      (iv-sd.js), behavioral (iv-method.js) and "top questions by role", built from questions marked top: true.
   Load after every content file and before the engine script. */
(function () {
  var IQ = window.SCHOOL_INTERVIEW || {};
  var DEEP = window.SCHOOL_DEEP = window.SCHOOL_DEEP || {};
  var TRACKS = window.SCHOOL_TRACKS = window.SCHOOL_TRACKS || [];
  var LV = { beg: 'Beginner', int: 'Intermediate', adv: 'Advanced' };
  var ORDER = { beg: 0, int: 1, adv: 2 };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  // Every topic, with the track it belongs to (topics added by SCHOOL_ADD_TOPICS included).
  var topics = {};
  TRACKS.forEach(function (tr) { tr.topics.forEach(function (tp) { topics[tp.id] = { tp: tp, track: tr.id }; }); });
  (window.SCHOOL_ADD_TOPICS || []).forEach(function (a) { topics[a.topic.id] = { tp: a.topic, track: a.track }; });

  var CHEV_D = '<svg class="iq-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  // The clickable header of a question card: a meta row (type, level, top, topic), then the question.
  function head(x, source, isSc) {
    return '<summary><span class="iq-meta">' +
      (isSc ? '<span class="lv sc" data-tip="A real situation: explain what you would do, step by step">Scenario</span>' : '') +
      '<span class="lv ' + x.lv + '">' + LV[x.lv] + '</span>' +
      (x.top ? '<span class="top" data-tip="Very commonly asked in interviews">★ Top question</span>' : '') +
      (source ? '<span class="src">' + source + '</span>' : '') + '</span>' +
      '<span class="iq-q">' + x.q + '</span>' + CHEV_D + '</summary>';
  }
  function sec(label, body, cls) { return '<div class="iq-s' + (cls ? ' ' + cls : '') + '"><div class="iq-l">' + label + '</div>' + body + '</div>'; }
  function list(items) { return '<ul>' + items.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>'; }
  function tail(x) {
    var h = '';
    if (x.fu) h += sec('Likely follow-up', '<p class="fu-q">' + x.fu[0] + '</p><p>' + x.fu[1] + '</p>', 'fu');
    if (x.bad) h += sec('Avoid saying', '<p>' + x.bad + '</p>', 'bad');
    if (x.see) h += '<a class="iq-see" href="#' + x.see + '">Learn this in the lesson <span aria-hidden="true">→</span></a>';
    return h;
  }
  function question(x, source) {
    if (x.sc) return scenario(x, source);
    var h = '<details class="qa iq lv-' + x.lv + '">' + head(x, source, false) + '<div class="iq-b">';
    h += sec('Answer', '<p>' + x.a + '</p>', 'ans');
    if (x.pts && x.pts.length) h += sec('Key points to mention', list(x.pts));
    if (x.code) h += '<pre><code>' + esc(x.code.c.replace(/^\n+|\n+$/g, '')) + '</code></pre>';
    return h + tail(x) + '</div></details>';
  }

  // A real-world scenario: the situation, a model answer, ordered steps, and what the interviewer listens for.
  function scenario(x, source) {
    var h = '<details class="qa iq sc lv-' + x.lv + '">' + head(x, source, true) + '<div class="iq-b">';
    h += sec('Model answer', '<p>' + x.a + '</p>', 'ans');
    h += sec('Step by step', '<ol class="flow">' + x.steps.map(function (st) { return '<li><span>' + st + '</span></li>'; }).join('') + '</ol>');
    if (x.code) h += '<pre><code>' + esc(x.code.c.replace(/^\n+|\n+$/g, '')) + '</code></pre>';
    if (x.pts && x.pts.length) h += sec('What the interviewer listens for', list(x.pts));
    return h + tail(x) + '</div></details>';
  }

  // ---------- Categories (window.SCHOOL_IQ_CATS, written by iqcat-*.js) ----------
  var CATS = window.SCHOOL_IQ_CATS || {};
  // Later files can extend a topic's categories: window.SCHOOL_IQ_CATS.__add = [{ topic, cats: [[name, [lessonIds]]], q: {}, sc: {} }].
  (CATS.__add || []).forEach(function (x) {
    var c = CATS[x.topic] = CATS[x.topic] || { cats: [], q: {}, sc: {} };
    (x.cats || []).forEach(function (pair) {
      var hit = c.cats.filter(function (k) { return k[0] === pair[0]; })[0];
      if (hit) hit[1] = hit[1].concat(pair[1]); else c.cats.push([pair[0], pair[1].slice()]);
    });
    Object.keys(x.q || {}).forEach(function (k) { (c.q = c.q || {})[k] = x.q[k]; });
    Object.keys(x.sc || {}).forEach(function (k) { (c.sc = c.sc || {})[k] = x.sc[k]; });
  });
  delete CATS.__add;
  var STYPES = [['incident', 'Incidents and debugging'], ['performance', 'Performance and scale'], ['security', 'Security'],
    ['design', 'Design decisions'], ['migration', 'Migrations and upgrades'], ['team', 'Team and process']];
  function plain(s) {
    return String(s).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
  }
  function prefixHit(map, text) {
    var keys = Object.keys(map || {});
    for (var i = 0; i < keys.length; i++) if (text.indexOf(keys[i]) === 0) return map[keys[i]];
  }
  // The category of a question: an explicit override, else the category of the lesson it links to.
  function categoryOf(id, x) {
    var c = CATS[id];
    if (!c) return null;
    var o = prefixHit(c.q, plain(x.q));
    if (o) return o;
    if (x.see && x.see.indexOf(id + '-') === 0) {
      var lid = x.see.slice(id.length + 1);
      for (var i = 0; i < c.cats.length; i++) if (c.cats[i][1].indexOf(lid) >= 0) return c.cats[i][0];
    }
    return null;
  }
  function scenarioType(id, x) { return prefixHit((CATS[id] || {}).sc, plain(x.q)) || 'incident'; }
  function byLevel(a, b) { return ORDER[a.lv] - ORDER[b.lv]; }

  var HOW = '<div class="step-box"><b>How to practise</b><p>Read a question, answer it <b>out loud</b> in 30–90 seconds, then open it and compare. ' +
    'A strong answer has four parts: <b>what it is</b> in one sentence, <b>why it matters</b>, a <b>short example</b>, and a <b>trade-off or pitfall</b>. ' +
    '★ marks questions that are asked very often. More on answering well: <a href="#iv-method-how-to-answer">How to Answer Technical Questions</a>.</p></div>';

  // ---------- 1. An interview lesson for every topic with data ----------
  Object.keys(IQ).forEach(function (id) {
    var t = topics[id];
    if (!t) return;
    var all = IQ[id].slice().sort(function (a, b) { return ORDER[a.lv] - ORDER[b.lv]; });
    var list = all.filter(function (x) { return !x.sc; }), scen = all.filter(function (x) { return x.sc; });
    var counts = { beg: 0, int: 0, adv: 0 };
    list.forEach(function (x) { counts[x.lv]++; });
    var b = '<p>' + list.length + ' questions interviewers ask about ' + esc(t.tp.name) + ' (' +
      counts.beg + ' beginner, ' + counts.int + ' intermediate, ' + counts.adv + ' advanced)' +
      (scen.length ? ', plus ' + scen.length + ' real-world scenarios' : '') + '. Each answer is written the way you would say it.</p>' + HOW;
    if (CATS[id]) {
      // Questions grouped by category (in the order the topic is taught), beginner first inside each.
      var groups = CATS[id].cats.map(function (c) { return { name: c[0], items: [] }; });
      var other = { name: 'Other questions', items: [] };
      list.forEach(function (x) {
        var name = categoryOf(id, x), g = null;
        for (var i = 0; i < groups.length; i++) if (groups[i].name === name) g = groups[i];
        (g || other).items.push(x);
      });
      var used = groups.concat([other]).filter(function (g) { return g.items.length; });
      b += '<div class="tw"><table><tr><th>Category</th><th>Questions</th><th>Beginner</th><th>Intermediate</th><th>Advanced</th></tr>' +
        used.map(function (g) {
          var n = function (lv) { return g.items.filter(function (x) { return x.lv === lv; }).length || ''; };
          return '<tr><td>' + esc(g.name) + '</td><td>' + g.items.length + '</td><td>' + n('beg') + '</td><td>' + n('int') + '</td><td>' + n('adv') + '</td></tr>';
        }).join('') + '</table></div>';
      used.forEach(function (g) {
        b += '<h3>' + esc(g.name) + '</h3>' + g.items.slice().sort(byLevel).map(function (x) { return question(x); }).join('');
      });
    } else {
      ['beg', 'int', 'adv'].forEach(function (lv) {
        var part = list.filter(function (x) { return x.lv === lv; });
        if (part.length) b += '<h3>' + LV[lv] + '</h3>' + part.map(function (x) { return question(x); }).join('');
      });
    }
    if (scen.length) {
      b += '<h3>Real-world scenarios</h3><p>Situations from real jobs, grouped by type. Talk through what you would do, in order, before opening the answer. ' +
        'Method: <a href="#iv-scenarios-how-to-answer">How to Answer Scenario Questions</a>.</p>';
      STYPES.forEach(function (t) {
        var part = scen.filter(function (x) { return scenarioType(id, x) === t[0]; });
        if (part.length) b += '<h3>Scenarios: ' + t[1] + '</h3>' + part.sort(byLevel).map(function (x) { return question(x); }).join('');
      });
    }
    DEEP[id] = (DEEP[id] || []).concat([{ after: '$end', id: 'interview', kind: 'iq', t: t.tp.name + ' Interview Questions', b: b }]);
  });

  // ---------- 2. Top questions by role, built from questions marked top: true ----------
  var ROLES = [
    { id: 'fundamentals', t: 'Fundamentals: Top Questions', tracks: ['start', 'cs'], who: 'every developer role' },
    { id: 'frontend', t: 'Frontend Engineer: Top Questions', tracks: ['fe'], who: 'frontend and full-stack roles' },
    { id: 'backend', t: 'Backend Engineer: Top Questions', tracks: ['be'], who: 'backend and full-stack roles' },
    { id: 'devops', t: 'DevOps / Cloud Engineer: Top Questions', tracks: ['ops'], who: 'DevOps, platform, SRE and cloud roles' },
    { id: 'senior', t: 'Senior, Architect and Lead: Top Questions', tracks: ['expert', 'proj'], who: 'senior, staff, architect and tech lead roles' },
    { id: 'fields', t: 'Specialist Fields: Top Questions', tracks: ['fields'], who: 'data, ML, desktop, systems, games and blockchain roles' }
  ];
  var roleLessons = [];
  ROLES.forEach(function (r) {
    var b = '', n = 0;
    Object.keys(IQ).forEach(function (id) {
      var t = topics[id];
      if (!t || r.tracks.indexOf(t.track) < 0) return;
      var top = IQ[id].filter(function (x) { return x.top; });
      if (!top.length) return;
      n += top.length;
      b += '<h3>' + esc(t.tp.name) + '</h3>' + top.map(function (x) { return question(x); }).join('') +
        '<p><a href="#' + id + '-interview">All ' + IQ[id].length + ' ' + esc(t.tp.name) + ' questions →</a></p>';
    });
    if (!n) return;
    roleLessons.push({ id: r.id, t: r.t, b: '<p>The ' + n + ' most commonly asked questions for ' + r.who + ', gathered from every topic. ' +
      'Do these first; then go through each topic\'s full list.</p>' + HOW + b });
  });

  // ---------- 2b. Scenario questions by role ----------
  var scenarioLessons = (window.SCHOOL_IV_SCENARIOS || []).slice();
  ROLES.forEach(function (r) {
    var b = '', n = 0, byType = {};
    Object.keys(IQ).forEach(function (id) {
      var t = topics[id];
      if (!t || r.tracks.indexOf(t.track) < 0) return;
      IQ[id].forEach(function (x) {
        if (!x.sc) return;
        var k = scenarioType(id, x);
        (byType[k] = byType[k] || []).push({ x: x, src: t.tp.name });
        n++;
      });
    });
    if (!n) return;
    // Grouped by type of situation, so you can practise incidents, then performance, then security...
    STYPES.forEach(function (t) {
      var part = (byType[t[0]] || []).sort(function (a, b) { return byLevel(a.x, b.x); });
      if (part.length) b += '<h3>' + t[1] + ' (' + part.length + ')</h3>' + part.map(function (e) { return question(e.x, esc(e.src)); }).join('');
    });
    scenarioLessons.push({ id: r.id, t: r.t.replace('Top Questions', 'Scenarios'), b: '<p>' + n + ' real-world scenario questions for ' + r.who +
      ', grouped by type of situation; the small label shows the topic. Answer out loud with the method from <a href="#iv-scenarios-how-to-answer">How to Answer Scenario Questions</a>, then compare.</p>' + b });
  });

  // ---------- 3. The Interview Prep track ----------
  var iv = [];
  function add(id, name, level, blurb, lessons) {
    if (lessons && lessons.length) iv.push({ id: id, name: name, level: level, blurb: blurb, lessons: lessons });
  }
  add('iv-method', 'How to Answer in Interviews', 'beg', 'The interview process, how to structure any answer, and a study plan.', window.SCHOOL_IV_METHOD);
  add('iv-dsa', 'Coding Interview: DSA Patterns', 'int', 'The patterns behind most coding questions, with solutions you can run and explain.', window.SCHOOL_IV_DSA);
  add('iv-system-design', 'System Design Interview', 'adv', 'A step-by-step framework and worked designs: URL shortener, chat, feed, checkout and more.', window.SCHOOL_IV_SD);
  add('iv-behavioral', 'Behavioral & HR Interview', 'beg', 'STAR stories, model answers, questions to ask, and handling offers.', window.SCHOOL_IV_BEHAVIORAL);
  add('iv-scenarios', 'Scenario-Based Interviews', 'int', 'Real-world situations: incidents, slowdowns, security issues, design choices and team problems, with step-by-step answers.', scenarioLessons);
  add('iv-roles', 'Top Questions by Role', 'int', 'The most-asked questions for frontend, backend, DevOps and senior roles in one place.', roleLessons);
  if (iv.length) TRACKS.push({ id: 'interview', name: 'Interview Prep', topics: iv });
})();
