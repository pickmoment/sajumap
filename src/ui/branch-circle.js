import { branches, polarityOf } from '../domain/ganji.js';
import { branchAngle, seasonFor, category, relationKey } from '../domain/network.js';
import { polar, arc, textAt, line } from './diagrams.js';
import { glyph } from './pillars.js';
import { cycleGuide, cycleText } from './branch-cycles.js';
import { tip } from './help.js';

export const palette = {
  육합: 'var(--relation-six)',
  충: 'var(--relation-clash)',
  삼합: 'var(--relation-three)',
  방합: 'var(--relation-season)',
  형: 'var(--relation-penalty)',
  파: 'var(--relation-break)',
  해: 'var(--relation-harm)',
};
export const seasons = ['봄', '여름', '가을', '겨울'];
const seasonColor = ['var(--wood)', 'var(--fire)', 'var(--earth)', 'var(--water)'];
const point = (b) => polar(branchAngle(b), 150);

function track(birth, now) {
  let out = '<circle r="183" fill="var(--wheel-center)" stroke="var(--orbit)"/>';
  for (let i = 0; i < 4; i++) {
    const a = i * 90;
    out += `<path d="${arc(a - 44, 199, 88)}" stroke="${seasonColor[i]}" stroke-opacity=".14" stroke-width="28" fill="none"/>`;
    // Keep the side labels inside the narrow seasonal band.
    const rotate = a === 270 ? -90 : a === 90 ? 90 : 0;
    out += `<g transform="rotate(${rotate})">${textAt(a - rotate, 199, seasons[i] + ' ' + a + '°', 16, seasonColor[i])}</g>`;
  }
  for (let i = 0; i < 360; i += 5)
    out += line(i, i % 15 ? 216 : 211, 221, i % 15 ? 'var(--orbit)' : 'var(--axis)', i % 15 ? 1 : 1.6);
  for (let i = 0; i < 12; i++) {
    out += line(i * 30 - 15, 180, 210, 'var(--orbit)');
    out += line(i * 30, 25, 118, 'var(--line)', 1, '2 7');
  }
  out += `<path d="${arc(now.monthStart.angle, 215, 30)}" stroke="var(--gold)" fill="none" stroke-width="3"/>
    <g transform="translate(${polar(birth.longitude, 222)})"><rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" fill="var(--wheel-center)" stroke="var(--aqua)" stroke-width="3"/></g>
    <g transform="translate(${polar(now.longitude, 237)})"><circle r="11" fill="#ffce8040"/><circle r="6" fill="#ffe4a4" stroke="#ffbf63" stroke-width="2"/></g>`;
  return out;
}

export function drawRelation(link, opacity = 1, focus = false) {
  const { kind, pair } = link,
    color = palette[category(kind)];
  const pts = [...pair].map(point);
  let path,
    fill = 'none';
  if (kind === '방합') {
    const a = seasonFor(pair[0]) * 90;
    path = `M0 0 L${polar(a - 45, 179)} A179 179 0 0 1 ${polar(a + 45, 179)} Z`;
    fill = color;
  } else if (kind === '자형') {
    const a = branchAngle(pair[0]);
    path = `M${pts[0]} C${polar(a - 30, 80)} ${polar(a + 30, 80)} ${pts[0]}`;
  } else if (
    kind === '파' ||
    kind === '해' ||
    (kind === '육합' && Math.abs(branchAngle(pair[0]) - branchAngle(pair[1])) === 30)
  ) {
    // Bend the broken line so it stays visible when the pair also forms 육합.
    const [[x, y], [u, v]] = pts;
    const scale = kind === '파' ? 0.6 : kind === '해' ? 0.81 : 0.38;
    path = `M${pts[0]} Q${((x + u) / 2) * scale} ${((y + v) / 2) * scale} ${pts[1]}`;
  } else {
    path = 'M' + pts.join(' L') + (pts.length === 3 ? ' Z' : '');
    if (kind === '삼합') fill = color;
  }
  const dash = { 해: '1 8', 파: '12 9', 삼형: '7 4' }[kind] ?? 'none';
  return `<path data-geometry="${kind}" d="${path}" stroke="${color}" opacity="${opacity}" stroke-width="${focus ? 4 : 2.8}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}" fill="${fill}" fill-opacity=".14"/>`;
}

export function branchCircle(report, items, links, selected, branch, examples, display = 'source') {
  const focus = selected || branch;
  const important = (l) =>
    selected ? relationKey(l) === selected : branch ? l.pair.includes(branch) : false;
  const connected = links
    .filter(important)
    .map((l) => l.pair)
    .join('');
  const shapes = [...links]
    .sort((a, b) => Number(important(a)) - Number(important(b)))
    .map((l) => drawRelation(l, !focus ? 0.9 : important(l) ? 1 : 0.14, important(l)))
    .join('');
  const label = links.map((l) => l.pair + ' ' + l.kind).join(', ') || '표시할 관계 없음';
  const nodes = [...branches]
    .map((b) => {
      const [x, y] = point(b);
      const names = items.filter((i) => i.branch === b).map((i) => i.label);
      const highlight = connected.includes(b) || branch === b;
      const active = examples || names.length;
      const cls = [
        active ? 'present' : '',
        highlight ? 'highlight' : '',
        focus && !highlight ? 'muted' : '',
      ].join(' ');
      const source = names.length > 1 ? names[0] + ' +' + (names.length - 1) : names[0] || '';
      const natal = report.analysis.pillars;
      const entry =
        !examples && display !== 'source'
          ? cycleGuide(natal[2].stem, natal[0].branch, b)[display]
          : null;
      const subtitle = entry ? entry.name : source;
      const heading = `${b} · ${polarityOf('branch', b)} · ${seasons[seasonFor(b)]}`;
      const description = entry
        ? cycleText(entry)
        : `열두 지지 중 하나예요. 절기월의 가운데를 기준으로 황경 ${branchAngle(b)}° 자리에 표시해요.`;
      const help =
        heading +
        '\n' +
        description +
        (names.length ? '\n' + names.join('·') + '에 있는 글자예요.' : '');
      const accessible = [heading, ...names, entry && entry.title + ' ' + entry.name, '관계 보기']
        .filter(Boolean)
        .join(' ');
      return `<button type="button" data-node="${b}" ${tip(help)} class="${cls}" aria-label="${accessible}" aria-pressed="${branch === b}" style="left:${50 + x / 5}%;top:${50 + y / 5}%;--node:${seasonColor[seasonFor(b)]}">
      <span><b>${glyph('branch', b)}</b> ${b}</span>${subtitle ? `<small>${subtitle}</small>` : ''}</button>`;
    })
    .join('');
  return `<svg viewBox="-250 -250 500 500" role="img" aria-label="12지지 관계 원. ${label}">${track(report.birth, report.now)}${shapes}</svg>${nodes}`;
}
