import assert from 'node:assert/strict';
import test from 'node:test';
import { read, terms } from '../src/domain/calendar.js';
import { directionFor, luck } from '../src/domain/luck.js';

const input = {
  birth: {
    pillars: ['갑자', '갑자', '정묘', '병오'],
    monthStart: { at: '1999-12-08 00:00' },
    nextMonth: { at: '2000-01-10 22:37' },
  },
  born: '2000-01-01 10:00',
  at: '2026-12-29 12:00',
  direction: '순행',
};

test('연간의 양음과 전통 성별 기준으로 순역을 정한다', () => {
  for (const pillar of ['갑자', '병인', '무진', '경오', '임신']) {
    assert.equal(directionFor(pillar, '남성'), '순행');
    assert.equal(directionFor(pillar, '여성'), '역행');
  }
  for (const pillar of ['을축', '정묘', '기사', '신미', '계유']) {
    assert.equal(directionFor(pillar, '남성'), '역행');
    assert.equal(directionFor(pillar, '여성'), '순행');
  }
  assert.throws(() => directionFor('갑축', '남성'), RangeError);
  assert.throws(() => directionFor('갑자', '미선택'), RangeError);
});

test('3일은 1년에 환산하고 잔여 시간도 첫 대운 시각에 반영한다', () => {
  const result = luck(input);
  assert.equal(result.boundary, '2000-01-10 22:37');
  assert.equal(result.gapMinutes, 9 * 1440 + 12 * 60 + 37);
  assert.equal(result.startAge, '3년 2개월');
  assert.equal(result.periods.length, 10);
  assert.deepEqual(result.periods[0], {
    pillar: '을축',
    start: '2003-03-04 14:28',
    end: '2013-03-04 14:28',
    active: false,
  });
  assert.equal(result.current, result.periods[2]);
  assert.equal(result.current.pillar, '정묘');
  assert.equal(result.periods[9].pillar, '갑술');
});

test('월주 시작 정각에 역행은 바로 시작하고 순행은 다음 절입을 센다', () => {
  const born = input.birth.monthStart.at;
  const reverse = luck({ ...input, born, at: born, direction: '역행' });
  assert.equal(reverse.boundary, born);
  assert.equal(reverse.gapMinutes, 0);
  assert.equal(reverse.startAge, '0년 0개월');
  assert.equal(reverse.current.start, born);
  assert.equal(reverse.current.pillar, '계해');
  assert.equal(reverse.periods[1].pillar, '임술');

  const forward = luck({ ...input, born, at: born });
  assert.equal(forward.boundary, input.birth.nextMonth.at);
  assert.ok(forward.gapMinutes > 0);
  assert.equal(forward.current, null);
});

test('달력 모듈의 입춘 경계와 진태양시 설정을 같은 표준시로 처리한다', () => {
  const lichun = terms(2024).find((term) => term.name === '입춘');
  const [date, time] = lichun.at.split(' ');
  const readBirth = (solar) => read(date, time, 37.5665, 126.978, solar);
  const reverseAtBoundary = (birth) =>
    luck({
      birth,
      born: lichun.at,
      at: lichun.at,
      direction: '역행',
    });

  const result = reverseAtBoundary(readBirth(false));
  assert.equal(result.boundary, lichun.at);
  assert.equal(result.gapMinutes, 0);
  assert.equal(result.current?.start, lichun.at);
  assert.deepEqual(reverseAtBoundary(readBirth(true)), result);
});

test('말일과 윤년을 보정하며 대운 각 구간은 시작 정각부터 종료 직전까지다', () => {
  const leapInput = {
    ...input,
    birth: {
      ...input.birth,
      monthStart: { at: '2024-01-01 00:00' },
      nextMonth: { at: '2024-01-31 18:00' },
    },
    born: '2024-01-31 12:00',
  };
  const result = luck({ ...leapInput, at: '2024-02-29 11:59' });
  assert.equal(result.current, null);
  assert.equal(result.periods[0].start, '2024-02-29 12:00');
  assert.equal(result.periods[0].end, '2034-02-28 12:00');
  assert.equal(result.periods[4].start, '2064-02-29 12:00');
  assert.equal(luck({ ...leapInput, at: '2024-02-29 12:00' }).current.pillar, '을축');
  assert.equal(luck({ ...leapInput, at: '2034-02-28 11:59' }).current.pillar, '을축');
  const next = luck({ ...leapInput, at: '2034-02-28 12:00' });
  assert.equal(next.current.pillar, '병인');
  assert.equal(next.periods.filter((period) => period.active).length, 1);
  const century = luck({ ...leapInput, at: result.periods[9].end });
  assert.equal(century.periods[9].active, false);
  assert.equal(century.current.start, result.periods[9].end);
  assert.equal(century.current.pillar, '을해');

  const beforeMonth = luck({
    ...leapInput,
    birth: { ...leapInput.birth, nextMonth: { at: '2024-01-31 17:59' } },
  });
  assert.equal(beforeMonth.periods[0].start, '2024-02-29 10:04');
  assert.ok(beforeMonth.periods[0].start < result.periods[0].start);
});

test('잘못된 날짜, 방향 및 월주 범위에 맞지 않는 출생 시각을 거부한다', () => {
  assert.throws(() => luck({ ...input, at: '2026-02-30 12:00' }), RangeError);
  assert.throws(() => luck({ ...input, at: '2026-12-29T12:00' }), RangeError);
  assert.throws(() => luck({ ...input, direction: '자동' }), RangeError);
  assert.throws(() => luck({ ...input, born: input.birth.nextMonth.at }), RangeError);
});
