// 新建文章元数据：node scripts/new-post.mjs post-002 标题 摘要 分类 标签1,标签2
// node scripts/new-post.mjs --init 自动认领还没登记过的 post-*.html，无需逐个填写摘要。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataFile = path.join(root, 'scripts', 'source.json');
const source = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, 'utf8')) : { posts: [] };

if (process.argv.includes('--init')) {
  const entries = fs.readdirSync(root).map(name => name.match(/^post-(\d+)\.html$/i)).filter(Boolean).sort((a, b) => Number(b[1]) - Number(a[1])).map(m => ({
    url: m[0], date: fs.statSync(path.join(root, m[0])).mtime.toISOString().slice(0, 10), category: '随笔', tags: [],
  }));
  const known = new Set(source.posts.map(p => p.url));
  const unseen = entries.filter(p => !known.has(p.url));
  // 同日期按编号大（较新）在前，日期仍是第一排序键。
  source.posts.push(...unseen);
  source.posts.sort((a, b) => b.date.localeCompare(a.date) || Number(b.url.match(/\d+/)[0]) - Number(a.url.match(/\d+/)[0]));
  fs.writeFileSync(dataFile, JSON.stringify(source, null, 2) + '\n');
  console.log('已登记的文章：', unseen.map(p => p.url).join(', ') || '没有新的文章文件');
  process.exit(0);
}

let [url, title, desc, category, rawTags] = process.argv.slice(2);
if (!url || !title) throw new Error('用法：node scripts/new-post.mjs post-002 "标题" "摘要" "分类" "标签1,标签2"');
if (/^post-\d+$/i.test(url)) url += '.html';
if (!/^post-\d+\.html$/i.test(url)) throw new Error('文章文件名必须是 post-数字 或 post-数字.html');
if (!fs.existsSync(path.join(root, url))) throw new Error(`先创建文章：${url}`);
if (source.posts.some(p => p.url.toLowerCase() === url.toLowerCase())) throw new Error('文章来源索引中已经存在这个文件。');
const date = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' });
const entry = { url, title, desc: desc || title, date, category: category || '随笔', tags: rawTags ? rawTags.split(',').map(t => t.trim()).filter(Boolean) : [] };
// 保持同日期时，新文章在前。
const i = source.posts.findIndex(p => p.date < date);
source.posts.splice(i < 0 ? source.posts.length : i, 0, entry);
fs.writeFileSync(dataFile, JSON.stringify(source, null, 2) + '\n');
console.log('已在索引登记：', url);
