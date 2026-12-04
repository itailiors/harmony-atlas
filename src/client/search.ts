import { isOfflineRuntime, resolveAppRoute } from './navUrl';

interface SearchRecord {
  t: string;
  s: string;
  u: string;
  k: string;
  a?: string;
}

declare global {
  interface Window {
    __HARMONY_SEARCH_INDEX__?: SearchRecord[];
  }
}

export function initSearchModal(basePath: string): void {
  const modal = document.getElementById('search-modal');
  const input = document.getElementById('search-input') as HTMLInputElement | null;
  const resultsEl = document.getElementById('search-results');
  const openBtn = document.getElementById('search-open-btn');
  if (!modal || !input || !resultsEl || !openBtn) return;

  let index: SearchRecord[] | null = null;
  let activeIdx = 0;
  let currentMatches: SearchRecord[] = [];
  const offline = isOfflineRuntime();

  async function ensureIndex(): Promise<SearchRecord[]> {
    if (index) return index;
    if (Array.isArray(window.__HARMONY_SEARCH_INDEX__)) {
      index = window.__HARMONY_SEARCH_INDEX__;
      return index;
    }
    if (offline) {
      index = [];
      return index;
    }
    try {
      const res = await fetch(`${basePath}search-index.json`);
      if (res.ok) {
        index = (await res.json()) as SearchRecord[];
        return index;
      }
    } catch {
      // ignore offline
    }
    index = [];
    return index;
  }

  function scoreRecord(rec: SearchRecord, query: string): number {
    const q = query.trim().toLowerCase();
    if (!q) return 0;
    const title = rec.t.toLowerCase();
    const aliases = (rec.a ?? '').toLowerCase();
    const sub = rec.s.toLowerCase();
    if (title === q || aliases.split(/\s+/).includes(q)) return 100;
    if (title.startsWith(q)) return 80;
    if (aliases.includes(q)) return 65;
    if (title.includes(q)) return 50;
    if (sub.includes(q)) return 25;
    return 0;
  }

  function renderResults(items: SearchRecord[]): void {
    currentMatches = items;
    activeIdx = 0;
    if (items.length === 0) {
      resultsEl!.innerHTML = '<li class="search-empty">No matching chords, scales, or guides.</li>';
      return;
    }
    resultsEl!.innerHTML = items
      .map((item, idx) => {
        const href = resolveAppRoute(basePath, offline, item.u);
        return `<li role="option" aria-selected="${idx === 0 ? 'true' : 'false'}">
          <a class="search-result${idx === 0 ? ' is-selected' : ''}" href="${href}" data-idx="${idx}">
            <span class="badge">${escapeHtml(item.k)}</span>
            <span class="search-result__text">
              <strong>${escapeHtml(item.t)}</strong>
              <small class="muted">${escapeHtml(item.s)}</small>
            </span>
          </a>
        </li>`;
      })
      .join('');
  }

  async function runQuery(q: string): Promise<void> {
    const data = await ensureIndex();
    const trimmed = q.trim();
    if (!trimmed) {
      renderResults(
        data.filter((d) => d.k === 'Tool' || d.k === 'Guide' || d.t.startsWith('Cmaj7') || d.t.startsWith('D Dorian')).slice(0, 8)
      );
      return;
    }
    const scored = data
      .map((rec) => ({ rec, score: scoreRecord(rec, trimmed) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((x) => x.rec);
    renderResults(scored);
  }

  function openModal(): void {
    modal!.hidden = false;
    document.body.classList.add('modal-open');
    input!.value = '';
    void runQuery('');
    window.requestAnimationFrame(() => input!.focus());
  }

  function closeModal(): void {
    modal!.hidden = true;
    document.body.classList.remove('modal-open');
  }

  openBtn.addEventListener('click', openModal);
  modal.querySelectorAll('[data-search-close]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  input.addEventListener('input', () => {
    void runQuery(input.value);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      return;
    }
    if (e.key === 'ArrowDown' && currentMatches.length > 0) {
      e.preventDefault();
      activeIdx = (activeIdx + 1) % currentMatches.length;
      updateSelection();
    } else if (e.key === 'ArrowUp' && currentMatches.length > 0) {
      e.preventDefault();
      activeIdx = (activeIdx - 1 + currentMatches.length) % currentMatches.length;
      updateSelection();
    } else if (e.key === 'Enter' && currentMatches[activeIdx]) {
      e.preventDefault();
      const target = currentMatches[activeIdx]!;
      window.location.href = resolveAppRoute(basePath, offline, target.u);
    }
  });

  function updateSelection(): void {
    resultsEl!.querySelectorAll('.search-result').forEach((el, idx) => {
      el.classList.toggle('is-selected', idx === activeIdx);
      el.parentElement?.setAttribute('aria-selected', idx === activeIdx ? 'true' : 'false');
    });
  }

  document.addEventListener('keydown', (e) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (!isInput && e.key === '/')) {
      e.preventDefault();
      openModal();
    } else if (e.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
