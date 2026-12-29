// Offline KST calendar. All internal times are UTC minutes since the Unix epoch.

import { standardOffset } from './korea.js';
import { firstDate, lastDate } from './time.js';
const DAY = 1440,
  RAD = Math.PI / 180;
const mod = (x, n) => ((x % n) + n) % n;
const wrap = (x) => mod(x + 180, 360) - 180;
const sin = (x) => Math.sin(x * RAD),
  cos = (x) => Math.cos(x * RAD);
const names =
  '소한 대한 입춘 우수 경칩 춘분 청명 곡우 입하 소만 망종 하지 소서 대서 입추 처서 백로 추분 한로 상강 입동 소설 대설 동지'.split(
    ' ',
  );
import { stems, branches } from './ganji.js';
const pillar = (s, b = s) => stems[mod(s, 10)] + branches[mod(b, 12)];
const stamp = (minute) =>
  new Date(Math.round(minute) * 60000).toISOString().slice(0, 16).replace('T', ' ');
const clock = (minute) => stamp(minute).slice(11);

// Truncated VSOP87 Earth heliocentric longitude, coefficients A, B, C
// for A cos(B + C tau), tau in Julian millennia from J2000.0 (TT).
const series = [
  [
    [175347046, 0, 0],
    [3341656, 4.6692568, 6283.07585],
    [34894, 4.6261, 12566.1517],
    [3497, 2.7441, 5753.3849],
    [3418, 2.8289, 3.5231],
    [3136, 3.6277, 77713.7715],
    [2676, 4.4181, 7860.4194],
    [2343, 6.1352, 3930.2097],
    [1324, 0.7425, 11506.7698],
    [1273, 2.0371, 529.691],
    [1199, 1.1096, 1577.3435],
    [990, 5.233, 5884.927],
    [902, 2.045, 26.298],
    [857, 3.508, 398.149],
    [780, 1.179, 5223.694],
    [753, 2.533, 5507.553],
    [505, 4.583, 18849.228],
    [492, 4.205, 775.523],
    [357, 2.92, 0.067],
    [317, 5.849, 11790.629],
    [284, 1.899, 796.298],
    [271, 0.315, 10977.079],
    [243, 0.345, 5486.778],
    [206, 4.806, 2544.314],
    [205, 1.869, 5573.143],
    [202, 2.458, 6069.777],
    [156, 0.833, 213.299],
    [132, 3.411, 2942.463],
    [126, 1.083, 20.775],
    [115, 0.645, 0.98],
    [103, 0.636, 4694.003],
    [102, 0.976, 15720.839],
    [102, 4.267, 7.114],
    [99, 6.21, 2146.17],
    [98, 0.68, 155.42],
    [86, 5.98, 161000.69],
    [85, 1.3, 6275.96],
    [85, 3.67, 71430.7],
    [80, 1.81, 17260.15],
    [79, 3.04, 12036.46],
    [75, 1.76, 5088.63],
    [74, 3.5, 3154.69],
    [74, 4.68, 801.82],
    [70, 0.83, 9437.76],
    [62, 3.98, 8827.39],
    [61, 1.82, 7084.9],
    [57, 2.78, 6286.6],
    [56, 4.39, 14143.5],
    [56, 3.47, 6279.55],
    [52, 0.19, 12139.55],
    [52, 1.33, 1748.02],
    [51, 0.28, 5856.48],
    [49, 0.49, 1194.45],
    [41, 5.37, 8429.24],
    [41, 2.4, 19651.05],
    [39, 6.17, 10447.39],
    [37, 6.04, 10213.29],
    [37, 2.57, 1059.38],
    [36, 1.71, 2352.87],
    [36, 1.78, 6812.77],
    [33, 0.59, 17789.85],
    [30, 0.44, 83996.85],
    [30, 2.74, 1349.87],
    [25, 3.16, 4690.48],
  ],
  [
    [628331966747, 0, 0],
    [206059, 2.678235, 6283.07585],
    [4303, 2.6351, 12566.1517],
    [425, 1.59, 3.523],
    [119, 5.796, 26.298],
    [109, 2.966, 1577.344],
    [93, 2.59, 18849.23],
    [72, 1.14, 529.69],
    [68, 1.87, 398.15],
    [67, 4.41, 5507.55],
    [59, 2.89, 5223.69],
    [56, 2.17, 155.42],
    [45, 0.4, 796.3],
    [36, 0.47, 775.52],
    [29, 2.65, 7.11],
    [21, 5.34, 0.98],
    [19, 1.85, 5486.78],
    [19, 4.97, 213.3],
    [17, 2.99, 6275.96],
    [16, 0.03, 2544.31],
    [16, 1.43, 2146.17],
    [15, 1.21, 10977.08],
    [12, 2.83, 1748.02],
    [12, 3.26, 5088.63],
    [12, 5.27, 1194.45],
    [12, 2.08, 4694],
    [11, 0.77, 553.57],
    [10, 1.3, 6286.6],
    [10, 4.24, 1349.87],
    [9, 2.7, 242.73],
    [9, 5.64, 951.72],
    [8, 5.3, 2352.87],
    [6, 2.65, 9437.76],
    [6, 4.67, 4690.48],
  ],
  [
    [52919, 0, 0],
    [8720, 1.0721, 6283.0758],
    [309, 0.867, 12566.152],
    [27, 0.05, 3.52],
    [16, 5.19, 26.3],
    [16, 3.68, 155.42],
    [10, 0.76, 18849.23],
    [9, 2.06, 77713.77],
  ],
  [
    [289, 5.844, 6283.076],
    [35, 0, 0],
    [17, 5.49, 12566.15],
  ],
  [
    [114, 3.142, 0],
    [8, 4.13, 6283.08],
  ],
];
function sun(utc) {
  const year = new Date(utc * 60000).getUTCFullYear();
  // Approximate TT - UTC in seconds, including a constant future estimate.
  const tt = deltaSeconds(year);
  const tau = (utc / DAY + tt / 86400 - 10957.5) / 365250;
  const t = 10 * tau;
  let L = 0;
  for (let i = series.length - 1; i >= 0; i--) {
    L *= tau;
    for (const [a, b, c] of series[i]) L += a * Math.cos(b + c * tau);
  }
  const mean = 280.4664567 + 36000.76983 * t + 0.0003032 * t * t;
  const moon = 218.3165 + 481267.8813 * t;
  const node = 125.04452 - 1934.13626 * t;
  const nut =
    (-17.2 * sin(node) - 1.32 * sin(2 * mean) - 0.23 * sin(2 * moon) + 0.21 * sin(2 * node)) / 3600;
  const eps =
    23.439291 -
    0.0130042 * t +
    (9.2 * cos(node) + 0.57 * cos(2 * mean) + 0.1 * cos(2 * moon) - 0.09 * cos(2 * node)) / 3600;
  const radius = 1.00014 - 0.01671 * cos(357.529 + 35999.05 * t);
  const longitude = mod(L / 1e8 / RAD + 180 + nut - (0.09033 + 20.4898 / radius) / 3600, 360);
  const ra = Math.atan2(cos(eps) * sin(longitude), cos(longitude)) / RAD;
  const declination = Math.asin(sin(eps) * sin(longitude)) / RAD;
  const equation = 4 * wrap(mean - 0.0057183 - ra + nut * cos(eps));
  return { longitude, declination, equation };
}

const cache = new Map();
function events(year) {
  if (!cache.has(year)) {
    const start = Date.UTC(year, 0, 5) / 60000;
    cache.set(
      year,
      names.map((name, i) => {
        const angle = (285 + 15 * i) % 360;
        let at = start + (i * 365.2422 * DAY) / 24;
        for (let n = 0; n < 5; n++) at += (wrap(angle - sun(at).longitude) * DAY) / 0.985647;
        const utc = Math.round(at);
        const offset = standardOffset(stamp(utc + 540).slice(0, 10));
        return { utc, value: Object.freeze({ name, angle, at: stamp(utc + offset) }) };
      }),
    );
  }
  return cache.get(year);
}
// Approximate TT–UT for early epochs using historical decadal values.
function deltaSeconds(year) {
  if (year >= 2000) return year < 2017 ? 64 + 0.3 * (year - 2000) : 69.184;
  const values = [-2.8, 10.4, 21.2, 24, 24.4, 29.1, 33.2, 40.2, 50.5, 56.9, 63.8];
  const i = Math.max(0, Math.floor((year - 1900) / 10));
  return values[i] + ((values[i + 1] - values[i]) * (year - 1900 - i * 10)) / 10;
}
function checkYear(year) {
  if (!Number.isInteger(year) || year < +firstDate.slice(0, 4) || year > +lastDate.slice(0, 4))
    throw new RangeError(`${firstDate} ~ ${lastDate} 범위만 지원합니다.`);
}
function terms(year) {
  checkYear(year);
  return events(year).map((e) => e.value);
}

function read(date, time, lat, lon, useSolar = false) {
  const local = Date.parse(date + 'T' + time + ':00Z') / 60000;
  if (!Number.isFinite(local) || stamp(local) !== date + ' ' + time)
    throw new RangeError('날짜와 시간을 확인하세요.');
  const year = Number(date.slice(0, 4));
  checkYear(year);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < 32 || lat > 44 || lon < 124 || lon > 132)
    throw new RangeError('한반도 주변의 위도와 경도를 입력하세요.');
  const zone = standardOffset(date);
  const utc = local - zone,
    midnight = utc - mod(local, DAY);
  const { longitude, declination, equation } = sun(utc);
  const offset = 4 * lon - zone;
  const correction = offset + equation;
  const solar = local + correction;
  const altitude =
    Math.asin(
      sin(lat) * sin(declination) + cos(lat) * cos(declination) * cos((mod(solar, DAY) - 720) / 4),
    ) / RAD;
  function horizon(sign) {
    let minutes = 720 + sign * 360;
    for (let i = 0; i < 3; i++) {
      const s = sun(midnight + minutes);
      const hour =
        Math.acos((sin(-0.833) - sin(lat) * sin(s.declination)) / (cos(lat) * cos(s.declination))) / RAD;
      minutes = 720 - offset - s.equation + sign * 4 * hour;
    }
    return Math.round(minutes);
  }
  const rise = horizon(-1),
    set = horizon(1);
  const list = [...events(year - 1).slice(-2), ...events(year), ...events(year + 1).slice(0, 2)];
  const i = list.findIndex((e) => e.utc > utc) - 1;
  const j = i - (i % 2); // 소한부터 매 두 절기마다 월주 변경
  const month = mod(list[j].value.angle - 315, 360) / 30;
  const y = year - (utc < events(year)[2].utc ? 1 : 0) - 4;
  const chosen = useSolar ? Math.round(solar) : local;
  const d = Math.floor(chosen / DAY) + 2440588 + 49;
  const h = Math.floor(mod(chosen + 60, DAY) / 120);
  const pillars = [pillar(y), pillar(y * 2 + 2 + month, 2 + month), pillar(d), pillar(d * 2 + h, h)];
  const boundaryReasons = [];
  if (Math.min(utc - list[j].utc, list[j + 2].utc - utc) <= 10) boundaryReasons.push('월주');
  if (Math.min(mod(chosen, DAY), mod(-chosen, DAY)) <= 10) boundaryReasons.push('일주');
  if (Math.abs(mod(chosen, 120) - 60) <= 10) boundaryReasons.push('시주');
  return {
    longitude,
    altitude,
    sunrise: clock(rise),
    sunset: clock(set),
    dayMinutes: set - rise,
    solarTime: clock(solar),
    solarDate: stamp(solar).slice(0, 10),
    correction,
    pillars,
    term: list[i].value,
    nextTerm: list[i + 1].value,
    monthStart: list[j].value,
    nextMonth: list[j + 2].value,
    nearBoundary: boundaryReasons.length > 0,
    boundaryReasons,
  };
}
export { read, terms };
