import { read, terms } from './calendar.js';
import { analyze } from './myeong.js';
import { structure } from './structure.js';
import { luck, luckDirections } from './luck.js';
import { shift, places } from './time.js';
import { toLunar } from './lunar.js';
import { birthStamp } from './korea.js';
import { monthCommand } from './month-command.js';

export function lunarLabel(date) {
  const { year, month, day, leap } = toLunar(date);
  return '음력 ' + year + '년 ' + (leap ? '윤' : '') + month + '월 ' + day + '일';
}
export function observer(profile) {
  return (date, time) => read(date, time, ...places[profile.place], profile.solar);
}
// A civil day can cross a solar midnight and a month boundary. Split at both.
export function candidates(profile) {
  const observe = observer(profile),
    date = profile.date;
  if (profile.time) {
    const at = birthStamp(profile);
    return [{ birth: observe(...at.split(' ')), first: at, last: at }];
  }
  const cuts = new Set([0, 1440]);
  const at = (m) => shift(date + ' 00:00', m).slice(11);
  const change = observe(date, '00:00').nextMonth.at;
  if (change.startsWith(date)) cuts.add(Number(change.slice(11, 13)) * 60 + Number(change.slice(14)));
  if (profile.solar) {
    let lo = 0,
      hi = 1440;
    while (lo < hi) {
      const m = Math.floor((lo + hi) / 2);
      if (observe(date, at(m)).solarDate < date) lo = m + 1;
      else hi = m;
    }
    cuts.add(lo);
    // In the older UTC+08:30 zone, apparent midnight can also precede civil midnight.
    if (observe(date, '23:59').solarDate > date) {
      lo = 0;
      hi = 1440;
      while (lo < hi) {
        const m = Math.floor((lo + hi) / 2);
        if (observe(date, at(m)).solarDate <= date) lo = m + 1;
        else hi = m;
      }
      cuts.add(lo);
    }
  }
  const points = Array.from(cuts).sort((a, b) => a - b);
  return points.slice(0, -1).map((m, i) => {
    const end = points[i + 1] - 1;
    const data = observe(date, at(Math.floor((m + end) / 2)));
    const pillars = data.pillars.slice(0, 3);
    return {
      first: date + ' ' + at(m),
      last: date + ' ' + at(end),
      label: at(m) + '–' + at(end) + ' · ' + pillars.join(' '),
      birth: { ...data, pillars, nearBoundary: false },
    };
  });
}
export function compute(profile, at, choice = 0) {
  const observe = observer(profile),
    options = candidates(profile),
    birth = options[choice].birth;
  const [date, time] = at.split(' '),
    now = observe(date, time);
  const analysis = analyze(birth.pillars, now.pillars);
  const directions = luckDirections(birth.pillars[0], profile);
  const cycles = profile.time
    ? directions.map((direction) => luck({ birth, born: birthStamp(profile), at, direction }))
    : [];
  return {
    date,
    time,
    at,
    profile,
    observe,
    birth,
    options,
    choice,
    now,
    analysis,
    command: monthCommand(options[choice], analysis.pillars),
    structure: structure(analysis),
    cycles,
  };
}
const groups = { 재성: ['정재', '편재'], 관성: ['정관', '편관'], 식상: ['식신', '상관'] };
export function monthDays({ date, time, birth, observe }, filter) {
  const [y, m] = date.split('-').map(Number),
    size = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const events = terms(y);
  return Array.from({ length: size }, (_, i) => {
    const day = date.slice(0, 8) + String(i + 1).padStart(2, '0');
    const now = observe(day, time),
      { dailyGod, links } = analyze(birth.pillars, now.pillars);
    const event = events.find((t) => t.at.startsWith(day));
    const match =
      filter === '전체' ||
      (filter === '절기' && !!event) ||
      groups[filter]?.includes(dailyGod) ||
      links.some((l) => l.kind === filter);
    return { day, pillar: now.pillars[2], dailyGod, event, match };
  });
}
