# Yellow 的博客

一个纯静态的中文个人博客，参考 [Riuip 的示例博客](https://riuip.github.io/my-book/post-001.html) 的阅读版式与“文章 HTML + 共享样式 + 文章索引”的结构重新编写。不依赖框架、数据库、远程字体或原站个人数据。

## 本地查看

1. 安装 Node.js 22 或更新版本。
2. 在本目录运行 `node scripts/dev.mjs`。
3. 用浏览器打开终端显示的本机地址（默认 <http://127.0.0.1:8768/>），按 Ctrl+C 停止。

首页的“最近写下的”可以打开第一篇文章；顶部“文章”进入归档，可按标题、分类、标签或正文关键词搜索；“关于”跳到首页介绍。

## 发文章

1. 把 `post-template.html` 复制成新文件，例如 `post-002.html`。**原文模板不要用来写文章**，改新文件。
2. 改新文章中的 `<title>`、`<h1>`、摘要、分类、日期、正文，以及每个 `<h2>` 的 `id` 和左侧目录。文章正文支持标题、段落、列表、引用、链接、图片和代码块。标题下写 `id="section-1"` 时，目录链接写 `#section-1`。
3. 在 `scripts/source.json` 的 `posts` 顶部加一条记录。若有真实发布日期，按日期从新到旧排序；其他字段可参考第一篇文章。标题、摘要、分类和标签同时用于首页与搜索，**标签和摘要要改配置和文章页两处**。
4. 运行 `node scripts/build.mjs`，再刷新浏览器。这一步会生成 `index.html`、`archive.html` 和 `posts.js`。

如果不想手动编辑 JSON，先在 PowerShell 里登记你的新文件，再重建：

```powershell
node scripts/new-post.mjs --init
node scripts/build.mjs
```

只登记还没入索引的 `post-数字.html`，标题和摘要从网页本身读取，分类默认为“随笔”。同一日期的文章按编号从大到小排，不同日期按最新在前。**以后修改分类、标签或日期，改 `scripts/source.json` 并重新构建即可，不用动首页或归档 HTML。**

文章正文是你的独立 HTML，不需要注册到任何外部内容平台。构建会检查日期倒序、重复文件名及引用的本地文件；新增的图片可以放在 `assets/`，文章用相对路径引用。按字符数的中文阅读时间只是估算。

## 内容目录

```text
index.html            首页（生成）
post-001.html         第一篇示例文章
post-template.html    文章模板
archive.html          归档与搜索（生成）
style.css             全站排版、视觉与窄屏样式
theme.js              首屏前的主题初始化
app.js                主题、相邻文章和站内搜索
posts.js              搜索索引（生成，勿手工维护）
scripts/source.json   文章来源与排序
scripts/new-post.mjs  登记文章
scripts/build.mjs     校验文章与生成静态文件
scripts/dev.mjs       本机静态预览
```

正文 HTML 与文章数据分开，所以直接编辑某篇文章后，可以只重新构建索引；下面的生成文件会覆盖同名文件，手工改动应在文章或脚本中完成。

## 发布

准备发布到 GitHub 仓库 `yellowjiajun/my_blog` 的 `main` 分支：

```powershell
git init -b main
git remote add origin https://github.com/yellowjiajun/my_blog.git
git add .
git commit -m "Initial blog"
git push -u origin main
```

推送需要你对这个仓库有写权限。首次创建空仓库时不要另外初始化 README，否则可能要先合并远程内容。在 GitHub 仓库的 **Settings → Pages** 中将来源设为 **Deploy from a branch**，分支 `main`、目录 `/ (root)`。发布服务生效后通常一两分钟可以访问：

**<https://yellowjiajun.github.io/my_blog/>**

所有文章链接用相对路径，可直接访问具体文章，例如 `.../my_blog/post-001.html`。如果替换了样式或脚本后发现还是旧样式，可强制刷新；这是静态文件，不需要服务端。
