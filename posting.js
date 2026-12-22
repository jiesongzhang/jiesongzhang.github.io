(() => {
  const details = document.getElementById('posting');
  if (!details) return;
  const followLink = () => {
    if (location.hash === '#posting') details.open = true;
  };
  followLink();
  window.addEventListener('hashchange', followLink);

  const check = details.querySelector('.check-copy');
  if (!check || !window.crypto?.subtle || !window.File?.prototype.arrayBuffer) return;
  const button = check.querySelector('button');
  const input = check.querySelector('input');
  const message = check.querySelector('output');
  const hash = details.querySelector('.file-digest code').textContent.trim();
  const version = check.dataset.version;
  check.hidden = false;
  button.addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;
    input.value = '';
    button.disabled = true;
    message.textContent = 'Comparing…';
    delete message.dataset.result;
    try {
      let matches = false;
      if (file.size === Number(check.dataset.size)) {
        const bytes = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
        const actual = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
        matches = actual === hash;
      }
      message.dataset.result = matches ? 'match' : 'different';
      message.textContent = matches
        ? file.name + ' matches the original PDF for ' + version + '.'
        : file.name + ' differs from the original PDF for ' + version + '.';
    } catch {
      message.textContent = 'Could not read this file. Choose it again or compare its SHA-256 value above.';
    } finally {
      button.disabled = false;
    }
  });
})();
