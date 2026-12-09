import * as w from 'react';
import { scH, sc26Initials } from './runtime.js';

/* SwapCircle v28 — shared visual primitives. */
const sc28ShellCopy = {
  ru: {
    nav: ['Находки', 'Хочу', 'Обмены', 'Мои вещи'],
    add: 'Добавить вещь',
    profile: 'Профиль',
    skip: 'К содержанию',
    close: 'Закрыть',
    undo: 'Вернуть',
    see: 'Посмотреть',
    saved: 'Добавлено в «Хочу»',
    removed: 'Убрано из «Хочу»',
    published: 'Вещь добавлена',
    updated: 'Изменения сохранены',
    deleted: 'Вещь удалена',
    restored: 'Вещь возвращена',
    failure: 'Не получилось сохранить. Попробуйте ещё раз.',
    storage: 'Изменения пока хранятся только в этой вкладке. Не перезагружайте страницу.',
    offline: 'Связь прервалась. Восстанавливаем актуальное состояние…',
    help: 'Как работает обмен',
    helpTitle: 'Хорошим вещам — новые истории.',
    steps: [
      ['Выберите, что хочется', 'Нажмите «Хочу обменяться» у понравившейся вещи.'],
      ['Посмотрите предложение', 'Вы увидите, что отдаёте, что получаете и с кем меняетесь.'],
      ['Договоритесь и встретитесь', 'После согласия всех участников выберите время и подтвердите передачу вещей.'],
    ],
    circleTitle: 'Можно меняться через круг',
    circle:
      'Ваша книга может уйти Марко, его наушники — Лейле, а её камера — вам. Каждый соглашается только на свою часть обмена.',
    gotIt: 'Понятно, посмотреть вещи',
    photoFirst: 'Добавьте свою вещь, чтобы найти обмен.',
  },
  en: {
    nav: ['Discover', 'Want', 'Swaps', 'My items'],
    add: 'Add an item',
    profile: 'Profile',
    skip: 'Skip to content',
    close: 'Close',
    undo: 'Undo',
    see: 'View',
    saved: 'Added to Want',
    removed: 'Removed from Want',
    published: 'Item added',
    updated: 'Changes saved',
    deleted: 'Item deleted',
    restored: 'Item restored',
    failure: 'Could not save. Please try again.',
    storage: 'Changes are only in this tab for now. Do not reload the page.',
    offline: 'Connection lost. Reconnecting to the latest state…',
    help: 'How swapping works',
    helpTitle: 'Good things. New stories.',
    steps: [
      ['Find something you want', 'Choose “I want to swap” on an item you like.'],
      ['Review your swap', 'See exactly what you give, what you get and who is involved.'],
      ['Agree and meet', 'Once everyone agrees, choose a time and confirm each handover.'],
    ],
    circleTitle: 'A swap can come full circle',
    circle:
      'Your book can go to Marko, his headphones to Lejla, and her camera to you. Everyone agrees to their own part.',
    gotIt: 'Got it, explore items',
    photoFirst: 'Add your own item to find a swap.',
  },
  cnr: {
    nav: ['Istraži', 'Želim', 'Razmjene', 'Moje stvari'],
    add: 'Dodaj stvar',
    profile: 'Profil',
    skip: 'Pređi na sadržaj',
    close: 'Zatvori',
    undo: 'Vrati',
    see: 'Pogledaj',
    saved: 'Dodato u „Želim“',
    removed: 'Uklonjeno iz „Želim“',
    published: 'Stvar je dodata',
    updated: 'Izmjene su sačuvane',
    deleted: 'Stvar je uklonjena',
    restored: 'Stvar je vraćena',
    failure: 'Čuvanje nije uspjelo. Pokušaj ponovo.',
    storage: 'Izmjene su za sada samo u ovoj kartici. Ne osvježavaj stranicu.',
    offline: 'Veza je prekinuta. Učitavamo aktuelno stanje…',
    help: 'Kako radi razmjena',
    helpTitle: 'Dobre stvari. Nove priče.',
    steps: [
      ['Izaberi ono što želiš', 'Na stvari koja ti se sviđa izaberi „Želim da razmijenim“.'],
      ['Pogledaj predlog', 'Vidi šta daješ, šta dobijaš i sa kim se mijenjaš.'],
      ['Dogovorite se i sretnite', 'Kada svi pristanu, izaberite vrijeme i potvrdite primopredaju.'],
    ],
    circleTitle: 'Razmjena može povezati krug',
    circle:
      'Tvoja knjiga može otići Marku, njegove slušalice Lejli, a njena kamera tebi. Svako pristaje na svoj dio razmjene.',
    gotIt: 'Jasno, pogledaj stvari',
    photoFirst: 'Dodaj svoju stvar da pronađeš razmjenu.',
  },
  tr: {
    nav: ['Keşfet', 'İstekler', 'Takaslar', 'Eşyalarım'],
    add: 'Eşya ekle',
    profile: 'Profil',
    skip: 'İçeriğe geç',
    close: 'Kapat',
    undo: 'Geri al',
    see: 'Gör',
    saved: 'İsteklere eklendi',
    removed: 'İsteklerden kaldırıldı',
    published: 'Eşya eklendi',
    updated: 'Değişiklikler kaydedildi',
    deleted: 'Eşya silindi',
    restored: 'Eşya geri alındı',
    failure: 'Kaydedilemedi. Yeniden dene.',
    storage: 'Değişiklikler şimdilik yalnızca bu sekmede. Sayfayı yenileme.',
    offline: 'Bağlantı kesildi. Güncel duruma yeniden bağlanılıyor…',
    help: 'Takas nasıl çalışır',
    helpTitle: 'Güzel eşyalar. Yeni hikâyeler.',
    steps: [
      ['İstediğin eşyayı bul', 'Beğendiğin eşyada “Takas etmek istiyorum” seç.'],
      ['Teklifi incele', 'Ne vereceğini, ne alacağını ve kimlerle takas yapacağını gör.'],
      ['Anlaşın ve buluşun', 'Herkes kabul edince bir saat seçin ve teslimleri onaylayın.'],
    ],
    circleTitle: 'Takas bir çember kurabilir',
    circle:
      'Kitabın Marko’ya, onun kulaklığı Lejla’ya, onun kamerası da sana gelebilir. Herkes kendi payını kabul eder.',
    gotIt: 'Anladım, eşyaları gör',
    photoFirst: 'Takas bulmak için kendi eşyanı ekle.',
  },
};
const sc28IconPaths = {
  search:
    'M10.5 3a7.5 7.5 0 1 0 4.76 13.3l4.72 4.72a1.5 1.5 0 0 0 2.12-2.12l-4.72-4.72A7.5 7.5 0 0 0 10.5 3Zm0 3a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z',
  heart: 'M12 21 3.6 13.1C-1.8 7.8 5.8-.6 12 6.1 18.2-.6 25.8 7.8 20.4 13.1Z',
  plus: 'M10.5 4a1.5 1.5 0 0 1 3 0v6.5H20a1.5 1.5 0 0 1 0 3h-6.5V20a1.5 1.5 0 0 1-3 0v-6.5H4a1.5 1.5 0 0 1 0-3h6.5Z',
  check: 'm9.2 15.5 10-10a1.5 1.5 0 1 1 2.1 2.1l-11 11a1.5 1.5 0 0 1-2.2 0l-5.4-5.4a1.5 1.5 0 0 1 2.1-2.1Z',
  close:
    'm12 9.9 5.7-5.7a1.5 1.5 0 0 1 2.1 2.1L14.1 12l5.7 5.7a1.5 1.5 0 0 1-2.1 2.1L12 14.1l-5.7 5.7a1.5 1.5 0 0 1-2.1-2.1L9.9 12 4.2 6.3a1.5 1.5 0 0 1 2.1-2.1Z',
  arrowLeft:
    'M10.6 4.6a1.5 1.5 0 0 1 0 2.1L6.8 10.5H21a1.5 1.5 0 0 1 0 3H6.8l3.8 3.8a1.5 1.5 0 1 1-2.1 2.1l-6.4-6.3a1.5 1.5 0 0 1 0-2.2l6.4-6.3a1.5 1.5 0 0 1 2.1 0Z',
  arrowRight:
    'M13.4 4.6a1.5 1.5 0 0 0 0 2.1l3.8 3.8H3a1.5 1.5 0 0 0 0 3h14.2l-3.8 3.8a1.5 1.5 0 1 0 2.1 2.1l6.4-6.3a1.5 1.5 0 0 0 0-2.2l-6.4-6.3a1.5 1.5 0 0 0-2.1 0Z',
  chevron: 'm5.1 8.1 6.9 6.8 6.9-6.8a1.5 1.5 0 1 1 2.1 2.1l-8 7.9a1.5 1.5 0 0 1-2 0l-8-7.9a1.5 1.5 0 0 1 2.1-2.1Z',
  swap: 'M14.4 2.3a1.5 1.5 0 0 1 2.1 0l4.2 4.1a1.5 1.5 0 0 1 0 2.2l-4.2 4.1a1.5 1.5 0 1 1-2.1-2.1L16 9H8a4 4 0 0 0-3.8 2.8 1.5 1.5 0 0 1-2.9-.8A7 7 0 0 1 8 6h8l-1.6-1.6a1.5 1.5 0 0 1 0-2.1ZM9.6 21.7a1.5 1.5 0 0 1-2.1 0l-4.2-4.1a1.5 1.5 0 0 1 0-2.2l4.2-4.1a1.5 1.5 0 1 1 2.1 2.1L8 15h8a4 4 0 0 0 3.8-2.8 1.5 1.5 0 0 1 2.9.8A7 7 0 0 1 16 18H8l1.6 1.6a1.5 1.5 0 0 1 0 2.1Z',
  box: 'M3 3h18a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm1 3v1h16V6Zm5 6v3h6v-3Z',
  user: 'M12 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 12c-5 0-9 2.7-9 6v2h18v-2c0-3.3-4-6-9-6Z',
  gear: 'm10 2-.6 2.7-2 .9L5 4.7 2.7 8.3l1.9 1.9-.1 2.3L2.4 14l2.1 4 2.6-.6 1.9 1.1.4 2.7h4.4l.7-2.6 2-1 2.5.8 2.3-3.8-1.8-2 .1-2.2 2-1.6-2.2-3.8-2.6.6-1.9-1.2L14.5 2Zm2 6a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z',
  edit: 'm16 3 5 5-12 12-6 1 1-6Zm2-2 5 5-1 1-5-5Z',
  trash: 'M8 2h8l1 3h4v3H3V5h4Zm-3 8h14l-1 12H6Zm4 2v7h2v-7Zm4 0v7h2v-7Z',
  photo:
    'M3 3h18a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm4 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-3 12h16l-5-7-4 5-3-3Z',
  calendar: 'M6 1h3v3h6V1h3v3h3v18H3V4h3Zm0 10v8h12v-8Z',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 4h2v5l4 2-1 2-5-3Z',
  help: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3c3 0 4.5 1.7 4.5 3.7 0 2.7-3 3.1-3 5.3h-3c0-3.3 3-3.6 3-5.1 0-.9-.7-1.3-1.5-1.3s-1.5.5-1.6 1.5H7.5C7.7 6.5 9.4 5 12 5Zm-1.5 11h3v3h-3Z',
  globe:
    'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2c1.5 1.5 2.4 3.4 2.7 6H9.3c.3-2.6 1.2-4.5 2.7-6Zm-7.6 6A8 8 0 0 1 8 5.1 16 16 0 0 0 7.3 10Zm11.6-4.9a8 8 0 0 1 3.6 4.9h-2.9a16 16 0 0 0-.7-4.9ZM4.4 14h2.9a16 16 0 0 0 .7 4.9A8 8 0 0 1 4.4 14Zm4.9 0h5.4c-.3 2.6-1.2 4.5-2.7 6-1.5-1.5-2.4-3.4-2.7-6Zm7.4 0h2.9a8 8 0 0 1-3.6 4.9 16 16 0 0 0 .7-4.9Z',
  logout: 'M3 2h10v3H6v14h7v3H3Zm12 4 7 6-7 6v-4H9v-4h6Z',
};
function sc28Icon({ name, size = 22, ...props }) {
  return scH(
    'svg',
    { viewBox: '0 0 24 24', width: size, height: size, fill: 'currentColor', 'aria-hidden': true, ...props },
    scH('path', { d: sc28IconPaths[name] || sc28IconPaths.swap, fillRule: 'evenodd', clipRule: 'evenodd' }),
  );
}
function sc28ItemTitle(item) {
  return item?.title || '';
}
function sc28HeroArt() {
  return scH(
    'div',
    { className: 'sc28-hero-art-wrap', 'aria-hidden': true },
    scH('img', {
      className: 'sc28-hero-art',
      src: '/assets/hero.webp',
      alt: '',
      width: 600,
      height: 260,
      decoding: 'async',
    }),
  );
}
function sc28Brand({ onClick }) {
  return scH(
    'button',
    { type: 'button', className: 'sc28-brand', onClick },
    scH(sc28Icon, { name: 'swap', size: 36 }),
    scH('span', null, 'SwapCircle'),
  );
}
function sc28Navigation({ language, tab, onNavigate, matchCount, mobile = false }) {
  const q = sc28ShellCopy[language];
  return scH(
    'nav',
    {
      className: mobile ? 'sc28-mobile-nav' : 'sc28-desktop-nav',
      'aria-label': { ru: 'Основная навигация', en: 'Main navigation', cnr: 'Glavna navigacija', tr: 'Ana gezinme' }[
        language
      ],
    },
    ...['all', 'liked', 'match', 'my'].map((key, index) =>
      scH(
        'button',
        {
          key,
          type: 'button',
          className: 'sc28-nav-link',
          'aria-current': tab === key ? 'page' : undefined,
          onClick: () => onNavigate(key),
        },
        mobile && scH(sc28Icon, { name: ['search', 'heart', 'swap', 'box'][index], size: 23 }),
        scH('span', null, q.nav[index]),
        key === 'match' &&
          matchCount > 0 &&
          scH('span', { className: 'sc28-count', 'aria-label': String(matchCount) }, Math.min(matchCount, 99)),
      ),
    ),
  );
}
function sc28Header({
  language,
  tab,
  onNavigate,
  onAdd,
  person,
  profile,
  matchCount,
  focused = false,
  registered = false,
  onRegister,
  onLogin,
}) {
  const q = sc28ShellCopy[language],
    name = profile?.name || person?.name || '',
    avatar = profile?.avatar || person?.avatar,
    access = {
      ru: { login: 'Войти', signup: 'Создать профиль' },
      en: { login: 'Log in', signup: 'Create profile' },
      cnr: { login: 'Prijavi se', signup: 'Napravi profil' },
      tr: { login: 'Giriş yap', signup: 'Profil oluştur' },
    }[language];
  return scH(
    'header',
    { className: 'sc28-header' },
    scH(sc28Brand, { onClick: () => onNavigate('all') }),
    scH(sc28Navigation, { language, tab, onNavigate, matchCount }),
    scH(
      'div',
      { className: 'sc28-header-actions' },
      registered
        ? scH(
            w.Fragment,
            null,
            !focused &&
              tab !== 'my' &&
              scH(
                'button',
                { className: 'sc28-button sc28-header-add', type: 'button', onClick: onAdd, 'aria-label': q.add },
                scH(sc28Icon, { name: 'plus', size: 20 }),
                scH('span', null, q.add),
              ),
            scH(
              'button',
              {
                className: 'sc28-avatar-button',
                type: 'button',
                onClick: () => onNavigate('profile'),
                'aria-label': q.profile,
                'aria-current': ['profile', 'settings'].includes(tab) ? 'page' : undefined,
              },
              avatar
                ? scH('img', { src: avatar, alt: '', className: 'sc30-avatar-image' })
                : name
                  ? sc26Initials(name)
                  : scH(sc28Icon, { name: 'user', size: 22 }),
            ),
          )
        : scH(
            w.Fragment,
            null,
            scH(
              'button',
              { className: 'sc28-text-button sc29-header-login', type: 'button', onClick: onLogin },
              access.login,
            ),
            scH(
              'button',
              { className: 'sc28-button sc29-header-register', type: 'button', onClick: onRegister },
              access.signup,
            ),
          ),
    ),
  );
}
function sc28Dialog({ title, language, onClose, children }) {
  const ref = w.useRef(null),
    previous = w.useRef(null);
  w.useLayoutEffect(() => {
    previous.current = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const el = ref.current;
    el?.querySelector('button,input,select,textarea,[tabindex="0"]')?.focus();
    const key = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
      if (e.key === 'Tab') {
        const list = [
          ...el.querySelectorAll(
            'button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]',
          ),
        ].filter((n) => n.offsetParent !== null);
        const first = list[0],
          last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    el?.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = overflow;
      el?.removeEventListener('keydown', key);
      previous.current?.focus?.({ preventScroll: true });
    };
  }, []);
  return scH(
    'div',
    {
      className: 'sc28-dialog-backdrop',
      onClick: (e) => {
        if (e.target === e.currentTarget) onClose();
      },
    },
    scH(
      'section',
      { role: 'dialog', 'aria-modal': true, 'aria-label': title, className: 'sc28-dialog', ref },
      scH(
        'button',
        {
          className: 'sc28-icon-button sc28-dialog-close',
          type: 'button',
          onClick: onClose,
          'aria-label': sc28ShellCopy[language].close,
        },
        scH(sc28Icon, { name: 'close', size: 18 }),
      ),
      children,
    ),
  );
}
function sc28Help({ language, onClose, onBrowse }) {
  const q = sc28ShellCopy[language];
  return scH(
    sc28Dialog,
    { title: q.help, language, onClose },
    scH('h2', null, q.helpTitle),
    scH(
      'div',
      { className: 'sc28-help-steps' },
      ...q.steps.map(([title, text], i) =>
        scH(
          'div',
          { className: 'sc28-help-step', key: title },
          scH('span', null, i + 1),
          scH('div', null, scH('h3', null, title), scH('p', null, text)),
        ),
      ),
    ),
    scH('div', { className: 'sc28-help-note' }, scH('strong', null, q.circleTitle), scH('p', null, q.circle)),
    scH(
      'button',
      {
        className: 'sc28-button',
        type: 'button',
        onClick: () => {
          onClose();
          onBrowse();
        },
      },
      q.gotIt,
    ),
  );
}

export { sc28ItemTitle, sc28Icon, sc28HeroArt, sc28ShellCopy, sc28Header, sc28Navigation, sc28Help };
