import test from 'node:test';
import assert from 'node:assert/strict';
import { compute, monthDays, candidates } from '../src/domain/report.js';
import { moveMonth, valid } from '../src/domain/time.js';
const profile = {
  date: '1993-05-18',
  time: '14:30',
  direction: '양방향 비교',
  place: '서울',
  solar: false,
};
const at = '2026-12-29 12:00';
test('달력 일진·십성·절기와 원국 비교 데이터 일치', () => {
  const data = compute(profile, at);
  assert.equal(data.cycles.length, 2);
  assert.ok(data.cycles.every((c) => c.periods.filter((p) => p.active).length === 1));
  const days = monthDays(data, '절기');
  assert.deepEqual(
    days.filter((d) => d.match).map((d) => d.event.name),
    ['대설', '동지'],
  );
  const day = days.find((d) => d.day === data.date);
  assert.equal(day.pillar, data.now.pillars[2]);
  assert.equal(day.dailyGod, data.analysis.dailyGod);
  for (const filter of ['육합', '충', '해', '파']) {
    const today = monthDays(data, filter).find((d) => d.day === data.date);
    assert.equal(
      today.match,
      data.analysis.links.some((l) => l.kind === filter),
    );
  }
});
test('시각 미상 입춘과 진태양시 경계는 세 구간에서 각각 다른 원국을 제공한다', () => {
  const p = { ...profile, time: null, solar: true, date: '2026-02-04' };
  const options = candidates(p);
  assert.equal(options.length, 3);
  assert.equal(new Set(options.map((o) => o.birth.pillars.join(''))).size, 3);
  for (let choice = 0; choice < options.length; choice++) {
    const r = compute(p, at, choice);
    assert.equal(r.birth.pillars.length, 3);
    assert.equal(
      Object.values(r.analysis.counts).reduce((a, b) => a + b),
      6,
    );
    assert.deepEqual(r.cycles, []);
    assert.equal(r.structure.strength.label, '판단 유보');
  }
});
test('월 이동은 윤년과 말일, 연도 경계를 보존한다', () => {
  assert.equal(moveMonth('2024-01-31', 1), '2024-02-29');
  assert.equal(moveMonth('2026-03-31', -1), '2026-02-28');
  assert.equal(valid(moveMonth('2035-12-15', 1)), false);
  assert.equal(valid(moveMonth('1990-01-15', -1)), true);
  assert.equal(valid(moveMonth('1900-01-15', -1)), false);
  assert.equal(monthDays(compute(profile, '2024-02-29 00:00'), '전체').length, 29);
});
test('선택한 전통 방향은 양방향 중 해당 대운과 동일하다', () => {
  const both = compute(profile, at);
  const one = compute({ ...profile, direction: '여성' }, at);
  assert.deepEqual(one.cycles, [both.cycles[0]]);
});
