/* Fills the page from portfolio.config.js. Edit the text there, not here. */
(() => {
  'use strict';
  const c = window.PORTFOLIO;
  if (!c) return;

  const $ = id => document.getElementById(id);
  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const isUrl = url => /^(https?:|mailto:)/i.test(url || '');
  const link = (text, url, cls) => {
    const a = make('a', text, cls);
    a.href = url;
    if (/^http/i.test(url)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  };
  const list = items => {
    const ul = make('ul');
    items.forEach(x => ul.append(make('li', x)));
    return ul;
  };
  const chips = items => {
    const box = make('div', '', 'chips');
    items.forEach(x => box.append(make('span', x)));
    return box;
  };

  if (/^#[0-9a-f]{6}$/i.test(c.accent || '')) document.documentElement.style.setProperty('--accent', c.accent);

  /* Mobile menu: closes after a tap on a link, on Escape, or on a tap outside */
  const menu = $('menu'), menuButton = $('menu-button');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'Close' : 'Menu';
  };
  menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', e => { if (!e.target.closest('header')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuButton.focus(); }
  });

  /* Dot that follows the mouse and grows over links. Not shown on touch screens. */
  if (matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
    const dot = $('cursor');
    document.addEventListener('pointermove', e => {
      dot.style.left = e.clientX + 'px';
      dot.style.top = e.clientY + 'px';
      dot.classList.add('on');
      dot.classList.toggle('active', Boolean(e.target.closest('a, button, summary')));
      dot.classList.toggle('dark', Boolean(e.target.closest('#contact, .primary')));
    });
    document.documentElement.addEventListener('pointerleave', () => dot.classList.remove('on'));
  }

  /* Profile */
  $('logo').textContent = c.name;
  $('hero-name').textContent = c.name;
  $('hero-role').textContent = c.role;
  $('hero-intro').textContent = c.intro;
  $('hero-location').textContent = c.location;
  $('hero-photo').src = c.portrait;
  $('hero-photo').alt = c.portraitAlt || 'Portrait of ' + c.name;
  $('about-copy').textContent = c.about;
  $('contact-email').textContent = c.email;
  $('copyright').textContent = '© ' + new Date().getFullYear() + ' ' + c.name;

  const linkedin = c.links && c.links.linkedin;
  $('hero-actions').append(link('Hire me', '#contact', 'button primary'), link('See my work', '#work', 'button'));
  $('contact-actions').append(link('Email me', 'mailto:' + c.email, 'button primary'));
  ['hero-actions', 'contact-actions'].forEach(id => {
    if (isUrl(linkedin)) $(id).append(link('LinkedIn ↗', linkedin, 'button'));
    if (isUrl(c.resume)) $(id).append(link('Resume ↗', c.resume, 'button'));
  });

  /* Results */
  (c.results || []).forEach(r => {
    const d = make('div');
    d.setAttribute('role', 'listitem');
    d.append(make('strong', r.value, 'number'), make('b', r.label), make('small', r.source));
    $('results').append(d);
  });

  /* Projects: poster cards that open the detail */
  const dialog = $('project-dialog');
  const openProject = p => {
    $('project-category').textContent = p.category;
    $('project-title').textContent = p.title;
    $('project-description').textContent = p.description;
    $('project-more').replaceChildren(chips(p.stack || []), list(p.features || []));
    if (isUrl(p.demo)) $('project-more').append(link((p.demoLabel || 'View it') + ' \u2197', p.demo, 'button primary'));
    dialog.showModal();
  };
  /* Case studies and certificates open in a second, wider dialog */
  const openDetail = el => {
    $('detail-body').replaceChildren(el);
    $('detail-dialog').showModal();
    $('detail-dialog').scrollTop = 0;
  };
  const cover = (src, alt) => {
    const img = make('img');
    img.src = src;
    img.alt = alt || '';
    img.width = 640;
    img.height = 360;
    return img;
  };
  document.querySelectorAll('dialog').forEach(d => {
    d.querySelector('.close').addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    /* An open dialog covers the page, so the dot moves into it */
    new MutationObserver(() => (d.open ? d : document.body).append($('cursor'))).observe(d, { attributeFilter: ['open'] });
  });

  const rail = $('project-rail');
  (c.projects || []).forEach(p => {
    const b = make('button', '', 'poster tilt');
    b.type = 'button';
    b.style.setProperty('--card', p.accent || c.accent);
    if (p.cover) b.append(cover(p.cover, p.coverAlt));
    b.append(make('span', p.category, 'tag'), make('strong', p.title), make('span', p.description, 'text'), make('span', '\u25B6 Explore project', 'tag'));
    b.addEventListener('click', () => openProject(p));
    rail.append(b);
  });
  document.querySelectorAll('[data-rail]').forEach(b => b.addEventListener('click', () => {
    rail.scrollBy({ left: Number(b.dataset.rail) * rail.clientWidth * .75, behavior: 'smooth' });
  }));

  /* Episode cards */
  [['case-studies', 'Results'], ['expertise', 'Expertise'], ['journey', 'My Journey'], ['research', 'Research'], ['contact', 'Connect']].forEach(([id, name], i) => {
    const a = link('', '#' + id);
    a.append(make('small', 'Episode ' + String(i + 1).padStart(2, '0')), make('b', name));
    $('episodes').append(a);
  });

  /* Results and case studies */
  (c.results || []).filter(r => !r.topOnly).forEach(r => {
    const a = make('article', '', 'panel tilt');
    a.append(make('strong', r.value, 'number'), make('h3', r.label), make('p', r.source, 'muted'));
    $('result-grid').append(a);
  });
  (c.caseStudies || []).forEach(s => {
    const a = make('article', '', 'case');
    const main = make('div');
    const dl = make('dl');
    [['Goal', s.goal], ['My role', s.role], ['What I did', s.steps], ['Status', s.status], ['Timeframe', s.timeframe]].forEach(([k, v]) => {
      if (!v) return;
      const dd = make('dd', Array.isArray(v) ? '' : v);
      if (Array.isArray(v)) dd.append(list(v));
      dl.append(make('dt', k), dd);
    });
    main.append(make('span', s.client, 'tag'), make('h3', s.title), dl);
    if (isUrl(s.link)) main.append(link(s.linkLabel || 'View it \u2197', s.link, 'button'));
    a.append(main);

    const side = make('div', '', 'side');
    (s.examples || []).forEach(x => {
      const d = make('div', '', 'example');
      d.append(make('h4', x.title), make('span', 'Before'), make('p', x.before), make('span', 'After'), make('p', x.after));
      side.append(d);
    });
    (s.metrics || []).forEach(x => {
      const d = make('div');
      d.append(make('strong', x.value, 'number'), make('h4', x.label), make('p', x.detail, 'muted'));
      side.append(d);
    });
    if ((s.pages || []).length) {
      const d = make('div');
      d.append(make('h4', s.pagesTitle || 'Child pages under the hub'));
      s.pages.forEach(x => {
        d.append(isUrl(x.url) ? link(x.label + ' \u2197', x.url, 'textlink') : make('b', x.label, 'page'));
        if (x.note) d.append(make('p', x.note, 'muted'));
      });
      side.append(d);
    }
    if (side.childElementCount) a.append(side); else a.classList.add('wide');
    const b = make('button', '', 'case-card');
    const text = make('div');
    b.type = 'button';
    if (s.cover) b.append(cover(s.cover, s.coverAlt));
    if (s.badge) text.append(make('span', s.badge, s.badge === 'Live' ? 'badge live' : 'badge'));
    text.append(make('strong', s.title), make('p', s.summary || s.goal), make('span', '\u25B6 See full case study', 'tag'));
    b.append(text);
    b.addEventListener('click', () => openDetail(a));
    $('case-list').append(b);
  });
  /* Expertise */
  (c.services || []).forEach(s => {
    const a = make('article', '', 'card');
    a.append(make('h3', s.title), make('p', s.detail));
    $('service-grid').append(a);
  });
  (c.skills || []).forEach(s => $('skills').append(make('span', s)));
  (c.tools || []).forEach(s => $('tools').append(make('span', s)));
  (c.aboutMore || []).forEach(t => $('about-more').append(make('p', t)));
  (c.toolkit || []).forEach(t => {
    const d = make('div');
    d.append(make('b', t.title), make('p', t.detail, 'muted'));
    $('toolkit').append(d);
  });

  /* My Journey, newest first */
  const jobs = [...(c.journey || [])].reverse();
  const showJob = i => {
    document.querySelectorAll('#journey-tabs button').forEach((b, n) => {
      b.setAttribute('aria-selected', String(i === n));
      b.tabIndex = i === n ? 0 : -1;
    });
    $('journey-panel').replaceChildren(make('span', jobs[i].period, 'tag'), make('h3', jobs[i].title), make('p', jobs[i].detail));
    $('journey-panel').setAttribute('aria-labelledby', 'job-' + i);
  };
  jobs.forEach((j, i) => {
    const b = make('button', 'S' + String(i + 1).padStart(2, '0') + ' \u00B7 ' + j.title);
    b.type = 'button';
    b.id = 'job-' + i;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', 'journey-panel');
    b.addEventListener('click', () => showJob(i));
    b.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = (i + step + jobs.length) % jobs.length;
      showJob(next);
      $('job-' + next).focus();
    });
    $('journey-tabs').append(b);
  });
  if (jobs.length) showJob(0);  (c.education || []).forEach(e => {
    const d = make('div', '', 'item');
    d.append(make('b', e.degree), make('p', e.school + ', ' + e.period, 'muted'));
    $('education').append(d);
  });
  (c.milestones || []).forEach(m => {
    const d = make('div', '', 'item');
    d.append(make('b', m.title), make('p', m.detail), make('p', m.organization, 'muted'));
    (m.links || []).forEach(x => {
      if (isUrl(x.url)) return d.append(link(x.label + ' \u2197', x.url, 'textlink'));
      const b = make('button', x.label, 'textlink');
      b.type = 'button';
      b.addEventListener('click', () => {
        const img = make('img', '', 'certificate');
        img.src = x.url;
        img.alt = 'Certificate: ' + x.label;
        openDetail(img);
      });
      d.append(b);
    });
    $('milestones').append(d);
  });
  (c.credentials || []).forEach(m => {
    if (isUrl(m.url)) $('milestones').append(link(m.title + ' ↗', m.url, 'textlink'));
  });

  /* Cards lean slightly towards the mouse */
  if (matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
    document.querySelectorAll('.tilt').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(1200px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
})();