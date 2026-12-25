(() => {
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  const links = [...document.querySelectorAll('a[href]')].filter(a => {
    const url = new URL(a.href, location.href);
    return url.origin === location.origin && /\.(jpe?g|png|gif|webp|avi|mp4)$/i.test(url.pathname);
  });
  if (!links.length) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'park-viewer';
  dialog.setAttribute('aria-label', 'Gallery viewer');
  dialog.innerHTML = `<button type="button" class="park-close" aria-label="Close viewer" autofocus>×</button>
    <button type="button" class="park-prev" aria-label="Previous">‹</button>
    <div class="park-media"></div>
    <button type="button" class="park-next" aria-label="Next">›</button>`;
  document.body.append(dialog);
  const media = dialog.querySelector('.park-media');
  let index = 0;
  function show(i) {
    index = (i + links.length) % links.length;
    const link = links[index];
    const url = new URL(link.href, location.href);
    const isVideo = /\.(avi|mp4)$/i.test(url.pathname);
    const old = media.querySelector('video');
    if (old) { old.pause(); old.removeAttribute('src'); old.load(); }
    const item = document.createElement(isVideo ? 'video' : 'img');
    if (isVideo) {
      url.pathname = url.pathname.replace(/\.avi$/i, '.mp4');
      item.controls = true;
      item.playsInline = true;
      item.preload = 'metadata';
    } else {
      item.alt = link.querySelector('img')?.alt || decodeURIComponent(url.pathname.split('/').pop());
    }
    item.src = url.href;
    item.addEventListener('error', () => {
      if (!item.isConnected) return;
      const fallback = document.createElement('a');
      fallback.href = link.href;
      fallback.textContent = 'Open original file';
      fallback.className = 'park-fallback';
      media.replaceChildren(fallback);
    }, { once: true });
    media.replaceChildren(item);
    if (!dialog.open) dialog.showModal();
    if (isVideo) item.play().catch(() => {});
  }
  links.forEach((link, i) => link.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(i);
  }));
  dialog.querySelector('.park-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.park-prev').addEventListener('click', () => show(index - 1));
  dialog.querySelector('.park-next').addEventListener('click', () => show(index + 1));
  if (links.length < 2) dialog.querySelectorAll('.park-prev,.park-next').forEach(b => b.hidden = true);
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', e => {
    if (e.target.tagName === 'VIDEO') return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); show(index + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  dialog.addEventListener('close', () => {
    const video = media.querySelector('video');
    if (video) { video.pause(); video.removeAttribute('src'); video.load(); }
    media.replaceChildren();
    links[index].focus({preventScroll:true});
  });
})();
