import { stemLink, hiddenLevel } from './ganji.js';
import { standardOffset } from './korea.js';
import { stamp, shift } from './time.js';

// A 30-part convention. Values are weights in the same order as the
// hidden stems in myeong.js, not literal durations or angular widths.
const shares = {
  자: [10, 20],
  축: [9, 3, 18],
  인: [7, 7, 16],
  묘: [10, 20],
  진: [9, 3, 18],
  사: [7, 7, 16],
  오: [10, 9, 11],
  미: [9, 3, 18],
  신: [7, 7, 16],
  유: [10, 20],
  술: [9, 3, 18],
  해: [7, 7, 16],
};

const minute = (local) => stamp(local) / 60000 - standardOffset(local.slice(0, 10));
function civil(utc) {
  const iso = new Date(utc * 60000).toISOString().slice(0, 16).replace('T', ' ');
  return shift(iso, standardOffset(shift(iso, 540).slice(0, 10)));
}

export function monthCommand({ birth, first, last }, pillars) {
  const month = pillars[1],
    day = pillars[2].stem;
  const weights = shares[month.branch];
  if (!weights || month.hidden.length !== weights.length)
    throw new RangeError('월지와 지장간 구성을 확인하세요.');
  const from = minute(birth.monthStart.at),
    to = minute(birth.nextMonth.at);
  const duration = to - from;
  const earliest = minute(first) - from,
    latest = minute(last) - from;
  if (!(duration > 0 && earliest >= 0 && earliest <= latest && latest < duration))
    throw new RangeError('선택한 시각이 월주 범위를 벗어났습니다.');
  let sum = 0;
  const phases = weights.map((weight, i) => {
    const start = Math.round((duration * sum) / 30);
    sum += weight;
    const end = Math.round((duration * sum) / 30);
    const name = hiddenLevel(month, i);
    const link = stemLink(day, month.hidden[i]);
    return {
      name,
      weight,
      start,
      end,
      from: civil(from + start),
      to: civil(from + end),
      link,
      possible: earliest < end && latest >= start,
    };
  });
  const possible = phases.filter((p) => p.possible);
  return {
    branch: month.branch,
    duration,
    earliest,
    latest,
    phases,
    possible,
    nearBoundary: phases.slice(1).some((p) => earliest <= p.start + 10 && latest >= p.start - 10),
  };
}
export function commandSummary(command, unknown) {
  const labels = command.possible.map(
    (p) => p.name + ' ' + p.link.other.stem + p.link.other.element + '(' + p.link.name + ')',
  );
  const status = unknown ? '선택한 출생 구간의 사령 후보' : '출생 시점의 사령';
  return status + ' · ' + labels.join(' 또는 ');
}
