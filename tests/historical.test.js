import test from 'node:test';
import assert from 'node:assert/strict';
import { compute, monthDays } from '../src/domain/report.js';
import { daylight, standardOffset } from '../src/domain/korea.js';
import { build } from '../src/domain/prompt.js';
const profile = {
  date: '1989-12-31',
  time: '11:30',
  direction: '양방향 비교',
  place: '서울',
  solar: false,
};
const at = '2026-12-29 12:00';
test('1990년 이전 생일도 원국·달력·대운·질문에 반영한다', () => {
  for (const date of ['1900-01-01', '1956-02-29', '1975-10-08', '1989-12-31']) {
    const report = compute({ ...profile, date }, at);
    assert.ok(report.cycles.every((c) => c.current));
    assert.ok(report.cycles.every((c) => c.periods.every((p) => p.pillar.length === 2)));
    assert.equal(report.birth.pillars.length, 4);
    assert.ok(build(report).includes('연주 ' + report.birth.pillars[0]));
    const past = compute(profile, date + ' 12:00');
    assert.ok(monthDays(past, '전체').some((r) => r.day === date));
  }
});
test('1950년대 한국 표준시와 1988년 서머타임', () => {
  assert.equal(standardOffset('1958-01-01'), 510);
  assert.equal(standardOffset('1961-08-10'), 540);
  assert.equal(daylight('1988-05-08', '02:30'), 'gap');
  assert.equal(daylight('1988-10-09', '02:30'), 'fold');
  assert.equal(daylight('1988-07-15', '11:30'), 'summer');
  assert.equal(daylight('1989-07-15', '11:30'), null);
  const birth = compute({ ...profile, date: '1988-07-15', summer: true }, at);
  const base = compute({ ...profile, date: '1988-07-15', time: '10:30' }, at);
  assert.deepEqual(birth.birth, base.birth);
  assert.deepEqual(birth.cycles, base.cycles);
});
