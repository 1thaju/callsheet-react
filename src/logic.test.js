import test from 'node:test';
import assert from 'node:assert';
import { byTime, parseScenes, encode, decode } from './logic.js';

test('sorts by time, untimed last', () => {
  const rows = [{ time: '' }, { time: '14:00' }, { time: '07:30' }].sort(byTime('time'));
  assert.deepStrictEqual(rows.map(r => r.time), ['07:30', '14:00', '']);
});

test('parses 12h and 24h lines', () => {
  assert.deepStrictEqual(parseScenes('Scene 4A - Rooftop chase, 2pm\n\n12 Kitchen argument at 09:30'), [
    { num: '4A', desc: 'Rooftop chase', time: '14:00' },
    { num: '12', desc: 'Kitchen argument', time: '09:30' },
  ]);
});

test('handles midnight and missing time', () => {
  assert.strictEqual(parseScenes('1 Night exterior 12am')[0].time, '00:00');
  assert.strictEqual(parseScenes('2 Pickup shots')[0].time, '');
});

test('share data survives non-English text', () => {
  const day = { location: 'കൊച്ചി', scenes: [] };
  assert.deepStrictEqual(decode(encode(day)), day);
});
