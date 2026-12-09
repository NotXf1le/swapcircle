import * as w from 'react';
import {
  gd,
  sc7ReadDraft,
  scH,
  sc27FormCopy,
  ad,
  xd,
  Sd,
  sc7WriteDraft,
  sc27PreparePhoto,
  sc7DeleteDraft,
  x,
} from './runtime.js';
import { sc28Icon } from './base.js';
import { getDraftSubmissionId, clearDraftSubmissionId } from './submission.js';

/* SwapCircle v28 — a photo-first, two-step item editor. */
const sc28FormWords = {
  ru: {
    add: 'Добавить вещь',
    edit: 'Изменить вещь',
    back: 'Назад',
    photos: 'Фото',
    details: 'Описание',
    steps: 'Шаги добавления вещи',
    addPhoto: 'Добавьте фото',
    morePhoto: 'Ещё фото',
    photoHelp: 'До 6 фото. Первое станет обложкой.',
    next: 'Дальше',
    title: 'Название',
    titlePlaceholder: 'Например, настольная лампа',
    category: 'Категория',
    chooseCategory: 'Выберите категорию',
    condition: 'Состояние',
    description: 'Что стоит знать о вещи?',
    descriptionPlaceholder: 'Размер, особенности, следы использования',
    optional: 'необязательно',
    changePhoto: 'Изменить фото',
    publish: 'Добавить вещь',
    save: 'Сохранить изменения',
    titleError: 'Назовите вещь.',
    titleLong: 'Сократите название до 200 символов.',
    descriptionLong: 'Сократите описание до 4000 символов.',
    categoryError: 'Выберите категорию.',
    conditionError: 'Выберите состояние вещи.',
    photoError: 'Добавьте хотя бы одно фото.',
    saveError: 'Не удалось сохранить вещь. Черновик остаётся здесь — попробуйте ещё раз.',
    submissionConflict: 'Этот черновик уже опубликован. Изменения не сохранены. Откройте опубликованную вещь в своих вещах, чтобы отредактировать её.',
    discardConflictingDraft: 'Удалить черновик и вернуться',
    cover: 'Обложка',
    removePhoto: (n) => 'Удалить фото ' + n,
    photo: (n) => 'Фото ' + n,
    processing: (n, total) => 'Обрабатываем фото ' + n + ' из ' + total,
    leaveTitle: 'Черновик ещё не сохранён',
    leaveBody: 'Он останется в этой вкладке, но может пропасть после перезагрузки.',
    photoLeaveTitle: 'Фото ещё обрабатываются',
    photoLeaveBody: 'Если выйти сейчас, незавершённые фотографии не добавятся.',
    stay: 'Остаться',
    leave: 'Выйти',
    saved: 'Вещь сохранена',
    done: 'Готово',
    draftShort: 'Черновик сохранён',
    draftError: 'Черновик только в этой вкладке',
    draftPending: 'Сохраняем черновик…',
  },
  en: {
    add: 'Add an item',
    edit: 'Edit item',
    back: 'Back',
    photos: 'Photos',
    details: 'Details',
    steps: 'Item steps',
    addPhoto: 'Add photos',
    morePhoto: 'More photos',
    photoHelp: 'Up to 6 photos. The first is your cover.',
    next: 'Next',
    title: 'Title',
    titlePlaceholder: 'For example, a desk lamp',
    category: 'Category',
    chooseCategory: 'Choose a category',
    condition: 'Condition',
    description: 'What should people know?',
    descriptionPlaceholder: 'Size, details, signs of use',
    optional: 'optional',
    changePhoto: 'Change photos',
    publish: 'Add item',
    save: 'Save changes',
    titleError: 'Give the item a title.',
    titleLong: 'Shorten the title to 200 characters.',
    descriptionLong: 'Shorten the description to 4000 characters.',
    categoryError: 'Choose a category.',
    conditionError: 'Choose the item condition.',
    photoError: 'Add at least one photo.',
    saveError: 'Could not save the item. Your draft is still here — try again.',
    submissionConflict: 'This draft was already published. Your changes were not saved. Open the existing listing in My items to edit it.',
    discardConflictingDraft: 'Discard draft and go back',
    cover: 'Cover',
    removePhoto: (n) => 'Remove photo ' + n,
    photo: (n) => 'Photo ' + n,
    processing: (n, total) => 'Preparing photo ' + n + ' of ' + total,
    leaveTitle: 'Your draft is not saved yet',
    leaveBody: 'It will stay in this tab, but may be lost when you reload.',
    photoLeaveTitle: 'Photos are still being prepared',
    photoLeaveBody: 'If you leave now, unfinished photos will not be added.',
    stay: 'Stay',
    leave: 'Leave',
    saved: 'Item saved',
    done: 'Done',
    draftShort: 'Draft saved',
    draftError: 'Draft only in this tab',
    draftPending: 'Saving draft…',
  },
  cnr: {
    add: 'Dodaj stvar',
    edit: 'Izmijeni stvar',
    back: 'Nazad',
    photos: 'Fotografije',
    details: 'Opis',
    steps: 'Koraci dodavanja stvari',
    addPhoto: 'Dodajte fotografije',
    morePhoto: 'Još fotografija',
    photoHelp: 'Do 6 fotografija. Prva će biti naslovna.',
    next: 'Dalje',
    title: 'Naziv',
    titlePlaceholder: 'Na primjer, stona lampa',
    category: 'Kategorija',
    chooseCategory: 'Izaberite kategoriju',
    condition: 'Stanje',
    description: 'Šta treba znati o stvari?',
    descriptionPlaceholder: 'Veličina, detalji, tragovi korišćenja',
    optional: 'nije obavezno',
    changePhoto: 'Izmijeni fotografije',
    publish: 'Dodaj stvar',
    save: 'Sačuvaj izmjene',
    titleError: 'Unesite naziv stvari.',
    titleLong: 'Skratite naziv na 200 znakova.',
    descriptionLong: 'Skratite opis na 4000 znakova.',
    categoryError: 'Izaberite kategoriju.',
    conditionError: 'Izaberite stanje stvari.',
    photoError: 'Dodajte najmanje jednu fotografiju.',
    saveError: 'Stvar nije sačuvana. Nacrt je i dalje ovdje — pokušajte ponovo.',
    submissionConflict: 'Ovaj nacrt je već objavljen. Izmjene nijesu sačuvane. Otvorite objavljenu stvar u Mojim stvarima da je izmijenite.',
    discardConflictingDraft: 'Odbaci nacrt i vrati se',
    cover: 'Naslovna',
    removePhoto: (n) => 'Ukloni fotografiju ' + n,
    photo: (n) => 'Fotografija ' + n,
    processing: (n, total) => 'Pripremamo fotografiju ' + n + ' od ' + total,
    leaveTitle: 'Nacrt još nije sačuvan',
    leaveBody: 'Ostaće u ovoj kartici, ali može nestati nakon osvježavanja.',
    photoLeaveTitle: 'Fotografije se još pripremaju',
    photoLeaveBody: 'Ako sada izađete, nedovršene fotografije neće biti dodate.',
    stay: 'Ostani',
    leave: 'Izađi',
    saved: 'Stvar je sačuvana',
    done: 'Gotovo',
    draftShort: 'Nacrt je sačuvan',
    draftError: 'Nacrt je samo u ovoj kartici',
    draftPending: 'Čuvamo nacrt…',
  },
  tr: {
    add: 'Eşya ekle',
    edit: 'Eşyayı düzenle',
    back: 'Geri',
    photos: 'Fotoğraflar',
    details: 'Açıklama',
    steps: 'Eşya ekleme adımları',
    addPhoto: 'Fotoğraf ekleyin',
    morePhoto: 'Daha fazla fotoğraf',
    photoHelp: 'En fazla 6 fotoğraf. İlki kapak olur.',
    next: 'İleri',
    title: 'Başlık',
    titlePlaceholder: 'Örneğin, masa lambası',
    category: 'Kategori',
    chooseCategory: 'Kategori seçin',
    condition: 'Durum',
    description: 'Eşya hakkında ne bilinmeli?',
    descriptionPlaceholder: 'Boyut, özellikler, kullanım izleri',
    optional: 'isteğe bağlı',
    changePhoto: 'Fotoğrafları değiştir',
    publish: 'Eşya ekle',
    save: 'Değişiklikleri kaydet',
    titleError: 'Eşyaya bir başlık yazın.',
    titleLong: 'Başlığı 200 karaktere kısaltın.',
    descriptionLong: 'Açıklamayı 4000 karaktere kısaltın.',
    categoryError: 'Kategori seçin.',
    conditionError: 'Eşyanın durumunu seçin.',
    photoError: 'En az bir fotoğraf ekleyin.',
    saveError: 'Eşya kaydedilemedi. Taslağınız burada duruyor — tekrar deneyin.',
    submissionConflict: 'Bu taslak zaten yayımlandı. Değişiklikler kaydedilmedi. Düzenlemek için Eşyalarım bölümündeki mevcut ilanı açın.',
    discardConflictingDraft: 'Taslağı sil ve geri dön',
    cover: 'Kapak',
    removePhoto: (n) => n + '. fotoğrafı kaldır',
    photo: (n) => 'Fotoğraf ' + n,
    processing: (n, total) => total + ' fotoğraftan ' + n + '. hazırlanıyor',
    leaveTitle: 'Taslağınız henüz kaydedilmedi',
    leaveBody: 'Bu sekmede kalır, ancak sayfayı yenileyince kaybolabilir.',
    photoLeaveTitle: 'Fotoğraflar hâlâ hazırlanıyor',
    photoLeaveBody: 'Şimdi çıkarsanız tamamlanmayan fotoğraflar eklenmez.',
    stay: 'Kal',
    leave: 'Çık',
    saved: 'Eşya kaydedildi',
    done: 'Bitti',
    draftShort: 'Taslak kaydedildi',
    draftError: 'Taslak yalnızca bu sekmede',
    draftPending: 'Taslak kaydediliyor…',
  },
};
function sc28FormText(language) {
  return sc28FormWords[language] || sc28FormWords.en;
}
function sc28ItemBase(item) {
  return {
    title: typeof item?.title === 'string' ? item.title : '',
    category: typeof item?.category === 'string' ? item.category : '',
    condition: typeof item?.condition === 'string' ? item.condition : '',
    description: typeof item?.description === 'string' ? item.description : '',
    photos: item
      ? gd(item)
          .filter((p) => typeof p === 'string' && p)
          .slice(0, 6)
      : [],
    wants: Array.isArray(item?.wants) ? item.wants : [],
  };
}
function sc28ItemInitial(key, item) {
  const base = sc28ItemBase(item),
    read = sc7ReadDraft(key),
    raw = read && typeof read === 'object' && !Array.isArray(read) ? read : null;
  if (!raw) return { ...base };
  return {
    ...raw,
    title: typeof raw.title === 'string' ? raw.title : base.title,
    category: typeof raw.category === 'string' ? raw.category : base.category,
    condition: typeof raw.condition === 'string' ? raw.condition : base.condition,
    description: typeof raw.description === 'string' ? raw.description : base.description,
    photos: Array.isArray(raw.photos) ? raw.photos.filter((p) => typeof p === 'string' && p).slice(0, 6) : base.photos,
    wants: Array.isArray(raw.wants) ? raw.wants : base.wants,
  };
}
function sc28ItemDirty(data, base) {
  return (
    data.title !== base.title ||
    data.category !== base.category ||
    data.condition !== base.condition ||
    data.description !== base.description ||
    JSON.stringify(data.photos) !== JSON.stringify(base.photos) ||
    JSON.stringify(data.wants) !== JSON.stringify(base.wants)
  );
}
function sc28ItemForm(props) {
  const key = String(props.participantId) + ':' + (props.editingItem?.id || 'new');
  return scH(sc28ItemFormBody, { ...props, key, draftKey: key });
}
function sc28ItemFormBody({ language = 'ru', participantId, editingItem, onBack, onSave, busy = false, draftKey }) {
  const q = sc28FormText(language),
    photoCopy = sc27FormCopy[language] || sc27FormCopy.en,
    labels = ad[language] || ad.en,
    uid = w.useId();
  const [data, setData] = w.useState(() => sc28ItemInitial(draftKey, editingItem));
  const base = w.useMemo(() => sc28ItemBase(editingItem), [editingItem?.id]);
  const [step, setStep] = w.useState(() =>
      data.photos.length && (editingItem || data._sc28Step === 2 || data.title) ? 2 : 1,
    ),
    [reading, setReading] = w.useState(false),
    [progress, setProgress] = w.useState({ done: 0, total: 0 }),
    [photoErrors, setPhotoErrors] = w.useState([]),
    [fieldError, setFieldError] = w.useState(''),
    [saveError, setSaveError] = w.useState(false),
    [saving, setSaving] = w.useState(false),
    [complete, setComplete] = w.useState(false),
    [draftState, setDraftState] = w.useState(null),
    [leaveWarning, setLeaveWarning] = w.useState(null),
    [cleanupError, setCleanupError] = w.useState(false);
  const alive = w.useRef(true),
    version = w.useRef(0),
    readingRef = w.useRef(false),
    submitting = w.useRef(false),
    submitted = w.useRef(false),
    dataRef = w.useRef(data),
    photosRef = w.useRef(data.photos),
    fileRef = w.useRef(null),
    uploadRef = w.useRef(null),
    titleRef = w.useRef(null),
    descriptionRef = w.useRef(null),
    categoryRef = w.useRef(null),
    conditionRefs = w.useRef([]),
    didPersist = w.useRef(false);
  dataRef.current = data;
  photosRef.current = data.photos;
  const dirty = sc28ItemDirty(data, base),
    disabled = busy || saving || complete;
  const categories = [
    ...new Set([...(Array.isArray(xd) ? xd : []), ...(editingItem?.category ? [editingItem.category] : [])]),
  ];
  const conditions = (Array.isArray(Sd) ? Sd : []).filter(
    (value) => value !== 'Не указано' || editingItem?.condition === 'Не указано',
  );
  const persist = () => {
    if (submitted.current) return true;
    const current = dataRef.current;
    if (!sc28ItemDirty(current, base) && !didPersist.current) return true;
    didPersist.current = true;
    const ok = sc7WriteDraft(draftKey, current);
    if (alive.current) setDraftState(ok ? 'saved' : 'failed');
    return ok;
  };
  w.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      version.current++;
    };
  }, []);
  w.useLayoutEffect(() => {
    if (submitted.current) return;
    if (dirty || didPersist.current) persist();
  }, [data, draftKey, dirty]);
  w.useEffect(() => {
    if (!fieldError) return;
    if (fieldError === 'photo' && step === 1) uploadRef.current?.focus();
    if (step === 2) {
      if (fieldError === 'title' || fieldError === 'titleLong') titleRef.current?.focus();
      if (fieldError === 'descriptionLong') descriptionRef.current?.focus();
      if (fieldError === 'category') categoryRef.current?.focus();
      if (fieldError === 'condition') conditionRefs.current[0]?.focus();
    }
  }, [fieldError, step]);
  w.useEffect(() => {
    const protect = (event) => {
      if (
        readingRef.current ||
        (!submitted.current && sc28ItemDirty(dataRef.current, base) && draftState === 'failed')
      ) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', protect);
    return () => window.removeEventListener('beforeunload', protect);
  }, [draftState, base]);
  const update = (key, value) => {
    setData((previous) => {
      const next = { ...previous, [key]: value };
      dataRef.current = next;
      return next;
    });
    if (fieldError === key || fieldError === key + 'Long') setFieldError('');
    if (saveError) setSaveError(false);
  };
  const setPhotos = (photos) => {
    photosRef.current = photos;
    setData((previous) => {
      const next = { ...previous, photos };
      dataRef.current = next;
      return next;
    });
    if (fieldError === 'photo') setFieldError('');
  };
  const goStep = (next) => {
    if (disabled || reading) return;
    if (next === 2 && !photosRef.current.length) {
      setFieldError('photo');
      return;
    }
    setFieldError('');
    setStep(next);
    setData((previous) => ({ ...previous, _sc28Step: next }));
  };
  const leaveNow = () => {
    if (submitting.current || busy) return;
    version.current++;
    readingRef.current = false;
    onBack();
  };
  const requestBack = () => {
    if (submitting.current || busy) return;
    const durable = persist();
    if (!durable) {
      setLeaveWarning('draft');
      return;
    }
    if (readingRef.current) {
      setLeaveWarning('photos');
      return;
    }
    leaveNow();
  };
  const processPhotos = async (event) => {
    const requested = Array.from(event.target.files || []);
    event.target.value = '';
    if (!requested.length || readingRef.current || submitting.current || busy || complete) return;
    const capacity = Math.max(0, 6 - photosRef.current.length),
      files = requested.slice(0, capacity),
      errors = requested.length > capacity ? ['limit'] : [],
      batch = ++version.current;
    setPhotoErrors(errors);
    if (!files.length) return;
    readingRef.current = true;
    setReading(true);
    setProgress({ done: 0, total: files.length });
    setFieldError('');
    try {
      for (let index = 0; index < files.length; index++) {
        if (!alive.current || batch !== version.current) return;
        try {
          const photo = await sc27PreparePhoto(files[index]);
          if (!alive.current || batch !== version.current) return;
          setPhotos([...photosRef.current, photo].slice(0, 6));
        } catch (error) {
          if (!alive.current || batch !== version.current) return;
          errors.push(error?.code === 'tooLarge' ? 'tooLarge' : 'invalid');
          setPhotoErrors([...new Set(errors)]);
        }
        if (alive.current && batch === version.current) setProgress({ done: index + 1, total: files.length });
      }
    } finally {
      if (alive.current && batch === version.current) {
        readingRef.current = false;
        setReading(false);
        setPhotoErrors([...new Set(errors)]);
      }
    }
  };
  const conditionKey = (event, index) => {
    let next = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % conditions.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      next = (index + conditions.length - 1) % conditions.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = conditions.length - 1;
    else return;
    event.preventDefault();
    update('condition', conditions[next]);
    conditionRefs.current[next]?.focus();
  };
  const submit = async (event) => {
    event.preventDefault();
    if (submitting.current || readingRef.current || disabled) return;
    const current = dataRef.current;
    if (!current.photos.length) {
      setStep(1);
      setFieldError('photo');
      return;
    }
    if (!current.title.trim()) {
      setStep(2);
      setFieldError('title');
      return;
    }
    if (current.title.trim().length > 200) {
      setStep(2);
      setFieldError('titleLong');
      return;
    }
    if (current.description.trim().length > 4000) {
      setStep(2);
      setFieldError('descriptionLong');
      return;
    }
    if (!categories.includes(current.category)) {
      setStep(2);
      setFieldError('category');
      return;
    }
    if (!conditions.includes(current.condition)) {
      setStep(2);
      setFieldError('condition');
      return;
    }
    submitting.current = true;
    setSaving(true);
    setSaveError(false);
    setFieldError('');
    try {
      const submissionId = editingItem ? undefined : getDraftSubmissionId(draftKey);
      persist();
      const result = await onSave({
        ...(submissionId ? { submissionId } : {}),
        title: current.title.trim(),
        category: current.category,
        condition: current.condition,
        description: current.description.trim(),
        imageUrls: [...current.photos],
        imagePreset: current.photos[0],
        wants: [...current.wants],
      });
      if (result !== true) throw new Error('item-not-saved');
      submitted.current = true;
      const removed = sc7DeleteDraft(draftKey) && (editingItem || clearDraftSubmissionId(draftKey));
      if (alive.current) {
        setComplete(true);
        setCleanupError(!removed);
        setDraftState(null);
      }
    } catch (error) {
      if (alive.current) {
        setSaveError(error?.code === 'submission_conflict' ? 'submissionConflict' : true);
        persist();
      }
    } finally {
      submitting.current = false;
      if (alive.current) setSaving(false);
    }
  };
  const cover = data.photos[0],
    photoSrc = (photo) => (typeof x === 'function' ? x(photo) : photo);
  return scH(
    'section',
    { className: 'sc28-item-editor', 'aria-busy': reading || busy || saving },
    scH(
      'div',
      { className: 'sc28-item-editor-top' },
      scH(
        'button',
        {
          type: 'button',
          className: 'sc28-text-button sc28-item-back',
          onClick: requestBack,
          disabled: busy || saving,
        },
        scH(sc28Icon, { name: 'arrowLeft', size: 19 }),
        q.back,
      ),
      dirty &&
        !complete &&
        scH(
          'span',
          {
            className: 'sc28-draft-state' + (draftState === 'failed' ? ' has-error' : ''),
            role: 'status',
            title: draftState === 'failed' ? photoCopy.draftUnsaved : photoCopy.draftSaved,
          },
          scH(sc28Icon, { name: draftState === 'failed' ? 'close' : 'check', size: 15 }),
          draftState === 'failed' ? q.draftError : draftState === 'saved' ? q.draftShort : q.draftPending,
        ),
    ),
    scH('h1', null, editingItem ? q.edit : q.add),
    leaveWarning &&
      scH(
        'div',
        { className: 'sc28-leave-warning', role: 'alert' },
        scH('h2', null, leaveWarning === 'draft' ? q.leaveTitle : q.photoLeaveTitle),
        scH('p', null, leaveWarning === 'draft' ? q.leaveBody : q.photoLeaveBody),
        scH(
          'div',
          null,
          scH('button', { type: 'button', className: 'sc28-button', onClick: () => setLeaveWarning(null) }, q.stay),
          scH('button', { type: 'button', className: 'sc28-text-button', onClick: leaveNow }, q.leave),
        ),
      ),
    scH(
      'div',
      { className: 'sc28-form-steps', role: 'group', 'aria-label': q.steps },
      ...[q.photos, q.details].map((label, index) =>
        scH(
          'button',
          {
            key: index,
            type: 'button',
            className: step === index + 1 ? 'is-active' : '',
            'aria-current': step === index + 1 ? 'step' : undefined,
            onClick: () => goStep(index + 1),
            disabled: disabled || reading || (index === 1 && !data.photos.length),
          },
          scH(
            'span',
            { className: 'sc28-form-step-number' },
            index === 0 && data.photos.length && step === 2 ? scH(sc28Icon, { name: 'check', size: 17 }) : index + 1,
          ),
          label,
        ),
      ),
    ),
    scH('input', {
      ref: fileRef,
      type: 'file',
      accept: 'image/*',
      multiple: true,
      hidden: true,
      onChange: processPhotos,
      disabled: reading || disabled,
      'aria-label': q.addPhoto,
    }),
    step === 1
      ? scH(
          'div',
          { className: 'sc28-item-photos sc28-form-stage', key: 'photos' },
          data.photos.length
            ? scH(
                'div',
                { className: 'sc28-photo-grid' },
                ...data.photos.map((photo, index) =>
                  scH(
                    'div',
                    { key: index + ':' + photo.length, className: 'sc28-photo-tile' },
                    scH(
                      'button',
                      {
                        type: 'button',
                        className: 'sc28-photo-cover',
                        onClick: () =>
                          setPhotos([photosRef.current[index], ...photosRef.current.filter((_, i) => i !== index)]),
                        disabled: reading || disabled,
                        'aria-label':
                          index === 0 ? q.cover + ' · ' + q.photo(1) : photoCopy.cover + ' · ' + q.photo(index + 1),
                        'aria-pressed': index === 0,
                      },
                      scH('img', { src: photoSrc(photo), alt: q.photo(index + 1), draggable: false }),
                      index === 0 &&
                        scH(
                          'span',
                          { className: 'sc28-photo-cover-label' },
                          scH(sc28Icon, { name: 'check', size: 13 }),
                          q.cover,
                        ),
                    ),
                    scH(
                      'button',
                      {
                        type: 'button',
                        className: 'sc28-photo-remove',
                        'aria-label': q.removePhoto(index + 1),
                        onClick: () => setPhotos(photosRef.current.filter((_, i) => i !== index)),
                        disabled: reading || disabled,
                      },
                      scH(sc28Icon, { name: 'trash', size: 19 }),
                    ),
                  ),
                ),
                data.photos.length < 6 &&
                  scH(
                    'button',
                    {
                      ref: uploadRef,
                      type: 'button',
                      className: 'sc28-photo-more',
                      onClick: () => fileRef.current?.click(),
                      disabled: reading || disabled,
                    },
                    scH(sc28Icon, { name: 'plus', size: 28 }),
                    scH('span', null, q.morePhoto),
                  ),
              )
            : scH(
                'button',
                {
                  ref: uploadRef,
                  type: 'button',
                  className: 'sc28-photo-start',
                  onClick: () => fileRef.current?.click(),
                  disabled: reading || disabled,
                },
                scH('span', { className: 'sc28-photo-start-icon' }, scH(sc28Icon, { name: 'photo', size: 48 })),
                scH('strong', null, q.addPhoto),
                scH('span', null, q.photoHelp),
              ),
          data.photos.length > 0 && scH('p', { className: 'sc28-photo-help' }, q.photoHelp),
          reading &&
            scH(
              'div',
              { className: 'sc28-photo-progress', role: 'status' },
              scH('span', null, q.processing(Math.min(progress.done + 1, progress.total), progress.total)),
              scH('progress', { value: progress.done, max: progress.total, 'aria-label': photoCopy.reading }),
            ),
          photoErrors.length > 0 &&
            scH(
              'div',
              { className: 'sc28-form-error', role: 'alert' },
              ...photoErrors.map((code) => scH('p', { key: code }, photoCopy[code])),
            ),
          fieldError === 'photo' && scH('p', { className: 'sc28-form-error', role: 'alert' }, q.photoError),
          scH(
            'div',
            { className: 'sc28-form-footer' },
            scH(
              'button',
              {
                type: 'button',
                className: 'sc28-button',
                onClick: () => goStep(2),
                disabled: !data.photos.length || reading || disabled,
              },
              q.next,
              scH(sc28Icon, { name: 'arrowRight', size: 18 }),
            ),
          ),
        )
      : scH(
          'form',
          { className: 'sc28-item-details sc28-form-stage', key: 'details', onSubmit: submit, noValidate: true },
          scH(
            'button',
            {
              type: 'button',
              className: 'sc28-form-cover-summary',
              onClick: () => goStep(1),
              disabled: disabled || reading,
            },
            cover && scH('img', { src: photoSrc(cover), alt: '', draggable: false }),
            scH('span', null, q.changePhoto),
            scH('span', { className: 'sc28-form-photo-count' }, data.photos.length + '/6'),
            scH(sc28Icon, { name: 'chevron', size: 18 }),
          ),
          scH(
            'div',
            { className: 'sc28-field' },
            scH('label', { htmlFor: uid + '-title' }, q.title),
            scH('input', {
              id: uid + '-title',
              ref: titleRef,
              value: data.title,
              type: 'text',
              name: 'title',
              required: true,
              maxLength: 200,
              autoComplete: 'off',
              placeholder: q.titlePlaceholder,
              disabled,
              'aria-invalid': fieldError === 'title' || fieldError === 'titleLong' ? 'true' : undefined,
              'aria-describedby':
                fieldError === 'title' || fieldError === 'titleLong' ? uid + '-title-error' : undefined,
              onChange: (e) => update('title', e.target.value),
            }),
            (fieldError === 'title' || fieldError === 'titleLong') &&
              scH(
                'p',
                { id: uid + '-title-error', className: 'sc28-form-error', role: 'alert' },
                fieldError === 'titleLong' ? q.titleLong : q.titleError,
              ),
          ),
          scH(
            'div',
            { className: 'sc28-field' },
            scH('label', { htmlFor: uid + '-category' }, q.category),
            scH(
              'select',
              {
                id: uid + '-category',
                ref: categoryRef,
                value: data.category,
                name: 'category',
                required: true,
                disabled,
                'aria-invalid': fieldError === 'category' ? 'true' : undefined,
                'aria-describedby': fieldError === 'category' ? uid + '-category-error' : undefined,
                onChange: (e) => update('category', e.target.value),
              },
              scH('option', { value: '', disabled: true }, q.chooseCategory),
              ...categories.map((category) =>
                scH('option', { key: category, value: category }, labels.categories[category] || category),
              ),
            ),
            fieldError === 'category' &&
              scH('p', { id: uid + '-category-error', className: 'sc28-form-error', role: 'alert' }, q.categoryError),
          ),
          scH(
            'fieldset',
            { className: 'sc28-condition-field', disabled },
            scH('legend', null, q.condition),
            scH(
              'div',
              {
                className: 'sc28-condition-options',
                role: 'radiogroup',
                'aria-label': q.condition,
                'aria-invalid': fieldError === 'condition' ? 'true' : undefined,
                'aria-describedby': fieldError === 'condition' ? uid + '-condition-error' : undefined,
              },
              ...conditions.map((condition, index) =>
                scH(
                  'button',
                  {
                    key: condition,
                    ref: (node) => {
                      conditionRefs.current[index] = node;
                    },
                    type: 'button',
                    role: 'radio',
                    'aria-checked': data.condition === condition,
                    tabIndex:
                      data.condition === condition || (!conditions.includes(data.condition) && index === 0) ? 0 : -1,
                    className: data.condition === condition ? 'is-selected' : '',
                    disabled,
                    onClick: () => update('condition', condition),
                    onKeyDown: (event) => conditionKey(event, index),
                  },
                  labels.conditions[condition] || condition,
                  data.condition === condition && scH(sc28Icon, { name: 'check', size: 16 }),
                ),
              ),
            ),
            fieldError === 'condition' &&
              scH('p', { id: uid + '-condition-error', className: 'sc28-form-error', role: 'alert' }, q.conditionError),
          ),
          scH(
            'div',
            { className: 'sc28-field' },
            scH(
              'label',
              { htmlFor: uid + '-description' },
              q.description,
              scH('span', { className: 'sc28-field-optional' }, q.optional),
            ),
            scH('textarea', {
              id: uid + '-description',
              ref: descriptionRef,
              value: data.description,
              name: 'description',
              maxLength: 4000,
              rows: 4,
              placeholder: q.descriptionPlaceholder,
              disabled,
              'aria-invalid': fieldError === 'descriptionLong' ? 'true' : undefined,
              'aria-describedby': fieldError === 'descriptionLong' ? uid + '-description-error' : undefined,
              onChange: (e) => update('description', e.target.value),
            }),
            fieldError === 'descriptionLong' &&
              scH(
                'p',
                { id: uid + '-description-error', className: 'sc28-form-error', role: 'alert' },
                q.descriptionLong,
              ),
          ),
          saveError && scH('p', { className: 'sc28-form-error', role: 'alert' }, saveError === 'submissionConflict' ? q.submissionConflict : q.saveError),
          saveError === 'submissionConflict' && scH('button', {
            type: 'button', className: 'sc28-text-button', disabled,
            onClick: () => {
              if (!sc7DeleteDraft(draftKey) || !clearDraftSubmissionId(draftKey)) {
                setCleanupError(true);
                return;
              }
              submitted.current = true;
              onBack();
            }
          }, q.discardConflictingDraft),
          complete &&
            scH(
              'p',
              { className: 'sc28-form-success', role: 'status' },
              scH(sc28Icon, { name: 'check', size: 20 }),
              q.saved,
            ),
          cleanupError && scH('p', { className: 'sc28-form-error', role: 'alert' }, photoCopy.discardFailed),
          scH(
            'div',
            { className: 'sc28-form-footer' },
            complete
              ? scH('button', { type: 'button', className: 'sc28-button', onClick: onBack }, q.done)
              : scH(
                  'button',
                  { type: 'submit', className: 'sc28-button', disabled: busy || saving || reading },
                  saving ? photoCopy.saving : editingItem ? q.save : q.publish,
                  scH(sc28Icon, { name: 'check', size: 19 }),
                ),
          ),
        ),
  );
}

export { sc28ItemForm };
