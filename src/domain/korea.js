import { shift } from './time.js';
// Asia/Seoul, expressed as standard minutes east of Greenwich. LMT rounded to minutes.
export function standardOffset(date) {
  if (date < '1908-04-01') return 508;
  if (date < '1912-01-01' || (date >= '1954-03-21' && date < '1961-08-10')) return 510;
  return 540;
}
// Local dates of the spring and autumn clock changes (IANA Asia/Seoul).
const summers = {
  1948: ['06-01', '09-13'],
  1949: ['04-03', '09-11'],
  1950: ['04-01', '09-10'],
  1951: ['05-06', '09-09'],
  1955: ['05-05', '09-09'],
  1956: ['05-20', '09-30'],
  1957: ['05-05', '09-22'],
  1958: ['05-04', '09-21'],
  1959: ['05-03', '09-20'],
  1960: ['05-01', '09-18'],
  1987: ['05-10', '10-11'],
  1988: ['05-08', '10-09'],
};
export function daylight(date, time) {
  const year = date.slice(0, 4),
    period = summers[year];
  if (!period || !time) return null;
  const modern = +year >= 1987;
  const from = year + '-' + period[0] + (modern ? ' 02:00' : ' 00:00');
  const until = year + '-' + period[1] + (modern ? ' 03:00' : ' 00:00');
  const input = date + ' ' + time;
  if (input < from || input >= until) return null;
  if (input < shift(from, 60)) return 'gap';
  if (input >= shift(until, -60)) return 'fold';
  return 'summer';
}
export function birthStamp({ date, time, summer }) {
  const original = date + ' ' + time;
  return summer && time ? shift(original, -60) : original;
}
