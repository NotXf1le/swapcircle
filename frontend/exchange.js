import * as w from 'react';
import { exchangeEngine as sc8 } from '../server/engine.js';
import { sc28ItemTitle, sc28Icon } from './base.js';
import { sc26Title, gd, scH, x, sc7Part } from './runtime.js';

/* SwapCircle v28: an exchange is a pair of things and one next action. */
const sc28ExchangeCopy = {
  ru: {
    all: 'Все обмены',
    title: 'Обмены',
    proposal: 'Вам подходит такой обмен?',
    waiting: 'Ждём остальных.',
    meeting: 'Когда встретимся?',
    ready: 'Всё готово к встрече.',
    review: 'Разберёмся с передачей.',
    complete: 'У вещей новые хозяева!',
    stages: ['Согласие', 'Встреча', 'Передача'],
    give: 'Отдаёте',
    receive: 'Получаете',
    to: 'Для',
    from: 'От',
    you: 'Вы',
    person: 'Участник',
    people: (n) =>
      'В обмене ' +
      n +
      ' ' +
      (n % 10 === 1 && n % 100 !== 11
        ? 'человек'
        : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)
          ? 'человека'
          : 'человек'),
    everyone: 'Каждый получит то, что выбрал.',
    acceptHelp: 'Согласитесь, если готовы отдать эту вещь.',
    accept: 'Согласиться на обмен',
    decline: 'Не подходит',
    agreed: 'Вы согласились',
    replies: (n, total) => 'Согласны ' + n + ' из ' + total,
    waitingHelp: 'Вещи зарезервированы. Продолжим, когда все согласятся.',
    pending: 'Ждём ответа',
    confirmed: 'Подтверждено',
    meetingHelp: 'Предложите удобное время.',
    date: 'Дата и время',
    propose: 'Предложить время',
    proposedMeeting: 'Встреча в студенческом кафе UDG',
    confirmMeeting: 'Мне подходит',
    changeMeeting: 'Другое время',
    meetingWaiting: 'Ждём подтверждения времени.',
    meetingReplies: (n, total) => 'Время подходит ' + n + ' из ' + total,
    meetingPlace: 'Студенческое кафе UDG · Подгорица',
    placeHelp: 'Встречаемся в студенческом кафе на кампусе UDG.',
    quickTimes: 'Быстрый выбор',
    otherTime: 'Или выберите своё время',
    proposedBy: n => 'Предложил(а): ' + n,
    declineTitle: 'Отказаться от обмена?',
    declineHelp: 'Обмен закончится для всех участников, а вещи снова станут доступны.',
    declineYes: 'Да, отказаться',
    yourTurn: 'Ваш ход',
    handover: 'Обменяйтесь вещами.',
    handoverHelp: 'Осмотрите вещь. Отметьте только то, что уже произошло.',
    got: 'Вещь получил(а)',
    gave: 'Свою вещь отдал(а)',
    gotDone: 'Получение подтверждено',
    gaveDone: 'Передача подтверждена',
    yoursDone: 'Ваша часть готова.',
    othersFinish: 'Остальные участники ещё подтверждают передачу.',
    reviewHelp: 'Вещи остаются в резерве. Подтвердите только состоявшиеся передачи.',
    confirmGot: 'Вещь уже у вас?',
    confirmGave: 'Вы уже передали свою вещь?',
    yesGot: 'Да, вещь у меня',
    yesGave: 'Да, передал(а)',
    back: 'Назад',
    cancel: 'Отменить обмен',
    cancelTitle: 'Отменить этот обмен?',
    cancelHelp: 'Вещи снова станут доступны. Остальные участники увидят отмену.',
    cancelYes: 'Да, отменить',
    issue: 'Возникла проблема',
    issueTitle: 'Приостановить обмен?',
    issueHelp: 'Вещи останутся в резерве. Уже подтверждённые передачи сохранятся.',
    issueYes: 'Приостановить',
    options: 'Другие действия',
    history: 'Прошлые обмены',
    active: 'Сейчас',
    noActive: 'Активных обменов нет.',
    browse: 'Найти ещё что-нибудь',
    finished: 'Обмен завершён и сохранён в истории.',
    completed: 'Завершён',
    declined: 'Не подошёл',
    cancelled: 'Отменён',
    expired: 'Срок истёк',
    reserved: 'В резерве',
    deadline: 'Ответить до',
    emptyOffer: 'Что готовы отдать?',
    emptyWish: 'Что хотите взамен?',
    searching: 'Ищем ваш обмен.',
    offerHelp: 'Добавьте вещь, которой уже не пользуетесь.',
    wishHelp: 'Отметьте в находках то, что хочется получить.',
    searchingHelp: 'Ваш выбор сохранён. Обмен появится, когда желания участников совпадут.',
    add: 'Добавить вещь',
    explore: 'Посмотреть находки',
    how: 'Как получается обмен?',
    howHelp:
      'Вы отдаёте свою вещь одному участнику, а нужную получаете от другого. Каждый заранее видит свою пару вещей и соглашается с ней.',
    offline: 'Нет связи. Когда подключение восстановится, можно продолжить.',
    failed: 'Не получилось сохранить. Попробуйте ещё раз.',
    busy: 'Сохраняем…',
    details: 'Кто кому передаёт',
    open: 'Открыть обмен',
    noPhoto: 'Без фото',
  },
  en: {
    all: 'All swaps',
    title: 'Swaps',
    proposal: 'Does this swap work for you?',
    waiting: 'Waiting for the others.',
    meeting: 'When shall we meet?',
    ready: 'You’re ready to meet.',
    review: 'Let’s check the handover.',
    complete: 'A new home for your things!',
    stages: ['Agreement', 'Meeting', 'Handover'],
    give: 'You give',
    receive: 'You receive',
    to: 'To',
    from: 'From',
    you: 'You',
    person: 'Participant',
    people: (n) => n + ' people in this swap',
    everyone: 'Everyone gets what they chose.',
    acceptHelp: 'Agree if you’re happy to give this item.',
    accept: 'Agree to this swap',
    decline: 'Not for me',
    agreed: 'You agreed',
    replies: (n, total) => n + ' of ' + total + ' agreed',
    waitingHelp: 'The items are reserved. We’ll continue when everyone agrees.',
    pending: 'Waiting for a reply',
    confirmed: 'Confirmed',
    meetingHelp: 'Suggest a time that works for you.',
    date: 'Date and time',
    propose: 'Suggest a time',
    proposedMeeting: 'Meet at the UDG student café',
    confirmMeeting: 'That works for me',
    changeMeeting: 'Another time',
    meetingWaiting: 'Waiting for everyone to confirm the time.',
    meetingReplies: (n, total) => n + ' of ' + total + ' confirmed the time',
    meetingPlace: 'UDG student café · Podgorica',
    placeHelp: 'You’ll meet in the student café on the UDG campus.',
    quickTimes: 'Quick picks',
    otherTime: 'Or pick your own time',
    proposedBy: n => 'Suggested by ' + n,
    declineTitle: 'Turn down this swap?',
    declineHelp: 'The swap ends for everyone in it, and the items become available again.',
    declineYes: 'Yes, turn it down',
    yourTurn: 'Your turn',
    handover: 'Time to exchange your things.',
    handoverHelp: 'Check the item. Only confirm what has already happened.',
    got: 'I received the item',
    gave: 'I handed over my item',
    gotDone: 'Receipt confirmed',
    gaveDone: 'Handover confirmed',
    yoursDone: 'Your part is done.',
    othersFinish: 'The others are still confirming their handovers.',
    reviewHelp: 'Items stay reserved. Only confirm completed handovers.',
    confirmGot: 'Do you have the item now?',
    confirmGave: 'Have you handed over your item?',
    yesGot: 'Yes, I have it',
    yesGave: 'Yes, I handed it over',
    back: 'Back',
    cancel: 'Cancel this swap',
    cancelTitle: 'Cancel this swap?',
    cancelHelp: 'The items will become available again. The others will see the cancellation.',
    cancelYes: 'Yes, cancel it',
    issue: 'There’s a problem',
    issueTitle: 'Pause this swap?',
    issueHelp: 'Items will stay reserved. Completed confirmations will be kept.',
    issueYes: 'Pause the swap',
    options: 'Other actions',
    history: 'Past swaps',
    active: 'In progress',
    noActive: 'No active swaps.',
    browse: 'Find something else',
    finished: 'Your completed swap is saved in your history.',
    completed: 'Completed',
    declined: 'Declined',
    cancelled: 'Cancelled',
    expired: 'Expired',
    reserved: 'Reserved',
    deadline: 'Reply by',
    emptyOffer: 'What can you give?',
    emptyWish: 'What would you like in return?',
    searching: 'Looking for your swap.',
    offerHelp: 'Add an item you no longer use.',
    wishHelp: 'Save the things you’d like to receive.',
    searchingHelp: 'Your choices are saved. A swap will appear when people’s wishes align.',
    add: 'Add an item',
    explore: 'Explore things',
    how: 'How does a circle work?',
    howHelp:
      'You give your item to one person and receive the thing you want from another. Everyone sees their own pair of things and agrees before the swap.',
    offline: 'You’re offline. Continue when the connection returns.',
    failed: 'Couldn’t save that. Please try again.',
    busy: 'Saving…',
    details: 'Who gives what to whom',
    open: 'Open swap',
    noPhoto: 'No photo',
  },
  cnr: {
    all: 'Sve razmjene',
    title: 'Razmjene',
    proposal: 'Odgovara li ti ova razmjena?',
    waiting: 'Čekamo ostale.',
    meeting: 'Kada se vidimo?',
    ready: 'Sve je spremno za susret.',
    review: 'Provjerimo primopredaju.',
    complete: 'Stvari imaju novi dom!',
    stages: ['Saglasnost', 'Susret', 'Predaja'],
    give: 'Daješ',
    receive: 'Dobijaš',
    to: 'Za',
    from: 'Od',
    you: 'Ti',
    person: 'Učesnik',
    people: (n) => n + ' učesnika u razmjeni',
    everyone: 'Svako dobija ono što je izabrao.',
    acceptHelp: 'Prihvati ako želiš da predaš ovu stvar.',
    accept: 'Prihvati razmjenu',
    decline: 'Ne odgovara mi',
    agreed: 'Prihvatio/la si',
    replies: (n, total) => n + ' od ' + total + ' je prihvatilo',
    waitingHelp: 'Stvari su rezervisane. Nastavljamo kada svi prihvate.',
    pending: 'Čekamo odgovor',
    confirmed: 'Potvrđeno',
    meetingHelp: 'Predloži vrijeme koje ti odgovara.',
    date: 'Datum i vrijeme',
    propose: 'Predloži vrijeme',
    proposedMeeting: 'Susret u studentskom kafiću UDG-a',
    confirmMeeting: 'Odgovara mi',
    changeMeeting: 'Drugo vrijeme',
    meetingWaiting: 'Čekamo potvrdu termina.',
    meetingReplies: (n, total) => n + ' od ' + total + ' je potvrdilo termin',
    meetingPlace: 'Studentski kafić UDG · Podgorica',
    placeHelp: 'Vidite se u studentskom kafiću na kampusu UDG-a.',
    quickTimes: 'Brzi izbor',
    otherTime: 'Ili izaberi svoje vrijeme',
    proposedBy: n => 'Predložio/la: ' + n,
    declineTitle: 'Odbiti ovu razmjenu?',
    declineHelp: 'Razmjena se završava za sve učesnike, a stvari ponovo postaju dostupne.',
    declineYes: 'Da, odbij',
    yourTurn: 'Na tebi je red',
    handover: 'Vrijeme je za razmjenu.',
    handoverHelp: 'Pregledaj stvar. Potvrdi samo ono što je već obavljeno.',
    got: 'Preuzeo/la sam stvar',
    gave: 'Predao/la sam stvar',
    gotDone: 'Preuzimanje potvrđeno',
    gaveDone: 'Predaja potvrđena',
    yoursDone: 'Tvoj dio je gotov.',
    othersFinish: 'Ostali još potvrđuju svoje primopredaje.',
    reviewHelp: 'Stvari ostaju rezervisane. Potvrdi samo obavljene primopredaje.',
    confirmGot: 'Da li je stvar sada kod tebe?',
    confirmGave: 'Da li si predao/la svoju stvar?',
    yesGot: 'Da, preuzeo/la sam je',
    yesGave: 'Da, predao/la sam je',
    back: 'Nazad',
    cancel: 'Otkaži razmjenu',
    cancelTitle: 'Otkazati ovu razmjenu?',
    cancelHelp: 'Stvari će ponovo biti dostupne. Ostali će vidjeti otkazivanje.',
    cancelYes: 'Da, otkaži',
    issue: 'Imam problem',
    issueTitle: 'Zaustaviti razmjenu?',
    issueHelp: 'Stvari ostaju rezervisane. Već potvrđene predaje se čuvaju.',
    issueYes: 'Zaustavi razmjenu',
    options: 'Ostale radnje',
    history: 'Prethodne razmjene',
    active: 'U toku',
    noActive: 'Nema aktivnih razmjena.',
    browse: 'Pronađi nešto novo',
    finished: 'Završena razmjena je sačuvana u istoriji.',
    completed: 'Završeno',
    declined: 'Odbijeno',
    cancelled: 'Otkazano',
    expired: 'Rok je istekao',
    reserved: 'Rezervisano',
    deadline: 'Odgovori do',
    emptyOffer: 'Šta možeš da ponudiš?',
    emptyWish: 'Šta želiš zauzvrat?',
    searching: 'Tražimo tvoju razmjenu.',
    offerHelp: 'Dodaj stvar koju više ne koristiš.',
    wishHelp: 'Sačuvaj stvari koje želiš da dobiješ.',
    searchingHelp: 'Tvoj izbor je sačuvan. Razmjena se pojavljuje kada se želje poklope.',
    add: 'Dodaj stvar',
    explore: 'Pogledaj stvari',
    how: 'Kako funkcioniše krug?',
    howHelp:
      'Svoju stvar daješ jednoj osobi, a željenu dobijaš od druge. Svako unaprijed vidi svoj par stvari i prihvata razmjenu.',
    offline: 'Nema veze. Nastavi kada se veza vrati.',
    failed: 'Čuvanje nije uspjelo. Pokušaj ponovo.',
    busy: 'Čuvamo…',
    details: 'Ko kome predaje',
    open: 'Otvori razmjenu',
    noPhoto: 'Bez slike',
  },
  tr: {
    all: 'Tüm takaslar',
    title: 'Takaslar',
    proposal: 'Bu takas sana uygun mu?',
    waiting: 'Diğerlerini bekliyoruz.',
    meeting: 'Ne zaman buluşalım?',
    ready: 'Buluşmaya hazırsınız.',
    review: 'Teslimi kontrol edelim.',
    complete: 'Eşyalar yeni evinde!',
    stages: ['Onay', 'Buluşma', 'Teslim'],
    give: 'Veriyorsun',
    receive: 'Alıyorsun',
    to: 'Kime',
    from: 'Kimden',
    you: 'Sen',
    person: 'Katılımcı',
    people: (n) => 'Bu takasta ' + n + ' kişi var',
    everyone: 'Herkes seçtiği şeyi alır.',
    acceptHelp: 'Bu eşyayı vermek istiyorsan kabul et.',
    accept: 'Takası kabul et',
    decline: 'Bana uygun değil',
    agreed: 'Kabul ettin',
    replies: (n, total) => total + ' kişiden ' + n + ' kişi kabul etti',
    waitingHelp: 'Eşyalar rezerve edildi. Herkes kabul edince devam edeceğiz.',
    pending: 'Yanıt bekleniyor',
    confirmed: 'Onaylandı',
    meetingHelp: 'Sana uygun bir saat öner.',
    date: 'Tarih ve saat',
    propose: 'Saat öner',
    proposedMeeting: 'UDG öğrenci kafesinde buluşma',
    confirmMeeting: 'Bana uygun',
    changeMeeting: 'Başka bir saat',
    meetingWaiting: 'Herkesin saati onaylamasını bekliyoruz.',
    meetingReplies: (n, total) => total + ' kişiden ' + n + ' kişi saati onayladı',
    meetingPlace: 'UDG öğrenci kafesi · Podgorica',
    placeHelp: 'UDG kampüsündeki öğrenci kafesinde buluşacaksınız.',
    quickTimes: 'Hızlı seçim',
    otherTime: 'Ya da kendi saatini seç',
    proposedBy: n => 'Öneren: ' + n,
    declineTitle: 'Bu takas reddedilsin mi?',
    declineHelp: 'Takas herkes için sona erer ve eşyalar yeniden kullanılabilir olur.',
    declineYes: 'Evet, reddet',
    yourTurn: 'Sıra sende',
    handover: 'Eşyaları takas etme zamanı.',
    handoverHelp: 'Eşyayı kontrol et. Yalnızca gerçekleşen teslimleri onayla.',
    got: 'Eşyayı aldım',
    gave: 'Eşyamı teslim ettim',
    gotDone: 'Alım onaylandı',
    gaveDone: 'Teslim onaylandı',
    yoursDone: 'Senin kısmın tamam.',
    othersFinish: 'Diğerleri hâlâ teslimlerini onaylıyor.',
    reviewHelp: 'Eşyalar rezerve kalır. Yalnızca gerçekleşen teslimleri onayla.',
    confirmGot: 'Eşya artık sende mi?',
    confirmGave: 'Eşyanı teslim ettin mi?',
    yesGot: 'Evet, eşya bende',
    yesGave: 'Evet, teslim ettim',
    back: 'Geri',
    cancel: 'Takası iptal et',
    cancelTitle: 'Bu takas iptal edilsin mi?',
    cancelHelp: 'Eşyalar yeniden kullanılabilir olacak. Diğerleri iptali görecek.',
    cancelYes: 'Evet, iptal et',
    issue: 'Bir sorun var',
    issueTitle: 'Takas duraklatılsın mı?',
    issueHelp: 'Eşyalar rezerve kalır. Verilen teslim onayları korunur.',
    issueYes: 'Takası duraklat',
    options: 'Diğer işlemler',
    history: 'Geçmiş takaslar',
    active: 'Devam ediyor',
    noActive: 'Aktif takas yok.',
    browse: 'Başka bir şey bul',
    finished: 'Tamamlanan takas geçmişine kaydedildi.',
    completed: 'Tamamlandı',
    declined: 'Reddedildi',
    cancelled: 'İptal edildi',
    expired: 'Süresi doldu',
    reserved: 'Rezerve',
    deadline: 'Yanıt için son tarih',
    emptyOffer: 'Ne verebilirsin?',
    emptyWish: 'Karşılığında ne istersin?',
    searching: 'Takasını arıyoruz.',
    offerHelp: 'Artık kullanmadığın bir eşya ekle.',
    wishHelp: 'Almak istediğin eşyaları kaydet.',
    searchingHelp: 'Seçimlerin kaydedildi. İstekler eşleştiğinde bir takas görünecek.',
    add: 'Eşya ekle',
    explore: 'Eşyaları keşfet',
    how: 'Takas döngüsü nasıl işler?',
    howHelp:
      'Eşyanı bir kişiye verir, istediğin eşyayı başka birinden alırsın. Herkes kendi eşya çiftini önceden görüp kabul eder.',
    offline: 'Bağlantı yok. Bağlantı döndüğünde devam et.',
    failed: 'Kaydedilemedi. Tekrar dene.',
    busy: 'Kaydediliyor…',
    details: 'Kim kime ne veriyor',
    open: 'Takası aç',
    noPhoto: 'Fotoğraf yok',
  },
};

function sc28ExchangeText(language) {
  return sc28ExchangeCopy[language] || sc28ExchangeCopy.en;
}
function sc28ExchangeTitle(item, step) {
  return item
    ? typeof sc28ItemTitle === 'function'
      ? sc28ItemTitle(item)
      : typeof sc26Title === 'function'
        ? sc26Title(item)
        : item.title
    : step?.itemGivenTitle || '';
}
function sc28ScrollExchangeHeading(heading) {
  if (!heading) return;
  const rect = heading.getBoundingClientRect();
  if (rect.top >= 16 && rect.bottom <= window.innerHeight - 88) return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - 24), behavior: reduced ? 'instant' : 'smooth' });
}
function sc28ExchangeDate(timestamp, language) {
  if (!timestamp) return '';
  try {
    return new Intl.DateTimeFormat(language === 'cnr' ? 'sr-Latn-ME' : language, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleString();
  }
}
function sc28NeedsAction(c, uid) {
  if (!c || !uid) return false;
  if (['proposed', 'waiting'].includes(c.status)) return !(c.accepted || []).includes(uid);
  if (c.status === 'meeting') return !c.meeting || !(c.meetingAccepted || []).includes(uid);
  if (['ready', 'review'].includes(c.status)) {
    const { give, receive } = sc7Part(c, uid),
      confirmed = new Set(c.confirmed || []);
    return (
      (!!receive && !confirmed.has(sc8.stepKey(receive, uid))) || (!!give && !confirmed.has(sc8.stepKey(give, uid)))
    );
  }
  return false;
}
function sc28MeetingSlots(now = Date.now()) {
  const slots = [];
  for (let day = 1; day <= 3 && slots.length < 4; day++) {
    for (const hour of [12, 15]) {
      const d = new Date(now);
      d.setDate(d.getDate() + day);
      d.setHours(hour, 0, 0, 0);
      if (d.getDay() !== 0 && slots.length < 4) slots.push(d.getTime());
    }
  }
  return slots;
}
function sc28SlotLabel(timestamp, language) {
  try {
    return new Intl.DateTimeFormat(language === 'cnr' ? 'sr-Latn-ME' : language, {
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleString();
  }
}
function sc28ExchangeInputDate(timestamp) {
  const date = new Date(timestamp);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
function sc28ExchangePicture({ item, step, className = '' }) {
  const photos = item ? gd(item) : [];
  const [failed, setFailed] = w.useState(false);
  w.useEffect(() => setFailed(false), [item?.id]);
  return scH(
    'div',
    { className: 'sc28-exchange-photo ' + className },
    photos[0] && !failed
      ? scH('img', {
          src: x(photos[0]),
          alt: sc28ExchangeTitle(item, step),
          decoding: 'async',
          onError: () => setFailed(true),
        })
      : scH(sc28Icon, { name: 'swap', size: 48 }),
  );
}

function sc28ExchangeProgress({ language, phase, complete }) {
  const q = sc28ExchangeText(language);
  return scH(
    'ol',
    { className: 'sc28-exchange-progress', 'aria-label': q.title },
    ...q.stages.map((label, index) =>
      scH(
        'li',
        {
          key: label,
          className: index === phase && !complete ? 'is-current' : index < phase || complete ? 'is-done' : '',
          'aria-current': index === phase && !complete ? 'step' : undefined,
        },
        scH(
          'span',
          { 'aria-hidden': true },
          index < phase || complete ? scH(sc28Icon, { name: 'check', size: 17 }) : index + 1,
        ),
        label,
      ),
    ),
  );
}

function sc28ExchangeMeetingForm({ language, cycle, onAction, busy, working = busy, onCancel }) {
  const q = sc28ExchangeText(language);
  const slots = w.useMemo(() => sc28MeetingSlots(), []);
  const [time, setTime] = w.useState(() => sc28ExchangeInputDate(cycle.meeting?.time || slots[0]));
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const value = new Date(time).getTime();
    const ok = await onAction({ type: 'meeting', id: cycle.id, time: value });
    if (ok) onCancel?.();
  }
  return scH(
    'form',
    { className: 'sc28-exchange-meeting-form', onSubmit: submit },
    scH(
      'div',
      { className: 'sc28-exchange-slots', role: 'group', 'aria-label': q.quickTimes },
      ...slots.map((slot) => {
        const value = sc28ExchangeInputDate(slot);
        return scH(
          'button',
          {
            key: slot,
            type: 'button',
            'aria-pressed': time === value,
            disabled: busy,
            onClick: () => setTime(value),
          },
          sc28SlotLabel(slot, language),
        );
      }),
    ),
    scH(
      'label',
      null,
      scH('span', null, q.otherTime),
      scH('input', {
        type: 'datetime-local',
        required: true,
        step: 900,
        value: time,
        min: sc28ExchangeInputDate(Math.ceil((Date.now() + 60000) / 60000) * 60000),
        max: sc28ExchangeInputDate(Date.now() + 14 * 86400000),
        disabled: busy,
        onChange: (event) => setTime(event.target.value),
      }),
    ),
    scH(
      'div',
      { className: 'sc28-exchange-buttons' },
      scH('button', { type: 'submit', className: 'sc28-button', disabled: busy || !time }, working ? q.busy : q.propose),
      cycle.meeting &&
        scH('button', { type: 'button', className: 'sc28-text-button', onClick: onCancel, disabled: busy }, q.back),
    ),
  );
}

function sc28Swaps({
  language: l,
  proposals = [],
  historyItems = [],
  participants = [],
  items = [],
  activeParticipantId: uid,
  onAction,
  onBrowse,
  onAdd,
  owned = 0,
  wanted = 0,
  busy = false,
  offline = false,
  initialCycleId,
  onSelectCycle,
}) {
  const q = sc28ExchangeText(l);
  const [chosen, setChosen] = w.useState(initialCycleId || null);
  const [view, setView] = w.useState(() => (initialCycleId || proposals.length <= 1 ? 'detail' : 'list'));
  const [archived, setArchived] = w.useState(null);
  const [editing, setEditing] = w.useState(false);
  const [prompt, setPrompt] = w.useState(null);
  const [localBusy, setLocalBusy] = w.useState(false);
  const [error, setError] = w.useState('');
  const [finished, setFinished] = w.useState(null);
  const inFlight = w.useRef(false);
  const previous = w.useRef(null);
  const headingRef = w.useRef(null);
  const actionRef = w.useRef(null);
  const promptButtonRef = w.useRef(null);
  const hadPrompt = w.useRef(false);
  const previousStage = w.useRef(null);
  const selected = proposals.find((c) => c.id === chosen || c.cycleKey === chosen) || proposals[0];
  const itemMap = new Map(items.map((item) => [item.id, item]));
  const personMap = new Map(participants.map((person) => [person.id, person]));
  const disabled = busy || localBusy || offline,
    working = busy || localBusy;
  const name = (id) => (id === uid ? q.you : personMap.get(id)?.name || q.person);
  const cycleKey = (c) => c?.cycleKey || c?.id;
  const status = (c) =>
    ({
      complete: q.completed,
      declined: q.declined,
      cancelled: q.cancelled,
      expired: q.expired,
      proposed: q.proposal,
      waiting: q.waiting,
      meeting: q.meeting,
      ready: q.ready,
      review: q.review,
    })[c.status] || q.title;

  w.useEffect(() => {
    if (initialCycleId) {
      setChosen(initialCycleId);
      setView('detail');
      setFinished(null);
    }
  }, [initialCycleId]);
  w.useEffect(() => {
    setEditing(false);
    setPrompt(null);
    setError('');
  }, [cycleKey(selected), selected?.status, selected?.meeting?.time]);
  w.useEffect(() => {
    if (prompt) promptButtonRef.current?.focus();
    else if (hadPrompt.current) {
      const next = actionRef.current?.querySelector('button:not(:disabled)');
      (next || headingRef.current)?.focus({ preventScroll: true });
    }
    hadPrompt.current = !!prompt;
  }, [prompt?.kind, selected?.status]);
  w.useEffect(() => {
    const prior = previous.current;
    if (prior && !proposals.some((c) => c.id === prior.id || cycleKey(c) === prior.key)) {
      const completed = historyItems.find(
        (c) => c.status === 'complete' && (c.id === prior.id || cycleKey(c) === prior.key),
      );
      if (completed) {
        setFinished(completed);
        setView('finished');
      }
    }
    previous.current = selected ? { id: selected.id, key: cycleKey(selected) } : null;
  }, [selected?.id, selected?.status, historyItems]);
  w.useEffect(() => {
    const current = view === 'finished' ? finished : view === 'detail' ? selected : null;
    if (!current) {
      if (view !== 'detail') previousStage.current = null;
      return;
    }
    const stage = ['proposed', 'waiting'].includes(current.status) ? 'agreement' : current.status;
    const prior = previousStage.current;
    previousStage.current = { stage, key: cycleKey(current) };
    if (prior && (prior.stage !== stage || prior.key !== cycleKey(current))) {
      headingRef.current?.focus({ preventScroll: true });
      sc28ScrollExchangeHeading(headingRef.current);
    }
  }, [view, selected?.status, cycleKey(selected), finished?.id]);

  async function run(command, after) {
    if (disabled || inFlight.current) return false;
    inFlight.current = true;
    setLocalBusy(true);
    setError('');
    try {
      const ok = await onAction(command);
      if (ok === false) {
        setError(q.failed);
        return false;
      }
      setPrompt(null);
      after?.();
      return true;
    } catch {
      setError(q.failed);
      return false;
    } finally {
      inFlight.current = false;
      setLocalBusy(false);
    }
  }
  function open(c, history = false) {
    setPrompt(null);
    setError('');
    setFinished(null);
    if (history) {
      setArchived(c.id);
      setView('history');
    } else {
      setChosen(cycleKey(c));
      setView('detail');
      onSelectCycle?.(c.id);
    }
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
      sc28ScrollExchangeHeading(headingRef.current);
    });
  }
  function backToList() {
    setView('list');
    setFinished(null);
    setPrompt(null);
    setError('');
  }
  function personCount(c) {
    return sc8.people(c).length;
  }

  function pair(c) {
    const { give, receive } = sc7Part(c, uid);
    const photo = (step, label, relation, person, kind) => {
      if (!step) return null;
      const item = itemMap.get(step.itemGivenId);
      return scH(
        'article',
        { className: 'sc28-exchange-item ' + kind, key: kind },
        scH('h2', null, label),
        scH(sc28ExchangePicture, { item, step }),
        scH('h3', { title: item?.title || step.itemGivenTitle }, sc28ExchangeTitle(item, step)),
        scH('p', null, relation + ' ' + name(person)),
      );
    };
    return scH(
      'div',
      { className: 'sc28-exchange-pair' },
      photo(give, q.give, q.to, give?.toParticipantId, 'is-give'),
      scH('span', { className: 'sc28-exchange-arrow', 'aria-hidden': true }, scH(sc28Icon, { name: 'swap', size: 58 })),
      photo(receive, q.receive, q.from, receive?.fromParticipantId, 'is-receive'),
    );
  }

  function people(c, history = false) {
    const ids = sc8.people(c),
      accepted = new Set(c.status === 'meeting' ? c.meetingAccepted : c.accepted);
    return scH(
      'details',
      { className: 'sc28-exchange-people' },
      scH('summary', null, q.people(ids.length), scH(sc28Icon, { name: 'chevron', size: 19 })),
      scH(
        'div',
        { className: 'sc28-exchange-people-content' },
        scH('h3', null, q.details),
        scH(
          'ul',
          null,
          ...c.steps.map((step) => {
            const item = itemMap.get(step.itemGivenId);
            return scH(
              'li',
              { key: step.itemGivenId },
              scH(
                'div',
                { className: 'sc28-exchange-person' },
                scH('strong', null, name(step.fromParticipantId)),
                !history &&
                  ['proposed', 'waiting', 'meeting'].includes(c.status) &&
                  scH('small', null, accepted.has(step.fromParticipantId) ? q.confirmed : q.pending),
              ),
              scH(
                'div',
                { className: 'sc28-exchange-transfer' },
                scH('span', null, item?.title || step.itemGivenTitle),
                scH(sc28Icon, { name: 'arrowRight', size: 17 }),
                scH('strong', null, name(step.toParticipantId)),
              ),
            );
          }),
        ),
      ),
    );
  }

  function actionArea(c) {
    const ids = sc8.people(c),
      mine = (c.accepted || []).includes(uid),
      myMeeting = (c.meetingAccepted || []).includes(uid),
      { give, receive } = sc7Part(c, uid),
      confirmed = new Set(c.confirmed || []);
    const got = receive && confirmed.has(sc8.stepKey(receive, uid)),
      gave = give && confirmed.has(sc8.stepKey(give, uid)),
      allMine = got && gave;
    const waiting = ['proposed', 'waiting'].includes(c.status),
      meeting = c.status === 'meeting';
    const text = (title, body, extra) =>
      scH('div', { className: 'sc28-exchange-next-copy' }, scH('h2', null, title), body && scH('p', null, body), extra);
    let body;
    if (prompt) {
      const copy =
        prompt.kind === 'give'
          ? [q.confirmGave, q.yesGave]
          : prompt.kind === 'receive'
            ? [q.confirmGot, q.yesGot]
            : prompt.kind === 'cancel'
              ? [q.cancelTitle, q.cancelYes]
              : prompt.kind === 'decline'
                ? [q.declineTitle, q.declineYes]
                : [q.issueTitle, q.issueYes];
      body = scH(
        w.Fragment,
        null,
        text(
          copy[0],
          prompt.kind === 'cancel'
            ? q.cancelHelp
            : prompt.kind === 'decline'
              ? q.declineHelp
              : prompt.kind === 'issue'
              ? q.issueHelp
              : sc28ExchangeTitle(itemMap.get(prompt.command.itemId)),
        ),
        scH(
          'div',
          { className: 'sc28-exchange-next-actions' },
          scH(
            'button',
            {
              type: 'button',
              className: 'sc28-button',
              ref: promptButtonRef,
              disabled,
              onClick: () => run(prompt.command),
            },
            working ? q.busy : copy[1],
          ),
          scH(
            'button',
            { type: 'button', className: 'sc28-text-button', disabled, onClick: () => setPrompt(null) },
            q.back,
          ),
        ),
      );
    } else if (waiting) {
      body = scH(
        w.Fragment,
        null,
        text(
          mine ? q.agreed : q.everyone,
          mine ? q.waitingHelp : q.acceptHelp,
          mine &&
            scH(
              'span',
              { className: 'sc28-exchange-reply-count', role: 'status' },
              scH(sc28Icon, { name: 'check', size: 18 }),
              q.replies((c.accepted || []).length, ids.length),
            ),
        ),
        !mine &&
          scH(
            'div',
            { className: 'sc28-exchange-next-actions' },
            scH(
              'button',
              { type: 'button', className: 'sc28-button', disabled, onClick: () => run({ type: 'accept', id: c.id }) },
              working ? q.busy : q.accept,
            ),
            scH(
              'button',
              {
                type: 'button',
                className: 'sc28-text-button',
                disabled,
                onClick: () => setPrompt({ kind: 'decline', command: { type: 'decline', id: c.id } }),
              },
              q.decline,
            ),
          ),
      );
    } else if (meeting) {
      if (!c.meeting || editing) {
        body = scH(
          w.Fragment,
          null,
          text(q.proposedMeeting, q.placeHelp + ' ' + q.meetingHelp),
          scH(sc28ExchangeMeetingForm, {
            key: c.meeting?.time || 'new',
            language: l,
            cycle: c,
            onAction: run,
            busy: disabled,
            working,
            onCancel: () => setEditing(false),
          }),
        );
      } else {
        body = scH(
          w.Fragment,
          null,
          text(
            q.proposedMeeting,
            q.placeHelp,
            scH(
              'div',
              { className: 'sc28-exchange-meeting-value' },
              scH(sc28Icon, { name: 'calendar', size: 22 }),
              scH('strong', null, sc28ExchangeDate(c.meeting.time, l)),
              c.meeting.proposedBy &&
                scH('small', { className: 'sc28-exchange-proposed-by' }, q.proposedBy(name(c.meeting.proposedBy))),
              scH(
                'span',
                { className: 'sc28-exchange-reply-count', role: 'status' },
                q.meetingReplies((c.meetingAccepted || []).length, ids.length),
              ),
            ),
          ),
          scH(
            'div',
            { className: 'sc28-exchange-next-actions' },
            !myMeeting
              ? scH(
                  'button',
                  {
                    type: 'button',
                    className: 'sc28-button',
                    disabled,
                    onClick: () => run({ type: 'meetingAccept', id: c.id, meetingTime: c.meeting.time }),
                  },
                  working ? q.busy : q.confirmMeeting,
                )
              : scH('p', { className: 'sc28-exchange-waiting', role: 'status' }, q.meetingWaiting),
            scH(
              'button',
              { type: 'button', className: 'sc28-text-button', disabled, onClick: () => setEditing(true) },
              q.changeMeeting,
            ),
          ),
        );
      }
    } else {
      body = scH(
        w.Fragment,
        null,
        text(
          allMine ? q.yoursDone : c.status === 'review' ? q.review : q.handover,
          allMine ? q.othersFinish : c.status === 'review' ? q.reviewHelp : q.handoverHelp,
        ),
        scH(
          'div',
          { className: 'sc28-exchange-confirmations' },
          scH(
            'button',
            {
              type: 'button',
              className: 'sc28-button-secondary' + (got ? ' is-confirmed' : ''),
              disabled: disabled || got || !receive,
              onClick: () =>
                setPrompt({ kind: 'receive', command: { type: 'confirm', id: c.id, itemId: receive.itemGivenId } }),
            },
            got && scH(sc28Icon, { name: 'check', size: 18 }),
            got ? q.gotDone : q.got,
          ),
          scH(
            'button',
            {
              type: 'button',
              className: 'sc28-button-secondary' + (gave ? ' is-confirmed' : ''),
              disabled: disabled || gave || !give,
              onClick: () =>
                setPrompt({ kind: 'give', command: { type: 'confirm', id: c.id, itemId: give.itemGivenId } }),
            },
            gave && scH(sc28Icon, { name: 'check', size: 18 }),
            gave ? q.gaveDone : q.gave,
          ),
        ),
      );
    }
    return scH(
      'section',
      {
        className: 'sc28-exchange-next' + (prompt ? ' is-confirmation' : ''),
        key: c.status + ':' + (prompt?.kind || 'next'),
        ref: actionRef,
        'data-phase': prompt
          ? 'confirmation'
          : waiting
            ? mine
              ? 'waiting'
              : 'proposal'
            : meeting
              ? 'meeting'
              : c.status,
        'aria-busy': busy || localBusy,
      },
      body,
      error && scH('p', { className: 'sc28-exchange-error', role: 'alert' }, error),
    );
  }

  function otherActions(c) {
    const canCancel = ['waiting', 'meeting', 'ready'].includes(c.status) && !(c.confirmed || []).length;
    const canIssue = c.status === 'ready';
    if (!canCancel && !canIssue) return null;
    return scH(
      'details',
      { className: 'sc28-exchange-options' },
      scH('summary', null, q.options),
      scH(
        'div',
        null,
        canCancel &&
          scH(
            'button',
            {
              type: 'button',
              className: 'sc28-text-button',
              disabled,
              onClick: () => setPrompt({ kind: 'cancel', command: { type: 'decline', id: c.id } }),
            },
            q.cancel,
          ),
        canIssue &&
          scH(
            'button',
            {
              type: 'button',
              className: 'sc28-text-button',
              disabled,
              onClick: () => setPrompt({ kind: 'issue', command: { type: 'issue', id: c.id } }),
            },
            q.issue,
          ),
      ),
    );
  }

  function detail(c, history = false) {
    const waiting = ['proposed', 'waiting'].includes(c.status),
      mine = (c.accepted || []).includes(uid);
    const phase = waiting ? 0 : c.status === 'meeting' ? 1 : 2;
    const title = history
      ? c.status === 'complete'
        ? q.complete
        : status(c)
      : waiting
        ? mine
          ? q.waiting
          : q.proposal
        : c.status === 'meeting'
          ? q.meeting
          : c.status === 'review'
            ? q.review
            : q.ready;
    return scH(
      'div',
      { className: 'sc28-exchange-detail', key: cycleKey(c) },
      scH(
        'button',
        { type: 'button', className: 'sc28-button-secondary sc28-exchange-back', onClick: backToList },
        scH(sc28Icon, { name: 'arrowLeft', size: 18 }),
        q.all,
      ),
      scH('h1', { className: 'sc28-exchange-title', ref: headingRef, tabIndex: -1, 'aria-live': 'polite' }, title),
      (!history || c.status === 'complete') &&
        scH(sc28ExchangeProgress, { language: l, phase, complete: history && c.status === 'complete' }),
      pair(c),
      people(c, history),
      !history &&
        ['ready', 'review'].includes(c.status) &&
        c.meeting &&
        scH(
          'div',
          { className: 'sc28-exchange-meeting-ticket' },
          scH(sc28Icon, { name: 'calendar', size: 22 }),
          scH('strong', null, q.meetingPlace),
          scH('span', null, sc28ExchangeDate(c.meeting.time, l)),
        ),
      history
        ? scH(
            'div',
            { className: 'sc28-exchange-finished-note' },
            scH('p', null, c.status === 'complete' ? q.finished : status(c)),
            c.finishedAt &&
              scH('time', { dateTime: new Date(c.finishedAt).toISOString() }, sc28ExchangeDate(c.finishedAt, l)),
            scH(
              'button',
              { type: 'button', className: 'sc28-button', onClick: onBrowse },
              q.browse,
              scH(sc28Icon, { name: 'arrowRight', size: 18 }),
            ),
          )
        : actionArea(c),
      !history &&
        c.deadline &&
        scH('p', { className: 'sc28-exchange-deadline' }, q.deadline + ' ' + sc28ExchangeDate(c.deadline, l)),
      !history && scH('div', { className: 'sc28-exchange-secondary' }, otherActions(c)),
    );
  }

  function summary(c, history = false) {
    const { give, receive } = sc7Part(c, uid),
      giveItem = itemMap.get(give?.itemGivenId),
      receiveItem = itemMap.get(receive?.itemGivenId);
    return scH(
      'button',
      {
        type: 'button',
        className: 'sc28-exchange-summary',
        key: c.id,
        onClick: () => open(c, history),
        'aria-label': q.open + ': ' + sc28ExchangeTitle(receiveItem, receive),
      },
      scH(
        'span',
        { className: 'sc28-exchange-summary-pictures' },
        scH(sc28ExchangePicture, { item: giveItem, step: give }),
        scH(sc28Icon, { name: 'swap', size: 20 }),
        scH(sc28ExchangePicture, { item: receiveItem, step: receive }),
      ),
      scH(
        'span',
        { className: 'sc28-exchange-summary-copy' },
        scH('strong', null, sc28ExchangeTitle(receiveItem, receive)),
        scH('span', null, status(c)),
        !history && sc28NeedsAction(c, uid) && scH('em', { className: 'sc28-exchange-turn' }, q.yourTurn),
        history && c.finishedAt && scH('small', null, sc28ExchangeDate(c.finishedAt, l)),
      ),
      scH(sc28Icon, { name: 'chevron', size: 20 }),
    );
  }
  function historyList() {
    return (
      historyItems.length > 0 &&
      scH(
        'section',
        { className: 'sc28-exchange-history' },
        scH('h2', null, q.history),
        scH('div', { className: 'sc28-exchange-summary-list' }, ...historyItems.map((c) => summary(c, true))),
      )
    );
  }
  function empty() {
    const title = !owned ? q.emptyOffer : !wanted ? q.emptyWish : q.searching;
    const help = !owned ? q.offerHelp : !wanted ? q.wishHelp : q.searchingHelp;
    return scH(
      'div',
      { className: 'sc28-exchange-empty' },
      scH(
        'span',
        { className: 'sc28-exchange-empty-mark', 'aria-hidden': true },
        scH(sc28Icon, { name: 'swap', size: 54 }),
      ),
      scH('h1', { className: 'sc28-exchange-title', ref: headingRef, tabIndex: -1 }, title),
      scH('p', null, help),
      scH(
        'button',
        { type: 'button', className: 'sc28-button', onClick: !owned ? onAdd : onBrowse },
        !owned ? q.add : q.explore,
        scH(sc28Icon, { name: 'arrowRight', size: 18 }),
      ),
      scH('details', { className: 'sc28-exchange-how' }, scH('summary', null, q.how), scH('p', null, q.howHelp)),
    );
  }

  const historic =
    view === 'finished' ? finished : view === 'history' ? historyItems.find((c) => c.id === archived) : null;
  let content;
  if (historic) content = detail(historic, true);
  else if (view !== 'list' && selected) content = detail(selected);
  else if (proposals.length)
    content = scH(
      w.Fragment,
      null,
      scH('h1', { className: 'sc28-exchange-title', ref: headingRef, tabIndex: -1 }, q.title),
      scH(
        'section',
        { className: 'sc28-exchange-overview' },
        scH('h2', null, q.active),
        scH('div', { className: 'sc28-exchange-summary-list' }, ...proposals.map((c) => summary(c))),
      ),
      historyList(),
    );
  else content = scH(w.Fragment, null, empty(), historyList());
  return scH(
    'section',
    { className: 'sc28-exchange' },
    offline && scH('p', { className: 'sc28-exchange-offline', role: 'alert' }, q.offline),
    content,
  );
}

function sc28PendingExchange({ language = 'ru', item, owned = 0, otherCount = 0, onAdd, onBrowse, onOthers }) {
  const dictionaries = {
    ru: {
      title: 'Ищем обмен для этой вещи.',
      saved: 'Выбор сохранён. Обмен появится, когда желания участников совпадут.',
      offer: 'Выбор сохранён. Добавьте вещь, которую готовы отдать.',
      add: 'Добавить свою вещь',
      browse: 'Выбрать ещё вещи',
      others: 'Посмотреть другие обмены',
    },
    en: {
      title: 'Looking for a swap for this item.',
      saved: 'Your choice is saved. A swap will appear when people’s wishes align.',
      offer: 'Your choice is saved. Add an item you’re happy to give.',
      add: 'Add your own item',
      browse: 'Choose more things',
      others: 'See other swaps',
    },
    cnr: {
      title: 'Tražimo razmjenu za ovu stvar.',
      saved: 'Tvoj izbor je sačuvan. Razmjena se pojavljuje kada se želje poklope.',
      offer: 'Tvoj izbor je sačuvan. Dodaj stvar koju želiš da ponudiš.',
      add: 'Dodaj svoju stvar',
      browse: 'Izaberi još stvari',
      others: 'Pogledaj druge razmjene',
    },
    tr: {
      title: 'Bu eşya için bir takas arıyoruz.',
      saved: 'Seçimin kaydedildi. İstekler eşleştiğinde bir takas görünecek.',
      offer: 'Seçimin kaydedildi. Vermek istediğin bir eşya ekle.',
      add: 'Kendi eşyanı ekle',
      browse: 'Daha fazla eşya seç',
      others: 'Diğer takasları gör',
    },
  };
  const copy = dictionaries[language] || dictionaries.en;
  const headingId = w.useId();
  return scH(
    'section',
    { className: 'sc28-exchange sc28-exchange-pending', 'aria-labelledby': headingId },
    scH('h1', { className: 'sc28-exchange-title', id: headingId }, copy.title),
    scH(
      'div',
      { className: 'sc28-exchange-pending-body' },
      item &&
        scH(
          'figure',
          { className: 'sc28-exchange-pending-item' },
          scH(sc28ExchangePicture, { item }),
          scH('figcaption', null, sc28ExchangeTitle(item)),
        ),
      scH(
        'div',
        { className: 'sc28-exchange-pending-copy' },
        scH('p', null, owned ? copy.saved : copy.offer),
        scH(
          'button',
          { className: 'sc28-button', type: 'button', onClick: owned ? onBrowse : onAdd },
          owned ? copy.browse : copy.add,
          scH(sc28Icon, { name: 'arrowRight', size: 19 }),
        ),
        otherCount > 0 &&
          onOthers &&
          scH(
            'button',
            { className: 'sc28-text-button', type: 'button', onClick: onOthers },
            copy.others,
            scH(sc28Icon, { name: 'chevron', size: 16 }),
          ),
      ),
    ),
  );
}

export { sc28PendingExchange, sc28Swaps, sc28NeedsAction, sc28MeetingSlots };
