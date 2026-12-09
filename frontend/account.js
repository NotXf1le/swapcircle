import * as w from 'react';
import { scH } from './runtime.js';
import { sc28Icon } from './base.js';

/* SwapCircle v29 — guest entry, identity and session settings. */
const sc28AccountCopy = {
  ru: {
    profile: 'Профиль',
    settings: 'Настройки',
    back: 'К находкам',
    backProfile: 'В профиль',
    edit: 'Изменить имя',
    name: 'Имя',
    city: 'Город',
    optional: 'необязательно',
    save: 'Сохранить',
    saving: 'Сохраняем…',
    cancel: 'Отмена',
    nameError: 'Укажите ваше имя.',
    saveError: 'Не удалось сохранить. Попробуйте ещё раз.',
    welcome: 'Как к вам обращаться?',
    continue: 'Продолжить',
    skip: 'Пока пропустить',
    language: 'Язык',
    account: 'Ваш профиль',
    unnamed: 'Имя ещё не указано',
    addName: 'Указать имя',
    localTitle: 'На этом устройстве',
    localText: 'Имя, вещи и обмены сохраняются в этом браузере.',
    logout: 'Выйти',
    loggingOut: 'Выходим…',
    remoteTitle: 'Подключённый профиль',
    remoteText: 'Вы вошли в сообщество SwapCircle.',
    logoutError: 'Не удалось выйти. Попробуйте ещё раз.',
    saved: 'Сохранено',
  },
  en: {
    profile: 'Profile',
    settings: 'Settings',
    back: 'Back to finds',
    backProfile: 'Back to profile',
    edit: 'Edit name',
    name: 'Name',
    city: 'City',
    optional: 'optional',
    save: 'Save',
    saving: 'Saving…',
    cancel: 'Cancel',
    nameError: 'Enter your name.',
    saveError: 'Could not save. Please try again.',
    welcome: 'What should we call you?',
    continue: 'Continue',
    skip: 'Skip for now',
    language: 'Language',
    account: 'Your profile',
    unnamed: 'No name yet',
    addName: 'Add your name',
    localTitle: 'On this device',
    localText: 'Your name, items and swaps are saved in this browser.',
    logout: 'Sign out',
    loggingOut: 'Signing out…',
    remoteTitle: 'Connected profile',
    remoteText: 'You are signed in to the SwapCircle community.',
    logoutError: 'Could not sign out. Please try again.',
    saved: 'Saved',
  },
  cnr: {
    profile: 'Profil',
    settings: 'Podešavanja',
    back: 'Nazad na stvari',
    backProfile: 'Nazad na profil',
    edit: 'Izmijeni ime',
    name: 'Ime',
    city: 'Grad',
    optional: 'nije obavezno',
    save: 'Sačuvaj',
    saving: 'Čuvamo…',
    cancel: 'Otkaži',
    nameError: 'Unesite svoje ime.',
    saveError: 'Nije sačuvano. Pokušajte ponovo.',
    welcome: 'Kako da vas zovemo?',
    continue: 'Nastavi',
    skip: 'Preskoči za sada',
    language: 'Jezik',
    account: 'Vaš profil',
    unnamed: 'Ime još nije uneseno',
    addName: 'Unesi ime',
    localTitle: 'Na ovom uređaju',
    localText: 'Ime, stvari i razmjene čuvaju se u ovom pregledaču.',
    logout: 'Odjavi se',
    loggingOut: 'Odjavljujemo…',
    remoteTitle: 'Povezani profil',
    remoteText: 'Prijavljeni ste u SwapCircle zajednicu.',
    logoutError: 'Odjava nije uspjela. Pokušajte ponovo.',
    saved: 'Sačuvano',
  },
  tr: {
    profile: 'Profil',
    settings: 'Ayarlar',
    back: 'Eşyalara dön',
    backProfile: 'Profile dön',
    edit: 'Adı düzenle',
    name: 'Ad',
    city: 'Şehir',
    optional: 'isteğe bağlı',
    save: 'Kaydet',
    saving: 'Kaydediliyor…',
    cancel: 'Vazgeç',
    nameError: 'Adınızı yazın.',
    saveError: 'Kaydedilemedi. Tekrar deneyin.',
    welcome: 'Size nasıl hitap edelim?',
    continue: 'Devam et',
    skip: 'Şimdilik atla',
    language: 'Dil',
    account: 'Profiliniz',
    unnamed: 'Henüz ad eklenmedi',
    addName: 'Adınızı ekleyin',
    localTitle: 'Bu cihazda',
    localText: 'Adınız, eşyalarınız ve takaslarınız bu tarayıcıda saklanır.',
    logout: 'Çıkış yap',
    loggingOut: 'Çıkış yapılıyor…',
    remoteTitle: 'Bağlı profil',
    remoteText: 'SwapCircle topluluğunda oturum açtınız.',
    logoutError: 'Çıkış yapılamadı. Tekrar deneyin.',
    saved: 'Kaydedildi',
  },
};
const sc29AccountCopy = {
  ru: {
    guestName: 'Гость',
    guestWelcome: 'Давайте знакомиться.',
    guestTitle: 'Начните с профиля',
    guestText: 'Создайте профиль, чтобы выбирать вещи и предлагать обмены.',
    register: 'Создать профиль',
    login: 'Войти',
    localText: 'Профиль, вещи и обмены останутся в этом браузере после выхода.',
    remoteText: 'Выход не удалит ваши вещи и обмены.',
  },
  en: {
    guestName: 'Guest',
    guestWelcome: 'Let’s get to know you.',
    guestTitle: 'Start with a profile',
    guestText: 'Create a profile to choose things and offer swaps.',
    register: 'Create profile',
    login: 'Sign in',
    localText: 'Your profile, items and swaps stay in this browser when you sign out.',
    remoteText: 'Signing out keeps your items and swaps saved.',
  },
  cnr: {
    guestName: 'Gost',
    guestWelcome: 'Hajde da se upoznamo.',
    guestTitle: 'Počnite od profila',
    guestText: 'Napravite profil da birate stvari i predlažete razmjene.',
    register: 'Napravi profil',
    login: 'Prijavi se',
    localText: 'Profil, stvari i razmjene ostaju u ovom pregledaču nakon odjave.',
    remoteText: 'Odjava ne briše vaše stvari i razmjene.',
  },
  tr: {
    guestName: 'Misafir',
    guestWelcome: 'Hadi tanışalım.',
    guestTitle: 'Bir profille başlayın',
    guestText: 'Eşya seçmek ve takas önermek için profil oluşturun.',
    register: 'Profil oluştur',
    login: 'Giriş yap',
    localText: 'Çıkış yaptığınızda profiliniz, eşyalarınız ve takaslarınız bu tarayıcıda kalır.',
    remoteText: 'Çıkış yapmak eşyalarınızı ve takaslarınızı silmez.',
  },
};
for (const [locale, extra] of Object.entries(sc29AccountCopy)) Object.assign(sc28AccountCopy[locale], extra);
const sc28AccountLanguages = [
  ['ru', 'Русский'],
  ['en', 'English'],
  ['cnr', 'Crnogorski'],
  ['tr', 'Türkçe'],
];
function sc28AccountText(language) {
  return sc28AccountCopy[language] || sc28AccountCopy.en;
}
function sc28AccountInitials(value) {
  const words = String(value || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return words.length > 1
    ? (Array.from(words[0])[0] + Array.from(words[words.length - 1])[0]).toUpperCase()
    : Array.from(words[0] || '')
        .slice(0, 2)
        .join('')
        .toUpperCase();
}
function sc28AccountAvatar({ name, avatar, small = false }) {
  return scH(
    'span',
    { className: 'sc28-account-avatar' + (small ? ' is-small' : ''), 'aria-hidden': true },
    avatar
      ? scH('img', { src: avatar, alt: '', className: 'sc30-avatar-image' })
      : name
        ? sc28AccountInitials(name)
        : scH(sc28Icon, { name: 'user', size: small ? 23 : 38 }),
  );
}
function sc29GuestProfile({ language, onRegister, onLogin, onBrowse }) {
  const q = sc28AccountText(language),
    uid = w.useId();
  return scH(
    'section',
    {
      className: 'sc28-account-page sc29-guest-profile',
      'data-account-state': 'guest',
      'aria-labelledby': uid + '-title',
    },
    scH(
      'button',
      { type: 'button', className: 'sc28-text-button sc28-account-back', onClick: onBrowse },
      scH(sc28Icon, { name: 'arrowLeft', size: 19 }),
      q.back,
    ),
    scH(
      'div',
      { className: 'sc29-guest-content' },
      scH('span', { className: 'sc29-guest-mark', 'aria-hidden': true }, scH(sc28Icon, { name: 'swap', size: 40 })),
      scH('p', { className: 'sc29-guest-eyebrow' }, q.profile),
      scH('h1', { id: uid + '-title' }, q.guestWelcome),
      scH('p', { className: 'sc29-guest-description' }, q.guestText),
      scH(
        'div',
        { className: 'sc29-guest-actions' },
        scH(
          'button',
          { type: 'button', className: 'sc28-button', onClick: onRegister },
          q.register,
          scH(sc28Icon, { name: 'arrowRight', size: 20 }),
        ),
        scH('button', { type: 'button', className: 'sc28-button-secondary', onClick: onLogin }, q.login),
      ),
    ),
  );
}
function sc28ProfileEditor({ language, value, onSave, onDone, onCancel, submitLabel, cancelLabel }) {
  const q = sc28AccountText(language),
    uid = w.useId(),
    nameRef = w.useRef(null),
    alive = w.useRef(true),
    pending = w.useRef(false);
  const [name, setName] = w.useState(value?.name || ''),
    [city, setCity] = w.useState(value?.city || ''),
    [error, setError] = w.useState(null),
    [busy, setBusy] = w.useState(false);
  w.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  w.useEffect(() => {
    setName(value?.name || '');
    setCity(value?.city || '');
    setError(null);
  }, [value?.name, value?.city]);
  const submit = async (event) => {
    event.preventDefault();
    if (pending.current) return;
    const cleanName = name.trim();
    if (!cleanName) {
      setError('name');
      nameRef.current?.focus();
      return;
    }
    pending.current = true;
    setBusy(true);
    setError(null);
    try {
      const result = await onSave({ name: cleanName, city: city.trim() });
      if (result === false) throw new Error('profile-not-saved');
      if (alive.current) onDone?.();
    } catch {
      if (alive.current) setError('save');
    } finally {
      pending.current = false;
      if (alive.current) setBusy(false);
    }
  };
  return scH(
    'form',
    { className: 'sc28-profile-form', onSubmit: submit, noValidate: true, 'aria-busy': busy },
    scH(
      'div',
      { className: 'sc28-account-field' },
      scH('label', { htmlFor: uid + '-name' }, q.name),
      scH('input', {
        id: uid + '-name',
        ref: nameRef,
        name: 'name',
        type: 'text',
        autoComplete: 'name',
        enterKeyHint: 'next',
        value: name,
        maxLength: 60,
        required: true,
        disabled: busy,
        'aria-invalid': error === 'name' ? 'true' : undefined,
        'aria-describedby': error === 'name' ? uid + '-name-error' : undefined,
        onChange: (e) => {
          setName(e.target.value);
          if (error === 'name') setError(null);
        },
      }),
      error === 'name' &&
        scH('p', { id: uid + '-name-error', role: 'alert', className: 'sc28-account-error' }, q.nameError),
    ),
    scH(
      'div',
      { className: 'sc28-account-field' },
      scH('label', { htmlFor: uid + '-city' }, q.city, scH('span', null, q.optional)),
      scH('input', {
        id: uid + '-city',
        name: 'city',
        type: 'text',
        autoComplete: 'address-level2',
        enterKeyHint: 'done',
        value: city,
        maxLength: 80,
        disabled: busy,
        onChange: (e) => setCity(e.target.value),
      }),
    ),
    error === 'save' && scH('p', { role: 'alert', className: 'sc28-account-error' }, q.saveError),
    scH(
      'div',
      { className: 'sc28-account-form-actions' },
      scH(
        'button',
        { type: 'submit', className: 'sc28-button', disabled: busy },
        busy ? q.saving : submitLabel || q.save,
      ),
      onCancel &&
        scH(
          'button',
          { type: 'button', className: 'sc28-text-button', onClick: onCancel, disabled: busy },
          cancelLabel || q.cancel,
        ),
    ),
  );
}
function sc28Profile({ language, person, profile, onSave, onSettings, onNavigate, guest, onRegister }) {
  const q = sc28AccountText(language),
    [edit, setEdit] = w.useState(false),
    [saved, setSaved] = w.useState(false);
  const hasProfile = !!profile && !guest,
    missingProfile = !profile && !guest,
    name = hasProfile ? profile.name || '' : missingProfile ? person?.name || '' : '',
    city = hasProfile ? profile.city || '' : missingProfile ? person?.locationNote || '' : '',
    canEdit = hasProfile && typeof onSave === 'function',
    editing = canEdit && edit;
  return scH(
    'section',
    { className: 'sc28-account-page sc28-profile-page' },
    scH(
      'div',
      { className: 'sc28-account-top' },
      scH(
        'button',
        { type: 'button', className: 'sc28-text-button sc28-account-back', onClick: () => onNavigate('all') },
        scH(sc28Icon, { name: 'arrowLeft', size: 19 }),
        q.back,
      ),
      scH(
        'button',
        {
          type: 'button',
          className: 'sc28-icon-button',
          onClick: onSettings,
          'aria-label': q.settings,
          title: q.settings,
        },
        scH(sc28Icon, { name: 'gear', size: 22 }),
      ),
    ),
    scH(
      'div',
      { className: 'sc28-profile-identity' },
      scH(sc28AccountAvatar, { name, avatar: profile?.avatar || person?.avatar }),
      scH(
        'div',
        { className: 'sc28-profile-name' },
        scH('h1', null, guest ? q.welcome : name || q.profile),
        !editing && city && scH('p', null, city),
      ),
    ),
    editing
      ? scH(sc28ProfileEditor, {
          language,
          value: { name, city },
          onSave,
          onDone: () => {
            setEdit(false);
            setSaved(true);
          },
          onCancel: () => setEdit(false),
        })
      : scH(
          'div',
          { className: 'sc28-profile-actions' },
          canEdit &&
            scH(
              'button',
              {
                type: 'button',
                className: 'sc28-button-secondary',
                onClick: () => {
                  setEdit(true);
                  setSaved(false);
                },
              },
              scH(sc28Icon, { name: 'edit', size: 18 }),
              q.edit,
            ),
          saved &&
            scH(
              'span',
              { role: 'status', className: 'sc28-account-saved' },
              scH(sc28Icon, { name: 'check', size: 17 }),
              q.saved,
            ),
        ),
  );
}
function sc28LanguagePicker({ language, onLanguage }) {
  const q = sc28AccountText(language),
    refs = w.useRef([]);
  const move = (event, index) => {
    let next = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % sc28AccountLanguages.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      next = (index + sc28AccountLanguages.length - 1) % sc28AccountLanguages.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = sc28AccountLanguages.length - 1;
    else return;
    event.preventDefault();
    onLanguage(sc28AccountLanguages[next][0]);
    refs.current[next]?.focus();
  };
  return scH(
    'fieldset',
    { className: 'sc28-language-fieldset' },
    scH('legend', null, q.language),
    scH(
      'div',
      { role: 'radiogroup', 'aria-label': q.language, className: 'sc28-language-picker' },
      ...sc28AccountLanguages.map(([code, label], index) =>
        scH(
          'button',
          {
            key: code,
            ref: (node) => {
              refs.current[index] = node;
            },
            type: 'button',
            role: 'radio',
            'aria-checked': language === code,
            tabIndex: language === code ? 0 : -1,
            className: 'sc28-language-option' + (language === code ? ' is-selected' : ''),
            onClick: () => onLanguage(code),
            onKeyDown: (event) => move(event, index),
          },
          scH('span', { lang: code === 'cnr' ? 'sr-Latn' : code }, label),
          language === code && scH(sc28Icon, { name: 'check', size: 17 }),
        ),
      ),
    ),
  );
}
function sc28Settings({
  language,
  onLanguage,
  onNavigate,
  profile,
  person,
  onRegister,
  registered = false,
  authenticated = false,
  signOutHref,
}) {
  const q = sc28AccountText(language),
    name = registered ? (profile ? profile.name || '' : person?.name || '') : '';
  return scH(
    'section',
    { className: 'sc28-account-page sc28-settings-page', 'data-account-state': registered ? 'registered' : 'guest' },
    scH(
      'button',
      { type: 'button', className: 'sc28-text-button sc28-account-back', onClick: () => onNavigate('profile') },
      scH(sc28Icon, { name: 'arrowLeft', size: 19 }),
      q.backProfile,
    ),
    scH('h1', null, q.settings),
    scH(sc28LanguagePicker, { language, onLanguage }),
    scH(
      'section',
      { className: 'sc28-settings-identity' },
      scH('h2', null, q.account),
      scH(
        'button',
        { type: 'button', className: 'sc28-settings-profile-link', onClick: () => onNavigate('profile') },
        scH(sc28AccountAvatar, { name, avatar: registered ? profile?.avatar || person?.avatar : null, small: true }),
        scH('span', null, registered ? name || q.unnamed : q.guestName),
        scH(sc28Icon, { name: 'arrowRight', size: 21 }),
      ),
    ),
    scH(
      'section',
      { className: 'sc28-settings-device' },
      scH('h2', null, registered ? q.remoteTitle : q.guestTitle),
      scH('p', null, registered ? q.remoteText : q.guestText),
      !registered &&
        scH(
          'button',
          {
            type: 'button',
            className: 'sc28-button',
            onClick: () => (onRegister ? onRegister() : onNavigate('profile')),
          },
          q.register,
          scH(sc28Icon, { name: 'arrowRight', size: 18 }),
        ),
      authenticated &&
        signOutHref &&
        scH(
          'div',
          { className: 'sc28-account-signout' },
          scH(
            'a',
            { className: 'sc28-button-secondary', href: signOutHref, target: '_top' },
            scH(sc28Icon, { name: 'logout', size: 18 }),
            q.logout,
          ),
        ),
    ),
  );
}

export { sc29GuestProfile, sc28Profile, sc28Settings };
