/* Local, read-only search for the published frontend. No WordPress API needed. */
(() => {
  const form = document.querySelector('.site-search-form');
  const input = form?.querySelector('input[type="search"]');
  if (!input) return;
  const indexUrl = new URL('search-index.json', document.currentScript.src);
  const index = fetch(indexUrl).then(response => response.json());
  const results = document.createElement('div');
  results.className = 'pages-search-results';
  results.setAttribute('aria-live', 'polite');
  results.hidden = true;
  form.parentElement.appendChild(results);
  let request = 0;
  async function search() {
    const current = ++request;
    const query = input.value.trim().toLocaleLowerCase();
    results.replaceChildren();
    results.hidden = !query;
    if (!query) return;
    try {
      const pages = await index;
      if (current !== request) return;
      const terms = query.split(/\s+/);
      const matches = pages.filter(page => terms.every(term => `${page.title} ${page.text}`.toLocaleLowerCase().includes(term)))
        .sort((a, b) => Number(b.title.toLocaleLowerCase().includes(query)) - Number(a.title.toLocaleLowerCase().includes(query))).slice(0, 8);
      if (!matches.length) results.textContent = 'No matching pages. Try fan, company, Venturi or quality.';
      matches.forEach(page => {
        const link = document.createElement('a');
        link.href = page.url;
        link.textContent = page.title.replace(/\s*\|\s*INFINAIR$/, '');
        results.appendChild(link);
      });
    } catch { results.textContent = 'Search is temporarily unavailable.'; }
  }
  input.addEventListener('input', search);
  form.addEventListener('submit', event => { event.preventDefault(); search(); });
})();
