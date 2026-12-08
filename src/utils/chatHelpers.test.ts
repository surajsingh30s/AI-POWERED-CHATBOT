import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createEmptySession,
  deriveSessionTitle,
  filterSessionsByQuery,
  formatIntentLabel,
  formatPercent,
  MAX_MESSAGE_CHARS,
  upsertSessionInList,
  validateMessageInput,
} from './chatHelpers';

test('validateMessageInput rejects empty or whitespace strings', () => {
  assert.equal(validateMessageInput('').valid, false);
  assert.equal(validateMessageInput('   \n\t  ').valid, false);
  assert.ok(validateMessageInput('').error);
});

test('validateMessageInput trims valid text and caps overly long inputs', () => {
  const normal = validateMessageInput('  What is Machine Learning?  ');
  assert.equal(normal.valid, true);
  assert.equal(normal.cleaned, 'What is Machine Learning?');

  const long = 'a'.repeat(MAX_MESSAGE_CHARS + 500);
  const capped = validateMessageInput(long);
  assert.equal(capped.valid, true);
  assert.equal(capped.cleaned.length, MAX_MESSAGE_CHARS);
});

test('formatIntentLabel and formatPercent produce clean readable strings', () => {
  assert.equal(formatIntentLabel('machine_learning'), 'Machine Learning');
  assert.equal(formatIntentLabel('nlp'), 'Natural Language Processing');
  assert.equal(formatIntentLabel('unknown'), 'Fallback (Low Confidence)');
  assert.equal(formatPercent(0.9344), '93.4%');
  assert.equal(formatPercent(undefined), '0.0%');
});

test('deriveSessionTitle truncates cleanly beyond 40 characters', () => {
  assert.equal(deriveSessionTitle('Hello'), 'Hello');
  const longTitle = deriveSessionTitle(
    'Can you explain the complete B.Tech CSE AIML syllabus and exam pattern?'
  );
  assert.equal(longTitle.endsWith('...'), true);
  assert.equal(longTitle.length, 43);
});

test('upsertSessionInList and filterSessionsByQuery manage session order and search', () => {
  const s1 = createEmptySession('s1');
  s1.title = 'Python Libraries';
  s1.updatedAt = '2026-12-08T01:00:00.000Z';

  const s2 = createEmptySession('s2');
  s2.title = 'College Fees';
  s2.updatedAt = '2026-12-08T02:00:00.000Z';

  const list = upsertSessionInList([s1], s2);
  assert.equal(list[0].id, 's2');
  assert.equal(list[1].id, 's1');

  const filtered = filterSessionsByQuery(list, 'fees');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 's2');
});
