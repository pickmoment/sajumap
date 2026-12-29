import { stems, branches } from './ganji.js';
import { standardOffset } from './korea.js';
const minutesPerMonthOfAge = 6 * 60;
const millisecondsPerMinute = 60_000;

function timestamp(date) {
  return date.toISOString().slice(0, 16).replace('T', ' ');
}

function parseTimestamp(value, label) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value)) {
    throw new RangeError(`${label}을 YYYY-MM-DD HH:MM 형식으로 입력하세요.`);
  }
  // UTC의 달력 연산을 사용해 입력된 한국 표준시의 벽시계 값을 그대로 유지한다.
  const date = new Date(value.replace(' ', 'T') + ':00Z');
  if (!Number.isFinite(date.getTime()) || timestamp(date) !== value) {
    throw new RangeError(`${label}이 올바르지 않습니다.`);
  }
  return date;
}

function addMonths(date, months) {
  const target = new Date(date.getTime());
  const day = date.getUTCDate();
  target.setUTCDate(1);
  target.setUTCMonth(target.getUTCMonth() + months + 1, 0);
  target.setUTCDate(Math.min(day, target.getUTCDate()));
  return target;
}

function pillarIndexes(pillar) {
  const stem = typeof pillar === 'string' && pillar.length === 2 ? stems.indexOf(pillar[0]) : -1;
  const branch = stem >= 0 ? branches.indexOf(pillar[1]) : -1;
  if (stem < 0 || branch < 0 || stem % 2 !== branch % 2) {
    throw new RangeError('육십갑자에 해당하는 한글 간지를 입력하세요.');
  }
  return { stem, branch };
}

export function directionFor(yearPillar, gender) {
  const { stem } = pillarIndexes(yearPillar);
  if (gender !== '남성' && gender !== '여성') {
    throw new RangeError('전통 성별 기준은 남성 또는 여성으로 입력하세요.');
  }
  const isYangStem = stem % 2 === 0;
  return isYangStem === (gender === '남성') ? '순행' : '역행';
}

// Earlier profiles stored the traditional gender choice in the direction field.
export function directionSettings({ gender = '', direction = '자동' }) {
  if (direction === '남성' || direction === '여성') return { gender: direction, direction: '자동' };
  if (
    !['', '남성', '여성'].includes(gender) ||
    !['자동', '양방향 비교', '순행', '역행'].includes(direction)
  ) {
    throw new RangeError('성별과 대운 방향을 확인하세요.');
  }
  return { gender, direction };
}

export function luckDirections(yearPillar, profile) {
  const { direction, gender } = directionSettings(profile);
  if (direction === '순행' || direction === '역행') return [direction];
  if (direction === '자동' && gender) return [directionFor(yearPillar, gender)];
  return ['순행', '역행'];
}

export function luck({ birth, born, at, direction }) {
  if (direction !== '순행' && direction !== '역행') {
    throw new RangeError('대운 방향은 순행 또는 역행으로 입력하세요.');
  }

  const forward = direction === '순행';
  const { stem, branch } = pillarIndexes(birth?.pillars?.[1]);
  const bornDate = parseTimestamp(born, '출생 시각');
  const atDate = parseTimestamp(at, '조회 시각');
  const monthStart = parseTimestamp(birth?.monthStart?.at, '월주의 시작 시각');
  const nextMonth = parseTimestamp(birth?.nextMonth?.at, '다음 월주의 시작 시각');
  if (bornDate < monthStart || bornDate >= nextMonth) {
    throw new RangeError('출생 시각이 원국의 월주 구간에 속해야 합니다.');
  }

  const boundaryDate = forward ? nextMonth : monthStart;
  const gapMinutes = Math.abs(
    (boundaryDate - bornDate) / millisecondsPerMinute +
      standardOffset(born.slice(0, 10)) -
      standardOffset(timestamp(boundaryDate).slice(0, 10)),
  );
  const ageMonths = Math.floor(gapMinutes / minutesPerMonthOfAge);
  const remainingMinutes = gapMinutes % minutesPerMonthOfAge;
  const firstStart = addMonths(bornDate, ageMonths);
  const followingMonth = addMonths(bornDate, ageMonths + 1);
  const monthMinutes = (followingMonth - firstStart) / millisecondsPerMinute;
  const fractionMinutes = Math.round((remainingMinutes * monthMinutes) / minutesPerMonthOfAge);
  firstStart.setTime(firstStart.getTime() + fractionMinutes * millisecondsPerMinute);

  const count = Math.max(
    10,
    Math.floor((atDate.getUTCFullYear() - firstStart.getUTCFullYear()) / 10) + 1,
  );
  const boundaries = Array.from({ length: count + 1 }, (_, index) => addMonths(firstStart, index * 120));
  const periods = boundaries.slice(0, -1).map((start, index) => {
    const distance = ((index + 1) * (forward ? 1 : -1) + 60) % 60;
    const pillar =
      stems[(stem + distance + stems.length) % stems.length] +
      branches[(branch + distance + branches.length) % branches.length];
    const end = boundaries[index + 1];
    return {
      pillar,
      start: timestamp(start),
      end: timestamp(end),
      active: start <= atDate && atDate < end,
    };
  });

  return {
    direction,
    boundary: timestamp(boundaryDate),
    gapMinutes,
    startAge: `${Math.floor(ageMonths / 12)}년 ${ageMonths % 12}개월`,
    periods,
    current: periods.find((period) => period.active) ?? null,
  };
}
