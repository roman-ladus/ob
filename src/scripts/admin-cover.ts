type CoverConfig = {
  postId: number;
  coverHash: string | null;
  focalX: number;
  focalY: number;
  coverUrl: string;
  urls: { cover: string; posts: string };
};

let lastDocxImage: string | null = null;

export function setLastDocxImage(src: string | null) {
  lastDocxImage = src;
}

export function initAdminCover(cfg: CoverConfig, onChange: () => void) {
  const root = document.getElementById('cover-panel');
  if (!root) return;

  let hash = cfg.coverHash;
  let focalX = cfg.focalX;
  let focalY = cfg.focalY;

  const drop = document.getElementById('cover-drop') as HTMLLabelElement | null;
  const fileInput = document.getElementById('cover-file') as HTMLInputElement | null;
  const preview = document.getElementById('cover-preview') as HTMLElement | null;
  const previewImg = document.getElementById('cover-preview-img') as HTMLImageElement | null;
  const empty = document.getElementById('cover-empty') as HTMLElement | null;
  const altInput = document.getElementById('cover-alt') as HTMLInputElement | null;
  const fromDocx = document.getElementById('cover-from-docx') as HTMLButtonElement | null;

  const showHas = () => {
    const has = Boolean(hash);
    preview?.toggleAttribute('hidden', !has);
    empty?.toggleAttribute('hidden', has);
    drop?.toggleAttribute('hidden', has);
    altInput?.toggleAttribute('required', has);
    fromDocx?.toggleAttribute('hidden', !lastDocxImage || has);
  };

  const applyPreview = () => {
    if (!previewImg || !hash) return;
    previewImg.src = `/uploads/${cfg.postId}/cover-${hash}-640.webp`;
    previewImg.style.objectPosition = `${focalX}% ${focalY}%`;
    document.getElementById('cover-focal-hint')?.removeAttribute('hidden');
    document.getElementById('cover-actions')?.removeAttribute('hidden');
    showHas();
    onChange();
  };

  if (hash) applyPreview();
  else showHas();

  preview?.addEventListener('click', (e) => {
    if (!preview || !hash) return;
    const rect = preview.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    focalX = Math.round(Math.max(0, Math.min(100, x)));
    focalY = Math.round(Math.max(0, Math.min(100, y)));
    applyPreview();
    void fetch(cfg.urls.posts, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: cfg.postId, focalX, focalY }),
    });
  });

  async function upload(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(cfg.urls.cover, { method: 'POST', credentials: 'same-origin', body: fd });
    const { ok, data, message } = await window.obApiResult!(res);
    if (!ok) {
      window.showToast?.(message);
      return;
    }
    hash = data.hash as string;
    applyPreview();
  }

  fileInput?.addEventListener('change', () => {
    const f = fileInput.files?.[0];
    if (f) void upload(f);
    fileInput.value = '';
  });

  fromDocx?.addEventListener('click', async () => {
    if (!lastDocxImage) return;
    const fd = new FormData();
    fd.append('fromUpload', lastDocxImage);
    const res = await fetch(cfg.urls.cover, { method: 'POST', credentials: 'same-origin', body: fd });
    const { ok, data, message } = await window.obApiResult!(res);
    if (!ok) {
      window.showToast?.(message);
      return;
    }
    hash = data.hash as string;
    applyPreview();
  });

  document.getElementById('cover-replace')?.addEventListener('click', () => fileInput?.click());
  document.getElementById('cover-remove')?.addEventListener('click', async () => {
    const ok = await window.obConfirm?.('Eliminați coperta?', 'Imaginea va fi ștearsă de pe server.');
    if (!ok) return;
    const res = await fetch(cfg.urls.cover, { method: 'DELETE', credentials: 'same-origin' });
    const { ok: removed, message } = await window.obApiResult!(res);
    if (!removed) {
      window.showToast?.(message);
      return;
    }
    hash = null;
    focalX = 50;
    focalY = 50;
    showHas();
    onChange();
  });

  return {
    getCoverHash: () => hash,
    getCoverAlt: () => altInput?.value.trim() ?? '',
    setCoverAlt: (v: string) => {
      if (altInput) altInput.value = v;
    },
    validateCoverAlt: () => {
      if (hash && !altInput?.value.trim()) {
        window.showToast?.('Completați descrierea imaginii (text alternativ) pentru copertă.');
        return false;
      }
      return true;
    },
    renderPreviewCover: () => {
      onChange();
    },
  };
}