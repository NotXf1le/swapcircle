import * as w from 'react';
import { scH } from './runtime.js';
import { sc28Icon, sc28HeroArt } from './base.js';

// Sites owns authentication. This screen collects the separate swap profile.
const sc28AuthCopy = {
  ru: {
    login: 'Войти',
    signup: 'Регистрация',
    mode: 'Вход или регистрация',
    headline: 'Давайте',
    flourish: 'меняться.',
    welcome: 'С возвращением.',
    profileTitle: 'Как вас зовут?',
    profileIntro: 'Это имя увидят участники обмена.',
    name: 'Имя',
    create: 'Создать профиль',
    back: 'Назад',
    browse: 'К находкам',
    language: 'Язык',
    busy: 'Подождите…',
    creating: 'Создаём профиль…',
    invalidName: 'Введите имя.',
    network: 'Нет связи. Проверьте подключение и попробуйте ещё раз.',
    error: 'Не получилось. Попробуйте ещё раз.',
    openError: 'Профиль сохранён, но открыть приложение не удалось. Попробуйте ещё раз.',
    savedTitle: 'Всё готово.',
    savedIntro: 'Теперь можно выбирать вещи и договариваться об обмене.',
    openApp: 'Перейти к находкам',
    provider: 'Продолжить с ChatGPT',
    switchAccount: 'Сменить аккаунт',
    nativeSignup: 'Войдите через ChatGPT, затем создайте профиль для обменов.',
    nativeLogin: 'Войдите через ChatGPT, чтобы открыть свой профиль.',
    providerUnavailable: 'Вход сейчас недоступен. Попробуйте позже.',
    nameLimit: 'Имя должно быть не длиннее 60 символов.',
  },
  en: {
    login: 'Log in',
    signup: 'Sign up',
    mode: 'Log in or sign up',
    headline: 'Let’s',
    flourish: 'swap.',
    welcome: 'Welcome back.',
    profileTitle: 'What should we call you?',
    profileIntro: 'Other people will see this name when you swap.',
    name: 'Name',
    create: 'Create profile',
    back: 'Back',
    browse: 'Back to finds',
    language: 'Language',
    busy: 'One moment…',
    creating: 'Creating your profile…',
    invalidName: 'Enter your name.',
    network: 'No connection. Check your connection and try again.',
    error: 'That did not work. Please try again.',
    openError: 'Your profile was saved, but the app could not open. Please try again.',
    savedTitle: 'You’re all set.',
    savedIntro: 'You can now choose items and arrange a swap.',
    openApp: 'Explore finds',
    provider: 'Continue with ChatGPT',
    switchAccount: 'Switch account',
    nativeSignup: 'Sign in with ChatGPT, then create your swap profile.',
    nativeLogin: 'Sign in with ChatGPT to open your profile.',
    providerUnavailable: 'Sign-in is unavailable right now. Please try later.',
    nameLimit: 'Keep your name within 60 characters.',
  },
  cnr: {
    login: 'Prijava',
    signup: 'Registracija',
    mode: 'Prijava ili registracija',
    headline: 'Hajde da',
    flourish: 'razmijenimo.',
    welcome: 'Dobro došli nazad.',
    profileTitle: 'Kako da vas zovemo?',
    profileIntro: 'Ovo ime će vidjeti učesnici razmjene.',
    name: 'Ime',
    create: 'Napravi profil',
    back: 'Nazad',
    browse: 'Na ponudu',
    language: 'Jezik',
    busy: 'Samo trenutak…',
    creating: 'Pravimo profil…',
    invalidName: 'Unesite ime.',
    network: 'Nema veze. Provjerite vezu i pokušajte ponovo.',
    error: 'Nije uspjelo. Pokušajte ponovo.',
    openError: 'Profil je sačuvan, ali aplikacija nije otvorena. Pokušajte ponovo.',
    savedTitle: 'Sve je spremno.',
    savedIntro: 'Sada možete birati stvari i dogovarati razmjenu.',
    openApp: 'Pogledaj ponudu',
    provider: 'Nastavi uz ChatGPT',
    switchAccount: 'Promijeni nalog',
    nativeSignup: 'Prijavite se preko ChatGPT-a, pa napravite profil za razmjenu.',
    nativeLogin: 'Prijavite se preko ChatGPT-a da otvorite svoj profil.',
    providerUnavailable: 'Prijava trenutno nije dostupna. Pokušajte kasnije.',
    nameLimit: 'Ime može imati najviše 60 znakova.',
  },
  tr: {
    login: 'Giriş yap',
    signup: 'Kayıt ol',
    mode: 'Giriş veya kayıt',
    headline: 'Haydi',
    flourish: 'takas yapalım.',
    welcome: 'Tekrar hoş geldin.',
    profileTitle: 'Sana nasıl hitap edelim?',
    profileIntro: 'Takas yaptığın kişiler bu adı görecek.',
    name: 'Ad',
    create: 'Profil oluştur',
    back: 'Geri',
    browse: 'Eşyalara dön',
    language: 'Dil',
    busy: 'Bir dakika…',
    creating: 'Profil oluşturuluyor…',
    invalidName: 'Adını gir.',
    network: 'Bağlantı yok. Bağlantını kontrol edip tekrar dene.',
    error: 'İşlem başarısız. Tekrar dene.',
    openError: 'Profil kaydedildi ancak uygulama açılamadı. Tekrar dene.',
    savedTitle: 'Her şey hazır.',
    savedIntro: 'Artık eşya seçip takas ayarlayabilirsin.',
    openApp: 'Eşyaları keşfet',
    provider: 'ChatGPT ile devam et',
    switchAccount: 'Hesap değiştir',
    nativeSignup: 'ChatGPT ile giriş yap, ardından takas profilini oluştur.',
    nativeLogin: 'Profilini açmak için ChatGPT ile giriş yap.',
    providerUnavailable: 'Giriş şu anda kullanılamıyor. Daha sonra dene.',
    nameLimit: 'Adın en fazla 60 karakter olabilir.',
  },
};
const sc29AuthLanguages = [
  ['ru', 'RU'],
  ['en', 'EN'],
  ['cnr', 'ME'],
  ['tr', 'TR'],
];
function sc29AuthProviderHref(value) {
  return typeof value === 'string' && /^\/signin-with-chatgpt(?:\?|$)/.test(value) ? value : null;
}
function sc29AuthSignOutHref(value) {
  return typeof value === 'string' && /^\/signout-with-chatgpt(?:\?|$)/.test(value) ? value : null;
}
function sc29AuthError(failure, language) {
  const q = sc28AuthCopy[language] || sc28AuthCopy.en,
    code = String(failure?.code || 'error').toLowerCase();
  if (['name', 'invalid_name', 'invalid'].includes(code)) return { message: q.invalidName, field: 'name' };
  if (code === 'name_limit') return { message: q.nameLimit, field: 'name' };
  if (['offline', 'network', 'timeout'].includes(code)) return { message: q.network };
  if (code === 'open') return { message: q.openError };
  return { message: q.error };
}
function sc29Auth({ language = 'en', onLanguage, initialIntent = 'signup', auth, onCancel, onComplete }) {
  const q = sc28AuthCopy[language] || sc28AuthCopy.en,
    authenticated = auth?.session?.authenticated === true,
    providerHref = sc29AuthProviderHref(auth?.signInHref),
    signOutHref = sc29AuthSignOutHref(auth?.signOutHref);
  const [intent, setIntent] = w.useState(initialIntent === 'login' ? 'login' : 'signup');
  const [name, setName] = w.useState(() => String(auth?.session?.name || ''));
  const [failure, setFailure] = w.useState(null),
    [busy, setBusy] = w.useState(false),
    [saved, setSaved] = w.useState(false);
  const nameRef = w.useRef(null),
    headingRef = w.useRef(null),
    alive = w.useRef(true),
    inFlight = w.useRef(false),
    completion = w.useRef(null),
    uid = w.useId();
  const stage = authenticated ? 'profile' : 'provider',
    error = failure ? sc29AuthError(failure, language) : null;
  w.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  w.useEffect(() => {
    document.documentElement.lang = language === 'cnr' ? 'sr-Latn-ME' : language;
  }, [language]);
  w.useLayoutEffect(() => {
    (saved || stage === 'provider' ? headingRef : nameRef).current?.focus({ preventScroll: true });
  }, [stage, saved]);
  function back() {
    if (!inFlight.current) onCancel?.();
  }
  function switchIntent(next) {
    if (inFlight.current) return;
    setIntent(next);
    auth?.onIntentChange?.(next);
    setFailure(null);
  }
  async function finish(result) {
    completion.current = result ?? {};
    setSaved(true);
    try {
      if (typeof onComplete !== 'function' || (await onComplete(completion.current)) === false) throw new Error('open');
    } catch {
      throw Object.assign(new Error('open'), { code: 'open' });
    }
  }
  function submit(event) {
    event.preventDefault();
    if (inFlight.current) return;
    if (!completion.current) {
      if (!authenticated || typeof auth?.createProfile !== 'function') return;
      if (!name.trim() || name.trim().length > 60) {
        setFailure({ code: !name.trim() ? 'name' : 'name_limit' });
        nameRef.current?.focus();
        return;
      }
    }
    inFlight.current = true;
    setBusy(true);
    setFailure(null);
    void (async () => {
      try {
        if (completion.current) {
          await finish(completion.current);
          return;
        }
        const result = await auth.createProfile({ name: name.trim() });
        if (result === false) throw new Error('profile');
        if (alive.current) await finish({ ...result, sites: true });
      } catch (reason) {
        if (alive.current) {
          setFailure(reason || { code: 'error' });
          if (sc29AuthError(reason, language).field) nameRef.current?.focus();
        }
      } finally {
        inFlight.current = false;
        if (alive.current) setBusy(false);
      }
    })();
  }
  const submitText = saved ? q.openApp : busy ? q.creating : q.create,
    disabled = busy || (!saved && !name.trim());
  return scH(
    'main',
    {
      className: 'sc29-auth',
      'data-auth-mode': 'sites',
      'data-auth-step': saved ? 'complete' : stage,
      'data-auth-intent': intent,
    },
    scH(
      'header',
      { className: 'sc29-auth-header' },
      scH(
        'div',
        { className: 'sc28-brand' },
        scH(sc28Icon, { name: 'swap', size: 34 }),
        scH('span', null, 'SwapCircle'),
      ),
      scH(
        'select',
        {
          'aria-label': q.language,
          value: language,
          disabled: busy,
          onChange: (event) => onLanguage?.(event.target.value),
        },
        ...sc29AuthLanguages.map(([value, label]) => scH('option', { key: value, value }, label)),
      ),
    ),
    scH(
      'div',
      { className: 'sc29-auth-layout' },
      scH(
        'section',
        { className: 'sc29-auth-content', 'aria-labelledby': uid + '-title' },
        !saved &&
          (stage === 'provider'
            ? scH(
                'div',
                { className: 'sc29-auth-modes', role: 'group', 'aria-label': q.mode },
                ...['login', 'signup'].map((value) =>
                  scH(
                    'button',
                    {
                      key: value,
                      type: 'button',
                      'aria-pressed': intent === value,
                      disabled: busy,
                      onClick: () => switchIntent(value),
                    },
                    q[value],
                  ),
                ),
              )
            : scH(
                'button',
                { type: 'button', className: 'sc28-text-button sc29-auth-back', disabled: busy, onClick: back },
                scH(sc28Icon, { name: 'arrowLeft', size: 19 }),
                q.back,
              )),
        scH(
          stage === 'provider' && !saved ? 'div' : 'form',
          {
            className: 'sc29-auth-form',
            key: saved ? 'complete' : stage,
            onSubmit: stage === 'provider' ? undefined : submit,
            noValidate: stage === 'provider' ? undefined : true,
            'aria-busy': busy,
          },
          scH(
            'div',
            { className: 'sc29-auth-heading' },
            scH(
              'h1',
              { id: uid + '-title', ref: headingRef, tabIndex: -1 },
              saved
                ? q.savedTitle
                : stage === 'provider'
                  ? intent === 'signup'
                    ? scH(w.Fragment, null, q.headline + ' ', scH('em', null, q.flourish))
                    : q.welcome
                  : q.profileTitle,
            ),
            scH(
              'p',
              null,
              saved
                ? q.savedIntro
                : stage === 'provider'
                  ? intent === 'signup'
                    ? q.nativeSignup
                    : q.nativeLogin
                  : q.profileIntro,
            ),
          ),
          !saved &&
            stage === 'profile' &&
            scH(
              'div',
              { className: 'sc29-auth-field' },
              scH('label', { htmlFor: uid + '-name' }, q.name),
              scH('input', {
                id: uid + '-name',
                ref: nameRef,
                type: 'text',
                name: 'name',
                required: true,
                maxLength: 60,
                value: name,
                autoComplete: 'name',
                enterKeyHint: 'go',
                disabled: busy,
                'aria-invalid': error?.field === 'name' || undefined,
                'aria-describedby': error?.field === 'name' ? uid + '-error' : undefined,
                onChange: (event) => {
                  setName(event.target.value);
                  setFailure(null);
                },
              }),
            ),
          error &&
            scH(
              'div',
              { className: 'sc29-auth-error' },
              scH('p', { id: uid + '-error', role: 'alert' }, error.message),
            ),
          stage === 'provider' && !saved
            ? providerHref
              ? scH(
                  'a',
                  {
                    className: 'sc28-button sc29-auth-submit',
                    href: providerHref,
                    target: '_top',
                    onClick: () => auth?.onIntentChange?.(intent),
                  },
                  q.provider,
                  scH(sc28Icon, { name: 'arrowRight', size: 20 }),
                )
              : scH('p', { className: 'sc29-auth-error', role: 'alert' }, q.providerUnavailable)
            : scH('button', { type: 'submit', className: 'sc28-button sc29-auth-submit', disabled }, submitText),
          scH('p', { className: 'sc28-sr', role: 'status', 'aria-live': 'polite' }, busy ? q.busy : ''),
        ),
        !saved &&
          !busy &&
          authenticated &&
          signOutHref &&
          scH(
            'a',
            { className: 'sc28-text-button sc29-auth-cancel', href: signOutHref, target: '_top' },
            q.switchAccount,
          ),
        !saved &&
          onCancel &&
          scH(
            'button',
            { type: 'button', className: 'sc28-text-button sc29-auth-cancel', disabled: busy, onClick: back },
            scH(sc28Icon, { name: 'arrowLeft', size: 19 }),
            q.browse,
          ),
      ),
      scH('div', { className: 'sc29-auth-art', 'aria-hidden': true }, scH(sc28HeroArt, {})),
    ),
  );
}
export { sc29Auth };
