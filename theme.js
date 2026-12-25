// 在页面首次绘制前应用主题，避免闪白。
try {
  const saved = localStorage.getItem('page-theme');
  const system = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = saved === 'light' || saved === 'dark' ? saved : system;
} catch {
  document.documentElement.dataset.theme = 'light';
}
