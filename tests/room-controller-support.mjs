import { createRequire } from 'node:module';
import vm from 'node:vm';
import { confirmCreatedListing } from '../frontend/submission.js';
import { confirmedReviewOutcome, reviewState } from '../frontend/review-outcome.js';

const require = createRequire(import.meta.url);
const { readTestFunctions } = require('../frontend/test-source.cjs');

// Execute the actual hosted room controller with controlled hooks and the
// real in-memory HTTP service, not a simulated successful mutation.
export function createRoomController(initial, request) {
  const refs = [], states = [];
  let refCursor = 0, stateCursor = 0;
  const w = {
    useRef(value) {
      const i = refCursor++; if (!refs[i]) refs[i] = { current: value };
      return refs[i];
    },
    useState(value) {
      const i = stateCursor++; if (!(i in states)) states[i] = value;
      return [states[i], next => { states[i] = typeof next === 'function' ? next(states[i]) : next; }];
    },
    useEffect() {},
  };
  const messages = [];
  const hook = vm.runInNewContext(readTestFunctions('app.js', ['sc28UseRoom']) + '\nsc28UseRoom;', {
    w, sc29Fetch: request, confirmCreatedListing, confirmedReviewOutcome, reviewState,
    sc8T: () => ({}), sc28ShellCopy: { en: { failure:'failed' } },
  });
  const render = () => {refCursor=0; stateCursor=0; return hook(initial,'en',message=>messages.push(message));};
  return { render, messages };
}

