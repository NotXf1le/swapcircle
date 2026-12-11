import * as w from 'react';
import { ad, sc26Title, gd, scH, x } from './runtime.js';
import { sc28ItemTitle, sc28Icon } from './base.js';
import { UNSPECIFIED_CONDITION } from '../server/catalog-ids.js';

function sc28KnownCondition(item, language) {
  return item.condition && item.condition !== UNSPECIFIED_CONDITION
    ? ad[language]?.conditions[item.condition] || item.condition
    : '';
}
function sc28ItemName(item) {
  return typeof sc28ItemTitle === 'function'
    ? sc28ItemTitle(item)
    : typeof sc26Title === 'function'
      ? sc26Title(item)
      : item.title;
}
function sc28ItemPhoto({ item, index = 0, alt, priority = false, className = '' }) {
  const [failed, setFailed] = w.useState(false),
    photos = gd(item),
    src = photos[index];
  w.useEffect(() => setFailed(false), [item.id, src]);
  return src && !failed
    ? scH('img', {
        src: x(src),
        alt: alt ?? item.title,
        loading: priority ? 'eager' : 'lazy',
        decoding: 'async',
        className,
        onError: () => setFailed(true),
      })
    : scH(
        'span',
        { className: 'sc28-photo-fallback', 'aria-label': alt ?? item.title },
        scH(sc28Icon, { name: 'swap', size: 38 }),
      );
}

export { sc28ItemName, sc28ItemPhoto, sc28KnownCondition };
