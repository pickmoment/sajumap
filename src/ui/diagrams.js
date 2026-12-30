import { $, deg } from './dom.js';
import { shift } from '../domain/time.js';
const colors = {
  목: 'var(--wood)',
  화: 'var(--fire)',
  토: 'var(--earth)',
  금: 'var(--metal)',
  수: 'var(--water)',
};
const polar = (a, r) => [Math.sin((a * Math.PI) / 180) * r, -Math.cos((a * Math.PI) / 180) * r];
const arc = (a, r, n) => 'M ' + polar(a, r) + ' A ' + r + ' ' + r + ' 0 0 1 ' + polar(a + n, r);
const textAt = (a, r, str, size, color) => {
  const [x, y] = polar(a, r);
  return (
    '<text x="' +
    x +
    '" y="' +
    y +
    '" dy=".35em" text-anchor="middle" font-size="' +
    size +
    '" fill="' +
    color +
    '">' +
    str +
    '</text>'
  );
};
const line = (a, start, end, color, width = 1, dash = '') =>
  '<path d="M ' +
  polar(a, start) +
  ' L ' +
  polar(a, end) +
  '" stroke="' +
  color +
  '" stroke-width="' +
  width +
  '" stroke-dasharray="' +
  dash +
  '"/>';
function wheel(birth, now, terms) {
  let s =
    '<svg viewBox="-280 -280 560 560" role="img" aria-label="지구에서 본 황경. 바깥은 절기, 안은 월지. 출생 ' +
    deg(birth) +
    ' 비교일 ' +
    deg(now) +
    '">';
  s +=
    '<defs><radialGradient id="globe" cx="28%" cy="25%" r="75%"><stop stop-color="#5d9aa5"/><stop offset=".6" stop-color="#23516c"/><stop offset="1" stop-color="#102138"/></radialGradient><radialGradient id="glow"><stop stop-color="#fff4b5"/><stop offset=".23" stop-color="#ffc269"/><stop offset=".45" stop-color="#ffac4955"/><stop offset="1" stop-color="#ffc67600"/></radialGradient><clipPath id="earth"><circle r="57"/></clipPath></defs>';
  for (let i = 0; i < 132; i++) {
    const [x, y] = polar(i * 137.5, 64 + ((i * 107) % 182));
    s +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      (0.45 + (i % 5) * 0.18) +
      '" fill="var(--star)" opacity="' +
      (0.18 + (i % 6) * 0.09) +
      '"/>';
  }
  for (let r of [100, 146, 181, 210, 226])
    s +=
      '<circle r="' +
      r +
      '" fill="none" stroke="var(--orbit)" stroke-opacity=".56" stroke-dasharray="' +
      (r === 100 ? '2 6' : 'none') +
      '"/>';
  for (let i = 0; i < 360; i++)
    s += line(
      i,
      i % 15 ? (i % 5 ? 222 : 218) : 211,
      226,
      i % 15 ? 'var(--orbit)' : 'var(--gold)',
      i % 15 ? 0.7 : 1.5,
    );
  const branches = '묘진사오미신유술해자축인';
  for (let i = 0; i < 12; i++) {
    const a = i * 30,
      active = (now.monthStart.angle + 15) % 360 === a;
    s +=
      '<path d="' +
      arc(a - 14.55, 163, 29.1) +
      '" fill="none" stroke="' +
      (active
        ? 'var(--active-month)'
        : ['var(--spring)', 'var(--summer)', 'var(--autumn)', 'var(--winter)'][
            Math.floor(((i + 1) % 12) / 3)
          ]) +
      '" stroke-width="32"/>';
    s += textAt(a, 163, branches[i] + '월', 18, active ? 'var(--gold-text)' : 'var(--paper)');
    s += line(a - 15, 183, 207, '#7690a8');
  }
  for (let i = 0; i < 4; i++) s += textAt(i * 90, 121, i * 90 + '°', 16, 'var(--dim)');
  for (let i = 0; i < 2; i++) {
    const a = (i ? now : birth).longitude,
      r = i ? 209 : 191;
    s += line(a, 58, 105, i ? 'var(--gold)' : 'var(--aqua)', 1.5, i ? '' : '4 4');
    s += line(a, 181, r, i ? 'var(--gold)' : 'var(--aqua)', 2);
    const [x, y] = polar(a, r);
    s +=
      '<g transform="translate(' +
      x +
      ' ' +
      y +
      ')">' +
      (i
        ? '<circle r="31" fill="url(#glow)"/><circle r="9" fill="#fff3c9"/>'
        : '<rect x="-6.5" y="-6.5" width="13" height="13" transform="rotate(45)" fill="var(--wheel-center)" stroke="var(--aqua)" stroke-width="3"/>') +
      '</g>';
  }
  s +=
    '<circle r="62" stroke="#70c6da44" fill="none"/><circle r="57" fill="url(#globe)" stroke="#8cc4ce"/><g clip-path="url(#earth)" transform="rotate(18)"><path fill="#97d4be" opacity=".58" d="M-56 -22L-43 -49 -15 -56 27 -52 49 -36 31 -29 21 -18 12 -24 4 -17 12 -11 6 -4 1 -12 -5 -9 0 -3 -7 3 -16 7 -14 14 -21 12 -27 2 -34 12 -38 5 -46 1ZM24 -25L25 -13 16 -6 13 -7 20 -16ZM-13 19L8 20 9 24 -5 23ZM9 37L23 27 30 31 33 26 46 37 28 54 22 45 10 48ZM9 8L14 13 10 15Z"/><g stroke="#cbf4ff" opacity=".35" fill="none"><ellipse rx="29" ry="57"/><ellipse rx="47" ry="57"/><path d="M0-60V60 M-58 0H58 M-55 -23Q0 -14 55 -23 M-55 23Q0 14 55 23 M-55 -43Q0 -29 55 -43 M-55 43Q0 29 55 43"/></g></g></svg>';
  for (const t of terms) {
    const [x, y] = polar(t.angle, 44.7);
    s +=
      '<button type="button" style="left:' +
      (50 + x) +
      '%;top:' +
      (50 + y) +
      '%" class="' +
      (t.name === now.term.name ? 'active ' : '') +
      (t.angle % 30 ? 'major' : '') +
      '" data-tip="' +
      t.name +
      ' · 황경 ' +
      t.angle +
      '°\n' +
      (t.name === '입춘'
        ? '봄의 시작으로, 사주에서 해와 달의 기둥이 함께 바뀌어요.'
        : t.angle % 30
          ? '달의 기둥인 월주가 바뀌는 절기예요.'
          : '한 절기월의 중간인 중기예요. 월주는 그대로 유지돼요.') +
      ' ' +
      t.at +
      '부터예요." data-jump="' +
      t.at +
      '" aria-label="' +
      t.name +
      ' ' +
      t.angle +
      '도, ' +
      t.at +
      '로 이동">' +
      t.name +
      '</button>';
  }
  const focus = document.activeElement.dataset.jump;
  $('wheel').innerHTML = s;
  if (focus)
    $('wheel')
      .querySelector('[data-jump="' + focus + '"]')
      ?.focus({ preventScroll: true });
}
function cycle(counts, host = $('cycle'), prefix = 'arrow') {
  const el = Object.keys(colors);
  let s =
    '<svg viewBox="-161 -146 322 284" role="img" aria-label="오행별 개수. 상생은 목화토금수, 상극은 목토수화금 순환"><defs>';
  ['var(--aqua)', 'var(--control-arrow)'].forEach(
    (color, i) =>
      (s +=
        '<marker id="' +
        prefix +
        i +
        '" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3 0 6" fill="none" stroke="' +
        color +
        '"/></marker>'),
  );
  s += '</defs>';
  for (let i = 0; i < 5; i++)
    for (let k = 1; k <= 2; k++) {
      const [x, y] = polar(i * 72, 111),
        [u, v] = polar((i + k) * 72, 111);
      const d = Math.hypot(u - x, v - y),
        dx = (u - x) / d,
        dy = (v - y) / d;
      s +=
        '<path d="M' +
        (x + 34 * dx) +
        ' ' +
        (y + 34 * dy) +
        ' L' +
        (u - 36 * dx) +
        ' ' +
        (v - 36 * dy) +
        '" stroke="' +
        (k === 1 ? 'var(--aqua)' : 'var(--control-arrow)') +
        '" stroke-dasharray="' +
        (k === 1 ? 'none' : '5 4') +
        '" stroke-width="1.5" marker-end="url(#' +
        prefix +
        (k - 1) +
        ')"/>';
    }
  el.forEach((e, i) => {
    const [x, y] = polar(i * 72, 111);
    s +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="28" fill="var(--inset)" stroke="' +
      colors[e] +
      '"/>' +
      textAt(i * 72, 111, e + ' ' + counts[e], 16, colors[e]);
  });
  host.innerHTML = s + '</svg>';
}
function horizon(now, read) {
  const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const x = (t) => minutes(t) / 3;
  const a = x(now.sunrise),
    b = x(now.sunset),
    p = x($('time').value);
  const y = (alt) => 96 - alt * 0.92;
  const d = $('date').value;
  const coords = Array.from({ length: 49 }, (_, i) => {
    const m = Math.min(1439, i * 30),
      time = shift(d + ' 00:00', m).slice(11);
    return [m / 3, y(read(d, time).altitude)];
  });
  let s =
    '<svg viewBox="-14 0 508 209" role="img" aria-label="표준시별 태양 고도. 일출 ' +
    now.sunrise +
    ', 일몰 ' +
    now.sunset +
    ', 현재 고도 ' +
    now.altitude.toFixed(1) +
    '도">';
  s +=
    '<defs><clipPath id="above"><rect width="480" height="96"/></clipPath><linearGradient id="day" x2="0" y2="1"><stop stop-color="#ffb35b" stop-opacity=".35"/><stop offset="1" stop-color="#ffb35b" stop-opacity=".02"/></linearGradient></defs>';
  const curve = 'M' + coords.join(' L');
  s +=
    '<rect width="480" y="96" height="81" fill="var(--night)"/><path d="' +
    curve +
    '" stroke="#6e93bd" stroke-width="2" stroke-dasharray="4 4" fill="none"/>';
  s +=
    '<g clip-path="url(#above)"><path d="' +
    curve +
    'Z" fill="url(#day)"/><path d="' +
    curve +
    '" stroke="var(--gold)" stroke-width="2.5" fill="none"/></g>';
  s +=
    '<path d="M0 96H480" stroke="var(--axis)"/><path d="M' +
    a +
    ' 96v78 M' +
    b +
    ' 96v78" stroke="var(--axis)" stroke-dasharray="3 5"/>';
  s +=
    '<path d="M' +
    p +
    ' 10v166" stroke="var(--axis)" opacity=".6"/><circle cx="' +
    p +
    '" cy="' +
    y(now.altitude) +
    '" r="7" fill="' +
    (now.altitude < 0 ? 'var(--water)' : 'var(--gold)') +
    '"/>';
  s +=
    '<g font-size="16" fill="var(--body-text)"><text x="6" y="86">지평선 0°</text><text x="6" y="198">0시</text><text x="240" y="198" text-anchor="middle">12시</text><text x="474" y="198" text-anchor="end">24시</text></g></svg>';
  $('horizon').innerHTML = s;
}
export { colors, wheel, cycle, horizon, polar, arc, textAt, line };
