export function labHash(value: unknown): string {
  return typeof value === "string" && /^#[a-zA-Z0-9_-]{1,80}$/.test(value) ? value : "";
}

// Run offline HTML in an opaque-origin frame. Only this lab's progress is
// copied in. Never grant access to the parent's cookies or Supabase storage.
export function buildLabDocument(html: string, hash: string, progress: string | null) {
  const initial = JSON.stringify({ hash: labHash(hash), progress }).replaceAll("<", "\\u003c");
  const bridge = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<meta name="referrer" content="no-referrer">
<script>
(() => {
  const state = ${initial};
  const send = data => parent.postMessage(data, '*');
  window.labHash = state.hash;
  window.labStorage = {
    getItem() { return state.progress; },
    setItem(key, value) {
      state.progress = value;
      send({ type: 'save', value });
    }
  };
  window.labSelect = hash => send({ type: 'select', hash });
  const scroll = hash => document.getElementById(hash.slice(1))?.scrollIntoView();
  if (state.hash) addEventListener('load', () => scroll(state.hash));
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href]');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (href.startsWith('https://')) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      return;
    }
    event.preventDefault();
    const hash = href.includes('#') ? href.slice(href.indexOf('#')) : '';
    if (href.startsWith('#')) {
      scroll(hash);
      window.labSelect(hash);
      return;
    }
    const slug = new Map([
      ['ENCOR-实验题解析.html', 'encor'],
      ['ENCOR-实验题通用解法.html', 'guide'],
      ['ENCOR-选择题练习.html', 'catalog']
    ]).get(href.split('#')[0]);
    if (slug) send({ type: 'open', slug, hash });
  }, true);
})();
</script>`;

  return html
    .replaceAll("localStorage.getItem(", "window.labStorage.getItem(")
    .replaceAll("localStorage.setItem(", "window.labStorage.setItem(")
    .replaceAll("location.hash.match(", "window.labHash.match(")
    .replaceAll("history.replaceState(null,'','#lab-'+id)", "window.labSelect('#lab-'+id)")
    .replace(/<head[^>]*>/i, (tag) => tag + bridge);
}
