import * as w from 'react';
import { sc28KnownCondition, sc28ItemName, sc28ItemPhoto } from './item-preview.js';
import { scH, gd, x, ad, xd, sc26Initials } from './runtime.js';
import { sc28Icon, sc28HeroArt } from './base.js';
import {
  sc29UsePhone,
  sc29ReadMobileView,
  sc29ResumeReview,
  sc29SaveMobileView,
  sc29MobileDiscoverHead,
  sc29SwipeDeck,
} from './swipe.js';

/* SwapCircle v28: catalogue, saved items, inventory, and item detail.
 * Presentation only. All durable actions are supplied by the application.
 */
const sc28CatalogCopy = {
  ru: {
    lead: 'Найдите',
    flourish: 'своё.',
    intro: 'Хорошие вещи. Новые истории. Без покупок.',
    help: 'Как работает обмен',
    search: 'Что вы ищете?',
    clear: 'Очистить поиск',
    categories: 'Категории',
    all: 'Всё',
    shortCats: ['Книги', 'Игры', 'Аудио', 'Фото', 'Для дома', 'Спорт', 'Музыка', 'Одежда', 'Другое'],
    wanted: 'Хочу',
    wantedIntro: 'Ваши находки для следующего обмена.',
    own: 'Мои вещи',
    ownIntro: 'Вещи, с которыми вы готовы расстаться.',
    save: 'В «Хочу»',
    saved: 'Убрать из «Хочу»',
    open: 'Открыть',
    more: 'Показать ещё',
    loadFail: 'Не удалось обновить выбор. Попробуйте ещё раз.',
    noFind: 'Пока ничего не нашлось.',
    noFindText: 'Попробуйте другое название или категорию.',
    clearFilters: 'Сбросить поиск',
    noWish: 'Что вам приглянулось?',
    noWishText: 'Сохраните понравившиеся вещи — здесь будет ваш выбор.',
    browse: 'Найти вещь',
    noOwn: 'Начните с одной вещи.',
    noOwnText: 'Сфотографируйте то, чем больше не пользуетесь.',
    add: 'Добавить вещь',
    exchange: 'Посмотреть обмены',
    addOffer: 'Добавить вещь для обмена',
    reserved: 'В обмене',
    exchanged: 'Уже обменяно',
    back: 'Назад к вещам',
    swap: 'Хочу обменяться',
    want: 'В «Хочу»',
    wantDone: 'В «Хочу»',
    edit: 'Редактировать',
    remove: 'Удалить',
    description: 'Об этой вещи',
    readMore: 'Читать полностью',
    readLess: 'Свернуть',
    owner: 'Вещь у',
    condition: 'Состояние',
    category: 'Категория',
    prevPhoto: 'Предыдущее фото',
    nextPhoto: 'Следующее фото',
    photo: 'Фото',
    noPhoto: 'Фото отсутствует',
    removeTitle: 'Удалить эту вещь?',
    removeText: 'Вещь сразу исчезнет из каталога. Отменить удаление можно в течение 10 секунд кнопкой «Вернуть» внизу экрана.',
    cancel: 'Оставить',
    confirmRemove: 'Удалить вещь',
    locked: 'Эта вещь участвует в обмене.',
    finished: 'Эта вещь уже нашла нового владельца.',
    working: 'Сохраняем…',
    ownItem: 'Ваша вещь',
  },
  en: {
    lead: 'Find your',
    flourish: 'next thing.',
    intro: 'Good things. New stories. No shopping.',
    help: 'How swaps work',
    search: 'What are you looking for?',
    clear: 'Clear search',
    categories: 'Categories',
    all: 'All',
    shortCats: ['Books', 'Games', 'Audio', 'Cameras', 'Home', 'Sport', 'Music', 'Clothing', 'Other'],
    wanted: 'Want',
    wantedIntro: 'Your finds for the next swap.',
    own: 'My things',
    ownIntro: 'Things you are ready to pass on.',
    save: 'Save to Want',
    saved: 'Remove from Want',
    open: 'Open',
    more: 'Show more',
    loadFail: 'Your choice could not be saved. Please try again.',
    noFind: 'Nothing here yet.',
    noFindText: 'Try another name or category.',
    clearFilters: 'Clear search',
    noWish: 'What caught your eye?',
    noWishText: 'Save things you like. Your choices will be here.',
    browse: 'Find a thing',
    noOwn: 'Start with one thing.',
    noOwnText: 'Take a photo of something you no longer use.',
    add: 'Add a thing',
    exchange: 'View swaps',
    addOffer: 'Add something to swap',
    reserved: 'In a swap',
    exchanged: 'Swapped',
    back: 'Back to things',
    swap: 'I want to swap',
    want: 'Save to Want',
    wantDone: 'Saved to Want',
    edit: 'Edit',
    remove: 'Delete',
    description: 'About this thing',
    readMore: 'Read more',
    readLess: 'Show less',
    owner: 'With',
    condition: 'Condition',
    category: 'Category',
    prevPhoto: 'Previous photo',
    nextPhoto: 'Next photo',
    photo: 'Photo',
    noPhoto: 'No photo',
    removeTitle: 'Delete this thing?',
    removeText: 'It leaves the catalogue right away. You’ll have 10 seconds to undo it from the message at the bottom of the screen.',
    cancel: 'Keep it',
    confirmRemove: 'Delete thing',
    locked: 'This thing is part of a swap.',
    finished: 'This thing has found a new owner.',
    working: 'Saving…',
    ownItem: 'Your thing',
  },
  cnr: {
    lead: 'Pronađi',
    flourish: 'svoje.',
    intro: 'Dobre stvari. Nove priče. Bez kupovine.',
    help: 'Kako radi razmjena',
    search: 'Šta tražiš?',
    clear: 'Obriši pretragu',
    categories: 'Kategorije',
    all: 'Sve',
    shortCats: ['Knjige', 'Igre', 'Audio', 'Foto', 'Za dom', 'Sport', 'Muzika', 'Odjeća', 'Ostalo'],
    wanted: 'Želim',
    wantedIntro: 'Tvoj izbor za sljedeću razmjenu.',
    own: 'Moje stvari',
    ownIntro: 'Stvari koje si spreman da proslijediš.',
    save: 'Dodaj u Želim',
    saved: 'Ukloni iz Želim',
    open: 'Otvori',
    more: 'Prikaži još',
    loadFail: 'Izbor nije sačuvan. Pokušaj ponovo.',
    noFind: 'Još nema rezultata.',
    noFindText: 'Probaj drugi naziv ili kategoriju.',
    clearFilters: 'Poništi pretragu',
    noWish: 'Šta ti se dopalo?',
    noWishText: 'Sačuvaj stvari koje želiš. Tvoj izbor biće ovdje.',
    browse: 'Pronađi stvar',
    noOwn: 'Počni od jedne stvari.',
    noOwnText: 'Fotografiši nešto što više ne koristiš.',
    add: 'Dodaj stvar',
    exchange: 'Pogledaj razmjene',
    addOffer: 'Dodaj stvar za razmjenu',
    reserved: 'U razmjeni',
    exchanged: 'Razmijenjeno',
    back: 'Nazad na stvari',
    swap: 'Želim da razmijenim',
    want: 'Dodaj u Želim',
    wantDone: 'U Želim',
    edit: 'Uredi',
    remove: 'Obriši',
    description: 'O ovoj stvari',
    readMore: 'Pročitaj sve',
    readLess: 'Prikaži manje',
    owner: 'Stvar je kod',
    condition: 'Stanje',
    category: 'Kategorija',
    prevPhoto: 'Prethodna fotografija',
    nextPhoto: 'Sljedeća fotografija',
    photo: 'Fotografija',
    noPhoto: 'Nema fotografije',
    removeTitle: 'Obrisati ovu stvar?',
    removeText: 'Odmah nestaje iz kataloga. Imaćeš 10 sekundi da poništiš brisanje dugmetom „Vrati“ na dnu ekrana.',
    cancel: 'Zadrži',
    confirmRemove: 'Obriši stvar',
    locked: 'Ova stvar je dio razmjene.',
    finished: 'Ova stvar je pronašla novog vlasnika.',
    working: 'Čuvamo…',
    ownItem: 'Tvoja stvar',
  },
  tr: {
    lead: 'Sana uygun',
    flourish: 'bir şey bul.',
    intro: 'Güzel eşyalar. Yeni hikâyeler. Alışverişsiz.',
    help: 'Takas nasıl işler',
    search: 'Ne arıyorsun?',
    clear: 'Aramayı temizle',
    categories: 'Kategoriler',
    all: 'Tümü',
    shortCats: ['Kitap', 'Oyun', 'Ses', 'Fotoğraf', 'Ev', 'Spor', 'Müzik', 'Giyim', 'Diğer'],
    wanted: 'İstiyorum',
    wantedIntro: 'Bir sonraki takas için seçtiklerin.',
    own: 'Eşyalarım',
    ownIntro: 'Yeni birine vermeye hazır olduğun eşyalar.',
    save: 'İstiyorum listesine ekle',
    saved: 'İstiyorum listesinden çıkar',
    open: 'Aç',
    more: 'Daha fazla göster',
    loadFail: 'Seçimin kaydedilemedi. Tekrar dene.',
    noFind: 'Henüz bir sonuç yok.',
    noFindText: 'Başka bir ad veya kategori dene.',
    clearFilters: 'Aramayı temizle',
    noWish: 'Neler ilgini çekti?',
    noWishText: 'Beğendiğin eşyaları kaydet. Seçtiklerin burada olacak.',
    browse: 'Bir eşya bul',
    noOwn: 'Bir eşya ile başla.',
    noOwnText: 'Artık kullanmadığın bir şeyin fotoğrafını çek.',
    add: 'Eşya ekle',
    exchange: 'Takasları gör',
    addOffer: 'Takas için eşya ekle',
    reserved: 'Takasta',
    exchanged: 'Takas edildi',
    back: 'Eşyalara dön',
    swap: 'Takas etmek istiyorum',
    want: 'İstiyorum listesine ekle',
    wantDone: 'İstiyorum listesinde',
    edit: 'Düzenle',
    remove: 'Sil',
    description: 'Bu eşya hakkında',
    readMore: 'Devamını oku',
    readLess: 'Daha az göster',
    owner: 'Eşyanın sahibi',
    condition: 'Durum',
    category: 'Kategori',
    prevPhoto: 'Önceki fotoğraf',
    nextPhoto: 'Sonraki fotoğraf',
    photo: 'Fotoğraf',
    noPhoto: 'Fotoğraf yok',
    removeTitle: 'Bu eşya silinsin mi?',
    removeText: 'Katalogdan hemen kaldırılır. Ekranın altındaki mesajdan 10 saniye içinde geri alabilirsin.',
    cancel: 'Kalsın',
    confirmRemove: 'Eşyayı sil',
    locked: 'Bu eşya bir takasa katılıyor.',
    finished: 'Bu eşya yeni sahibini buldu.',
    working: 'Kaydediliyor…',
    ownItem: 'Senin eşyan',
  },
};
function sc28CatalogText(language) {
  return sc28CatalogCopy[language] || sc28CatalogCopy.en;
}
function sc28ProductDescription(item) {
  const original = String(item.description || '').trim();
  if (item.source !== 'shopify') return original;
  let text = original
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#(?:39|x27);/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
  // These are store-policy sections from the imported catalogue, not facts
  // about a member's offered item. The source record itself is never changed.
  const policySections = [
    /\b(?:DELIVERY(?:\s*&\s*SETUP\s*OPTIONS)?|WARRANTY|RETURNS|SHIPPING|RENTAL TERMS)\b/,
    /\bReturns,?\s+Refunds(?:,?\s+and\s+|\s*&\s*)Replacements\b/i,
    /\bDelivery (?:Carrier and Courier Tracking|Timeframe|with Setup|Service)\b/i,
    /\b(?:Customer Services?|Hours of Service|Location ID|iHaveit SKU ID)\b/i,
    /\bPictures for every product\b/i,
    /\bVinyl Record (?:disc colour|Version)\b/i,
    /\bWarranty\s+(?:BILLINGHAM|[0-9]+[ -]YEAR)/,
  ];
  let end = text.length;
  for (const pattern of policySections) {
    const match = pattern.exec(text);
    if (match) end = Math.min(end, match.index);
  }
  text = text.slice(0, end).replace(/^(?:TESTED AND FULLY WORKING|PRODUCT DESCRIPTION|DESCRIPTION)\s*:?\s*/, '');
  const sentences = text.split(/(?<=[.!?])\s+(?=[A-ZА-ЯЁ0-9])/);
  text = sentences
    .filter(
      (sentence) =>
        !/(?:\bwe (?:ship|dispatch|offer next.day|deliver)|\borders? (?:are|will|must|placed)|\breturn policy\b|\bterms and conditions\b|\bcontact us\b|\bestimated delivery\b|\bshipping (?:options|carriers|costs)\b|\bmanufacturer[’']?s? warranty\b)/i.test(
          sentence,
        ),
    )
    .join(' ');
  return text
    .replace(/\bPRODUCT DESCRIPTION\s*$/, '')
    .replace(/\s+([,.!?;:])/g, '$1')
    .trim();
}
function sc28DescriptionPreview(description) {
  if (!description) return { text: '', more: false };
  const sentenceEnds = [...description.matchAll(/[.!?]["'’”]?(?=\s|$)/g)];
  let end = sentenceEnds.length >= 2 ? sentenceEnds[1].index + sentenceEnds[1][0].length : description.length;
  end = Math.min(end, 260);
  if (end >= description.length) return { text: description, more: false };
  const midSentence = end === 260 && description[end] && !/\s/.test(description[end]);
  if (midSentence) {
    const wordEnd = description.lastIndexOf(' ', end);
    if (wordEnd > 170) end = wordEnd;
  }
  return { text: description.slice(0, end).trim() + (midSentence ? '…' : ''), more: true };
}
function sc28IsWanted(wishes, id) {
  return wishes instanceof Set ? wishes.has(id) : Array.isArray(wishes) ? wishes.includes(id) : false;
}
function sc28CatalogCard({ item, language, own, liked, pending, onOpen, onWish, index }) {
  const q = sc28CatalogText(language),
    condition = sc28KnownCondition(item, language),
    locked = !!(item.scReserved || item.swappedAt);
  return scH(
    'article',
    { className: 'sc28-card', 'data-item-id': item.id },
    scH(
      'div',
      { className: 'sc28-card-media' },
      scH(
        'button',
        {
          type: 'button',
          className: 'sc28-card-open',
          onClick: () => onOpen(item.id),
          'aria-label': q.open + ': ' + sc28ItemName(item),
        },
        scH(sc28ItemPhoto, { item, alt: item.title, priority: index < 4 }),
      ),
      !own &&
        scH(
          'button',
          {
            type: 'button',
            className: 'sc28-card-heart' + (liked ? ' is-saved' : ''),
            'aria-label': (liked ? q.saved : q.save) + ': ' + sc28ItemName(item),
            'aria-pressed': liked,
            disabled: pending,
            onClick: () => onWish(item.id),
          },
          scH(sc28Icon, { name: liked ? 'check' : 'plus', size: 14 }),
          scH('span', null, q.wanted),
        ),
      own &&
        locked &&
        scH(
          'span',
          { className: 'sc28-card-status' + (item.swappedAt ? ' is-complete' : '') },
          item.swappedAt ? q.exchanged : q.reserved,
        ),
    ),
    scH(
      'div',
      { className: 'sc28-card-caption' },
      scH(
        'h2',
        null,
        scH('button', { type: 'button', onClick: () => onOpen(item.id), title: item.title }, sc28ItemName(item)),
      ),
      condition && scH('p', null, condition),
    ),
  );
}
function sc28Catalog({
  language = 'ru',
  tab = 'all',
  items = [],
  allItems = [],
  participants = [],
  activeParticipantId,
  wishes,
  query = '',
  onQuery,
  category = '',
  onCategory,
  onOpen,
  onWish,
  onBeforeDecision,
  onReviewAction,
  reviews,
  registered,
  deckKey,
  busy = false,
  resumeDecision,
  onResumeHandled,
  onAdd,
  onBrowse,
  onExchange,
  matchCount = 0,
  ownedCount = 0,
  notice,
  onHelp,
}) {
  const q = sc28CatalogText(language),
    [limit, setLimit] = w.useState(24),
    [pending, setPending] = w.useState([]),
    [error, setError] = w.useState(''),
    pendingRef = w.useRef(new Set()),
    isAll = tab === 'all';
  const phone = sc29UsePhone(),
    [mobileView, setMobileView] = w.useState(() => sc29ReadMobileView(registered)),
    [filtersOpen, setFiltersOpen] = w.useState(false),
    swipeMode = isAll && ((phone && mobileView === 'swipe') || !!sc29ResumeReview(resumeDecision));
  const setView = (value) => {
    setMobileView(value);
    sc29SaveMobileView(value);
    setError('');
  };
  w.useEffect(() => {
    setLimit(24);
    setError('');
  }, [query, category, tab]);
  const wish = async (id) => {
    if (pendingRef.current.has(id)) return;
    pendingRef.current.add(id);
    setPending([...pendingRef.current]);
    setError('');
    try {
      if ((await onWish(id)) === false) setError(q.loadFail);
    } catch {
      setError(q.loadFail);
    } finally {
      pendingRef.current.delete(id);
      setPending([...pendingRef.current]);
    }
  };
  const reset = () => {
    onQuery?.('');
    onCategory?.('');
  };
  const availableCategories = new Set(
    (allItems.length ? allItems : items)
      .filter((it) => !it.deletedAt && !it.swappedAt && it.ownerId !== activeParticipantId)
      .map((it) => it.category),
  );
  const emptyCatalog = isAll && !query && !category && !allItems.length;
  const emptyCopy = {
    ru: ['Здесь скоро появятся вещи.', 'Добавьте первую вещь для обмена.'],
    en: ['Things will appear here soon.', 'Add the first item to swap.'],
    cnr: ['Stvari će se uskoro pojaviti.', 'Dodaj prvu stvar za razmjenu.'],
    tr: ['Eşyalar yakında burada olacak.', 'Takas için ilk eşyayı ekle.'],
  }[language] || ['Things will appear here soon.', 'Add the first item to swap.'];
  const emptyTitle = emptyCatalog ? emptyCopy[0] : isAll ? q.noFind : tab === 'liked' ? q.noWish : q.noOwn;
  const emptyText = emptyCatalog ? emptyCopy[1] : isAll ? q.noFindText : tab === 'liked' ? q.noWishText : q.noOwnText;
  const emptyAction = isAll ? (query || category ? reset : onAdd) : tab === 'liked' ? onBrowse : onAdd;
  const emptyLabel = isAll ? (query || category ? q.clearFilters : q.add) : tab === 'liked' ? q.browse : q.add;
  return scH(
    'section',
    { className: 'sc28-catalog sc28-catalog-' + tab + (isAll && phone ? ' sc29-phone-discover' : '') },
    isAll && phone
      ? scH(sc29MobileDiscoverHead, {
          language,
          mode: mobileView,
          onMode: setView,
          filtersOpen,
          onFilters: () => setFiltersOpen((value) => !value),
          hasFilters: !!(query || category),
        })
      : isAll
        ? scH(
            'div',
            { className: 'sc28-catalog-hero' },
            scH(
              'div',
              { className: 'sc28-hero-copy' },
              scH('h1', null, q.lead + ' ', scH('em', null, q.flourish)),
              scH('p', null, q.intro),
            ),
            typeof sc28HeroArt === 'function' && scH('div', { className: 'sc28-hero-art' }, scH(sc28HeroArt, {})),
            onHelp &&
              scH(
                'button',
                { type: 'button', className: 'sc28-hero-help', onClick: onHelp },
                q.help,
                scH(sc28Icon, { name: 'arrowRight', size: 20 }),
              ),
          )
        : scH(
            'header',
            { className: 'sc28-list-heading' },
            scH(
              'div',
              null,
              scH('h1', null, tab === 'liked' ? q.wanted : q.own),
              scH('p', null, tab === 'liked' ? q.wantedIntro : q.ownIntro),
            ),
            tab === 'my' &&
              items.length > 0 &&
              scH(
                'button',
                { type: 'button', className: 'sc28-button primary', onClick: onAdd },
                scH(sc28Icon, { name: 'plus', size: 20 }),
                q.add,
              ),
            tab === 'liked' &&
              items.length > 0 &&
              scH(
                'button',
                {
                  type: 'button',
                  className: 'sc28-button primary',
                  onClick: ownedCount ? () => onExchange?.() : onAdd,
                },
                ownedCount ? q.exchange : q.addOffer,
                scH(sc28Icon, { name: 'arrowRight', size: 19 }),
              ),
          ),
    isAll &&
      (!phone || filtersOpen) &&
      scH(
        'div',
        { className: phone ? 'sc29-mobile-filters' : undefined },
        scH(
          'div',
          { className: 'sc28-search-field' },
          scH(sc28Icon, { name: 'search', size: 23 }),
          scH('input', {
            type: 'search',
            value: query,
            onChange: (e) => onQuery(e.target.value),
            placeholder: q.search,
            'aria-label': q.search,
          }),
          query &&
            scH(
              'button',
              { type: 'button', className: 'sc28-icon-button', 'aria-label': q.clear, onClick: () => onQuery('') },
              scH(sc28Icon, { name: 'close', size: 18 }),
            ),
        ),
        scH(
          'nav',
          { className: 'sc28-category-strip', 'aria-label': q.categories },
          scH('button', { type: 'button', 'aria-pressed': !category, onClick: () => onCategory('') }, q.all),
          ...xd.map((cat, index) =>
            availableCategories.has(cat) || category === cat
              ? scH(
                  'button',
                  { type: 'button', key: cat, 'aria-pressed': category === cat, onClick: () => onCategory(cat) },
                  q.shortCats[index],
                )
              : null,
          ),
        ),
      ),
    notice && scH('div', { className: 'sc28-catalog-notice', role: 'status' }, notice),
    error && scH('p', { className: 'sc28-inline-error', role: 'alert' }, error),
    items.length && swipeMode
      ? scH(sc29SwipeDeck, {
          language,
          items,
          wishes,
          onBeforeDecision,
          onReviewAction,
          reviews,
          registered,
          onOpen,
          onGrid: () => setView('grid'),
          deckKey: deckKey || activeParticipantId,
          filterKey: category + '\n' + query,
          busy,
          resumeDecision,
          onResumeHandled,
        })
      : items.length
        ? scH(
            w.Fragment,
            null,
            scH(
              'div',
              { className: 'sc28-catalog-grid' },
              ...items
                .slice(0, limit)
                .map((item, index) =>
                  scH(sc28CatalogCard, {
                    key: item.id,
                    item,
                    index,
                    language,
                    own: item.ownerId === activeParticipantId,
                    liked: sc28IsWanted(wishes, item.id),
                    pending: pending.includes(item.id),
                    onOpen,
                    onWish: wish,
                  }),
                ),
            ),
            limit < items.length &&
              scH(
                'div',
                { className: 'sc28-catalog-more' },
                scH(
                  'button',
                  { type: 'button', className: 'sc28-button-secondary', onClick: () => setLimit((n) => n + 24) },
                  q.more,
                  scH(sc28Icon, { name: 'plus', size: 18 }),
                ),
              ),
          )
        : scH(
            'div',
            { className: 'sc28-catalog-empty' },
            scH(
              'span',
              { className: 'sc28-empty-mark', 'aria-hidden': true },
              scH(sc28Icon, { name: tab === 'liked' ? 'heart' : isAll ? 'search' : 'plus', size: 34 }),
            ),
            scH('h2', null, emptyTitle),
            scH('p', null, emptyText),
            scH(
              'button',
              { type: 'button', className: 'sc28-button primary', onClick: emptyAction },
              emptyLabel,
              scH(sc28Icon, { name: 'arrowRight', size: 19 }),
            ),
          ),
  );
}
function sc28Detail({
  language = 'ru',
  item,
  person,
  own = false,
  liked = false,
  busy = false,
  onBack,
  onWish,
  onExchange,
  onEdit,
  onDelete,
  onAdd,
}) {
  const q = sc28CatalogText(language),
    [photo, setPhoto] = w.useState(0),
    [expanded, setExpanded] = w.useState(false),
    [confirmDelete, setConfirmDelete] = w.useState(false),
    [pending, setPending] = w.useState(false),
    [error, setError] = w.useState(''),
    flight = w.useRef(false),
    confirmHeading = w.useRef(null),
    deleteTrigger = w.useRef(null),
    confirmWasOpen = w.useRef(false);
  w.useEffect(() => {
    if (confirmDelete) confirmHeading.current?.focus();
    else if (confirmWasOpen.current) deleteTrigger.current?.focus();
    confirmWasOpen.current = confirmDelete;
  }, [confirmDelete]);
  w.useEffect(() => {
    setPhoto(0);
    setExpanded(false);
    setConfirmDelete(false);
    setError('');
  }, [item?.id]);
  if (!item) return null;
  const photos = gd(item),
    condition = sc28KnownCondition(item, language),
    locked = !!(item.scReserved || item.swappedAt),
    disabled = busy || pending;
  const description = sc28ProductDescription(item),
    preview = sc28DescriptionPreview(description),
    long = preview.more;
  const act = async (callback) => {
    if (flight.current || busy) return;
    flight.current = true;
    setPending(true);
    setError('');
    try {
      if ((await callback()) === false) setError(q.loadFail);
    } catch {
      setError(q.loadFail);
    } finally {
      flight.current = false;
      setPending(false);
    }
  };
  const step = (delta) => setPhoto((n) => (n + delta + photos.length) % photos.length);
  return scH(
    'section',
    { className: 'sc28-detail' },
    scH(
      'button',
      { type: 'button', className: 'sc28-detail-back sc28-text-button', onClick: onBack },
      scH(sc28Icon, { name: 'arrowLeft', size: 19 }),
      q.back,
    ),
    scH(
      'div',
      { className: 'sc28-detail-layout' },
      scH(
        'div',
        { className: 'sc28-detail-gallery' },
        scH(
          'div',
          {
            className: 'sc28-detail-photo',
            tabIndex: photos.length > 1 ? 0 : undefined,
            'aria-label': photos.length > 1 ? q.photo + ' ' + (photo + 1) + ' / ' + photos.length : undefined,
            onKeyDown: (event) => {
              if (photos.length > 1 && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
                event.preventDefault();
                step(event.key === 'ArrowRight' ? 1 : -1);
              }
            },
          },
          scH(sc28ItemPhoto, { item, index: photo, alt: item.title, priority: true }),
          photos.length > 1 &&
            scH(
              w.Fragment,
              null,
              scH(
                'button',
                {
                  type: 'button',
                  className: 'sc28-gallery-arrow prev',
                  'aria-label': q.prevPhoto,
                  onClick: () => step(-1),
                },
                scH(sc28Icon, { name: 'arrowLeft', size: 20 }),
              ),
              scH(
                'button',
                {
                  type: 'button',
                  className: 'sc28-gallery-arrow next',
                  'aria-label': q.nextPhoto,
                  onClick: () => step(1),
                },
                scH(sc28Icon, { name: 'arrowRight', size: 20 }),
              ),
              scH('span', { className: 'sc28-photo-number' }, photo + 1 + ' / ' + photos.length),
            ),
        ),
        photos.length > 1 &&
          scH(
            'div',
            { className: 'sc28-detail-thumbs', 'aria-label': q.photo },
            ...photos.map((url, index) =>
              scH(
                'button',
                {
                  type: 'button',
                  key: index,
                  'aria-label': q.photo + ' ' + (index + 1),
                  'aria-pressed': photo === index,
                  onClick: () => setPhoto(index),
                },
                scH('img', { src: x(url), alt: '', loading: 'lazy' }),
              ),
            ),
          ),
      ),
      scH(
        'div',
        { className: 'sc28-detail-copy' },
        scH('p', { className: 'sc28-detail-category' }, ad[language]?.categories[item.category] || item.category),
        scH('h1', null, sc28ItemName(item)),
        condition && scH('p', { className: 'sc28-detail-condition' }, condition),
        person &&
          scH(
            'div',
            { className: 'sc28-detail-person' },
            scH(
              'span',
              { className: 'sc28-person-avatar', 'aria-hidden': true },
              person.avatar
                ? scH('img', { src: person.avatar, alt: '', className: 'sc30-avatar-image' })
                : typeof sc26Initials === 'function'
                  ? sc26Initials(person.name)
                  : String(person.name || '?')
                      .slice(0, 2)
                      .toUpperCase(),
            ),
            scH(
              'div',
              null,
              scH('small', null, own ? q.ownItem : q.owner),
              scH('strong', null, person.name),
            ),
          ),
        locked
          ? scH(
              'p',
              { className: 'sc28-detail-state' },
              scH(sc28Icon, { name: item.swappedAt ? 'check' : 'swap', size: 21 }),
              item.swappedAt ? q.finished : q.locked,
            )
          : own
            ? scH(
                'div',
                { className: 'sc28-detail-actions' },
                scH(
                  'button',
                  { type: 'button', className: 'sc28-button primary', disabled, onClick: () => onEdit(item) },
                  scH(sc28Icon, { name: 'edit', size: 19 }),
                  q.edit,
                ),
                scH(
                  'button',
                  {
                    type: 'button',
                    ref: deleteTrigger,
                    className: 'sc28-icon-button sc28-delete-trigger',
                    'aria-label': q.remove,
                    'aria-expanded': confirmDelete,
                    disabled,
                    onClick: () => setConfirmDelete(true),
                  },
                  scH(sc28Icon, { name: 'trash', size: 20 }),
                ),
              )
            : scH(
                'div',
                { className: 'sc28-detail-actions' },
                scH(
                  'button',
                  {
                    type: 'button',
                    className: 'sc28-button primary',
                    disabled,
                    onClick: () => act(() => onExchange(item.id)),
                  },
                  q.swap,
                  scH(sc28Icon, { name: 'arrowRight', size: 21 }),
                ),
                scH(
                  'button',
                  {
                    type: 'button',
                    className: 'sc28-button-secondary sc28-detail-save' + (liked ? ' is-saved' : ''),
                    'aria-pressed': liked,
                    'aria-label': liked ? q.saved : q.save,
                    disabled,
                    onClick: () => act(() => onWish(item.id)),
                  },
                  scH(sc28Icon, { name: liked ? 'check' : 'heart', size: 19 }),
                  liked ? q.wantDone : q.want,
                ),
              ),
        confirmDelete &&
          scH(
            'div',
            {
              className: 'sc28-delete-confirm',
              role: 'group',
              'aria-labelledby': 'sc28-delete-title',
              'aria-describedby': 'sc28-delete-text',
              onKeyDown: (event) => {
                if (event.key === 'Escape' && !disabled) setConfirmDelete(false);
              },
            },
            scH('h2', { id: 'sc28-delete-title', ref: confirmHeading, tabIndex: -1 }, q.removeTitle),
            scH('p', { id: 'sc28-delete-text' }, q.removeText),
            scH(
              'div',
              null,
              scH(
                'button',
                {
                  type: 'button',
                  className: 'sc28-button-secondary',
                  disabled,
                  onClick: () => setConfirmDelete(false),
                },
                q.cancel,
              ),
              scH(
                'button',
                {
                  type: 'button',
                  className: 'sc28-button sc28-button-danger',
                  disabled,
                  onClick: () => act(() => onDelete(item.id)),
                },
                q.confirmRemove,
              ),
            ),
          ),
        error && scH('p', { className: 'sc28-inline-error', role: 'alert' }, error),
        description &&
          scH(
            'div',
            { className: 'sc28-detail-description' },
            scH('h2', null, q.description),
            scH('p', null, expanded ? description : preview.text),
            long &&
              scH(
                'button',
                {
                  type: 'button',
                  className: 'sc28-text-button',
                  'aria-expanded': expanded,
                  onClick: () => setExpanded((v) => !v),
                },
                expanded ? q.readLess : q.readMore,
                scH(sc28Icon, { name: 'chevron', size: 16 }),
              ),
          ),
      ),
    ),
  );
}

export { sc28Detail, sc28Catalog };
