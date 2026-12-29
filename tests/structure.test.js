import test from 'node:test';
import assert from 'node:assert/strict';
import { structure } from '../src/domain/structure.js';

import { analyze } from '../src/domain/myeong.js';

function read(...pairs) {
  return structure(analyze(pairs, pairs));
}

test('시각 미상에서는 확인 가능한 자리만 남긴다', () => {
  const r = read('병인', '기해', '갑자');
  for (const item of [r.strength, r.pattern, r.useful]) assert.equal(item.label, '판단 유보');
  assert.deepEqual(r.roots, ['연지 인 · 정기 갑', '월지 해 · 중기 갑']);
  assert.deepEqual(r.exposed, ['연지 인 · 중기 병 → 연간']);
  assert.deepEqual(r.relations, ['연·월주 인해 육합', '연·월주 인해 파', '월·일주 갑기 천간합']);
});

test('월지 가중치와 건록, 양인 우선 규칙', () => {
  const strong = read('임자', '병인', '갑자', '경오');
  assert.equal(strong.strength.label, '신강 경향');
  assert.match(strong.strength.reason, /5\/8/);
  assert.equal(strong.useful.label, '화 · 식상 후보');
  assert.equal(strong.pattern.label, '건록격 후보');
  assert.equal(read('임자', '정묘', '갑자', '경오').pattern.label, '양인격 후보');
});

test('신약과 인성, 월지의 중기 투간 및 정기 우선', () => {
  const weak = read('경신', '기사', '갑자', '경오');
  assert.equal(weak.strength.label, '신약 경향');
  assert.equal(weak.useful.label, '수 · 인성 후보');
  assert.equal(weak.pattern.label, '편관격 후보');
  assert.match(weak.pattern.reason, /중기 경/);
  assert.ok(weak.exposed.includes('월지 사 · 중기 경 → 연간·시간'));
  assert.equal(read('경신', '기사', '갑자', '병인').pattern.label, '식신격 후보');
  assert.equal(read('정유', '기사', '갑자', '정묘').pattern.label, '식신격 후보');
});

test('균형 및 극단값에서 용신 유보', () => {
  const even = read('경신', '임자', '갑자', '경오');
  assert.equal(even.strength.label, '균형권');
  for (const r of [even, read('갑자', '갑인', '갑자', '갑자'), read('경신', '병오', '갑오', '경오')]) {
    assert.equal(r.useful.label, '판단 유보');
  }
});

test('세 지지 완성, 자형 및 반복 자리 구분', () => {
  const r = read('경신', '임자', '갑진', '무진');
  assert.ok(r.relations.includes('연·월·일·시주 신자진 삼합'));
  assert.ok(r.relations.includes('일·시주 진진 자형'));
  assert.ok(read('갑인', '정묘', '갑진').relations.includes('연·월·일주 인묘진 방합'));
  assert.ok(read('갑인', '기사', '경신').relations.includes('연·월·일주 인사신 삼형'));
  assert.deepEqual(read('갑인', '정묘', '갑자').relations, ['월·일주 자묘 형']);
});
