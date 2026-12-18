/* Research Tools: builds the page from the repository README.md (single source of truth).
 * README format: "# Heading" or "## Heading" starts a category; "1. [Name](url)" is a tool.
 * Nothing here is hard-coded per tool: add a line to the README and it appears on the site. */
(function () {
  'use strict';

  var RAW = 'https://raw.githubusercontent.com/xexeo/Research-Tools/main/README.md';

  // Friendly label and one-line purpose for each README heading (matched case-insensitively).
  // Headings that are not listed here still render, using the README text as it is.
  var META = {
    'ai assistants':                       { label: 'AI assistants',        why: 'General-purpose assistants, including Brazilian Portuguese models.' },
    'generic tools':                       { label: 'AI assistants',        why: 'General-purpose assistants for brainstorming, explaining and drafting.' },
    'warmup':                              { label: 'Warm up',              why: 'Get oriented in a new topic before the formal search.' },
    'search':                              { label: 'Search',               why: 'Databases and portals to find the literature.' },
    'select':                              { label: 'Select',               why: 'Screen papers and map citations to spot the ones that matter.' },
    'references manager':                  { label: 'Manage references',    why: 'Collect, organise and cite your sources.' },
    'read, summarize & relate':            { label: 'Read & relate',        why: 'Understand papers faster and connect them to each other.' },
    'discourse analysis':                  { label: 'Analyse',              why: 'Qualitative, discourse and text analysis. Open and closed tools are marked.' },
    'writing':                             { label: 'Write',                why: 'LaTeX editors and language support for drafting.' },
    'similarity':                          { label: 'Check similarity',     why: 'Detect overlap with existing texts before submitting.' },
    'presentation':                        { label: 'Present',              why: 'Turn the work into slides, talks and audio overviews.' },
    'llm models & hubs':                   { label: 'LLM models & hubs',    why: 'Where to find, run and compare language models.' },
    'mathematics & scientific computing':  { label: 'Maths & computing',    why: 'Symbolic and numerical software, commercial and open.' },
    'programming languages':               { label: 'Programming languages', why: 'Languages and environments used in research.' },
    'ai that writes programs':             { label: 'AI that writes code',  why: 'Assistants and agents that build programs for you.' },
    'run code online':                     { label: 'Run code online',      why: 'Notebooks and sandboxes that need no installation.' },
    'gpus & cloud compute':                { label: 'GPUs & cloud',         why: 'Free and paid GPUs and TPUs for training and inference.' },
    'simulation & modelling':              { label: 'Simulation',           why: 'System dynamics, agent-based and game-economy modelling.' },
    'process modelling (bpmn)':            { label: 'BPMN & processes',     why: 'Open and commercial tools to model business processes.' },
    'games & catalogues':                  { label: 'Games & catalogues',   why: 'Board, role-playing and video game databases.' },
    'open software catalogues':            { label: 'Open software',        why: 'Where to find open source software and packages.' },
    'recording & editing (video, audio, images)': { label: 'Recording & editing', why: 'Capture and edit video, audio and images.' }
  };

  var TAGS = { open: 'open source', free: 'free', freemium: 'freemium', paid: 'paid', br: 'BR' };
  var activeTag = '';

  var $ = function (id) { return document.getElementById(id); };
  var cats = [];      // [{ title, label, why, tools: [{ name, note, paid, url, host }] }]

  function parse(md) {
    var out = [], cur = null;
    md.split(/\r?\n/).forEach(function (line) {
      var h = line.match(/^#{1,2}\s+(.+?)\s*$/);
      if (h) {
        if (/^research-tools$/i.test(h[1])) { return; }          // the page title, not a category
        var key = h[1].toLowerCase();
        var m = META[key] || { label: h[1], why: '' };
        cur = { title: h[1], label: m.label, why: m.why, tools: [] };
        out.push(cur);
        return;
      }
      var t = line.match(/^\s*(?:\d+\.|[-*])\s+\[([^\]]+)\]\(([^)]+)\)\s*(?:[-\u2013\u2014]\s*(.*))?$/);
      if (t && cur) {
        var name = t[1], tags = [], note = t[3] || '';
        var p = name.match(/^(.*?)\s*\(([^)]*)\)\s*$/);           // "Name (open, BR)" -> name + tags
        if (p) {
          name = p[1];
          p[2].split(',').forEach(function (x) {
            x = x.trim().toLowerCase();
            if (TAGS[x]) { tags.push(x); } else if (x) { note = x + (note ? ' · ' + note : ''); }
          });
        }
        var host = '';
        try { host = new URL(t[2]).hostname.replace(/^www\./, ''); } catch (e) { /* keep empty */ }
        cur.tools.push({ name: name, note: note, tags: tags, url: t[2], host: host });
      }
    });
    return out.filter(function (c) { return c.tools.length; });
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text != null) { e.textContent = text; }
    return e;
  }

  function render() {
    var total = cats.reduce(function (n, c) { return n + c.tools.length; }, 0);

    var open = cats.reduce(function (n, c) { return n + c.tools.filter(function (t) { return t.tags.indexOf('open') !== -1; }).length; }, 0);
    $('stats').innerHTML = '';
    [[total, 'tools'], [cats.length, 'categories'], [open, 'open source']].forEach(function (s) {
      var d = el('div', 'stat');
      d.appendChild(el('strong', '', String(s[0])));
      d.appendChild(el('span', '', s[1]));
      $('stats').appendChild(d);
    });
    $('tools-sub').textContent = total + ' tools in ' + cats.length + ' categories, in README order.';

    var steps = $('steps'); steps.innerHTML = '';
    var box = $('cats'); box.innerHTML = '';
    cats.forEach(function (c, i) {
      var id = 'cat-' + i;
      var li = el('li', 'step');
      var a = el('a');
      a.href = '#' + id;
      a.appendChild(el('span', 'step-n', String(i + 1)));
      a.appendChild(el('span', 'step-t', c.label));
      li.appendChild(a); steps.appendChild(li);

      var sec = el('article', 'cat'); sec.id = id; sec.dataset.cat = i;
      var head = el('header', 'cat-head');
      head.appendChild(el('span', 'cat-n', String(i + 1)));
      var tt = el('div');
      tt.appendChild(el('h3', '', c.label));
      if (c.why) { tt.appendChild(el('p', '', c.why)); }
      head.appendChild(tt);
      sec.appendChild(head);

      var ul = el('ul', 'tool-list');
      c.tools.forEach(function (t) {
        var li2 = el('li', 'tool');
        li2.dataset.q = (t.name + ' ' + t.note + ' ' + t.host + ' ' + c.label + ' ' + c.title).toLowerCase();
        li2.dataset.tags = t.tags.join(' ');
        var a2 = el('a', 'tool-link'); a2.href = t.url; a2.target = '_blank'; a2.rel = 'noopener';
        var left = el('span', 'tool-main');
        left.appendChild(el('span', 'tool-name', t.name));
        var sub = t.note || t.host;
        if (sub) { left.appendChild(el('span', 'tool-sub', sub)); }
        a2.appendChild(left);
        t.tags.forEach(function (g) { a2.appendChild(el('span', 'chip chip-' + g, TAGS[g])); });
        a2.appendChild(el('span', 'tool-go', '↗'));
        li2.appendChild(a2); ul.appendChild(li2);
      });
      sec.appendChild(ul); box.appendChild(sec);
    });
    filter();
  }

  function filter() {
    var q = $('q').value.trim().toLowerCase(), any = false;
    document.querySelectorAll('.cat').forEach(function (sec) {
      var shown = 0;
      sec.querySelectorAll('.tool').forEach(function (li) {
        var ok = (!q || li.dataset.q.indexOf(q) !== -1) && (!activeTag || (' ' + li.dataset.tags + ' ').indexOf(' ' + activeTag + ' ') !== -1);
        li.hidden = !ok; if (ok) { shown++; }
      });
      sec.hidden = shown === 0; if (shown) { any = true; }
    });
    $('empty').hidden = any || !cats.length;
  }

  $('q').addEventListener('input', filter);
  document.querySelectorAll('#tagbar button').forEach(function (b) {
    b.addEventListener('click', function () {
      activeTag = b.dataset.tag;
      document.querySelectorAll('#tagbar button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      filter();
    });
  });

  fetch(RAW, { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.text(); })
    .then(function (md) { cats = parse(md); if (!cats.length) { throw new Error('empty'); } render(); })
    .catch(function () {
      $('tools-sub').innerHTML = 'Could not load the list right now. Read it on <a href="https://github.com/xexeo/Research-Tools/blob/main/README.md">GitHub</a>.';
    });
})();
