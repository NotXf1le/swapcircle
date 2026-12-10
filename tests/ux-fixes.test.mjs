import test from 'node:test';
import assert from 'node:assert/strict';
import { xd, Sd, ad } from '../frontend/runtime.js';
import { sc28NeedsAction, sc28MeetingSlots } from '../frontend/exchange.js';
import { exchangeEngine } from '../server/engine.js';

test('every listing category and condition is offered by the form and labelled in all locales', () => {
  assert.equal(xd.length, 9);
  assert.ok(xd.includes('Одежда и аксессуары') && xd.includes('Музыкальные инструменты') && xd.includes('Прочее'));
  assert.ok(Sd.includes('Удовлетворительное'), 'a condition for visibly worn items exists');
  for (const language of ['ru', 'en', 'cnr', 'tr']) {
    for (const category of xd) assert.ok(ad[language].categories[category], language + ' label for ' + category);
    for (const condition of Sd.filter((c) => c !== 'Не указано')) assert.ok(ad[language].conditions[condition], language + ' label for ' + condition);
  }
});

test('the swaps badge only counts swaps waiting on this person', () => {
  const step = (from, to, item) => ({ fromParticipantId: from, toParticipantId: to, itemGivenId: item });
  const steps = [step('a', 'b', 'i1'), step('b', 'a', 'i2')];
  assert.equal(sc28NeedsAction({ status: 'waiting', steps, accepted: [] }, 'a'), true);
  assert.equal(sc28NeedsAction({ status: 'waiting', steps, accepted: ['a'] }, 'a'), false);
  assert.equal(sc28NeedsAction({ status: 'meeting', steps, meeting: null }, 'a'), true);
  assert.equal(sc28NeedsAction({ status: 'meeting', steps, meeting: { time: 1 }, meetingAccepted: ['a'] }, 'a'), false);
  const confirmed = [exchangeEngine.stepKey(steps[0], 'a'), exchangeEngine.stepKey(steps[1], 'a')];
  assert.equal(sc28NeedsAction({ status: 'ready', steps, confirmed: [] }, 'a'), true);
  assert.equal(sc28NeedsAction({ status: 'ready', steps, confirmed }, 'a'), false);
  assert.equal(sc28NeedsAction({ status: 'complete', steps }, 'a'), false);
});

test('suggested café times are round, upcoming, skip Sundays and fit the server window', () => {
  const now = new Date('2026-12-12T09:17:00').getTime(); // a Saturday
  const slots = sc28MeetingSlots(now);
  assert.equal(slots.length, 4);
  for (const slot of slots) {
    const d = new Date(slot);
    assert.ok(slot > now + 60000 && slot < now + 14 * 86400000);
    assert.equal(d.getMinutes(), 0);
    assert.ok([12, 15].includes(d.getHours()));
    assert.notEqual(d.getDay(), 0);
  }
});

test('guests start in the grid on phones; a saved choice wins', async () => {
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const { readFileSync } = await import('node:fs');
  const source = readFileSync(new URL('../frontend/swipe.js', import.meta.url), 'utf8');
  const fn = new Function(
    'return ' + source.slice(source.indexOf('function sc29ReadMobileView'), source.indexOf('function sc29SaveMobileView')),
  )();
  assert.equal(fn(false), 'grid');
  assert.equal(fn(true), 'swipe');
  store.set('swapcircle_v29_mobile_view', 'swipe');
  assert.equal(fn(false), 'swipe');
  delete globalThis.localStorage;
});
