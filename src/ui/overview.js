import { hiddenMeaning, levelText } from './hidden.js';
import { overview, cellReading, hiddenConnections } from '../domain/overview.js';
import { hiddenLevel, hiddenLevels } from '../domain/ganji.js';
import { colors } from './diagrams.js';
import {
  dayGuide,
  godGuide,
  cellTip,
  branchBasis,
  signOf,
  relationGuide,
  relationTip,
  guideText,
} from './meaning.js';
import { tip, termButton, polarityKey } from './help.js';
import { lunarLabel } from '../domain/report.js';
import { pairLine } from './relations.js';
import { glyph } from './pillars.js';
import { cycleRows } from './branch-cycles.js';
import { starSummary } from './special-stars.js';
import { scenario, directionPicker } from './direction.js';

let expanded = false;
let choice = { index: 5, field: 'stem' };
const idOf = (i, field, k) => i + '-' + field + (k === undefined ? '' : '-' + k);

function cell(model, i, field, k) {
  const { label, pillar: p } = model.columns[i];
  const reading = cellReading(model, i, field, k);
  const { name, reference, link, polarity } = reading;
  const hidden = field === 'hidden';
  const s = hidden ? p.hidden[k] : p[field];
  const element = hidden ? link.other.element : p[field + 'Element'];
  const row = hidden ? hiddenLevel(p, k) : field === 'stem' ? '천간' : '지지';
  const marked = hidden && i === 2 && model.command?.phases[k].possible;
  const mark = marked ? (model.unknown ? '사령 후보' : '출생 사령') : '';
  const accessible =
    [label, row, s + element, name, mark].filter(Boolean).join(' ') + ' · ' + polarity + element;
  const help =
    cellTip(p, field, reading, hidden ? row : '') +
    (mark ? '\n' + mark + ' · 태어난 달에 이 글자가 주도하는 구간이에요.' : '');
  return `<td><button type="button" class="board-cell ${reference ? 'birth-base' : ''}" data-slot="${idOf(i, field, k)}" data-polarity="${polarity}" data-sign="${signOf(polarity)}" ${tip(help)} aria-label="${accessible}" aria-pressed="false" style="--ink:${colors[element]}">
    ${hidden ? `<span><i class="hidden-glyph">${glyph('stem', s)}</i>${s}${element}</span>` : `<b>${glyph(field, s)}</b><span>${s} · ${element}</span>`}<strong>${name}</strong>${mark ? '<i class="birth-gem" aria-hidden="true"></i>' : ''}</button></td>`;
}

export function table(model, indices, caption, includeHidden = expanded, includeCycles = true) {
  const cols = indices.map((i) => model.columns[i]);
  const head = cols
    .map(
      (c) =>
        `<th scope="col">${termButton(c.label, c.duration ? `<small>${c.duration}</small>` : '')}</th>`,
    )
    .join('');
  function row(field, title) {
    const cells = indices.map((i) => {
      const { pillar, empty } = model.columns[i];
      if (!pillar) return `<td class="board-blank">${field === 'stem' ? empty : '—'}</td>`;
      if (field !== 'hidden') return cell(model, i, field);
      const k = pillar.hidden.findIndex((_, j) => hiddenLevel(pillar, j) === title);
      return k < 0 ? '<td class="board-blank">—</td>' : cell(model, i, field, k);
    });
    return `<tr class="board-${field}"><th scope="row">${termButton(title)}</th>${cells.join('')}</tr>`;
  }
  return `<table aria-label="${caption}"><thead><tr><td></td>${head}</tr></thead>
    <tbody>${row('stem', '천간')}<tr class="board-gap" aria-hidden="true"><td colspan="${indices.length + 1}"></td></tr>${row('branch', '지지')}</tbody>
    ${includeHidden ? '<tbody>' + hiddenLevels.map((level) => row('hidden', level)).join('') + '</tbody>' : ''}
    ${includeCycles ? cycleRows(model, cols) : ''}
  </table>`;
}

export function boardMarkup(report, model) {
  const { profile, at, cycles } = report;
  const { luck } = model;
  const period = luck.period
    ? `${luck.direction} 대운 · ${luck.period.start} ~ ${luck.period.end} 직전`
    : !profile.time
      ? '출생 시각이 없어 시주와 대운을 비웠어요.'
      : `${luck.direction} · 첫 대운은 ${cycles.find((c) => c.direction === luck.direction).periods[0].start}에 시작해요.`;
  return `<div class="row board-tools"><p>${polarityKey} 글자에 마우스를 올리거나 눌러 보세요.</p>
    <div>${directionPicker(cycles, luck.direction, 'overviewDirection')}
    <button type="button" data-expand ${tip('지장간\n지지 안에 들어 있는 천간이에요. 펼치면 처음·중간·대표 기운을 볼 수 있어요.')} aria-expanded="${expanded}">지장간 ${expanded ? '접기 ▴' : '펼치기 ▾'}</button></div></div>
    <div class="board-grid">
      <section><div class="board-heading"><h2>${termButton('출생 원국')}</h2><button class="term-help" ${tip('출생일 · ' + profile.date + '\n' + lunarLabel(profile.date))}>${profile.date} · ${profile.time || '시각 미상'}</button></div>${table(model, [0, 1, 2, 3], '출생 원국 네 기둥')}</section>
      <section><div class="board-heading"><h2>${termButton('외부운')}</h2><button class="term-help" ${tip('비교일 · ' + report.date + '\n' + lunarLabel(report.date))}>${at}</button></div>${table(model, [4, 5, 6, 7, 8], '외부운 다섯 기둥')}</section>
      <svg class="board-wires" aria-hidden="true"></svg>
    </div>
    <div class="board-period">${expanded ? '<span>◆ ' + (profile.time ? '출생 사령' : '사령 후보') + ' · 지지 속 글자 중 출생 시점에 주도하는 기운</span>' : ''}${period}</div>
    ${starSummary(report.analysis.pillars)}
    <div class="board-reading" aria-live="polite"></div>`;
}

function linkLabel(model, r) {
  const names = r.indices.map((i) => model.columns[i].label).join('·');
  return `${r.pair} ${r.kind}　${names}`;
}
function hiddenGuide(model, selection, match) {
  const stem = selection.field === 'stem' ? selection : match;
  const hidden = selection.field === 'stem' ? match : selection;
  const top = model.columns[stem.index],
    below = model.columns[hidden.index];
  const p = below.pillar,
    k = hidden.k ?? p.hidden.length - 1;
  const inside = below.label + ' ' + p.branch + ' 속 ' + hiddenLevel(p, k) + ' ' + p.hidden[k];
  const title = top.label + ' 천간 ' + top.pillar.stem + ' ↔ ' + inside;
  const reason =
    match.kind === '통근'
      ? `일간과 지장간이 모두 ${top.pillar.stemElement} 기운에 속해요.`
      : `${top.label}의 천간에도 지장간 ‘${p.hidden[k]}’ 글자가 나타나요.`;
  return { title, meaning: hiddenMeaning[match.kind], reason, indices: [stem.index, hidden.index] };
}

export function explanation(model, selection, related, connections, selected) {
  const { index, field, k } = selection;
  const { pillar: p, label } = model.columns[index];
  const cellInfo = cellReading(model, index, field, k);
  const { link, name, reference } = cellInfo;
  const other = link.other.stem + link.other.element;
  const level = field === 'stem' ? '' : hiddenLevel(p, k ?? p.hidden.length - 1);
  const source = level ? p.branch + ' 속 ' + level : '천간';
  const god = godGuide(link);
  const note = field === 'branch' ? branchBasis(p, cellInfo) : levelText[level];
  const reading = reference ? `<p>${dayGuide}</p>` : guideText(god);
  const subtitle = reference
    ? link.base.polarity + link.base.element + ' · 나를 나타내는 기준'
    : god.keywords;
  const diagram = reference ? '' : pairLine(link, label + ' ' + source);
  const command =
    index === 2 && level
      ? `<button type="button" class="link" data-command="${k ?? p.hidden.length - 1}">월지·사령에서 ${level} 보기 →</button>`
      : '';
  const buttons = related
    .map(
      (r, j) =>
        `<button data-connection="${j}" ${tip(relationTip(r))} aria-pressed="${selected === j}">${linkLabel(model, r)}</button>`,
    )
    .join('');
  const matches = connections
    .map((c, j) => {
      const col = model.columns[c.index];
      const location =
        c.field === 'stem'
          ? col.pillar.stem
          : hiddenLevel(col.pillar, c.k) + ' ' + col.pillar.hidden[c.k];
      const guide = hiddenGuide(model, selection, c);
      return `<button data-match-slot="${idOf(c.index, c.field, c.k)}" data-connection="${related.length + j}" aria-pressed="${selected === related.length + j}" ${tip(c.kind + ' · ' + guide.title + '\n' + guide.meaning)}>${c.kind} · ${col.label} ${location}</button>`;
    })
    .join('');
  const r = related[selected],
    match = connections[selected - related.length];
  let detail = '';
  if (r || match) {
    const guide = r ? relationGuide(r) : hiddenGuide(model, selection, match);
    const names = r
      ? r.indices.map((i) => model.columns[i].label + ' ' + model.columns[i].pillar[r.field]).join(' ↔ ')
      : guide.title;
    const indices = r ? r.indices : guide.indices;
    const scope = indices.every((i) => i < 4)
      ? '원국 안'
      : indices.every((i) => i >= 4)
        ? '외부운끼리'
        : '원국과 외부운';
    detail = `<div class="board-guide ${match ? 'hidden-guide' : ''}"><b>${r ? r.pair + ' ' + r.kind : match.kind}</b>${names}<small>${scope}</small>${guideText(guide)}</div>`;
  }
  return `<div class="board-explain"><div><div class="board-summary"><h3>${label} ${source} · ${other} <b>${name}</b></h3><span>${subtitle}</span></div>
  ${reading}${note ? '<small>' + note + '</small>' : ''}${command}</div>${diagram}</div>
  <div class="board-links">${buttons}${matches}${!matches && !buttons ? '<small>이 글자에 해당하는 추가 조합이 없어요.</small>' : ''}</div>
  ${detail}`;
}

// Route a selected relation through the gap between the two rows.
// On a narrow screen the birth and period tables stack, so join them along the edge.
export function draw(host) {
  const svg = host.querySelector('.board-wires');
  if (!svg) return;
  const box = svg.getBoundingClientRect();
  if (!box.width) return;
  const paths = [];
  for (const section of host.querySelectorAll('.board-grid section')) {
    const band = section.querySelector('.board-gap').getBoundingClientRect();
    const y = band.top + band.height / 2 - box.top;
    const points = [...section.querySelectorAll('[data-linked]')].map((button) => {
      const rect = button.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2 - box.left,
        y: rect.top < band.top ? rect.bottom - box.top : rect.top - box.top,
      };
    });
    if (points.length) paths.push({ points, y });
  }
  if (!paths.length) {
    svg.innerHTML = '';
    return;
  }
  const all = paths.flatMap((g) => g.points);
  const wires = paths.map(({ points, y }) => points.map((q) => `M${q.x} ${q.y} V${y}`).join(' '));
  if (paths.length === 2 && Math.abs(paths[0].y - paths[1].y) > 2) {
    wires.push(
      `M${paths[0].points[0].x} ${paths[0].y} H${box.width - 1} V${paths[1].y} H${paths[1].points[0].x}`,
    );
    for (const g of paths)
      wires.push(`M${Math.min(...g.points.map((q) => q.x))} ${g.y} H${box.width - 1}`);
  } else
    wires.push(
      `M${Math.min(...all.map((q) => q.x))} ${paths[0].y} H${Math.max(...all.map((q) => q.x))}`,
    );
  svg.innerHTML = `<path d="${wires.join(' ')}" fill="none" stroke="currentColor" stroke-width="1.7"/>${all.map((q) => `<circle cx="${q.x}" cy="${q.y}" r="3" fill="currentColor"/>`).join('')}`;
}

let watcher;
export function mountOverview(host, report, month) {
  let model;
  let selected = 0;
  const get = (key) => host.querySelector(`[data-slot="${key}"]`);
  function render() {
    model = overview(report, scenario.direction);
    host.innerHTML = boardMarkup(report, model);
    if (!get(idOf(choice.index, choice.field, choice.k))) choice = { index: 5, field: 'stem' };
    update();
  }
  function update() {
    const { index, field, k } = choice;
    const related = model.links.filter((r) => r.field === field && r.indices.includes(index));
    const connections = hiddenConnections(model, index, field, k);
    if (selected >= related.length + connections.length) selected = 0;
    const chosen = related[selected];
    const match = connections[selected - related.length];
    host.querySelectorAll('[data-slot]').forEach((button) => {
      button.setAttribute('aria-pressed', 'false');
      button.removeAttribute('data-linked');
      button.removeAttribute('data-echo');
    });
    get(idOf(index, field, k)).setAttribute('aria-pressed', 'true');
    chosen?.indices.forEach((i) => get(idOf(i, field)).setAttribute('data-linked', ''));
    for (const c of connections)
      get(idOf(c.index, c.field, c.k))?.setAttribute('data-echo', c === match ? 'chosen' : '');
    host.querySelector('.board-reading').innerHTML = explanation(
      model,
      choice,
      related,
      connections,
      selected,
    );
    draw(host);
  }
  host.onchange = (e) => {
    if (e.target.id !== 'overviewDirection') return;
    scenario.direction = e.target.value;
    selected = 0;
    render();
    host.querySelector('select').focus({ preventScroll: true });
  };
  host.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.command !== undefined) {
      month.reveal(+b.dataset.command);
    } else if (b.hasAttribute('data-expand')) {
      expanded = !expanded;
      if (!expanded && choice.field === 'hidden') {
        choice = { index: choice.index, field: 'branch' };
        selected = 0;
      }
      render();
      host.querySelector('[data-expand]').focus({ preventScroll: true });
    } else if (b.dataset.connection !== undefined) {
      const j = +b.dataset.connection;
      selected = j;
      if (b.dataset.matchSlot?.includes('-hidden-') && !expanded) {
        expanded = true;
        render();
      } else update();
      const active = host.querySelector(`[data-connection="${j}"]`);
      active.focus({ preventScroll: true });
      host.querySelector('.board-guide').scrollIntoView({ block: 'nearest' });
    } else if (b.dataset.slot) {
      const [i, field, k] = b.dataset.slot.split('-');
      choice = { index: +i, field, k: k === undefined ? undefined : +k };
      selected = 0;
      if (+i === 2 && field !== 'stem')
        month.select(choice.k ?? model.columns[2].pillar.hidden.length - 1);
      update();
    }
  };
  render();
  if (!watcher) {
    watcher = new ResizeObserver(() => draw(host));
    watcher.observe(host);
  }
  return {
    revealHidden(index, k) {
      expanded = true;
      choice = { index, field: 'hidden', k };
      selected = 0;
      render();
      if (index === 2) month.select(k);
      const button = get(idOf(index, 'hidden', k));
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: 'center' });
    },
  };
}
