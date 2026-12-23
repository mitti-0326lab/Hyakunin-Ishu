import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDeckOrder,
  buildUtteranceSegments,
  clampSpeed,
  DEFAULT_SETTINGS,
  estimateSegmentDurationMs,
  formatLastPoemPreview,
  formatSpeed,
  getRemainingCount,
  getRepeatPickerStates,
  normalizeSettings,
} from './readingLogic';
import { POEMS } from '../data/poems';

test('POEMS dataset contains exactly 100 unique numbered poems', () => {
  assert.equal(POEMS.length, 100);
  const ids = new Set(POEMS.map((p) => p.id));
  assert.equal(ids.size, 100);
  assert.equal(POEMS[0].id, 1);
  assert.equal(POEMS[99].id, 100);
  assert.equal(POEMS[16].kimariji, 'ちは');
});

test('clampSpeed and formatSpeed enforce 0.1x to 4.0x bounds', () => {
  assert.equal(clampSpeed(0.01), 0.1);
  assert.equal(clampSpeed(5.5), 4.0);
  assert.equal(clampSpeed(2.04), 2.0);
  assert.equal(formatSpeed(2), '2.0x');
  assert.equal(formatSpeed(0.0), '0.1x');
});

test('buildDeckOrder creates sequential and deterministic shuffled decks', () => {
  const seq = buildDeckOrder(5, false);
  assert.deepEqual(seq, [1, 2, 3, 4, 5]);

  let seed = 0.42;
  const rng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const shuffled = buildDeckOrder(100, true, rng);
  assert.equal(shuffled.length, 100);
  assert.equal(new Set(shuffled).size, 100);
  assert.notDeepEqual(shuffled, buildDeckOrder(100, false));
});

test('getRemainingCount counts up accurately from 1 to 100', () => {
  assert.equal(getRemainingCount(100, 0), 1);
  assert.equal(getRemainingCount(100, 51), 52);
  assert.equal(getRemainingCount(100, 99), 100);
  assert.equal(getRemainingCount(100, 120), 100);
  assert.equal(getRemainingCount(100, -5), 1);
});

test('buildUtteranceSegments respects mode and repeat counts', () => {
  const poem = POEMS[16]; // ちはやぶる
  assert.deepEqual(
    buildUtteranceSegments(poem, { ...DEFAULT_SETTINGS, mode: 'kimariji', kimarijiRepeat: 3 }),
    ['ちは', 'ちは', 'ちは']
  );
  assert.deepEqual(
    buildUtteranceSegments(poem, { ...DEFAULT_SETTINGS, mode: 'kami', kamiRepeat: 2 }),
    [poem.kami, poem.kami]
  );
  assert.deepEqual(
    buildUtteranceSegments(poem, { ...DEFAULT_SETTINGS, mode: 'shimo', shimoRepeat: 1 }),
    [poem.shimo]
  );
  assert.deepEqual(
    buildUtteranceSegments(poem, {
      ...DEFAULT_SETTINGS,
      mode: 'all',
      kamiRepeat: 2,
      shimoRepeat: 1,
    }),
    [poem.kami, poem.kami, poem.shimo]
  );
});

test('getRepeatPickerStates disables inactive pickers', () => {
  assert.deepEqual(getRepeatPickerStates('all'), {
    kamiEnabled: true,
    shimoEnabled: true,
    kimarijiEnabled: false,
  });
  assert.deepEqual(getRepeatPickerStates('kimariji'), {
    kamiEnabled: false,
    shimoEnabled: false,
    kimarijiEnabled: true,
  });
  assert.deepEqual(getRepeatPickerStates('kami'), {
    kamiEnabled: true,
    shimoEnabled: false,
    kimarijiEnabled: false,
  });
});

test('formatLastPoemPreview matches mockup format', () => {
  const preview = formatLastPoemPreview(POEMS[16]);
  assert.ok(preview.startsWith('最後の札:ちはやぶる'));
  assert.ok(preview.endsWith('...'));
});

test('estimateSegmentDurationMs scales inversely with speed', () => {
  const slow = estimateSegmentDurationMs('あきのたのかりほのいほの', 1.0);
  const fast = estimateSegmentDurationMs('あきのたのかりほのいほの', 2.0);
  assert.ok(fast < slow);
});

test('normalizeSettings sanitizes invalid input safely', () => {
  const normalized = normalizeSettings({ speed: 99, kamiRepeat: 0, mode: 'invalid' as never });
  assert.equal(normalized.speed, 4.0);
  assert.equal(normalized.kamiRepeat, 1);
  assert.equal(normalized.mode, 'all');
});
