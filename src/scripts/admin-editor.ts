import { initAdminCover, setLastDocxImage } from './admin-cover';

type Lang = 'ro' | 'ru' | 'en';

type TrState = {
  lang: Lang;
  title: string;
  slug: string;
  excerpt: string;
  html: string;
  sourceFilename: string | null;
  coverAlt: string;
  persisted: boolean;
};

type EditorConfig = {
  postId: number;
  postStatus: 'draft' | 'published';
  articleLabel: string;
  initial: Record<
    Lang,
    (Omit<TrState, 'lang' | 'persisted'> & { lang: Lang }) | null
  >;
  cover: {
    hash: string | null;
    focalX: number;
    focalY: number;
    coverUrl: string;
  };
  urls: {
    upload: string;
    cover: string;
    translation: string;
    posts: string;
    articles: string;
  };
};

const LANGS: Lang[] = ['ro', 'ru', 'en'];
const LANG_LABEL: Record<Lang, string> = { ro: 'RO', ru: 'RU', en: 'EN' };

function readConfig(): EditorConfig {
  const root = document.getElementById('article-editor-root');
  const raw = root?.dataset.config;
  if (!raw) throw new Error('Missing editor config');
  return JSON.parse(raw) as EditorConfig;
}

function blankTr(lang: Lang, from: EditorConfig['initial'][Lang]): TrState {
  return {
    lang,
    title: from?.title ?? '',
    slug: from?.slug ?? '',
    excerpt: from?.excerpt ?? '',
    html: from?.html ?? '',
    sourceFilename: from?.sourceFilename ?? null,
    coverAlt: from?.coverAlt ?? '',
    persisted: Boolean(from?.title && from.html),
  };
}

function hasContent(s: TrState): boolean {
  return Boolean(s.title.trim() && s.excerpt.trim() && s.html.trim());
}

function runEditor() {
  try {
    runEditorCore();
  } catch (e) {
    console.error('Editor init failed', e);
    document.body.dataset.editorError = '1';
    throw e;
  }
}

function runEditorCore() {
  const cfg = readConfig();
  let activeLang: Lang = 'ro';
  const state: Record<Lang, TrState> = {
    ro: blankTr('ro', cfg.initial.ro),
    ru: blankTr('ru', cfg.initial.ru),
    en: blankTr('en', cfg.initial.en),
  };
  const saved: Record<Lang, string> = {
    ro: JSON.stringify(state.ro),
    ru: JSON.stringify(state.ru),
    en: JSON.stringify(state.en),
  };

  let dirty = false;
  let busy = false;

  const $ = (id: string) => document.getElementById(id);
  const warningsEl = $('conv-warnings');
  const summaryEl = $('upload-summary');
  const fileInput = $('file') as HTMLInputElement | null;
  let coverApi: ReturnType<typeof initAdminCover> | undefined;

  const syncCoverAltFromForm = () => {
    const altEl = $('cover-alt') as HTMLInputElement | null;
    if (altEl) state[activeLang].coverAlt = altEl.value.trim();
  };

  const writeCoverAltToForm = () => {
    const altEl = $('cover-alt') as HTMLInputElement | null;
    if (altEl) altEl.value = state[activeLang].coverAlt;
  };

  function isLangDirty(lang: Lang): boolean {
    readFormToState();
    return JSON.stringify(state[lang]) !== saved[lang];
  }

  function updateLangStatus() {
    readFormToState();
    LANGS.forEach((lang) => {
      const st = document.querySelector(`[data-lang-status="${lang}"]`);
      if (!st) return;
      const s = state[lang];
      if (hasContent(s)) {
        st.textContent = '✓';
      } else {
        st.textContent = 'gol';
      }
    });
  }

  function updateTabDots() {
    document.querySelectorAll('.seg button').forEach((btn) => {
      const lang = btn.getAttribute('data-lang') as Lang;
      btn.classList.toggle('dirty', isLangDirty(lang));
    });
    updateLangStatus();
    dirty = LANGS.some(isLangDirty);
  }

  function readFormToState() {
    const s = state[activeLang];
    syncCoverAltFromForm();
    state[activeLang] = {
      ...s,
      title: ($('title') as HTMLInputElement).value.trim(),
      slug: ($('slug') as HTMLInputElement).value.trim(),
      excerpt: ($('excerpt') as HTMLTextAreaElement).value.trim(),
      coverAlt: ($('cover-alt') as HTMLInputElement | null)?.value.trim() ?? s.coverAlt,
    };
  }

  function writeStateToForm() {
    const s = state[activeLang];
    ($('title') as HTMLInputElement).value = s.title;
    ($('slug') as HTMLInputElement).value = s.slug;
    ($('excerpt') as HTMLTextAreaElement).value = s.excerpt;
    writeCoverAltToForm();
    const delLang = $('btn-delete-lang');
    if (delLang) delLang.hidden = !(s.persisted || hasContent(s));
    updateTabDots();
    renderPreview();
  }

  function renderPreview() {
    const s = state[activeLang];
    const titleEl = $('preview-title');
    const bodyEl = $('preview-body');
  const coverWrap = $('preview-cover-wrap');
  const coverImg = $('preview-cover-img') as HTMLImageElement | null;
    if (titleEl) titleEl.textContent = s.title || 'Fără titlu';
    const hash = coverApi?.getCoverHash() ?? cfg.cover.hash;
    const altNow = ($('cover-alt') as HTMLInputElement | null)?.value.trim() || s.coverAlt;
    if (coverWrap && coverImg && hash && altNow) {
      coverWrap.hidden = false;
      coverImg.src = `/uploads/${cfg.postId}/cover-${hash}-1280.webp`;
      coverImg.alt = altNow;
    } else if (coverWrap) {
      coverWrap.hidden = true;
    }
    if (bodyEl) {
      bodyEl.innerHTML = s.html || '<p class="muted">Niciun conținut pentru această limbă.</p>';
    }
  }

  function showWarnings(list: string[]) {
    if (!warningsEl) return;
    if (!list.length) {
      warningsEl.hidden = true;
      warningsEl.innerHTML = '';
      return;
    }
    warningsEl.hidden = false;
    warningsEl.innerHTML = `<b>${list.length} observații</b><ul>${list.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}</ul>`;
  }

  function escapeHtml(s: string) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function setBusy(on: boolean) {
    busy = on;
    const btns = [
      'btn-draft',
      'btn-publish',
      'btn-draft-sticky',
      'btn-publish-sticky',
      'btn-unpublish',
      'btn-delete',
      'btn-delete-lang',
      'file',
    ];
    btns.forEach((id) => {
      const el = $(id) as HTMLButtonElement | HTMLInputElement | null;
      if (el) el.disabled = on;
    });
    document.querySelectorAll('.seg button').forEach((b) => {
      (b as HTMLButtonElement).disabled = on;
    });
    const spin = $('editor-spinner');
    if (spin) spin.hidden = !on;
  }

  async function saveTranslationLang(lang: Lang): Promise<{ ok: boolean; message?: string }> {
    const s = state[lang];
    if (!hasContent(s)) return { ok: true };
    if (!s.title || !s.excerpt) {
      return { ok: false, message: `${LANG_LABEL[lang]}: completați titlul și rezumatul.` };
    }
    const res = await fetch(cfg.urls.translation, {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lang: s.lang,
        title: s.title,
        excerpt: s.excerpt,
        slug: s.slug,
        html: s.html,
        sourceFilename: s.sourceFilename,
        coverAlt: s.coverAlt || null,
      }),
    });
    const { ok, data, message } = await (window as ObWindow).obApiResult(res);
    if (!ok) return { ok: false, message: `${LANG_LABEL[lang]}: ${message}` };
    if (data.slug) state[lang].slug = data.slug;
    state[lang].persisted = true;
    saved[lang] = JSON.stringify(state[lang]);
    return { ok: true };
  }

  async function saveAllTranslations(): Promise<boolean> {
    readFormToState();
    for (const lang of LANGS) {
      const s = state[lang];
      if (!hasContent(s)) continue;
      const r = await saveTranslationLang(lang);
      if (!r.ok) {
        window.showToast?.(r.message ?? 'Eroare la salvare.');
        return false;
      }
    }
    updateTabDots();
    return true;
  }

  async function patchPost(payload: Record<string, unknown>): Promise<boolean> {
    const res = await fetch(cfg.urls.posts, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: cfg.postId, ...payload }),
    });
    const { ok, message } = await (window as ObWindow).obApiResult(res);
    if (!ok) {
      window.showToast?.(message);
      return false;
    }
    return true;
  }

  document.querySelectorAll('.seg button').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (busy) return;
      readFormToState();
      activeLang = btn.getAttribute('data-lang') as Lang;
      document.querySelectorAll('.seg button').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', String(on));
      });
      writeStateToForm();
    });
  });

  ['title', 'excerpt'].forEach((id) => {
    $(id)?.addEventListener('input', () => {
      readFormToState();
      renderPreview();
      updateTabDots();
    });
  });
  $('slug')?.addEventListener('input', updateTabDots);

  writeStateToForm();

  if (!state.ro.coverAlt && cfg.initial.ro?.coverAlt) {
    state.ro.coverAlt = cfg.initial.ro.coverAlt;
  }
  coverApi = initAdminCover(
    {
      postId: cfg.postId,
      coverHash: cfg.cover.hash,
      focalX: cfg.cover.focalX,
      focalY: cfg.cover.focalY,
      coverUrl: cfg.cover.coverUrl,
      urls: { cover: cfg.urls.cover, posts: cfg.urls.posts },
    },
    () => renderPreview(),
  );
  if (state.ro.coverAlt) {
    coverApi.setCoverAlt(state.ro.coverAlt);
  }
  const focalHint = $('cover-focal-hint');
  const coverActions = $('cover-actions');
  if (cfg.cover.hash) {
    focalHint?.removeAttribute('hidden');
    coverActions?.removeAttribute('hidden');
  }
  $('cover-alt')?.addEventListener('input', () => {
    readFormToState();
    renderPreview();
    updateTabDots();
  });

  document.body.classList.add('has-savebar');

  const touchPrimary = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (touchPrimary) {
    document.querySelectorAll('.dz-desk').forEach((el) => el.setAttribute('hidden', ''));
    document.querySelectorAll('.dz-touch').forEach((el) => el.removeAttribute('hidden'));
  }

  const previewPanel = $('preview');
  const previewToggle = $('preview-toggle');
  const narrowPreview = window.matchMedia('(max-width: 1024px)').matches;
  function setPreviewOpen(open: boolean) {
    if (!previewPanel) return;
    previewPanel.classList.toggle('closed', !open);
    previewToggle?.setAttribute('aria-expanded', String(open));
  }
  previewToggle?.addEventListener('click', () => {
    const isClosed = previewPanel?.classList.contains('closed');
    setPreviewOpen(Boolean(isClosed));
  });
  if (touchPrimary || narrowPreview) {
    setPreviewOpen(false);
  }

  function openPreviewAfterUpload() {
    setPreviewOpen(true);
  }

  window.addEventListener('beforeunload', (e) => {
    readFormToState();
    if (LANGS.some(isLangDirty)) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  document.querySelectorAll('header a[href], main a.back[href]').forEach((a) => {
    a.addEventListener('click', async (e) => {
      readFormToState();
      if (!LANGS.some(isLangDirty)) return;
      const leave = await window.obConfirm?.(
        'Modificări nesalvate',
        'Aveți modificări nesalvate la acest articol. Părăsiți pagina fără să salvați?',
      );
      if (!leave) e.preventDefault();
    });
  });

  async function onSaveDraft() {
    if (busy) return;
    if (!coverApi?.validateCoverAlt()) return;
    setBusy(true);
    try {
      const okTr = await saveAllTranslations();
      if (!okTr) return;
      const date = ($('pub-date') as HTMLInputElement).value;
      const publishedAt = date ? new Date(`${date}T12:00:00`).toISOString() : null;
      const ok = await patchPost({
        category: ($('category') as HTMLSelectElement).value,
        status: 'draft',
        publishedAt,
      });
      if (ok) window.showToast?.('Ciorna a fost salvată.');
    } finally {
      setBusy(false);
    }
  }

  async function onPublish() {
    if (busy) return;
    if (!coverApi?.validateCoverAlt()) return;
    setBusy(true);
    try {
      const okTr = await saveAllTranslations();
      if (!okTr) return;
      const date = ($('pub-date') as HTMLInputElement).value;
      const publishedAt = date ? new Date(`${date}T12:00:00`).toISOString() : new Date().toISOString();
      const ok = await patchPost({
        category: ($('category') as HTMLSelectElement).value,
        status: 'published',
        publishedAt,
      });
      if (ok) {
        window.showToast?.('Articolul a fost publicat.');
        window.location.reload();
      }
    } finally {
      setBusy(false);
    }
  }

  $('btn-draft')?.addEventListener('click', onSaveDraft);
  $('btn-publish')?.addEventListener('click', onPublish);
  $('btn-draft-sticky')?.addEventListener('click', onSaveDraft);
  $('btn-publish-sticky')?.addEventListener('click', onPublish);

  $('btn-unpublish')?.addEventListener('click', async () => {
    if (busy) return;
    const ok = await window.obConfirm?.(
      'Retrageți articolul de pe site?',
      `„${cfg.articleLabel}” nu va mai fi vizibil public. Continuați?`,
    );
    if (!ok) return;
    setBusy(true);
    try {
      const okTr = await saveAllTranslations();
      if (!okTr) return;
      const done = await patchPost({ status: 'draft' });
      if (done) {
        window.showToast?.('Articolul a fost retras (ciornă).');
        window.location.reload();
      }
    } finally {
      setBusy(false);
    }
  });

  $('btn-delete')?.addEventListener('click', async () => {
    if (busy) return;
    const ok = await window.obConfirm?.(
      'Ștergeți articolul?',
      `„${cfg.articleLabel}” va fi șters definitiv, cu toate versiunile lingvistice.`,
      { danger: true },
    );
    if (!ok) return;
    setBusy(true);
    try {
      const res = await fetch(cfg.urls.posts, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: cfg.postId }),
      });
      const { ok: deleted, message } = await (window as ObWindow).obApiResult(res);
      if (!deleted) {
        window.showToast?.(message);
        return;
      }
      window.location.href = cfg.urls.articles;
    } finally {
      setBusy(false);
    }
  });

  $('btn-delete-lang')?.addEventListener('click', async () => {
    if (busy) return;
    const lang = activeLang;
    if (!state[lang].persisted) {
      state[lang] = blankTr(lang, null);
      writeStateToForm();
      return;
    }
    const ok = await window.obConfirm?.(
      `Ștergeți versiunea ${LANG_LABEL[lang]}?`,
      `Versiunea în limba ${LANG_LABEL[lang]} a articolului „${cfg.articleLabel}” va fi eliminată.`,
      { danger: true },
    );
    if (!ok) return;
    setBusy(true);
    try {
      const res = await fetch(`${cfg.urls.translation}?lang=${lang}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      const { ok: removed, message } = await (window as ObWindow).obApiResult(res);
      if (!removed) {
        window.showToast?.(message);
        return;
      }
      state[lang] = blankTr(lang, null);
      saved[lang] = JSON.stringify(state[lang]);
      writeStateToForm();
      window.showToast?.(`Versiunea ${LANG_LABEL[lang]} a fost ștearsă.`);
    } finally {
      setBusy(false);
    }
  });

  async function applyUpload(data: {
    title?: string;
    slug?: string;
    excerpt?: string;
    html?: string;
    filename?: string;
    detectedLang?: Lang;
    warnings?: string[];
    firstImageSrc?: string | null;
  }) {
    const lang =
      data.detectedLang && LANGS.includes(data.detectedLang) ? data.detectedLang : activeLang;
    if (lang !== activeLang) {
      readFormToState();
      activeLang = lang;
      document.querySelectorAll('.seg button').forEach((b) => {
        const on = b.getAttribute('data-lang') === lang;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', String(on));
      });
    }
    state[lang] = {
      ...state[lang],
      title: data.title || state[lang].title,
      slug: data.slug || state[lang].slug,
      excerpt: data.excerpt || state[lang].excerpt,
      html: data.html || state[lang].html,
      sourceFilename: data.filename ?? state[lang].sourceFilename,
    };
    if (data.firstImageSrc) setLastDocxImage(data.firstImageSrc);
    writeStateToForm();
    if (data.warnings?.length) showWarnings(data.warnings);
    updateTabDots();
  }

  async function handleFile(file: File, pendingByLang: Map<Lang, File>) {
    if (!file || !/\.docx$/i.test(file.name)) {
      window.showToast?.('Alegeți fișiere .docx.');
      return;
    }
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(cfg.urls.upload, {
      method: 'POST',
      credentials: 'same-origin',
      body: fd,
    });
    const { ok, data, message } = await (window as ObWindow).obApiResult(res);
    if (!ok) {
      window.showToast?.(message);
      return;
    }
    const lang =
      data.detectedLang && LANGS.includes(data.detectedLang) ? data.detectedLang : activeLang;
    if (pendingByLang.has(lang)) {
      const keep = await window.obConfirm?.(
        `Două fișiere pentru ${LANG_LABEL[lang]}`,
        `Există deja „${pendingByLang.get(lang)!.name}” pentru ${LANG_LABEL[lang]}. Înlocuiți cu „${file.name}”?`,
      );
      if (!keep) return;
    }
    pendingByLang.set(lang, file);
    await applyUpload(data);
    return { lang, name: file.name };
  }

  async function handleFiles(files: FileList | File[] | undefined) {
    if (!files?.length) return;
    if (busy) return;
    setBusy(true);
    const pending = new Map<Lang, File>();
    const lines: string[] = [];
    try {
      for (const file of Array.from(files)) {
        const row = await handleFile(file, pending);
        if (row) lines.push(`${LANG_LABEL[row.lang]}: ${row.name}`);
      }
      if (summaryEl && lines.length) {
        summaryEl.hidden = false;
        summaryEl.textContent = lines.join(' · ');
      }
      if (lines.length) {
        window.showToast?.('Documente convertite. Verificați previzualizarea.');
        openPreviewAfterUpload();
      }
    } finally {
      setBusy(false);
      if (fileInput) fileInput.value = '';
    }
  }

  fileInput?.addEventListener('change', (e) =>
    handleFiles((e.target as HTMLInputElement).files ?? undefined),
  );
  fileInput?.setAttribute('multiple', '');

  const dz = $('drop');
  if (!touchPrimary) {
    ['dragenter', 'dragover'].forEach((t) =>
      dz?.addEventListener(t, (e) => {
        e.preventDefault();
        dz.classList.add('over');
      }),
    );
    ['dragleave', 'drop'].forEach((t) =>
      dz?.addEventListener(t, (e) => {
        e.preventDefault();
        dz.classList.remove('over');
      }),
    );
    dz?.addEventListener('drop', (e) => handleFiles(e.dataTransfer?.files));
  }

  document.body.dataset.editorReady = '1';
}

export function initAdminEditor() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => runEditor(), { once: true });
  } else {
    runEditor();
  }
}

type ObWindow = Window &
  typeof globalThis & {
    obApiResult: (res: Response) => Promise<{ ok: boolean; data: Record<string, string>; message: string }>;
    showToast?: (msg: string) => void;
    obConfirm?: (
      title: string,
      body: string,
      opts?: { danger?: boolean; okLabel?: string },
    ) => Promise<boolean>;
  };

declare global {
  interface Window {
    obConfirm?: (
      title: string,
      body: string,
      opts?: { danger?: boolean; okLabel?: string },
    ) => Promise<boolean>;
  }
}