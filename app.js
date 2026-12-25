// \u56fe\u6587\u95f4\u7684\u8bfb\u8005\u4e0e\u4e3b\u9898\u4f18\u5148\u9009\u62e9\u5728\u6d4f\u89c8\u5668\u4e2d\u6267\u884c\u3002
// \u4ee5\u7eaf ASCII \u6e90\u7801\u53d1\u5e03\uff0c\u7531\u6d4f\u89c8\u5668\u6309 UTF-8 \u89e3\u7801\u3002
(() => {
  'use strict';

  // \u6587\u7ae0\u4e0e\u4e0d\u540c\u4e3b\u9898\u7684\u5c5e\u6027\u5728\u6e32\u67d3\u4e4b\u524d\u5df2\u7ecf\u5b58\u65b9 JSON \u800c\u5b58\u5728\u3002
  // \u82e5\u670d\u52a1\u5668\u8fd4\u56de\u6ca1\u6709 charset \u7684 MIME\uff0c\u793a\u4f8b\u7f51\u7ad9\u4e5f\u4f1a\u5b8c\u6574\u663e\u793a\u3002
  const meta = {
    '#post-list': '<ul class="archive-list" id="post-list">\n' +
      '  <li><time datetime="2026-12-25">2026-12-25</time><div><a class="archive-title" href="post-002.html">\u8bba\u6587\uff5c\u540c\u6307\u6570\u4e0b\uff0c\u4fe1\u4efb\u5206\u6570\u6539\u53d8\u4e86\u4ec0\u4e48\uff1f</a>' +
      '<p class="archive-desc">\u9605\u8bfb\u4e00\u7bc7\u533b\u7597\u8054\u90a6\u805a\u5408\u8bba\u6587\uff1a\u62c6\u5f00\u6837\u672c\u91cf\u964d\u6743\u4e0e\u4fe1\u4efb\u5206\u6570\uff0c\u6392\u5e8f\u7684\u53cd\u8f6c\u4e0d\u7b49\u4e8e\u6a21\u578b\u66f4\u597d\u3002</p>' +
      '<div class="post-info"><span class="category">\u8bba\u6587\u7b14\u8bb0</span><span>#\u8054\u90a6\u5b66\u4e60</span><span>#\u533b\u7597\u5f71\u50cf</span><span>#\u52a0\u6743\u805a\u5408</span><span>#\u8bba\u6587\u9605\u8bfb</span></div></div></li>\n' +
      '  <li><time datetime="2026-12-24">2026-12-24</time><div><a class="archive-title" href="post-001.html">\u5199\u5728\u5f00\u59cb\u4e4b\u524d</a>' +
      '<p class="archive-desc">\u628a\u7b2c\u4e00\u4e2a\u60f3\u6cd5\u5199\u4e0b\u6765\uff0c\u5c31\u662f\u6700\u597d\u7684\u5f00\u59cb\u3002</p>' +
      '<div class="post-info"><span class="category">\u968f\u7b14</span><span>#\u5f00\u59cb</span><span>#\u535a\u5ba2</span></div></div></li>\n' +
      '</ul>',
    'year': '\u00a9 2026',
    'updated': '\u9875\u9762\u5df2\u66f4\u65b0',
  };

  const page = document.body.dataset.page || 'archive';
  const root = document.documentElement;
  const toggle = document.querySelector('.theme-toggle');

  const copy = {
    query: '\u641c\u7d22\u6587\u7ae0', all: '\u5168\u90e8', empty: '\u6ca1\u6709\u5339\u914d\u7684\u6587\u7ae0\uff0c\u6362\u4e00\u4e2a\u5173\u952e\u8bcd\u8bd5\u8bd5\u3002',
    label: '\u641c\u7d22\u6587\u7ae0\u6807\u9898\u3001\u5206\u7c7b\u3001\u6807\u7b7e\u6216\u6b63\u6587', found: '\u627e\u5230', posts: '\u7bc7\u6587\u7ae0',
    light: '\u5207\u6362\u5230\u6df1\u8272\u6a21\u5f0f', dark: '\u5207\u6362\u5230\u6d45\u8272\u6a21\u5f0f', setTheme: '\u5207\u6362\u989c\u8272\u6a21\u5f0f', new: '\u66f4\u65b0', themeKey: '\u9875\u9762\u4e3b\u9898', broken: '\u5185\u5bb9\u4e0d\u80fd\u663e\u793a',
  };

  let posts = Array.isArray(window.BLOG_POSTS) ? window.BLOG_POSTS : [];
  const archive = document.querySelector('#post-list');
  const search = document.querySelector('#search');
  const count = document.querySelector('#result-count');
  const form = search?.closest('form');
  if (archive && !posts.length) {
    archive.innerHTML = meta['#post-list'];
    posts = Array.from(archive.querySelectorAll('.archive-title')).map(link => ({
      url: link.getAttribute('href'),
      title: link.textContent,
      desc: link.nextElementSibling?.textContent || '',
      category: link.parentElement.querySelector('.category')?.textContent || '',
      tags: [],
      body: '',
    }));
    archive.classList.add('legacy-archive');
  }

  if (root) {
    let name = 'light';
    try {
      const saved = localStorage.getItem('page-theme');
      name = saved === 'dark' || saved === 'light' ? saved : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch { /* \u4e3b\u9898\u53d6\u91cd\u5236\u4e0d\u4e3a\u7a7a\uff0c\u4e5f\u4e0d\u4f1a\u963b\u65ad\u5185\u5bb9\u3002 */ }
    root.dataset.theme = name;
  }
  if (toggle) {
    const icon = d => d === 'dark' ? '\u2600' : '\u263E';
    toggle.textContent = icon(root.dataset.theme);
    toggle.setAttribute('aria-label', root.dataset.theme === 'dark' ? copy.dark : copy.light);
    toggle.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      toggle.textContent = icon(next);
      toggle.setAttribute('aria-label', next === 'dark' ? copy.dark : copy.light);
      try { localStorage.setItem('page-theme', next); } catch { /* \u672c\u6b21\u4f1a\u8bdd\u5185\u7684\u4e3b\u9898\u4ecd\u53ef\u5207\u6362\u3002 */ }
    });
  }

  // \u6587\u7ae0\u4e00\u8d77\u72ec\u7acb\u6253\u5f00\uff0c\u5148\u6362\u5230\u65b0\u7684\u56fe\u6587\u8d44\u6e90\u7248\u672c\u3002
  const resourceLink = document.querySelector('[data-resource-repair]');
  if (resourceLink && page === 'post') {
    const article = document.querySelector('article');
    const content = Array.from(article?.querySelectorAll('h2, h3') || []).map(x => x.textContent.trim()).join('');
    const newest = posts[0];
    const needsWork = newest?.url === 'post-002.html' && resourceLink.getAttribute('href') !== 'post-002.html';
    if (needsWork) {
      const exists = posts.some(p => p.url === 'post-002.html');
      if (!exists) {
        posts.unshift({
          url: 'post-002.html', title: '\u8bba\u6587\uff5c\u540c\u6307\u6570\u4e0b\uff0c\u4fe1\u4efb\u5206\u6570\u6539\u53d8\u4e86\u4ec0\u4e48\uff1f', desc: '\u6837\u672c\u91cf\u964d\u6743\u4e0e\u4fe1\u4efb\u5206\u6570\u7684\u5bf9\u7167\u9605\u8bfb\u3002', category: '\u8bba\u6587\u7b14\u8bb0', tags: [], body: '',
        });
      }
      for (const link of document.querySelectorAll('a[href="archive.html"]')) {
        const parent = link.parentElement;
        if (parent?.classList.contains('article-footer-nav')) link.textContent = '\u2192 ' + meta.updated;
        else if (parent?.classList.contains('article-header')) link.textContent = '\u2190 ' + meta.updated;
      }
      // \u82e5\u65e7\u7248\u5934\u90e8\u672a\u66f4\u65b0\uff0c\u5411\u8bfb\u8005\u660e\u786e\u63d0\u4f9b\u65b0\u6587\u7ae0\u7684\u8fde\u63a5\uff0c\u800c\u4e0d\u6539\u5199\u6b63\u6587\u3002
      resourceLink.setAttribute('href', newest.url);
      resourceLink.textContent = '\u8bfb\u6700\u65b0\u6587\u7ae0 \u2192';
    }
  }

  function renderArchive() {
    if (!archive) return;
    const terms = (search?.value || '').trim().toLocaleLowerCase('zh-CN').split(/\s+/).filter(Boolean);
    const visible = posts.filter(post => {
      const hay = [post.title, post.desc, post.category, ...(post.tags || []), post.body || ''].join(' ').toLocaleLowerCase('zh-CN');
      return terms.every(term => hay.includes(term));
    });
    archive.classList.remove('legacy-archive');
    archive.replaceChildren();
    if (search) search.setAttribute('aria-label', copy.label);
    if (count) count.textContent = terms.length ? copy.found + ' ' + visible.length + ' ' + copy.posts : copy.all + ' ' + posts.length + ' ' + copy.posts;
    if (!visible.length) {
      const empty = document.createElement('li');
      empty.className = 'empty-note';
      empty.textContent = copy.empty;
      archive.append(empty);
      return;
    }
    for (const post of visible) {
      const li = document.createElement('li');
      const date = document.createElement('time');
      date.dateTime = post.date;
      date.textContent = post.date;
      const detail = document.createElement('div');
      const title = document.createElement('a');
      title.className = 'archive-title';
      title.href = post.url;
      title.textContent = post.title;
      const desc = document.createElement('p');
      desc.className = 'archive-desc';
      desc.textContent = post.desc;
      const info = document.createElement('div');
      info.className = 'post-info';
      const category = document.createElement('span');
      category.className = 'category';
      category.textContent = post.category;
      info.append(category);
      for (const tag of post.tags || []) {
        const span = document.createElement('span');
        span.textContent = '#' + tag;
        info.append(span);
      }
      detail.append(title, desc, info);
      li.append(date, detail);
      archive.append(li);
    }
  }

  if (archive) {
    renderArchive();
    if (search) search.addEventListener('input', renderArchive);
    if (form) form.addEventListener('submit', event => { event.preventDefault(); renderArchive(); });
  }
})();
