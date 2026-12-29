import test from 'node:test';
import assert from 'node:assert/strict';
import * as Solar from '../src/domain/calendar.js';
const seoul = (at, solar = false) => Solar.read(...at.split(' '), 37.5665, 126.978, solar);
const minutes = (at) => Date.parse(at.replace(' ', 'T') + ':00Z') / 60000;
const stamp = (m) => new Date(m * 60000).toISOString().slice(0, 16).replace('T', ' ');

test('2024년 분점·지점과 입춘 기준 시각, KST ±2분', () => {
  const ref = {
    315: '02-04 17:27',
    0: '03-20 12:06',
    90: '06-21 05:51',
    180: '09-22 21:44',
    270: '12-21 18:20',
  };
  for (const { angle, at } of Solar.terms(2024)) {
    if (ref[angle]) assert.ok(Math.abs(minutes(at) - minutes('2024-' + ref[angle])) <= 2, at);
  }
});

test('1900~2035년 모든 절기에서 직전 분과 해당 분 비교', () => {
  for (let y = 1900; y <= 2035; y++) {
    const terms = Solar.terms(y);
    assert.equal(terms.length, 24);
    terms.forEach((term, i) => {
      const a = seoul(stamp(minutes(term.at) - 1)),
        b = seoul(term.at);
      assert.equal(term.angle, (285 + i * 15) % 360);
      assert.deepEqual(a.nextTerm, term);
      assert.deepEqual(b.term, term);
      assert.ok(Math.abs(((b.longitude - term.angle + 540) % 360) - 180) < 0.0005);
      assert.equal(a.pillars[0] !== b.pillars[0], i === 2);
      assert.equal(a.pillars[1] !== b.pillars[1], i % 2 === 0);
      if (i % 2 === 0) {
        assert.deepEqual(b.monthStart, term);
        assert.deepEqual(a.nextMonth, term);
        assert.ok(b.boundaryReasons.includes('월주'));
      }
    });
  }
  assert.equal(seoul('1990-01-01 00:00').monthStart.name, '대설');
  assert.equal(seoul('2035-12-31 23:59').nextMonth.name, '소한');
});

test('표준시와 진태양시의 날짜 경계, 자시와 축시, 입춘', () => {
  const at = '2024-02-10 00:00',
    civil = seoul(at),
    solar = seoul(at, true);
  assert.deepEqual(civil.pillars, ['갑진', '병인', '갑진', '갑자']);
  assert.equal(solar.solarDate, '2024-02-09');
  assert.deepEqual(solar.pillars, ['갑진', '병인', '계묘', '임자']);
  assert.deepEqual(civil.boundaryReasons, ['일주']);
  assert.deepEqual(seoul('2024-02-10 01:00').boundaryReasons, ['시주']);
  assert.equal(seoul('2024-02-10 01:00').pillars[3], '을축');
  assert.equal(seoul('2024-02-10 01:00', true).pillars[3], '갑자');
  const spring = Solar.terms(2024)[2].at;
  assert.deepEqual(seoul(spring, true).pillars.slice(0, 2), ['갑진', '병인']);
});

test('서울 겨울 태양과 동서 차이, 낮 길이', () => {
  const a = seoul('2026-12-29 12:00');
  assert.deepEqual(a.pillars, ['병오', '경자', '정축', '병오']);
  assert.ok(Math.abs(a.altitude - 28.7) < 0.2);
  assert.equal(a.nearBoundary, false);
  assert.equal(a.solarTime, '11:26');
  assert.ok(Math.abs(a.dayMinutes - 576) <= 2);
  assert.ok(seoul('2026-06-21 12:00').dayMinutes > 880);
  const east = Solar.read('2026-12-29', '12:00', 37.5665, 129.978);
  assert.ok(Math.abs(east.correction - a.correction - 12) < 1e-8);
  assert.equal(east.longitude, a.longitude);
  assert.ok(east.sunrise < a.sunrise && east.sunset < a.sunset);
});

test('잘못된 날짜, 시간과 좌표 거부', () => {
  for (const at of ['1899-12-31 12:00', '2036-01-01 12:00', '2025-02-29 12:00', '2024-02-29 24:00']) {
    assert.throws(() => seoul(at), RangeError);
  }
  assert.throws(() => Solar.read('2024-02-29', '12:00', NaN, 127), RangeError);
  assert.throws(() => Solar.terms(2036), RangeError);
});
