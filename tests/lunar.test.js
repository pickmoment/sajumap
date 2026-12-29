import test from 'node:test';
import assert from 'node:assert/strict';
import { toLunar, toSolar } from '../src/domain/lunar.js';

test('한국 음력 설날, 추석, 윤달, 자정에 가까운 합삭과 지원 경계', () => {
  for (const [solar, year, month, day, leap = false] of [
    ['1900-01-01', 1899, 12, 1],
    ['1900-01-31', 1900, 1, 1],
    ['1987-07-26', 1987, 6, 1, true],
    ['1988-09-25', 1988, 8, 15],
    ['1989-12-31', 1989, 12, 4],
    ['1990-01-01', 1989, 12, 5],
    ['1990-06-23', 1990, 5, 1, true],
    ['2000-02-29', 2000, 1, 25],
    ['2005-12-02', 2005, 11, 1],
    ['2012-04-21', 2012, 3, 1, true],
    ['2017-02-26', 2017, 2, 1],
    ['2023-02-20', 2023, 2, 1],
    ['2023-03-22', 2023, 2, 1, true],
    ['2023-04-19', 2023, 2, 29, true],
    ['2023-04-20', 2023, 3, 1],
    ['2024-09-17', 2024, 8, 15],
    ['2025-07-25', 2025, 6, 1, true],
    ['2025-10-06', 2025, 8, 15],
    ['2026-02-17', 2026, 1, 1],
    ['2027-02-07', 2027, 1, 1],
    ['2033-12-22', 2033, 11, 1, true],
    ['2034-02-19', 2034, 1, 1],
    ['2035-12-31', 2035, 12, 3],
  ]) {
    const lunar = { year, month, day, leap };
    assert.deepEqual(toLunar(solar), lunar, solar);
    assert.equal(toSolar(lunar), solar);
  }
  assert.equal(toSolar({ year: 2023, month: 2, day: 1 }), '2023-02-20');
});

test('지원 범위의 양력 49,673일 전체를 음력으로 변환한 후 복원', () => {
  let count = 0;
  let previous;
  for (let ms = Date.UTC(1900, 0, 1); ms < Date.UTC(2036, 0, 1); ms += 86400000) {
    const date = new Date(ms).toISOString().slice(0, 10);
    const lunar = toLunar(date);
    assert.equal(toSolar(lunar), date);
    if (previous) {
      if (lunar.day === 1) {
        assert.ok([29, 30].includes(previous.day));
        assert.equal(lunar.month, lunar.leap ? previous.month : (previous.month % 12) + 1);
      } else {
        assert.equal(lunar.day, previous.day + 1);
      }
    }
    previous = lunar;
    count++;
  }
  assert.equal(count, 49673);
});

test('잘못된 날짜, 윤달, 월 길이와 양력 지원 범위 밖의 입력은 RangeError', () => {
  for (const date of [
    null,
    20230101,
    '',
    '2023-3-22',
    '2023-02-29',
    '2024-04-31',
    '1899-12-31',
    '2036-01-01',
  ]) {
    assert.throws(() => toLunar(date), RangeError);
  }
  const date = { year: 2023, month: 2, day: 1, leap: true };
  for (const lunar of [
    null,
    {},
    { ...date, year: '2023' },
    { ...date, leap: 1 },
    { ...date, month: 3 },
    { ...date, year: 2024 },
    { ...date, day: 30 },
    { ...date, day: 0 },
    { ...date, day: 1.5 },
    { ...date, month: 13 },
    { year: 1899, month: 11, day: 29 },
    { year: 2035, month: 12, day: 4 },
  ]) {
    assert.throws(() => toSolar(lunar), RangeError);
  }
});
