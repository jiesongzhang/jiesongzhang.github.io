// Filtering only enhances the static lists. All files stay accessible without JS.
(() => {
  // Preserve bookmarks made before the Lean projects moved to a separate page.
  const legacyLean = new Set(['#smooth-dynamics', '#expanding-lean']);
  function followOldBookmark() {
    if (document.body.classList.contains('manuscripts') && legacyLean.has(location.hash)) {
      location.replace('lean.html' + location.hash);
      return true;
    }
    return false;
  }
  if (followOldBookmark()) return;
  const tools = document.querySelector('.tools');
  const count = tools.querySelector('.collection-label');
  const input = tools.querySelector('input');
  const choices = [...tools.querySelectorAll('[data-filter]')];
  const articles = [...document.querySelectorAll('article')];
  const status = document.querySelector('#status');
  const empty = document.querySelector('#empty');
  const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[–—-]/g, ' ');
  const texts = articles.map(el => normalize(el.innerText + ' ' + el.dataset.keywords));
  let selected = 'all';
  function filter() {
    const words = normalize(input.value.trim()).split(/\s+/);
    let hits = 0;
    choices.forEach(btn => btn.setAttribute('aria-pressed', String(selected === btn.dataset.filter)));
    articles.forEach((el, i) => {
      const alias = normalize(el.dataset.previous || '').split(' ');
      const match = selected === 'all' || el.dataset.type.split(' ').includes(selected);
      el.hidden = !(match && words.every(word => texts[i].includes(word) || alias.includes(word)));
      if (!el.hidden) hits++;
    });
    empty.hidden = hits > 0;
    if (count) count.textContent = hits + (hits === 1 ? ' manuscript' : ' manuscripts');
    status.textContent = hits + (hits === 1 ? ' entry' : ' entries');
  }
  function reset() {
    input.value = '';
    selected = 'all';
    filter();
  }
  function reveal() {
    if (followOldBookmark()) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target && target.hidden) {
      reset();
      target.scrollIntoView({block: 'start'});
    }
  }
  input.addEventListener('input', filter);
  choices.forEach(btn => btn.addEventListener('click', () => {
    selected = btn.dataset.filter;
    filter();
  }));
  empty.querySelector('button').addEventListener('click', () => {
    reset();
    input.focus();
  });
  window.addEventListener('hashchange', reveal);
  window.addEventListener('pageshow', () => { filter(); reveal(); });
  tools.hidden = false;
})();
