// 读取已有文章 HTML 与文章配置，生成静态首页、归档和搜索索引。
// 不需要 npm install；文章正文始终是你自己的 HTML 文件。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'source.json'), 'utf8'));
const posts = source.posts;

function read(p) { return fs.readFileSync(path.join(root, p), 'utf8'); }
function write(p, html) { fs.writeFileSync(path.join(root, p), html); }
function esc(text) { return String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function plain(html) { return html.replace(/<[^>]+>/g, ' ').replace(/&(?:[a-z]+|#\d+|#x[0-9a-f]+);/gi, ' ').replace(/\s+/g, ' ').trim(); }
function pick(html, re, fallback = '') { return html.match(re)?.[1] || fallback; }
function readTime(article) { return Math.max(1, Math.ceil(plain(article).length / 400)); }
function info(p) { return `<div class="post-info"><span class="category">${esc(p.category)}</span>${p.tags.map(t => `<span>#${esc(t)}</span>`).join('')}</div>`; }
function longDate(date) { const [y, m, d] = date.split('-'); return `${y} 年 ${m} 月 ${d} 日`; }

if (new Set(posts.map(p => p.url)).size !== posts.length) throw new Error('文章来源索引内有重复的文件名');
for (let i = 1; i < posts.length; i++) {
  if (posts[i - 1].date < posts[i].date) throw new Error(`文章日期需要从新到旧：${posts[i - 1].url} / ${posts[i].url}`);
}
for (const p of posts) {
  if (!/^post-\d+\.html$/i.test(p.url)) throw new Error(`非法文章文件名：${p.url}`);
  if (!/^\d{4}-\d\d-\d\d$/.test(p.date) || Number.isNaN(Date.parse(p.date))) throw new Error(`非法文章日期：${p.url}`);
  if (!fs.existsSync(path.join(root, p.url))) throw new Error(`找不到文章：${p.url}`);
  const doc = read(p.url);
  if (!doc.includes('<article') || !doc.includes('style.css')) {
    throw new Error(`文章 ${p.url} 缺少正文标签或样式表引用`);
  }
  for (const href of doc.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const ref = href[1].split(/[?#]/)[0];
    if (!ref || /^(https?:|data:|mailto:)/i.test(ref) || !/\.(html?|css|js|svg|webp|png|jpe?g|gif|ico)$/i.test(ref)) continue;
    if (!fs.existsSync(path.join(root, ref))) throw new Error(`${p.url} 引用了不存在的本地资源：${ref}`);
  }
  p._article = pick(doc, /<article\b[^>]*>([\s\S]*?)<\/article>/i);
  p._minutes = readTime(p._article);
  p._displayTitle = p.title || plain(pick(doc, /<h1\b[^>]*>([\s\S]*?)<\/h1>/i)) || '未命名文章';
  p._displayDesc = p.desc || plain(pick(doc, /<meta\s+name="description"\s+content="([^"]+)"/i)) || p._displayTitle;
  if (!p.tags) p.tags = [];
}

const latest = posts[0];
const recent = posts.slice(0, 3);
const recentCards = recent.map((p, i) => `<a class="current-post" href="${p.url}"><h3>${esc(p._displayTitle)}</h3><p>${esc(p._displayDesc)}</p><div class="post-info">${i === 0 ? `<span class="category">最新</span>` : ''}<time datetime="${p.date}">${p.date}</time><span>${p._minutes} 分钟阅读</span></div></a>`).join('\n    ');
const postList = posts.map(p => `<li><time datetime="${p.date}">${p.date}</time><div><a class="archive-title" href="${p.url}">${esc(p._displayTitle)}</a><p class="archive-desc">${esc(p._displayDesc)}</p>${info(p)}</div></li>`).join('\n');
const pageHead = (title, description = '') => `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#f5f3ec" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#171b22" media="(prefers-color-scheme: dark)">
  <link rel="stylesheet" href="style.css">
  <script src="theme.js"></script>
</head>`;
const header = `<a class="skip-link" href="#main">跳到内容</a>
<header class="masthead wrap">
  <a class="brand" href="index.html">Yellow<span class="brand-dot">.</span><small>我的博客</small></a>
  <nav class="main-nav" aria-label="主导航"><a href="index.html">首页</a><a href="archive.html">文章</a><a href="index.html#about">关于</a><button class="theme-toggle" type="button" aria-label="切换颜色模式">◐</button></nav>
</header>`;
const footer = `<footer class="site-footer wrap"><p>© <span data-year>${new Date().getFullYear()}</span> Yellow · 写点有用的。</p><a href="#top">回到顶部 ↑</a></footer>`;

write('index.html', `${pageHead('Yellow 的博客', '记录想法、工具和日常；在自己的角落慢下来。')}
<body id="top" data-page="home">
${header}
<main class="wrap" id="main">
  <section class="home-hero" aria-labelledby="home-title">
    <div><p class="eyebrow">欢迎来到我的角落</p><h1 id="home-title">在安静的地方，<em>写点有用的。</em></h1><p>关于想法、工具和日常。不追热点，只记下值得回头读的东西。</p></div>
    <div class="tech-stamp" aria-hidden="true">HANDMADE<br>PLAIN HTML</div>
  </section>
  <section aria-labelledby="latest-title">
    <div class="section-top"><h2 id="latest-title">最近写下的</h2><a href="archive.html">查看全部 →</a></div>
    ${latest ? `<div class="home-posts">${recentCards}</div>` : '<p class="empty-note">第一篇文章正在写，敬请期待。</p>'}
  </section>
  <section class="about" id="about" aria-labelledby="about-title"><h2 id="about-title">关于这里</h2><p>你好，我是 Yellow。这里是我的个人博客：记录在学习、生活与做东西时，遇到值得留住的瞬间。篇幅不用长，有空就来写一篇。</p></section>
</main>
${footer}
<script src="app.js"></script>
</body>
</html>
`);

const searchBar = `<div class="section-heading"><p class="eyebrow">INDEX</p><h1>全部文章</h1><p>把走过的路，一页页留在这里。</p></div>
<form class="search-bar" role="search"><label for="search">搜索文章</label><input id="search" name="q" type="search" autocomplete="off" placeholder="标题、分类或关键词"><span id="result-count" role="status" aria-live="polite"></span></form>`;
write('archive.html', `${pageHead('全部文章 — Yellow 的博客', '按时间浏览和搜索 Yellow 的博客文章。')}
<body id="top" data-page="archive">
${header}
<main class="wrap" id="main">
  ${searchBar}
  <ul class="archive-list" id="post-list">${postList}</ul>
</main>
${footer}
<script src="app.js"></script>
</body>
</html>
`);

// JSON 内转义 <，防止文章正文中的 </script> 提前结束索引脚本。
const compact = posts.map(({ _article, _minutes, _displayTitle, _displayDesc, ...p }) => ({ ...p, title: _displayTitle, desc: _displayDesc, body: plain(_article).slice(0, 7000) }));
write('posts.js', `// 自动生成，请编辑 scripts/source.json 或各文章 HTML 后运行 node scripts/build.mjs。\nwindow.BLOG_POSTS = ${JSON.stringify(compact).replace(/</g, '\\u003c')};\n`);

write('post-001.html', `${pageHead('写在开始之前 — Yellow 的博客', '把第一个想法写下来，就是最好的开始。')}
<body id="top" data-page="post">
${header}
<main class="wrap" id="main">
  <header class="article-header">
    <a class="back-link" href="archive.html">← 全部文章</a>
    <p class="eyebrow">随笔 · 第一篇文章</p>
    <h1>写在开始之前</h1>
    <p class="description">把第一个想法写下来，就是最好的开始。</p>
    <p class="article-meta"><span>Yellow</span><time datetime="${latest.date}">${longDate(latest.date)}</time><span>约 ${latest._minutes} 分钟阅读</span></p>
  </header>
  <div class="article-layout" id="article">
    <aside class="toc" aria-label="文章目录"><p>开始出发</p><nav><a href="#s1">01 · 先开始</a><a href="#s2">02 · 以后写什么</a></nav></aside>
    <div>
      <article>
        <p class="lead">每个人都有一个安静的角落，用来放那些还没来得及说出口的想法。</p>
        <h2 id="s1">01 · 先开始，再想怎么写得漂亮</h2>
        <p>一开始，我们总觉得第一篇文章应该很特别：要有好标题、完整的结构，最好还能一下子打动所有人。结果是，文档开了一次又一次，却始终没写下第一段。</p>
        <p>其实，第一篇只需要回答一个问题：<strong>此刻有什么是我想留下来的？</strong> 可能是刚看完的书，刚学会的小技巧，或者今天突然明白的一件小事。</p>
        <blockquote>完成比完美重要，开始比准备好可靠。</blockquote>
        <h2 id="s2">02 · 以后，这里会有什么</h2>
        <p>我会在这里记录学习中遇到的疑问，把踩过的坑变成一份以后还能找到的笔记。</p>
        <ul><li><strong>学习笔记</strong>：让一个难懂的点，有自己的解释。</li><li><strong>做东西</strong>：留下过程中的判断和结果。</li><li><strong>日常</strong>：记一些没什么用，却让人开心的小事。</li></ul>
        <p>不用等到想好整条路再出发。回头看的时候，一篇文章就是一个坐标。</p>
        <hr><p class="article-end">慢慢写，也慢慢长出自己想要的样子。</p>
      </article>
      <nav class="article-footer-nav" data-post-nav aria-label="相邻文章"><a href="archive.html">全部文章 →</a></nav>
    </div>
  </div>
</main>
${footer}
<script src="posts.js"></script>
<script src="app.js"></script>
</body>
</html>
`);

console.log(`已生成 ${posts.length} 篇文章的索引、首页与归档。`);
