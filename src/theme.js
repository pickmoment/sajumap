// Restore the palette before the first paint, including in the standalone HTML.
(() => {
  const key = 'sajumap.theme';
  const root = document.documentElement;
  try {
    if (localStorage.getItem(key) === 'light') root.dataset.theme = 'light';
  } catch {
    // Storage can be unavailable for local files or private browsing.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('themeToggle');
    function updateLabel() {
      const next = root.dataset.theme === 'light' ? '다크' : '라이트';
      button.title = next + ' 테마로 전환';
      button.setAttribute('aria-label', button.title);
    }
    updateLabel();
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      updateLabel();
      try {
        localStorage.setItem(key, root.dataset.theme);
      } catch {
        // Keep the selection for this page.
      }
    });
  });
})();
