const fragranceSearch = document.getElementById('fragrance-search');
const fragranceTabs = document.getElementById('fragrance-tabs');
const fragranceGrid = document.getElementById('fragrance-grid');
const fragranceCount = document.getElementById('fragrance-count');
const fragranceDatalist = document.getElementById('fragrance-datalist');

const librarySelection = new Set();
const libraryAction = document.getElementById('library-action');
const pickerId = new URLSearchParams(location.search).get('picker');
const channel = pickerId && 'BroadcastChannel' in window ? new BroadcastChannel('scents-' + pickerId) : null;

function updateSelection() {
  const params = new URLSearchParams();
  librarySelection.forEach(note => params.append('fragrance', note));
  libraryAction.hidden = !librarySelection.size;
  libraryAction.querySelector('span').textContent = librarySelection.size + ' selected';
  libraryAction.querySelector('a').href = '/shop?' + params + '#custom-care';
  for (const button of fragranceGrid.querySelectorAll('[data-note]')) {
    const chosen = librarySelection.has(button.dataset.note);
    button.setAttribute('aria-pressed', String(chosen));
    button.textContent = chosen ? '✓ Selected' : 'Choose this scent';
  }
}
fragranceGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-note]');
  if (!button) return;
  const name = button.dataset.note;
  if (librarySelection.has(name)) librarySelection.delete(name);
  else librarySelection.add(name);
  updateSelection();
});
if (channel) {
  libraryAction.querySelector('a').addEventListener('click', event => {
    if (event.currentTarget.dataset.fallback) return;
    event.preventDefault();
    const link = event.currentTarget;
    const status = libraryAction.querySelector('span');
    const timer = setTimeout(() => {
      status.textContent = 'Original form unavailable.';
      link.dataset.fallback = 'true';
      link.textContent = 'Open a new form ↗';
    }, 2200);
    channel.onmessage = event => {
      if (event.data !== 'added') return;
      clearTimeout(timer);
      status.textContent = 'Added. Return to your shop tab.';
    };
    channel.postMessage([...librarySelection]);
  });
}

let fragranceCollections = [];
let activeFragranceCollection = 'all';

function normalizeValue(value) {
  return String(value || '').toLowerCase().trim();
}

function allFragranceNotes() {
  return fragranceCollections.flatMap((collection) =>
    collection.notes.map((note) => ({ ...collection, note })),
  );
}

function renderFragranceTabs() {
  if (!fragranceTabs) return;
  const tabs = [
    { slug: 'all', title: 'All' },
    ...fragranceCollections.map((collection) => ({ slug: collection.slug, title: collection.title })),
  ];
  fragranceTabs.innerHTML = tabs
    .map((tab) => `<button class="filter-pill ${tab.slug === activeFragranceCollection ? 'is-active' : ''}" type="button" data-fragrance-tab="${tab.slug}">${tab.title}</button>`)
    .join('');
}

function renderFragranceGrid() {
  if (!fragranceGrid) return;
  const query = normalizeValue(fragranceSearch && fragranceSearch.value);
  const items = allFragranceNotes()
    .filter((item) => activeFragranceCollection === 'all' || item.slug === activeFragranceCollection)
    .filter((item) => !query || normalizeValue(item.note + ' ' + item.title + ' ' + (scentGuide[item.note] || '')).includes(query))
    .sort((a, b) => a.note.localeCompare(b.note, undefined, { sensitivity: 'base' }));

  fragranceGrid.innerHTML = items
    .map((item) => {
      return `<article class="fragrance-note-card">
        <span>${item.title}</span>
        <h3>${item.note}</h3>
        <p>${scentGuide[item.note] || item.title}</p>
        <button type="button" class="btn btn--sm btn--secondary" data-note="${item.note}">Choose this scent</button>
      </article>`;
    })
    .join('');

  updateSelection();
  if (fragranceCount) {
    fragranceCount.textContent = `${items.length} fragrance${items.length === 1 ? '' : 's'} shown`;
  }
}

function renderFragranceSheets() {
  const root = document.getElementById('fragrance-sheets');
  if (!root) return;
  root.innerHTML = fragranceCollections
    .map((collection) => `<figure class="fragrance-sheet">
      <img src="${collection.image}" alt="${collection.title} Essenshea fragrance list" loading="lazy" />
      <figcaption>${collection.title}</figcaption>
    </figure>`)
    .join('');
}

function populateFragranceDatalist() {
  if (!fragranceDatalist) return;
  const uniqueNotes = [...new Set(allFragranceNotes().map((item) => item.note))].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: 'base' }),
  );
  fragranceDatalist.innerHTML = uniqueNotes.map((note) => `<option value="${note}"></option>`).join('');
}

async function loadFragrances() {
  try {
    const response = await fetch('/data/fragrances.json');
    const data = await response.json();
    fragranceCollections = data.collections || [];
    renderFragranceTabs();
    renderFragranceSheets();
    populateFragranceDatalist();
    renderFragranceGrid();
  } catch (error) {
    if (fragranceGrid) {
      fragranceGrid.innerHTML = '<p class="body">The fragrance list is being prepared. Please refresh shortly.</p>';
    }
    console.error('Unable to load fragrances', error);
  }
}

if (fragranceTabs) {
  fragranceTabs.addEventListener('click', (event) => {
    const button = event.target.closest('[data-fragrance-tab]');
    if (!button) return;
    activeFragranceCollection = button.dataset.fragranceTab;
    renderFragranceTabs();
    renderFragranceGrid();
  });
}

if (fragranceSearch) {
  fragranceSearch.addEventListener('input', renderFragranceGrid);
}

loadFragrances();
