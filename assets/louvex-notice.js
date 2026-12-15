(() => {
  const box = document.querySelector('.lv-sale');
  if (!box || !box.showModal || window.self !== window.top || location.hash ||
      document.querySelector('dialog[open]') || window.matchMedia('print').matches) return;
  const key = 'neo-louvex-sale-v1';
  const today = () => new Date().toDateString();
  try { if (localStorage.getItem(key) === today()) return; } catch {}
  try { if (sessionStorage.getItem(key)) return; } catch {}
  function dismiss() {
    try { sessionStorage.setItem(key,'closed'); } catch {}
    box.close();
  }
  box.querySelector('[data-today]').addEventListener('click', () => {
    try { localStorage.setItem(key,today()); } catch {}
    dismiss();
  });
  box.querySelectorAll('[data-close],a').forEach(el => el.addEventListener('click',dismiss));
  box.addEventListener('cancel',dismiss);
  box.addEventListener('click',e => {
    if (e.target !== box) return;
    const b = box.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dismiss();
  });
  const photo = box.querySelector('img');
  photo.src = photo.dataset.src;
  box.showModal();
})();
