(() => {
  const form = document.getElementById('searchbar');
  const input = form.querySelector('input[name="q"]');
  const main = document.getElementById('main');
  const results = document.createElement('div');
  const titleBlock = document.createElement('div');
  titleBlock.className = 'title';
  const heading = document.createElement('h1');
  const divider = document.createElement('hr');
  divider.className = 'short-line';
  titleBlock.append(heading, divider);
  results.hidden = true;
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const list = document.createElement('ul');
  list.className = 'search-list';
  const listing = document.createElement('div');
  listing.className = 'list';
  listing.append(status, list);
  results.append(titleBlock, listing);
  main.append(results);
  input.setAttribute('aria-label', 'Arama');

  let index;
  let timer;
  let captures;
  const fold = value => value.toLocaleLowerCase('tr');

  function showOriginal() {
    results.hidden = true;
    for (const node of results.previousHidden || []) node.hidden = false;
    results.previousHidden = [];
  }

  async function search() {
    const query = input.value.trim();
    if (!query) return showOriginal();
    if (results.hidden) {
      results.previousHidden = Array.from(main.children).filter(node => node !== results && !node.hidden);
      for (const node of results.previousHidden) node.hidden = true;
      results.hidden = false;
    }
    heading.textContent = '"' + query + '"';
    list.replaceChildren();
    status.hidden = false;
    status.textContent = 'Aranıyor…';
    try {
      index ??= fetch('/aayedek/_archive/search.json').then(response => {
        if (!response.ok) throw new Error('Search index unavailable');
        return response.json();
      }).catch(error => { index = undefined; throw error; });
      captures ??= fetch('/aayedek/_archive/search-captures.json')
        .then(response => response.ok ? response.json() : {})
        .catch(() => ({}));
      const [items, saved] = await Promise.all([index, captures]);
      if (input.value.trim() !== query) return;
      const words = fold(query).split(/\s+/);
      const key = fold(query);
      const hits = Object.hasOwn(saved, key) ? saved[key] : items
        .filter(item => words.every(word => fold(item.title + ' ' + item.text).includes(word)))
        .sort((a, b) => Number(fold(b.title).includes(key)) - Number(fold(a.title).includes(key)));
      status.hidden = hits.length > 0;
      status.textContent = hits.length ? '' : 'Sonuç bulunamadı.';
      for (const hit of hits) {
        const item = document.createElement('li');
        const title = document.createElement('h2');
        const link = document.createElement('a');
        link.href = hit.file;
        link.textContent = hit.title || hit.file;
        title.append(link);
        item.append(title);
        if (hit.description) {
          const description = document.createElement('span');
          description.textContent = hit.description;
          item.append(description);
        }
        list.append(item);
      }
    } catch {
      if (input.value.trim() === query) status.textContent = 'Arama dizini açılamadı.';
    }
  }

  document.querySelectorAll('#navbar a.search').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    input.focus();
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    clearTimeout(timer);
    search();
  });
  input.addEventListener('input', () => {
    clearTimeout(timer);
    if (!input.value.trim()) showOriginal();
    else timer = setTimeout(search, 180);
  });
  input.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    clearTimeout(timer);
    input.value = '';
    showOriginal();
  });
})();
