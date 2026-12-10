import * as w from 'react';

// Shared browser helpers and locale data.
function x(value) {
  return value;
}

const ad = {
  ru: {
    categories: {
      'Книги и учебники': 'Книги',
      'Настольные игры': 'Настолки',
      'Аудио и гаджеты': 'Аудио',
      'Фото и оптика': 'Фото',
      'Дом и кофе': 'Кофе и дом',
      'Спорт и хобби': 'Спорт',
      'Музыкальные инструменты': 'Музыка',
      'Одежда и аксессуары': 'Одежда',
      'Прочее': 'Другое',
    },
    conditions: {
      Новое: 'Новое',
      'Как новое': 'Как новое',
      Отличное: 'Отличное',
      Хорошее: 'Хорошее',
      Удовлетворительное: 'Есть следы использования',
    },
  },
  en: {
    categories: {
      'Книги и учебники': 'Books & Art',
      'Настольные игры': 'Board Games',
      'Аудио и гаджеты': 'Audio & Tech',
      'Фото и оптика': 'Photo & Optics',
      'Дом и кофе': 'Home & Coffee',
      'Спорт и хобби': 'Sports & Hobby',
      'Музыкальные инструменты': 'Music',
      'Одежда и аксессуары': 'Clothing',
      'Прочее': 'Other',
    },
    conditions: {
      Новое: 'New',
      'Как новое': 'Like new',
      Отличное: 'Excellent',
      Хорошее: 'Good',
      Удовлетворительное: 'Fair (visible wear)',
    },
  },
  cnr: {
    categories: {
      'Книги и учебники': 'Knjige',
      'Настольные игры': 'Društvene igre',
      'Аудио и гаджеты': 'Audio i tehnika',
      'Фото и оптика': 'Foto i optika',
      'Дом и кофе': 'Dom i kafa',
      'Спорт и хобби': 'Sport i hobi',
      'Музыкальные инструменты': 'Muzika',
      'Одежда и аксессуары': 'Odjeća',
      'Прочее': 'Ostalo',
    },
    conditions: {
      Новое: 'Novo',
      'Как новое': 'Kao novo',
      Отличное: 'Odlično',
      Хорошее: 'Dobro',
      Удовлетворительное: 'Vidljivo korišćeno',
    },
  },
  tr: {
    categories: {
      'Книги и учебники': 'Kitaplar',
      'Настольные игры': 'Kutu Oyunları',
      'Аудио и гаджеты': 'Ses ve Teknoloji',
      'Фото и оптика': 'Fotoğraf ve Optik',
      'Дом и кофе': 'Ev ve Kahve',
      'Спорт и хобби': 'Spor ve Hobi',
      'Музыкальные инструменты': 'Müzik',
      'Одежда и аксессуары': 'Giyim',
      'Прочее': 'Diğer',
    },
    conditions: {
      Новое: 'Yeni',
      'Как новое': 'Yeni gibi',
      Отличное: 'Mükemmel',
      Хорошее: 'İyi',
      Удовлетворительное: 'Kullanım izli',
    },
  },
};

function cd(item) {
  return item;
}

function ld(person) {
  return person;
}

function gd(e) {
  return e.imageUrls && e.imageUrls.length > 0 ? e.imageUrls : e.imageUrl ? [e.imageUrl] : [];
}

var xd = [
  `Книги и учебники`,
  `Настольные игры`,
  `Аудио и гаджеты`,
  `Фото и оптика`,
  `Дом и кофе`,
  `Спорт и хобби`,
  `Музыкальные инструменты`,
  `Одежда и аксессуары`,
  `Прочее`,
];

var Sd = [`Новое`, `Как новое`, `Отличное`, `Хорошее`, `Удовлетворительное`];

var Dd = `swapcircle_lang_v1`;

const scH = (type, props, ...children) => w.createElement(type, props, ...children);

const sc7Norm = (value) =>
  String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/g, 'dj')
    .replace(/ı/g, 'i');

const sc7Drafts = new Map();

const sc7DraftKey = (k) => 'swapcircle_draft_v1:' + k;

function sc7ReadDraft(k) {
  if (sc7Drafts.has(k)) return sc7Drafts.get(k);
  try {
    return JSON.parse(localStorage.getItem(sc7DraftKey(k)) || 'null');
  } catch {
    return null;
  }
}

function sc7WriteDraft(k, value) {
  sc7Drafts.set(k, value);
  try {
    localStorage.setItem(sc7DraftKey(k), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function sc7DeleteDraft(k) {
  try {
    localStorage.removeItem(sc7DraftKey(k));
    sc7Drafts.delete(k);
    return true;
  } catch {
    return false;
  }
}

function sc7Part(c, id) {
  const give = c.steps.find((x) => x.fromParticipantId === id),
    receive = c.steps.find((x) => x.toParticipantId === id);
  return { give, receive };
}

function sc7Proposals(room) {
  return room.serverProposals || [];
}

const sc8Words = {
  cnr: {
    invalidMeeting: 'Unesi tačno javno mjesto i budući termin (do 14 dana).',
    stale: 'Ovaj predlog više nije dostupan. Prikaz je osvježen.',
    disconnected: 'Veza je prekinuta. Radnje su privremeno nedostupne.',
  },
  en: {
    invalidMeeting: 'Enter an exact public place and a future time (within 14 days).',
    stale: 'This proposal is no longer available. State refreshed.',
    disconnected: 'Connection lost. Actions temporarily unavailable.',
  },
  ru: {
    invalidMeeting: 'Укажите точное общественное место и будущее время (до 14 дней).',
    stale: 'Предложение уже недоступно. Состояние обновлено.',
    disconnected: 'Нет связи. Действия временно недоступны.',
  },
  tr: {
    invalidMeeting: 'Kamusal yer ve 14 gün içinde bir tarih gir.',
    stale: 'Teklif artık mevcut değil.',
    disconnected: 'Bağlantı kesildi.',
  },
};

const sc8T = (l) => sc8Words[l] || sc8Words.cnr;

const sc7Tabs = new Set(['all', 'liked', 'match', 'my', 'profile', 'settings']);

function sc7Route() {
  const empty = () => ({ tab: 'all', detail: null, form: null, parent: false });
  const raw = location.hash.replace(/^#\/?/, '');
  if (!raw) return empty();
  const parts = raw.split('/'),
    tab = parts[0];
  if (!sc7Tabs.has(tab)) return empty();
  let detail = null,
    form = null;
  if (parts.length === 2 && parts[1] === 'new') form = 'new';
  else if (parts.length === 3 && (parts[1] === 'item' || parts[1] === 'edit')) {
    let id;
    try {
      id = decodeURIComponent(parts[2]);
    } catch {
      return empty();
    }
    if (!id || id.length > 512 || /[\u0000-\u001f\u007f]/.test(id)) return empty();
    if (parts[1] === 'item') {
      if (!['all', 'liked', 'my'].includes(tab)) return empty();
      detail = id;
    } else {
      if (id === 'new') return empty();
      form = id;
    }
  } else if (parts.length !== 1) return empty();
  const saved = history.state?.swapcircle;
  const parent = !!(
    saved &&
    saved.tab === tab &&
    (saved.detail ?? null) === detail &&
    (saved.form ?? null) === form &&
    saved.parent === true &&
    (detail || form)
  );
  return { tab, detail, form, parent };
}

function sc26RouteForItems(route, items, activeId) {
  const missingDetail = route.detail && !items.some((item) => item.id === route.detail && !item.deletedAt);
  const invalidEdit =
    route.form &&
    route.form !== 'new' &&
    !items.some(
      (item) =>
        item.id === route.form && item.ownerId === activeId && !item.deletedAt && !item.scReserved && !item.swappedAt,
    );
  return missingDetail || invalidEdit ? { ...route, detail: null, form: null, parent: false } : route;
}

function sc26Sort(items, sort, language) {
  const list = [...items];
  if (sort === 'az')
    return list.sort((a, b) => a.title.localeCompare(b.title, language === 'cnr' ? 'sr-Latn' : language));
  return list.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

function sc26Title(item) {
  return item.title;
}

function sc26Initials(name) {
  const words = String(name || '?')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[words.length - 1][0] : (words[0] || '?').slice(0, 2)).toUpperCase();
}

const sc27FormCopy = {
  ru: {
    reading: 'Обрабатываем фотографии…',
    saving: 'Сохраняем…',
    draftSaved: 'Черновик сохранён в этом браузере',
    draftPending: 'Сохраняем черновик…',
    draftUnsaved: 'Черновик пока хранится только в этой вкладке. Не перезагружайте страницу.',
    discardFailed: 'Не удалось удалить сохранённый черновик. Попробуйте ещё раз.',
    close: 'Закрыть',
    invalid: 'Не удалось открыть изображение. Попробуйте JPG, PNG или WebP.',
    tooLarge: 'Фотография слишком большая. Выберите файл до 25 МБ.',
    limit: 'Можно добавить до 6 фотографий. Лишние файлы не добавлены.',
    condition: 'Состояние вещи',
    cover: 'Сделать обложкой',
    uploadHint: 'JPG, PNG, WebP · до 6 фото · первый кадр — обложка',
  },
  en: {
    reading: 'Preparing photos…',
    saving: 'Saving…',
    draftSaved: 'Draft saved in this browser',
    draftPending: 'Saving draft…',
    draftUnsaved: 'Your draft is only in this tab for now. Do not reload the page.',
    discardFailed: 'The saved draft could not be deleted. Try again.',
    close: 'Close',
    invalid: 'This image could not be opened. Try JPG, PNG or WebP.',
    tooLarge: 'This photo is too large. Choose a file under 25 MB.',
    limit: 'You can add up to 6 photos. Extra files were not added.',
    condition: 'Item condition',
    cover: 'Use as cover photo',
    uploadHint: 'JPG, PNG, WebP · up to 6 photos · first photo is the cover',
  },
  cnr: {
    reading: 'Pripremamo fotografije…',
    saving: 'Čuvamo…',
    draftSaved: 'Nacrt je sačuvan u ovom pregledaču',
    draftPending: 'Čuvamo nacrt…',
    draftUnsaved: 'Nacrt je za sada samo u ovoj kartici. Ne osvježavaj stranicu.',
    discardFailed: 'Sačuvani nacrt nije moguće izbrisati. Pokušaj ponovo.',
    close: 'Zatvori',
    invalid: 'Nije moguće otvoriti sliku. Probaj JPG, PNG ili WebP.',
    tooLarge: 'Fotografija je prevelika. Izaberi datoteku manju od 25 MB.',
    limit: 'Možeš dodati do 6 fotografija. Dodatne datoteke nijesu dodate.',
    condition: 'Stanje stvari',
    cover: 'Postavi kao naslovnu fotografiju',
    uploadHint: 'JPG, PNG, WebP · do 6 fotografija · prva je naslovna',
  },
  tr: {
    reading: 'Fotoğraflar hazırlanıyor…',
    saving: 'Kaydediliyor…',
    draftSaved: 'Taslak bu tarayıcıda kaydedildi',
    draftPending: 'Taslak kaydediliyor…',
    draftUnsaved: 'Taslağın şimdilik yalnızca bu sekmede. Sayfayı yenileme.',
    discardFailed: 'Kayıtlı taslak silinemedi. Tekrar dene.',
    close: 'Kapat',
    invalid: 'Bu görsel açılamadı. JPG, PNG veya WebP dene.',
    tooLarge: 'Bu fotoğraf çok büyük. 25 MB altında bir dosya seç.',
    limit: 'En fazla 6 fotoğraf ekleyebilirsin. Fazladan dosyalar eklenmedi.',
    condition: 'Eşyanın durumu',
    cover: 'Kapak fotoğrafı yap',
    uploadHint: 'JPG, PNG, WebP · en fazla 6 fotoğraf · ilk fotoğraf kapaktır',
  },
};

function sc27PhotoError(code) {
  const error = new Error(code);
  error.code = code;
  return error;
}

async function sc27PreparePhoto(file) {
  if (!file || !file.type?.startsWith('image/')) throw sc27PhotoError('invalid');
  if (file.size > 25 * 1024 * 1024) throw sc27PhotoError('tooLarge');
  const source = URL.createObjectURL(file),
    photo = new Image();
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        photo.onload = photo.onerror = null;
        reject(sc27PhotoError('invalid'));
      }, 15000);
      photo.onload = () => {
        clearTimeout(timer);
        photo.onload = photo.onerror = null;
        photo.naturalWidth && photo.naturalHeight ? resolve() : reject(sc27PhotoError('invalid'));
      };
      photo.onerror = () => {
        clearTimeout(timer);
        photo.onload = photo.onerror = null;
        reject(sc27PhotoError('invalid'));
      };
      photo.src = source;
    });
    const canvas = document.createElement('canvas'),
      context = canvas.getContext('2d');
    if (!context) throw sc27PhotoError('invalid');
    const sourceMax = Math.max(photo.naturalWidth, photo.naturalHeight);
    let edge = Math.min(1600, sourceMax),
      quality = 0.82,
      encoded = '';
    for (let pass = 0; pass < 7; pass++) {
      const scale = edge / sourceMax;
      canvas.width = Math.max(1, Math.round(photo.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(photo.naturalHeight * scale));
      context.drawImage(photo, 0, 0, canvas.width, canvas.height);
      encoded = canvas.toDataURL('image/webp', quality);
      if (!encoded.startsWith('data:image/webp;')) {
        context.globalCompositeOperation = 'destination-over';
        context.fillStyle = '#fff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.globalCompositeOperation = 'source-over';
        encoded = canvas.toDataURL('image/jpeg', quality);
      }
      if (encoded.length <= 180 * 1024 || edge <= 720) break;
      edge = Math.max(720, Math.round(edge * 0.84));
      quality = Math.max(0.68, quality - 0.035);
    }
    if (!/^data:image\/(webp|jpeg);base64,/.test(encoded)) throw sc27PhotoError('invalid');
    return encoded;
  } finally {
    URL.revokeObjectURL(source);
    photo.src = '';
  }
}

Sd.push('Не указано');

export {
  scH,
  sc26Initials,
  ad,
  sc26Title,
  gd,
  x,
  sc7Part,
  sc7ReadDraft,
  sc27FormCopy,
  xd,
  Sd,
  sc7WriteDraft,
  sc27PreparePhoto,
  sc7DeleteDraft,
  Dd,
  sc8T,
  sc7Route,
  ld,
  cd,
  sc7Proposals,
  sc26RouteForItems,
  sc7Norm,
  sc26Sort,
};
