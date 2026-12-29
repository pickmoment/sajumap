export const places = {
  서울: [37.5665, 126.978],
  부산: [35.1796, 129.0756],
  인천: [37.4563, 126.7052],
  대구: [35.8714, 128.6014],
  광주: [35.1595, 126.8526],
  대전: [36.3504, 127.3845],
  강릉: [37.7519, 128.8761],
  제주: [33.4996, 126.5312],
};
const clock = () => new Date(Date.now() + 32400000).toISOString().slice(0, 16).replace('T', ' ');
const stamp = (s) => Date.parse(s.replace(' ', 'T') + 'Z');
const shift = (s, m) => new Date(stamp(s) + m * 60000).toISOString().slice(0, 16).replace('T', ' ');
export const firstDate = '1900-01-01',
  lastDate = '2035-12-31';
const valid = (s) => s.slice(0, 10) >= firstDate && s.slice(0, 10) <= lastDate;

export { clock, stamp, shift, valid };
export function moveMonth(date, delta) {
  const d = new Date(date + 'T00:00:00Z'),
    day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + delta + 1, 0);
  d.setUTCDate(Math.min(day, d.getUTCDate()));
  return d.toISOString().slice(0, 10);
}
