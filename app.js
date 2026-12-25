'use strict';

(() => {
  const posts = Array.isArray(window.BLOG_POSTS) ? window.BLOG_POSTS : [];
  const page = document.body.dataset.page || '';

  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  // “上一篇”指更早发布，“下一篇”指更新发布。
  const currentUrl = page === 'post' ? location.pathname.split('/').pop() : '';
  const currentIndex = page === 'post' ? posts.findIndex(p => p.url === currentUrl) : -1;
  if (currentIndex >= 0) {
    // 来源索引按日期从新到旧排列；上一篇是较旧的，下一篇是较新的。
    const newerEntry = posts[currentIndex - 1];
    const olderEntry = posts[currentIndex + 1];
    const nav = document.querySelector('[data-post-nav]');
    if (nav) {
      nav.replaceChildren();
      if (newerEntry) nav.append(makeLink(newerEntry, '← 下一篇：' + newerEntry.title));
      if (olderEntry) nav.append(makeLink(olderEntry, '上一篇：' + olderEntry.title + ' →'));
    }
  }

  const toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      toggle.textContent = next === 'light' ? '☾' : '☀';
      toggle.setAttribute('aria-label', next === 'light' ? '切换到深色模式' : '切换到浅色模式');
      try { localStorage.setItem('page-theme', next); } catch { /* 禁用本地存储时保持会话内主题 */ }
    });
    toggle.textContent = document.documentElement.dataset.theme === 'dark' ? '☀' : '☾';
  }

  const archive = document.querySelector('#post-list');
  const search = document.querySelector('#search');
  const count = document.querySelector('#result-count');
  if (archive && posts.length) {
    renderArchive();
    if (search) search.addEventListener('input', renderArchive);
  }

  function renderArchive() {
    const terms = (search?.value || '').trim().toLocaleLowerCase('zh-CN').split(/\s+/).filter(Boolean);
    const visible = posts.filter(p => {
      const haystack = [p.title, p.desc, p.category, ...(p.tags || []), p.body || ''].join(' ').toLocaleLowerCase('zh-CN');
      return terms.every(term => haystack.includes(term));
    });
    archive.replaceChildren();
    if (search) {
      search.setAttribute('aria-label', '搜索文章标题、分类、标签或正文');
      count.textContent = terms.length ? `找到 ${visible.length} 篇文章` : `全部 ${posts.length} 篇文章`;
    }
    if (!visible.length) {
      const li = document.createElement('li');
      li.className = 'empty-note';
      li.textContent = posts.length ? '没有匹配的文章，换一个关键词试试。' : '第一篇文章正在写，敬请期待。';
      archive.append(li);
      return;
    }
    for (const p of visible) {
      const li = document.createElement('li');
      const time = document.createElement('time');
      time.dateTime = p.date;
      time.textContent = p.date;
      const details = document.createElement('div');
      const title = makeLink(p, p.title, 'archive-title');
      const desc = document.createElement('p');
      desc.className = 'archive-desc';
      desc.textContent = p.desc;
      const info = document.createElement('div');
      info.className = 'post-info';
      info.append(...tagsOf(p));
      details.append(title, desc, info);
      li.append(time, details);
      archive.append(li);
    }
  }

  function makeLink(post, label, className = '') {
    const a = document.createElement('a');
    a.href = post.url;
    a.textContent = label;
    if (className) a.className = className;
    return a;
  }

  function tagsOf(post) {
    const category = document.createElement('span');
    category.className = 'category';
    category.textContent = post.category;
    return [category, ...(post.tags || []).map(tag => {
      const span = document.createElement('span');
      span.textContent = '#' + tag;
      return span;
    })];
  }
})();
