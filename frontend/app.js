import * as w from 'react';
import * as y from 'react-dom/client';
import { exchangeEngine as sc8 } from '../server/engine.js';
import { Dd, sc8T, sc7Route, ld, cd, sc7Proposals, sc26RouteForItems, sc7Norm, ad, sc26Sort, scH } from './runtime.js';
import { sc29Fetch } from './identity.js';
import { confirmCreatedListing, isDraftSubmissionId } from './submission.js';
import { confirmedReviewOutcome, reviewState } from './review-outcome.js';
import { sc28ShellCopy, sc28Header, sc28Navigation, sc28Icon, sc28Help } from './base.js';
import { sc28ItemForm } from './form.js';
import { sc28Detail, sc28Catalog } from './catalog.js';
import { sc29GuestProfile, sc28Profile, sc28Settings } from './account.js';
import { sc28PendingExchange, sc28Swaps, sc28NeedsAction } from './exchange.js';
import { sc29Auth } from './auth.js';

/* Identity-aware application and authoritative state adapter. */
const sc28StorageKey = window.__SC28_STORAGE_KEY__ || 'swapcircle-v29';
const sc29PendingKey = sc28StorageKey + ':pending-auth';
function sc28InitialLanguage() {
  try {
    const stored = localStorage.getItem(Dd);
    if (['ru', 'cnr', 'en', 'tr'].includes(stored)) return stored;
  } catch {}
  return 'en';
}
function sc29AuthReturnRoute(route) {
  return route?.form ? { tab: route.tab, detail: null, form: null, parent: false } : route;
}
function sc29ReadPending() {
  try {
    const p = JSON.parse(sessionStorage.getItem(sc29PendingKey) || 'null'),
      age = Date.now() - p?.createdAt;
    if (
      p &&
      Number.isFinite(age) &&
      age >= 0 &&
      age < 30 * 60 * 1000 &&
      p.route &&
      ['all', 'liked', 'match', 'my', 'profile', 'settings'].includes(p.route.tab)
    )
      return {
        ...p,
        route: sc29AuthReturnRoute(p.route),
        query: typeof p.query === 'string' ? p.query : '',
        category: typeof p.category === 'string' ? p.category : '',
      };
  } catch {}
  return null;
}
function sc29RememberPending(p) {
  try {
    sessionStorage.setItem(sc29PendingKey, JSON.stringify(p));
  } catch {}
}
function sc29ClearPending() {
  try {
    sessionStorage.removeItem(sc29PendingKey);
  } catch {}
}
function sc28UseRoom(initialState, language, onMessage) {
  const [state, setState] = w.useState(initialState);
  const stateRef = w.useRef(state),
    busyRef = w.useRef(false),
    [busy, setBusy] = w.useState(false),
    [offline, setOffline] = w.useState(false);
  stateRef.current = state;
  const current = () => stateRef.current.room;
  const currentProfile = () => (stateRef.current.viewer?.registered ? stateRef.current.viewer.profile : null);
  const registered = () => stateRef.current.viewer?.registered === true;
  const commitRemote = (result) => {
    const next = {
      ...stateRef.current,
      ...(result.room ? { room: result.room } : {}),
      ...(result.viewer ? { viewer: result.viewer } : {}),
      ...(result.version !== undefined ? { version: result.version } : {}),
    };
    stateRef.current = next;
    setState(next);
  };
  const refresh = async () => {
    const result = await sc29Fetch('/api/state');
    commitRemote(result);
    setOffline(false);
    return result;
  };
  const report = (error) => {
    const q = sc8T(language);
    onMessage(
      error?.code === 'meeting'
        ? q.invalidMeeting
        : ['stale', 'unavailable', 'stage'].includes(error?.code)
          ? q.stale
          : sc28ShellCopy[language].failure,
      { error: true },
    );
  };
  const mutate = async (command, reconcile) => {
    if (!registered() || busyRef.current) return null;
    if (offline) {
      onMessage(sc28ShellCopy[language].offline, { error: true });
      return null;
    }
    busyRef.current = true;
    setBusy(true);
    const participantId = current().activeParticipantId;
    try {
      const result = await sc29Fetch('/api/action', command);
      commitRemote(result);
      setOffline(false);
      return result;
    } catch (error) {
      let refreshed;
      try {
        refreshed = await refresh();
      } catch {
        setOffline(true);
      }
      if (refreshed && reconcile?.(refreshed, participantId)) return refreshed;
      if (refreshed && error?.code !== 'submission_conflict') {
        try {
          const confirmed = await confirmCreatedListing(command, refreshed, participantId,
            retry => sc29Fetch('/api/action', retry));
          if (confirmed) {
            commitRemote(confirmed);
            return confirmed;
          }
        } catch (retryError) { error = retryError; }
      }
      if (error?.code === 'submission_conflict' && command.type === 'create') throw error;
      report(error);
      return null;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };
  const action = async command => Boolean(await mutate(command));
  const reviewAction = async command => {
    const participantId = current().activeParticipantId;
    const result = await mutate(command, (fresh, actor) => confirmedReviewOutcome(command, fresh, actor));
    return reviewState(result, participantId);
  };
  const profileSave = async (values) => {
    if (!registered()) return false;
    try {
      commitRemote(await sc29Fetch('/api/profile', values));
      return true;
    } catch (error) {
      report(error);
      return false;
    }
  };
  w.useEffect(() => {
    let stopped = false,
      polling = false;
    const poll = async () => {
      if (stopped || polling || busyRef.current) return;
      polling = true;
      const requested = stateRef.current.version;
      try {
        const result = await sc29Fetch('/api/state?version=' + encodeURIComponent(requested || ''));
        if (stopped) return;
        if (stateRef.current.version === requested) commitRemote(result);
        setOffline(false);
      } catch {
        if (!stopped) setOffline(true);
      } finally {
        polling = false;
      }
    };
    const timer = setInterval(poll, 4000);
    window.addEventListener('focus', poll);
    return () => {
      stopped = true;
      clearInterval(timer);
      window.removeEventListener('focus', poll);
    };
  }, []);
  return {
    room: state.room,
    profile: currentProfile(),
    viewer: state.viewer,
    registered: registered(),
    isRegistered: registered,
    busy,
    offline,
    action,
    reviewAction,
    current,
    profileSave,
    refresh,
    commitRemote,
  };
}
function sc28App({ initialState }) {
  const initialPending = w.useRef(sc29ReadPending());
  const [language, setLanguage] = w.useState(sc28InitialLanguage),
    [route, setRoute] = w.useState(() => initialPending.current?.route || sc7Route()),
    [query, setQuery] = w.useState(() => initialPending.current?.query || ''),
    [category, setCategory] = w.useState(() => initialPending.current?.category || ''),
    [help, setHelp] = w.useState(false),
    [toast, setToast] = w.useState(null),
    [initialCycleId, setInitialCycleId] = w.useState(null),
    [requestedItemId, setRequestedItemId] = w.useState(null),
    [resumeDecision, setResumeDecision] = w.useState(null);
  const [authIntent, setAuthIntent] = w.useState(() =>
      location.hash === '#login' || initialPending.current?.authIntent === 'login' ? 'login' : 'signup',
    ),
    [authOpen, setAuthOpen] = w.useState(() => ['#login', '#signup'].includes(location.hash));
  const authOpenRef = w.useRef(authOpen),
    authWait = w.useRef(null),
    authOrigin = w.useRef(sc29AuthReturnRoute(initialPending.current?.route || sc7Route())),
    pendingIntent = w.useRef(initialPending.current?.intent || null),
    redirectPending = w.useRef(initialPending.current),
    completingAuth = w.useRef(null),
    routeRef = w.useRef(route),
    scrolls = w.useRef({}),
    mainRef = w.useRef(null),
    toastTimer = w.useRef(null);
  authOpenRef.current = authOpen;
  const q = sc28ShellCopy[language];
  const message = (text, options = {}) => {
    clearTimeout(toastTimer.current);
    setToast({ text, ...options });
    toastTimer.current = setTimeout(() => setToast(null), options.action ? 10000 : options.error ? 8000 : 4000);
  };
  const data = sc28UseRoom(initialState, language, message),
    { room, busy, offline, action, profile, registered } = data,
    uid = registered ? room.activeParticipantId : 'guest';
  const participants = w.useMemo(() => room.participants.map((p) => ld(p, language)), [room.participants, language]);
  const person = participants.find((p) => p.id === uid) || null;
  const items = w.useMemo(() => {
    const locked = sc8.lock(room);
    return room.items.map((item) => ({ ...cd(item, language), scReserved: locked.has(item.id) }));
  }, [room.items, room.swapRecords, language]);
  const available = w.useMemo(() => sc8.available(room).map((item) => cd(item, language)), [room, language]);
  const own = registered ? items.filter((item) => item.ownerId === uid && !item.deletedAt) : [],
    ownAvailable = own.filter((item) => !item.swappedAt && !item.scReserved);
  const wishes = new Set(registered ? room.wishesByOwner[uid] || [] : []),
    proposals = w.useMemo(
      () => (registered ? sc7Proposals(room).filter((c) => sc8.people(c).includes(uid)) : []),
      [room, uid, registered],
    );
  const actionCount = proposals.filter((c) => sc8.people(c).includes(uid) && sc28NeedsAction(c, uid)).length;
  const historyItems = registered
    ? room.swapRecords
        .filter((c) => !sc8.ACTIVE.has(c.status) && sc8.people(c).includes(uid))
        .sort((x, y) => (y.finishedAt || 0) - (x.finishedAt || 0))
    : [];
  const invalidRoute = sc26RouteForItems(route, items, uid) !== route;
  const chosen = route.detail ? items.find((item) => item.id === route.detail && !item.deletedAt) : null,
    editing = route.form && route.form !== 'new' ? items.find((item) => item.id === route.form) : null;
  const wantedItems = registered
    ? items.filter((item) => wishes.has(item.id) && item.ownerId !== uid && !item.deletedAt && !item.swappedAt)
    : [];
  const foreign = available.filter((item) => !registered || item.ownerId !== uid);
  const displayed = w.useMemo(() => {
    let list = route.tab === 'my' ? own : route.tab === 'liked' ? wantedItems : foreign;
    if (route.tab === 'all') {
      if (category) list = list.filter((item) => item.category === category);
      const search = sc7Norm(query.trim());
      if (search)
        list = list.filter((item) =>
          [item.title, item.description, ad[language].categories[item.category]].some((value) =>
            sc7Norm(value).includes(search),
          ),
        );
    }
    return sc26Sort(list, 'featured', language);
  }, [items, available, route.tab, category, query, language, room.wishesByOwner, uid, registered]);
  const routeHash = (next) => {
    const suffix = next.detail
      ? '/item/' + encodeURIComponent(next.detail)
      : next.form
        ? '/' + (next.form === 'new' ? 'new' : 'edit/' + encodeURIComponent(next.form))
        : '';
    return next.tab === 'all' && !suffix ? '' : '#' + next.tab + suffix;
  };
  const applyRoute = (requested) => {
    const next = sc26RouteForItems(requested, items, uid);
    routeRef.current = next;
    setRoute(next);
  };
  const writeRoute = (requested, replace = false) => {
    const previous = routeRef.current,
      next = sc26RouteForItems(requested, items, uid);
    scrolls.current[previous.tab] = window.scrollY;
    try {
      history[replace ? 'replaceState' : 'pushState'](
        { ...history.state, swapcircle: next },
        '',
        location.pathname + location.search + routeHash(next),
      );
    } catch {}
    applyRoute(next);
    requestAnimationFrame(() => {
      window.scrollTo({
        top: next.detail || next.form || next.tab !== previous.tab ? 0 : scrolls.current[next.tab] || 0,
        behavior: 'instant',
      });
      mainRef.current?.focus({ preventScroll: true });
    });
  };
  const rememberAuth = (intent) =>
    sc29RememberPending({
      createdAt: Date.now(),
      route: authOrigin.current,
      query,
      category,
      intent: pendingIntent.current,
      authIntent: intent,
    });
  const openAuth = (intent = 'signup') => {
    if (!authOpenRef.current) authOrigin.current = sc29AuthReturnRoute(routeRef.current);
    setAuthIntent(intent);
    setAuthOpen(true);
    authOpenRef.current = true;
    rememberAuth(intent);
    try {
      history.replaceState(
        { ...history.state, sc29Auth: true },
        '',
        location.pathname + location.search + '#' + intent,
      );
    } catch {}
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const ensureRegistered = (intent) => {
    if (data.isRegistered()) return Promise.resolve(true);
    if (authWait.current) return authWait.current.promise;
    pendingIntent.current = intent ? { ...intent, nonce: intent.nonce || crypto.randomUUID() } : null;
    let resolve;
    const promise = new Promise((done) => {
      resolve = done;
    });
    authWait.current = { promise, resolve };
    openAuth('signup');
    return promise;
  };
  const closeAuth = () => {
    setAuthOpen(false);
    authOpenRef.current = false;
    authWait.current?.resolve(false);
    authWait.current = null;
    pendingIntent.current = null;
    redirectPending.current = null;
    sc29ClearPending();
    writeRoute(authOrigin.current, true);
  };
  const navigate = (tab) => {
    if (tab === routeRef.current.tab && !routeRef.current.detail && !routeRef.current.form) return;
    setInitialCycleId(null);
    setRequestedItemId(null);
    writeRoute({ tab, detail: null, form: null, parent: false });
  };
  const closeDetail = () => {
    const previous = routeRef.current;
    if (previous.parent && history.state?.swapcircle?.parent) {
      history.back();
      return;
    }
    writeRoute({ tab: previous.tab, detail: null, form: null, parent: false }, true);
  };
  const openDetail = (id) => writeRoute({ tab: route.tab, detail: id, form: null, parent: true });
  const openAdd = async () => {
    if (!(await ensureRegistered({ type: 'add' }))) return;
    writeRoute({ tab: routeRef.current.tab, detail: null, form: 'new', parent: true }, !!routeRef.current.detail);
  };
  const openEdit = async (item) => {
    if (!(await ensureRegistered({ type: 'edit', itemId: item.id }))) return;
    if (item.scReserved || item.swappedAt || item.ownerId !== data.current().activeParticipantId) return;
    setRequestedItemId(null);
    writeRoute({ tab: routeRef.current.tab, detail: null, form: item.id, parent: true }, !!routeRef.current.detail);
  };
  const setWish = async (id, value) => {
    if (!(await ensureRegistered({ type: 'wish', itemId: id, value }))) return false;
    return action({ type: 'wish', itemId: id, value });
  };
  const toggleWish = async (id) => {
    if (!(await ensureRegistered({ type: 'wish', itemId: id, value: true }))) return null;
    const live = data.current(),
      on = !(live.wishesByOwner[live.activeParticipantId] || []).includes(id),
      ok = await setWish(id, on);
    if (ok) message(on ? q.saved : q.removed, on ? { label: q.see, action: () => navigate('liked') } : {});
    return ok;
  };
  const startExchange = async (id) => {
    if (!(await ensureRegistered({ type: 'exchange', itemId: id || null }))) return null;
    let live = data.current();
    if (
      id &&
      !(live.wishesByOwner[live.activeParticipantId] || []).includes(id) &&
      !(await action({ type: 'wish', itemId: id, value: true }))
    )
      return false;
    live = data.current();
    const matches = sc7Proposals(live).filter((c) => sc8.people(c).includes(live.activeParticipantId));
    const match = id
      ? matches.find((c) => c.steps.some((s) => s.toParticipantId === live.activeParticipantId && s.itemGivenId === id))
      : matches[0];
    setInitialCycleId(match?.id || null);
    setRequestedItemId(id && !match ? id : null);
    writeRoute({ tab: 'match', detail: null, form: null, parent: false });
    return true;
  };
  const saveItem = async (values) => {
    if (!(await ensureRegistered({ type: 'add' }))) return false;
    const live = data.current(),
      edit = editing;
    if (edit && edit.ownerId !== live.activeParticipantId) return false;
    if (!edit && !isDraftSubmissionId(values.submissionId)) return false;
    const id = edit?.id || values.submissionId;
    const { submissionId, ...listing } = values;
    const item = {
      ...listing,
      id,
      code: edit?.code || 'ITM-' + id.slice(-6),
      ownerId: live.activeParticipantId,
      imageUrls: values.imageUrls,
      description: values.description || '',
    };
    const ok = await action(edit ? { type: 'edit', itemId: id, item } : { type: 'create', item });
    if (ok) {
      message(edit ? q.updated : q.published);
      if (!edit && ['liked', 'match'].includes(route.tab)) {
        const fresh = data.current(),
          matches = sc7Proposals(fresh).filter((c) => sc8.people(c).includes(fresh.activeParticipantId)),
          match = requestedItemId
            ? matches.find((c) =>
                c.steps.some(
                  (s) => s.toParticipantId === fresh.activeParticipantId && s.itemGivenId === requestedItemId,
                ),
              )
            : matches[0];
        setInitialCycleId(match?.id || null);
        if (match) setRequestedItemId(null);
        writeRoute({ tab: 'match', detail: null, form: null, parent: false }, true);
      } else {
        setRequestedItemId(null);
        writeRoute({ tab: 'my', detail: null, form: null, parent: false }, true);
      }
    }
    return ok;
  };
  const deleteItem = async (id) => {
    if (!(await ensureRegistered({ type: 'edit', itemId: id })) || !(await action({ type: 'delete', itemId: id })))
      return false;
    writeRoute({ tab: 'my', detail: null, form: null, parent: false }, true);
    message(q.deleted, {
      label: q.undo,
      action: async () => {
        if (await action({ type: 'restore', itemId: id })) message(q.restored);
      },
    });
    return true;
  };
  const signOutHref = '/signout-with-chatgpt?return_to=' + encodeURIComponent(location.pathname);
  const auth = {
    mode: 'sites',
    session: data.viewer,
    signOutHref,
    signInHref: '/signin-with-chatgpt?return_to=' + encodeURIComponent(location.pathname + '#' + authIntent),
    onIntentChange: (intent) => {
      setAuthIntent(intent);
      rememberAuth(intent);
    },
    createProfile: async (values) => {
      const result = await sc29Fetch('/api/auth/profile', { name: values.name });
      if (result.room) data.commitRemote(result);
      else await data.refresh();
      return result;
    },
  };
  const resumeIntent = async (intent) => {
    if (!intent) return;
    if (intent.type === 'wish') await setWish(intent.itemId, intent.value !== false);
    else if (intent.type === 'exchange') await startExchange(intent.itemId);
    else if (intent.type === 'add') await openAdd();
    else if (intent.type === 'edit') {
      const item = data.current().items.find((row) => row.id === intent.itemId);
      if (item) await openEdit(item);
    } else if (
      intent.type === 'swipe' &&
      ['like', 'skip'].includes(intent.decision) &&
      typeof intent.itemId === 'string'
    )
      setResumeDecision({
        itemId: intent.itemId,
        decision: intent.decision,
        nonce: intent.nonce || crypto.randomUUID(),
      });
  };
  const finishAuth = () => {
    if (completingAuth.current) return completingAuth.current;
    const run = (async () => {
      await data.refresh();
      if (!data.isRegistered()) return false;
      setAuthOpen(false);
      authOpenRef.current = false;
      writeRoute(authOrigin.current, true);
      sc29ClearPending();
      const waiting = authWait.current;
      authWait.current = null;
      const intent = pendingIntent.current;
      pendingIntent.current = null;
      redirectPending.current = null;
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      if (waiting) waiting.resolve(true);
      else await resumeIntent(intent);
      return true;
    })();
    completingAuth.current = run;
    return run.finally(() => {
      if (completingAuth.current === run) completingAuth.current = null;
    });
  };
  w.useEffect(() => {
    document.documentElement.lang = language === 'cnr' ? 'sr-Latn-ME' : language;
    try {
      localStorage.setItem(Dd, language);
    } catch {}
  }, [language]);
  w.useEffect(() => {
    const pop = () => {
      if (['#login', '#signup'].includes(location.hash)) {
        if (!authOpenRef.current) authOrigin.current = routeRef.current;
        setAuthIntent(location.hash === '#login' ? 'login' : 'signup');
        setAuthOpen(true);
        authOpenRef.current = true;
        return;
      }
      if (authOpenRef.current) {
        setAuthOpen(false);
        authOpenRef.current = false;
        authWait.current?.resolve(false);
        authWait.current = null;
        pendingIntent.current = null;
        sc29ClearPending();
      }
      const next = sc7Route();
      applyRoute(next);
      requestAnimationFrame(() => {
        window.scrollTo({ top: next.detail || next.form ? 0 : scrolls.current[next.tab] || 0, behavior: 'instant' });
        mainRef.current?.focus({ preventScroll: true });
      });
    };
    window.addEventListener('popstate', pop);
    window.addEventListener('hashchange', pop);
    return () => {
      window.removeEventListener('popstate', pop);
      window.removeEventListener('hashchange', pop);
    };
  }, [items, uid]);
  w.useEffect(() => {
    if (authOpen) return;
    const next = sc26RouteForItems(route, items, uid);
    if (next !== route) writeRoute(next, true);
  }, [route, items, uid, authOpen]);
  w.useEffect(() => {
    if (route.form && !registered && !authOpen) {
      const requested = route.form;
      writeRoute(sc29AuthReturnRoute(route), true);
      if (requested === 'new') void openAdd();
      else {
        const item = items.find((row) => row.id === requested);
        if (item) void openEdit(item);
      }
    }
  }, [route.form, registered, authOpen]);
  w.useEffect(() => {
    if (registered && !authWait.current && (redirectPending.current || authOpen))
      void finishAuth().catch(() => message(q.failure, { error: true }));
  }, [registered, authOpen]);
  w.useEffect(
    () => () => {
      clearTimeout(toastTimer.current);
      authWait.current?.resolve(false);
    },
    [],
  );
  const formOpen = !!route.form && !invalidRoute && registered,
    focused = !!route.detail || formOpen || route.tab === 'match';
  let content;
  if (formOpen)
    content = scH(sc28ItemForm, {
      key: uid + ':' + route.form,
      language,
      participantId: uid,
      editingItem: editing,
      onBack: closeDetail,
      onSave: saveItem,
      busy: busy || offline,
    });
  else if (chosen)
    content = scH(sc28Detail, {
      key: chosen.id,
      language,
      item: chosen,
      person: participants.find((p) => p.id === chosen.ownerId),
      own: registered && chosen.ownerId === uid,
      liked: wishes.has(chosen.id),
      busy: busy || offline,
      onBack: closeDetail,
      onWish: toggleWish,
      onExchange: startExchange,
      onEdit: openEdit,
      onDelete: deleteItem,
      onAdd: openAdd,
    });
  else if (!registered && ['profile', 'my', 'liked', 'match'].includes(route.tab))
    content = scH(sc29GuestProfile, {
      language,
      onRegister: () => openAuth('signup'),
      onLogin: () => openAuth('login'),
      onBrowse: () => navigate('all'),
    });
  else if (
    route.tab === 'match' &&
    requestedItemId &&
    !proposals.some((c) => c.steps.some((step) => step.toParticipantId === uid && step.itemGivenId === requestedItemId))
  )
    content = scH(sc28PendingExchange, {
      language,
      item: items.find((item) => item.id === requestedItemId),
      owned: ownAvailable.length,
      otherCount: proposals.length,
      onAdd: openAdd,
      onBrowse: () => navigate('all'),
      onOthers: () => setRequestedItemId(null),
    });
  else if (route.tab === 'match')
    content = scH(sc28Swaps, {
      language,
      proposals,
      historyItems,
      participants,
      items,
      activeParticipantId: uid,
      onAction: action,
      onBrowse: () => navigate('all'),
      onAdd: openAdd,
      owned: ownAvailable.length,
      wanted: wantedItems.length,
      busy,
      offline,
      initialCycleId,
    });
  else if (route.tab === 'profile')
    content = scH(sc28Profile, {
      language,
      person,
      profile,
      onSave: data.profileSave,
      onSettings: () => navigate('settings'),
      onNavigate: navigate,
      guest: false,
      onRegister: () => openAuth('signup'),
    });
  else if (route.tab === 'settings')
    content = scH(sc28Settings, {
      language,
      onLanguage: setLanguage,
      onNavigate: navigate,
      profile,
      person,
      guest: !registered,
      registered,
      authenticated: data.viewer?.authenticated === true,
      onRegister: () => openAuth('signup'),
      signOutHref,
    });
  else
    content = scH(sc28Catalog, {
      language,
      tab: route.tab,
      items: displayed,
      allItems: foreign,
      participants,
      activeParticipantId: uid,
      wishes,
      query,
      onQuery: setQuery,
      category,
      onCategory: setCategory,
      onOpen: openDetail,
      onWish: toggleWish,
      reviews: registered ? room.swipeHistory || [] : [],
      onReviewAction: data.reviewAction,
      registered,
      onBeforeDecision: (intent) => ensureRegistered({ ...intent, type: 'swipe' }),
      deckKey: sc28StorageKey + ':' + room.id + ':' + (registered ? uid : 'guest'),
      resumeDecision: registered ? resumeDecision : null,
      onResumeHandled: (nonce) => setResumeDecision((value) => (value?.nonce === nonce ? null : value)),
      busy: busy || offline,
      onAdd: openAdd,
      onBrowse: () => navigate('all'),
      onExchange: () => startExchange(),
      matchCount: proposals.length,
      ownedCount: ownAvailable.length,
      onHelp: () => setHelp(true),
    });
  const viewKey = route.form ? 'form:' + route.form : route.detail ? 'detail:' + route.detail : route.tab;
  return scH(
    w.Fragment,
    null,
    scH(
      'div',
      { hidden: authOpen, 'aria-hidden': authOpen || undefined },
      scH(
        'a',
        {
          className: 'sc28-skip',
          href: '#sc28-main',
          onClick: (event) => {
            event.preventDefault();
            mainRef.current?.focus();
          },
        },
        q.skip,
      ),
      !formOpen &&
        scH(sc28Header, {
          language,
          tab: route.tab,
          onNavigate: navigate,
          onAdd: openAdd,
          person: registered ? person : null,
          profile,
          matchCount: actionCount,
          focused,
          registered,
          onRegister: () => openAuth('signup'),
          onLogin: () => openAuth('login'),
        }),
      scH(
        'main',
        { className: 'sc28-main' + (formOpen ? ' sc28-main-form' : ''), id: 'sc28-main', ref: mainRef, tabIndex: -1 },
        offline && route.tab !== 'match' && scH('p', { role: 'alert', className: 'sc28-offline' }, q.offline),
        scH('div', { className: 'sc28-route', key: viewKey }, content),
      ),
      !formOpen &&
        scH(sc28Navigation, {
          language,
          tab: route.tab,
          onNavigate: navigate,
          matchCount: actionCount,
          mobile: true,
        }),
      !authOpen &&
        toast &&
        scH(
          'aside',
          { className: 'sc28-toast', role: toast.error ? 'alert' : 'status', 'data-error': toast.error || undefined },
          scH(sc28Icon, { name: toast.error ? 'help' : 'check', size: 20 }),
          scH('p', null, toast.text),
          toast.action &&
            scH(
              'button',
              {
                type: 'button',
                onClick: () => {
                  const run = toast.action;
                  setToast(null);
                  run();
                },
              },
              toast.label,
            ),
          scH(
            'button',
            { type: 'button', className: 'sc28-toast-close', 'aria-label': q.close, onClick: () => setToast(null) },
            scH(sc28Icon, { name: 'close', size: 16 }),
          ),
        ),
      help && scH(sc28Help, { language, onClose: () => setHelp(false), onBrowse: () => navigate('all') }),
    ),
    authOpen &&
      scH(sc29Auth, {
        language,
        onLanguage: setLanguage,
        initialIntent: authIntent,
        auth,
        onCancel: closeAuth,
        onComplete: finishAuth,
      }),
  );
}
async function sc28Boot() {
  const root = y.createRoot(document.getElementById('root'));
  try {
    const initialState = await sc29Fetch('/api/state');
    root.render(scH(sc28App, { initialState }));
  } catch {
    const language = sc28InitialLanguage(),
      retry = { en: 'Try again', ru: 'Попробовать снова', cnr: 'Pokušaj ponovo', tr: 'Tekrar dene' }[language];
    root.render(
      scH(
        'main',
        { className: 'sc28-main' },
        scH('h1', null, sc8T(language).disconnected),
        scH('button', { className: 'sc28-button', onClick: () => location.reload() }, retry),
      ),
    );
  }
}

export { sc28App, sc28Boot };
