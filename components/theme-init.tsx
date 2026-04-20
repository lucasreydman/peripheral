// Applies saved theme before hydration to avoid flash.
export function ThemeInit() {
  const src = `(() => {
    try {
      const t = localStorage.getItem('peripheral-theme');
      const d = t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches);
      if (d) document.documentElement.setAttribute('data-theme','dark');
    } catch (e) {}
  })();`;
  return <script dangerouslySetInnerHTML={{ __html: src }} />;
}
