import test from 'node:test';
import assert from 'node:assert/strict';
import { example } from '../src/profiles.js';
import { personChart, betweenPeople } from '../src/domain/compare.js';
import { compute } from '../src/domain/report.js';
import { god } from '../src/domain/ganji.js';

const second = { ...example, date: '1988-10-25', time: '10:10', place: '부산' };
test('두 원국의 일간에 따른 십성과 두 사람 사이의 조합만 계산한다', () => {
  const a = personChart(example),
    b = personChart(second);
  const comparison = betweenPeople(a, b);
  assert.equal(comparison.fromA.name, '편재');
  assert.equal(comparison.fromB.name, '편관');
  for (const c of [a, b]) {
    assert.equal(c.columns[1].pillar.god, '일간');
    assert.equal(c.columns[2].pillar.god, god(c.base.stem, c.columns[2].pillar.stem));
  }
  assert.ok(comparison.links.some((l) => l.kind === '천간합'));
  assert.ok(comparison.links.some((l) => l.kind === '삼합'));
  assert.ok(comparison.links.every((l) => new Set(l.points.map((p) => p.side)).size === 2));
  const reverse = betweenPeople(b, a);
  assert.deepEqual(reverse.fromB, comparison.fromA);
  assert.deepEqual(
    reverse.links.map((l) => l.pair + l.kind).sort(),
    comparison.links.map((l) => l.pair + l.kind).sort(),
  );
});
test('시각 미상인 사람은 시주를 비우고 상대방과 독립적으로 출생 구간을 고른다', () => {
  const unknown = { ...example, time: null, date: '2026-02-04' };
  const first = personChart(unknown),
    last = personChart(unknown, first.options.length - 1);
  assert.notEqual(first.columns[3].pillar.stem, last.columns[3].pillar.stem);
  const b = personChart(second);
  for (const a of [first, last]) {
    assert.equal(a.columns[0].pillar, undefined);
    assert.ok(
      betweenPeople(a, b).links.every((l) => l.points.every((p) => p.side === 1 || p.index > 0)),
    );
  }
});
test('진태양시와 서머타임 등 각자 출생 설정을 단독 계산과 동일하게 적용한다', () => {
  for (const person of [
    { ...example, time: '00:10' },
    { ...example, time: '00:10', solar: false },
    { ...second, date: '1988-08-15', summer: true },
  ]) {
    const chart = personChart(person);
    assert.deepEqual(chart.birth.pillars, compute(person, '2026-02-04 12:30').birth.pillars);
  }
});
