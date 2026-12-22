// The page hosting the archive supplies the URL, so citations move with the site.
(() => {
  for (const el of document.querySelectorAll('.citation')) {
    const link = el.querySelector('.ref-url');
    const bib = el.querySelector('pre');
    const prose = el.querySelector('.prose');
    const state = el.querySelector('.copy-state');
    if (/^https?:$/.test(location.protocol)) {
      const url = link.href;
      link.textContent = url;
      bib.textContent = bib.textContent.replace(/\n\}$/, ',\n  url = {' + url + '}\n}');
    }
    const download = el.querySelector('.bib-download');
    download.href = URL.createObjectURL(new Blob([bib.textContent + '\n'], {type:'application/x-bibtex'}));
    download.download = el.dataset.file;
    download.hidden = false;
    for (const button of el.querySelectorAll('[data-copy]')) {
      const content = button.dataset.copy === 'bib' ? bib : prose;
      button.hidden = false;
      button.addEventListener('click', async () => {
        const label = button.dataset.copy === 'bib' ? 'BibTeX' : 'Citation';
        state.textContent = '';
        try {
          await navigator.clipboard.writeText(content.textContent);
          state.textContent = label + ' copied.';
        } catch {
          const range = document.createRange();
          range.selectNodeContents(content);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          state.textContent = label + ' selected. Press Ctrl+C or ⌘C to copy.';
        }
      });
    }
  }
  for (const toggle of document.querySelectorAll('.toggle-cite')) {
    const panel = document.getElementById(toggle.getAttribute('aria-controls'));
    toggle.addEventListener('click', event => {
      if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden) panel.scrollIntoView({block:'nearest'});
    });
  }
})();
