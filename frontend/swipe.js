import * as w from 'react';
import { scH, ad } from './runtime.js';
import { sc28Icon } from './base.js';
import { sc28ItemName, sc28ItemPhoto, sc28KnownCondition } from './item-preview.js';

/* Mobile discovery consumes the registered user's authoritative review history.
 * Local storage is read only to migrate existing browser decisions. */
const sc29SwipeCopy = {
  ru: {
    title: 'Находки',
    mode: 'Вид находок',
    swipe: 'Свайпы',
    grid: 'Сетка',
    filters: 'Поиск и категории',
    closeFilters: 'Закрыть поиск и категории',
    skip: 'Пропустить',
    want: 'Хочу',
    details: 'Подробнее',
    undo: 'Вернуть',
    hint: 'Влево — пропустить. Вправо — хочу.',
    empty: 'Всё просмотрено.',
    emptyText: 'Выбранные вещи ждут в «Хочу».',
    again: 'Посмотреть заново',
    retry: 'Попробовать снова',
    openGrid: 'Открыть сетку',
    saving: 'Сохраняем…',
    undoing: 'Возвращаем…',
    error: 'Выбор не сохранился. Попробуйте ещё раз.',
    undoError: 'Не удалось вернуть вещь. Попробуйте ещё раз.',
    skipped: 'Пропущено',
    reviewed: 'Уже просмотрено',
    saved: 'Добавлено в «Хочу»',
    restored: 'Вещь возвращена',
    cardHelp: 'Свайп вправо — хочу, влево — пропустить. Нажатие открывает вещь.',
    unavailable: 'Эта вещь больше недоступна.',
  },
  en: {
    title: 'Discover',
    mode: 'Discovery view',
    swipe: 'Swipe',
    grid: 'Grid',
    filters: 'Search and categories',
    closeFilters: 'Close search and categories',
    skip: 'Skip',
    want: 'Want',
    details: 'Details',
    undo: 'Undo',
    hint: 'Swipe left to skip. Right to want.',
    empty: 'You’re all caught up.',
    emptyText: 'Your picks are waiting in Want.',
    again: 'Look through again',
    retry: 'Try again',
    openGrid: 'Open grid',
    saving: 'Saving…',
    undoing: 'Restoring…',
    error: 'Your choice could not be saved. Try again.',
    undoError: 'Could not bring this item back. Try again.',
    skipped: 'Skipped',
    reviewed: 'Already reviewed',
    saved: 'Added to Want',
    restored: 'Item brought back',
    cardHelp: 'Swipe right to want, left to skip. Tap to open the item.',
    unavailable: 'This item is no longer available.',
  },
  cnr: {
    title: 'Istraži',
    mode: 'Prikaz stvari',
    swipe: 'Prevuci',
    grid: 'Mreža',
    filters: 'Pretraga i kategorije',
    closeFilters: 'Zatvori pretragu i kategorije',
    skip: 'Preskoči',
    want: 'Želim',
    details: 'Detalji',
    undo: 'Vrati',
    hint: 'Lijevo preskoči. Desno dodaj u Želim.',
    empty: 'Sve si pregledao/la.',
    emptyText: 'Tvoj izbor te čeka u „Želim“.',
    again: 'Pogledaj ponovo',
    retry: 'Pokušaj ponovo',
    openGrid: 'Otvori mrežu',
    saving: 'Čuvamo…',
    undoing: 'Vraćamo…',
    error: 'Izbor nije sačuvan. Pokušaj ponovo.',
    undoError: 'Stvar nije vraćena. Pokušaj ponovo.',
    skipped: 'Preskočeno',
    reviewed: 'Već pregledano',
    saved: 'Dodato u „Želim“',
    restored: 'Stvar je vraćena',
    cardHelp: 'Prevuci desno za Želim, lijevo za preskakanje. Dodir otvara stvar.',
    unavailable: 'Ova stvar više nije dostupna.',
  },
  tr: {
    title: 'Keşfet',
    mode: 'Görünüm',
    swipe: 'Kaydır',
    grid: 'Izgara',
    filters: 'Arama ve kategoriler',
    closeFilters: 'Arama ve kategorileri kapat',
    skip: 'Geç',
    want: 'İstiyorum',
    details: 'Detaylar',
    undo: 'Geri al',
    hint: 'Geçmek için sola, istemek için sağa.',
    empty: 'Hepsine baktın.',
    emptyText: 'Seçtiklerin İstekler’de seni bekliyor.',
    again: 'Tekrar göz at',
    retry: 'Tekrar dene',
    openGrid: 'Izgarayı aç',
    saving: 'Kaydediliyor…',
    undoing: 'Geri getiriliyor…',
    error: 'Seçimin kaydedilemedi. Tekrar dene.',
    undoError: 'Eşya geri getirilemedi. Tekrar dene.',
    skipped: 'Geçildi',
    reviewed: 'Daha önce incelendi',
    saved: 'İsteklere eklendi',
    restored: 'Eşya geri getirildi',
    cardHelp: 'İstemek için sağa, geçmek için sola kaydır. Açmak için dokun.',
    unavailable: 'Bu eşya artık kullanılamıyor.',
  },
};
function sc29SwipeText(language) {
  return sc29SwipeCopy[language] || sc29SwipeCopy.en;
}
function sc29HasWish(wishes, id) {
  return wishes instanceof Set ? wishes.has(id) : Array.isArray(wishes) && wishes.includes(id);
}
function sc29ReviewResult(value) {
  return value && Array.isArray(value.reviews) && Array.isArray(value.wishes) ? value : null;
}
function sc29ResumeReview(value) {
  if (
    !value ||
    typeof value.itemId !== 'string' ||
    !value.itemId ||
    !['like', 'skip'].includes(value.decision) ||
    typeof value.nonce !== 'string' ||
    !value.nonce ||
    value.nonce.length > 160
  )
    return null;
  return { itemId: value.itemId, decision: value.decision, nonce: value.nonce };
}
function sc29NormalizeReviews(value) {
  if (!Array.isArray(value)) return [];
  const ids = new Set(),
    result = [];
  for (const row of value) {
    if (
      !row ||
      typeof row.itemId !== 'string' ||
      !row.itemId ||
      !['skip', 'like'].includes(row.decision) ||
      ids.has(row.itemId)
    )
      continue;
    ids.add(row.itemId);
    result.push({
      itemId: row.itemId,
      decision: row.decision,
      beforeWanted: row.beforeWanted === true,
      changedWish: row.decision === 'like' && row.beforeWanted !== true && row.changedWish === true,
      ...(typeof row.reviewId === 'string' ? { reviewId: row.reviewId } : {}),
      ...(typeof row.resumeNonce === 'string' && row.resumeNonce && row.resumeNonce.length <= 160
        ? { resumeNonce: row.resumeNonce }
        : {}),
    });
  }
  return result;
}
function sc29ReadReviews(key) {
  try {
    return sc29NormalizeReviews(JSON.parse(localStorage.getItem(key) || '[]'));
  } catch {
    return [];
  }
}
function sc29ReviewQueue(items, wishes, reviews, restoredId) {
  const seen = new Set(reviews.map((row) => row.itemId));
  const queue = items.filter(
    (item) =>
      !item.deletedAt &&
      !item.swappedAt &&
      !item.scReserved &&
      !seen.has(item.id) &&
      (!sc29HasWish(wishes, item.id) || item.id === restoredId),
  );
  if (restoredId) {
    const index = queue.findIndex((item) => item.id === restoredId);
    if (index > 0) queue.unshift(queue.splice(index, 1)[0]);
  }
  return queue;
}
function sc29GestureDecision(dx, dy, width = 320) {
  const threshold = Math.max(55, Math.min(80, width * 0.21));
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || Math.abs(dx) < threshold || Math.abs(dx) < Math.abs(dy) * 1.2)
    return null;
  return dx > 0 ? 'like' : 'skip';
}
function sc29UsePhone() {
  const [phone, setPhone] = w.useState(
    () => typeof matchMedia === 'function' && matchMedia('(max-width:650px)').matches,
  );
  w.useEffect(() => {
    const mq = matchMedia('(max-width:650px)'),
      change = () => setPhone(mq.matches);
    change();
    mq.addEventListener?.('change', change);
    return () => mq.removeEventListener?.('change', change);
  }, []);
  return phone;
}
function sc29ReadMobileView(registered = true) {
  const fallback = registered ? 'swipe' : 'grid';
  try {
    const stored = localStorage.getItem('swapcircle_v29_mobile_view');
    return stored === 'grid' || stored === 'swipe' ? stored : fallback;
  } catch {
    return fallback;
  }
}
function sc29SaveMobileView(mode) {
  try {
    localStorage.setItem('swapcircle_v29_mobile_view', mode);
  } catch {}
}
function sc29UndoIcon() {
  return scH(
    'svg',
    { viewBox: '0 0 24 24', width: 19, height: 19, fill: 'currentColor', 'aria-hidden': true },
    scH('path', {
      d: 'M8.7 3.4a1.5 1.5 0 0 0-2.1 0L.9 9.1a1.5 1.5 0 0 0 0 2.1l5.7 5.7a1.5 1.5 0 0 0 2.1-2.1L5.6 11.7H15a4.5 4.5 0 0 1 0 9h-1a1.5 1.5 0 0 0 0 3h1a7.5 7.5 0 0 0 0-15H5.6l3.1-3.2a1.5 1.5 0 0 0 0-2.1Z',
    }),
  );
}
function sc29MobileDiscoverHead({ language, mode, onMode, filtersOpen, onFilters, hasFilters }) {
  const q = sc29SwipeText(language);
  return scH(
    'header',
    { className: 'sc29-discover-head' },
    scH('h1', null, q.title),
    scH(
      'div',
      { className: 'sc29-discover-toolbar' },
      scH(
        'div',
        { className: 'sc29-view-switch', role: 'group', 'aria-label': q.mode },
        ...['swipe', 'grid'].map((value) =>
          scH(
            'button',
            { key: value, type: 'button', 'aria-pressed': mode === value, onClick: () => onMode(value) },
            q[value],
          ),
        ),
      ),
      scH(
        'button',
        {
          type: 'button',
          className: 'sc29-filter-toggle',
          'aria-label': filtersOpen ? q.closeFilters : q.filters,
          'aria-expanded': filtersOpen,
          onClick: onFilters,
        },
        scH(sc28Icon, { name: filtersOpen ? 'close' : 'search', size: 22 }),
        hasFilters && scH('span', { className: 'sc29-filter-dot', 'aria-hidden': true }),
      ),
    ),
  );
}
function sc29SwipeDeck({
  language = 'ru',
  items = [],
  wishes,
  onBeforeDecision,
  onReviewAction,
  reviews: history = [],
  registered = false,
  onOpen,
  onGrid,
  deckKey = 'default',
  filterKey = '',
  busy = false,
  resumeDecision,
  onResumeHandled,
}) {
  const q = sc29SwipeText(language),
    storageKey = 'swapcircle_v29_review:' + deckKey;
  const reviews = history;
  const legacy = w.useMemo(() => registered ? sc29ReadReviews(storageKey) : [], [storageKey, registered]);
  const [migratedKey, setMigratedKey] = w.useState(null),
    [migrationFailed, setMigrationFailed] = w.useState(false),
    [drag, setDrag] = w.useState({ x: 0, y: 0 }),
    [flight, setFlight] = w.useState(null),
    [held, setHeld] = w.useState(null),
    [pending, setPending] = w.useState(false),
    [error, setError] = w.useState(''),
    [status, setStatus] = w.useState(''),
    [restoredId, setRestoredId] = w.useState(null);
  const pointer = w.useRef(null),
    inFlight = w.useRef(false),
    alive = w.useRef(true),
    suppressClick = w.useRef(0),
    cardRef = w.useRef(null),
    latest = w.useRef(null),
    previousFilter = w.useRef(filterKey),
    resumeAttempts = w.useRef(new Set()),
    resumeNotified = w.useRef(new Set()),
    resumeOwners = w.useRef(new Map());
  const queue = sc29ReviewQueue(items, wishes, reviews, restoredId),
    item = queue[0] || null,
    shown = held?.filterKey === filterKey ? held.item : item;
  const migrationNeeded = registered && legacy.length > 0 && migratedKey !== storageKey;
  const last = reviews.at(-1),
    canUndo = !!last && items.some((i) => i.id === last.itemId && !i.scReserved && !i.deletedAt && !i.swappedAt),
    disabled = busy || pending || migrationNeeded;
  latest.current = {
    item,
    items,
    wishes,
    filterKey,
    onBeforeDecision,
    onReviewAction,
    reviews,
    registered,
    migrationNeeded,
    storageKey,
    q,
    resume: sc29ResumeReview(resumeDecision),
    onResumeHandled,
  };
  w.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      pointer.current = null;
    };
  }, []);
  w.useLayoutEffect(() => {
    setRestoredId(null);
    setError('');
    setStatus('');
    setMigrationFailed(false);
  }, [storageKey]);
  const migrate = async () => {
    const context = latest.current;
    if (inFlight.current || busy || !context.migrationNeeded || !context.registered) return;
    inFlight.current = true;
    setPending(true);
    try {
      if (!sc29ReviewResult(await context.onReviewAction({ type: 'swipeImport', reviews: legacy }))) throw Error('migration');
      try { localStorage.removeItem(context.storageKey); } catch {}
      if (alive.current && latest.current.storageKey === context.storageKey) {
        setMigratedKey(context.storageKey);
        setMigrationFailed(false);
      }
    } catch {
      if (alive.current && latest.current.storageKey === context.storageKey) setMigrationFailed(true);
    } finally {
      inFlight.current = false;
      if (alive.current) setPending(false);
    }
  };
  w.useEffect(() => {
    if (migrationNeeded && !migrationFailed && !pending && !busy) void migrate();
  }, [storageKey, migrationNeeded, migrationFailed, pending, busy]);
  w.useEffect(() => {
    if (previousFilter.current === filterKey) return;
    previousFilter.current = filterKey;
    pointer.current = null;
    setDrag({ x: 0, y: 0 });
    setHeld(null);
    setFlight(null);
    setRestoredId(null);
    setError('');
    setStatus('');
  }, [filterKey]);
  const permission = async (intent) => {
    if (
      typeof latest.current.onBeforeDecision !== 'function' ||
      (await latest.current.onBeforeDecision(intent)) !== true
    )
      return false;
    await new Promise((resolve) => requestAnimationFrame(resolve));
    return true;
  };
  const resetDrag = () => {
    pointer.current = null;
    if (alive.current) setDrag({ x: 0, y: 0 });
  };
  const acknowledgeResume = (resume, key) => {
    if (!resume || !alive.current) return;
    const token = key + '\n' + resume.nonce;
    if (resumeNotified.current.has(token)) return;
    try {
      latest.current.onResumeHandled?.(resume.nonce);
      resumeNotified.current.add(token);
    } catch {
      /* A failed parent transition must never repeat the committed choice. */
    }
  };
  async function decide(decision, requestedResume = null) {
    let current = latest.current;
    const candidate = requestedResume ? current.items.find((row) => row.id === requestedResume.itemId) : current.item,
      intentFilter = current.filterKey,
      intentScope = current.storageKey;
    const resume = requestedResume || (current.resume?.itemId === candidate?.id ? current.resume : null);
    if (inFlight.current || busy || current.migrationNeeded || !['like', 'skip'].includes(decision)) return false;
    if (!candidate) {
      if (alive.current) setError(current.q.unavailable);
      return false;
    }
    if (resume) {
      const owner = resumeOwners.current.get(resume.nonce);
      if (owner && owner !== intentScope) return false;
      resumeOwners.current.set(resume.nonce, intentScope);
      resumeAttempts.current.add(intentScope + '\n' + resume.nonce);
    }
    inFlight.current = true;
    setPending(true);
    setError('');
    setStatus('');
    setHeld({ item: candidate, filterKey: current.filterKey });
    resetDrag();
    try {
      if (!(await permission({ itemId: candidate.id, decision }))) return false;
      current = latest.current;
      if ((resume && current.storageKey !== intentScope) || !current.registered || current.migrationNeeded) return false;
      const existing = current.reviews.find(row => row.itemId === candidate.id);
      if (existing) {
        if (alive.current && latest.current.storageKey === current.storageKey) setStatus(current.q.reviewed);
        acknowledgeResume(resume, current.storageKey);
        return true;
      }
      if (!current.items.some((i) => i.id === candidate.id && !i.scReserved && !i.deletedAt && !i.swappedAt)) {
        if (alive.current) setError(current.q.unavailable);
        return false;
      }
      if (resume && alive.current && current.filterKey === intentFilter) setRestoredId(candidate.id);
      const committed = sc29ReviewResult(await current.onReviewAction({
        type: 'swipe', itemId: candidate.id, decision, ...(resume ? { nonce: resume.nonce } : {}),
      }));
      const actual = committed?.reviews.find(row => row.itemId === candidate.id);
      if (!actual) {
        if (alive.current && latest.current.storageKey === current.storageKey) setError(current.q.error);
        return false;
      }
      if (
        alive.current &&
        latest.current.storageKey === current.storageKey &&
        latest.current.filterKey === intentFilter
      ) {
        setRestoredId(null);
        const confirmedChoice = actual.decision === decision &&
          (decision !== 'like' || committed.wishes.includes(candidate.id));
        if (confirmedChoice) {
          setFlight(decision);
          setStatus(decision === 'like' ? current.q.saved : current.q.skipped);
          const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (!reduced) await new Promise((resolve) => setTimeout(resolve, 220));
        } else {
          setStatus(current.q.reviewed);
        }
      }
      acknowledgeResume(resume, current.storageKey);
      return true;
    } catch {
      if (alive.current && latest.current.storageKey === current.storageKey) setError(current.q.error);
      return false;
    } finally {
      inFlight.current = false;
      if (alive.current) {
        setPending(false);
        setFlight(null);
        setHeld(null);
        setDrag({ x: 0, y: 0 });
      }
    }
  }
  // A native provider can reload the page. Re-enter the same guarded decision path
  // once; a receipt on the review prevents a repeated write after a remount.
  // Failed writes stay on the original card and can be retried with its buttons.
  w.useEffect(() => {
    const resume = latest.current.resume;
    if (!resume || busy || inFlight.current || migrationNeeded) return;
    const owner = resumeOwners.current.get(resume.nonce);
    if (owner && owner !== latest.current.storageKey) return;
    const token = latest.current.storageKey + '\n' + resume.nonce;
    if (resumeAttempts.current.has(token)) return;
    resumeAttempts.current.add(token);
    decide(resume.decision, resume);
  }, [resumeDecision?.nonce, resumeDecision?.itemId, resumeDecision?.decision, storageKey, busy, pending, migrationNeeded]);
  async function undo() {
    const entry = latest.current.reviews.at(-1);
    let current = latest.current;
    if (inFlight.current || busy || !entry) return;
    if (!current.items.some((i) => i.id === entry.itemId && !i.scReserved && !i.deletedAt && !i.swappedAt)) {
      setError(current.q.unavailable);
      return;
    }
    inFlight.current = true;
    setPending(true);
    setError('');
    setStatus('');
    resetDrag();
    try {
      if (!(await permission({ itemId: entry.itemId, decision: 'undo' }))) return;
      current = latest.current;
      if (!current.registered || !current.reviews.some((row) => row.reviewId === entry.reviewId)) {
        if (alive.current) setError(current.q.unavailable);
        return;
      }
      const result = sc29ReviewResult(await current.onReviewAction({ type: 'swipeUndo', itemId: entry.itemId, reviewId: entry.reviewId }));
      if (!result || result.reviews.some(row => row.itemId === entry.itemId)) {
        if (alive.current && latest.current.storageKey === current.storageKey) setError(current.q.undoError);
        return;
      }
      if (alive.current && latest.current.storageKey === current.storageKey) {
        setRestoredId(entry.itemId);
        setStatus(current.q.restored);
      }
    } catch {
      if (alive.current && latest.current.storageKey === current.storageKey) setError(current.q.undoError);
    } finally {
      inFlight.current = false;
      if (alive.current) setPending(false);
    }
  }
  async function restart() {
    if (inFlight.current || busy) return;
    inFlight.current = true;
    setPending(true);
    try {
      if (!(await permission({ decision: 'restart' }))) return;
      const current = latest.current;
      const visible = new Set(current.items.map(item => item.id));
      const result = current.registered && sc29ReviewResult(await current.onReviewAction({ type: 'swipeReset', itemIds: [...visible] }));
      if (!result || result.reviews.some(row => visible.has(row.itemId))) {
        if (alive.current) setError(current.q.error);
        return;
      }
      if (alive.current) {
        setRestoredId(null);
        setError('');
        setStatus('');
        resetDrag();
      }
    } catch {
      if (alive.current) setError(latest.current.q.error);
    } finally {
      inFlight.current = false;
      if (alive.current) setPending(false);
    }
  }
  function down(event) {
    if (disabled || inFlight.current || event.button !== 0 || !event.isPrimary) return;
    pointer.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      width: event.currentTarget.clientWidth,
      lock: null,
    };
  }
  function move(event) {
    const p = pointer.current;
    if (!p || p.id !== event.pointerId) return;
    const dx = event.clientX - p.x,
      dy = event.clientY - p.y;
    if (!p.lock && Math.max(Math.abs(dx), Math.abs(dy)) > 10) {
      p.lock = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'horizontal' : 'vertical';
      if (p.lock === 'horizontal') {
        event.currentTarget.setPointerCapture?.(event.pointerId);
        suppressClick.current = Date.now() + 500;
      }
    }
    if (p.lock !== 'horizontal') return;
    if (event.cancelable) event.preventDefault();
    setDrag({ x: dx, y: Math.max(-22, Math.min(22, dy * 0.15)) });
  }
  function up(event) {
    const p = pointer.current;
    if (!p || p.id !== event.pointerId) return;
    pointer.current = null;
    if (p.lock === 'horizontal') {
      suppressClick.current = Date.now() + 500;
      const decision = sc29GestureDecision(event.clientX - p.x, event.clientY - p.y, p.width);
      if (decision) {
        decide(decision);
        return;
      }
    }
    setDrag({ x: 0, y: 0 });
  }
  function cancel() {
    if (pointer.current?.lock === 'horizontal') suppressClick.current = Date.now() + 500;
    resetDrag();
  }
  function open() {
    if (disabled || Date.now() < suppressClick.current || !shown) return;
    onOpen(shown.id);
  }
  const transform = flight
    ? 'translateX(' + (flight === 'like' ? '115%' : '-115%') + ') rotate(' + (flight === 'like' ? 12 : -12) + 'deg)'
    : 'translate(' + drag.x + 'px,' + drag.y + 'px) rotate(' + Math.max(-9, Math.min(9, drag.x * 0.035)) + 'deg)';
  return scH(
    'section',
    { className: 'sc29-swipe-deck', 'aria-label': q.swipe, 'aria-busy': pending },
    migrationNeeded
      ? scH('div', { className: 'sc29-swipe-empty' },
          scH('p', { role: 'status' }, migrationFailed ? q.error : q.saving),
          migrationFailed && scH('button', { type: 'button', className: 'sc28-button', disabled: busy || pending, onClick: migrate }, q.retry))
      : shown
      ? scH(
          w.Fragment,
          null,
          scH(
            'div',
            { className: 'sc29-swipe-stack' },
            queue.length > 1 && scH('div', { className: 'sc29-swipe-back', 'aria-hidden': true }),
            scH(
              'article',
              {
                className: 'sc29-swipe-card' + (flight ? ' is-flying' : ''),
                style: { transform, transition: pointer.current?.lock === 'horizontal' ? 'none' : undefined },
              },
              scH(
                'button',
                {
                  type: 'button',
                  ref: cardRef,
                  className: 'sc29-swipe-photo',
                  onPointerDown: down,
                  onPointerMove: move,
                  onPointerUp: up,
                  onPointerCancel: cancel,
                  onLostPointerCapture: cancel,
                  onDragStart: (event) => event.preventDefault(),
                  onClick: open,
                  onKeyDown: (event) => {
                    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                      event.preventDefault();
                      if (!event.repeat) decide(event.key === 'ArrowRight' ? 'like' : 'skip');
                    }
                  },
                  'aria-label': sc28ItemName(shown) + '. ' + q.cardHelp,
                  disabled,
                },
                scH(sc28ItemPhoto, { item: shown, alt: shown.title, priority: true }),
                Math.abs(drag.x) > 26 &&
                  scH(
                    'span',
                    { className: 'sc29-swipe-intent' + (drag.x > 0 ? ' is-like' : ''), 'aria-hidden': true },
                    drag.x > 0 ? q.want : q.skip,
                  ),
              ),
              scH(
                'div',
                { className: 'sc29-swipe-caption' },
                scH(
                  'div',
                  null,
                  scH('h2', null, sc28ItemName(shown)),
                  scH(
                    'p',
                    null,
                    sc28KnownCondition(shown, language) || ad[language]?.categories[shown.category] || shown.category,
                  ),
                ),
                scH(
                  'button',
                  { type: 'button', className: 'sc29-swipe-details', disabled, onClick: () => onOpen(shown.id) },
                  q.details,
                ),
              ),
            ),
          ),
          scH(
            'div',
            { className: 'sc29-swipe-actions' },
            scH(
              'button',
              { type: 'button', className: 'sc29-swipe-skip', disabled, onClick: () => decide('skip') },
              scH(sc28Icon, { name: 'close', size: 23 }),
              q.skip,
            ),
            scH(
              'button',
              { type: 'button', className: 'sc29-swipe-want', disabled, onClick: () => decide('like') },
              scH(sc28Icon, { name: 'heart', size: 23 }),
              pending && !flight ? q.saving : q.want,
            ),
          ),
          scH('p', { className: 'sc29-swipe-hint' }, q.hint),
        )
      : scH(
          'div',
          { className: 'sc29-swipe-empty' },
          scH(
            'span',
            { className: 'sc29-swipe-done', 'aria-hidden': true },
            scH(sc28Icon, { name: 'check', size: 38 }),
          ),
          scH('h2', null, q.empty),
          scH('p', null, q.emptyText),
          scH('button', { type: 'button', className: 'sc28-button', onClick: onGrid }, q.openGrid),
          reviews.length > 0 &&
            scH('button', { type: 'button', className: 'sc28-text-button', onClick: restart, disabled }, q.again),
        ),
    scH(
      'button',
      { type: 'button', className: 'sc29-swipe-undo', disabled: disabled || !canUndo, onClick: undo },
      scH(sc29UndoIcon, {}),
      q.undo,
    ),
    error && scH('p', { className: 'sc29-swipe-error', role: 'alert' }, error),
    scH('p', { className: 'sc28-sr', role: 'status', 'aria-live': 'polite' }, status),
  );
}

export {
  sc29UsePhone,
  sc29ReadMobileView,
  sc29ResumeReview,
  sc29SaveMobileView,
  sc29MobileDiscoverHead,
  sc29SwipeDeck,
};
