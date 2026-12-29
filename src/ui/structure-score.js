import { glyph } from './pillars.js';
import { godGuide } from './meaning.js';
import { tip, termButton } from './help.js';
import { stemLink, polarityOf, stems, hiddenLevel } from '../domain/ganji.js';
import { colors } from './diagrams.js';
const pillarNames = ['년주', '월주', '일주', '시주'];
const columns = [3, 2, 1, 0];
const nature = { 목: '나무', 화: '불', 토: '흙', 금: '쇠', 수: '물' };
export const feeds = {
  목: '물이 나무를 키우듯 수가 목을 도와요.',
  화: '나무가 불을 키우듯 목이 화를 도와요.',
  토: '불이 꺼진 뒤 재가 흙으로 돌아가듯 화가 토를 도와요.',
  금: '흙 속에서 광물이 나오듯 토가 금을 도와요.',
  수: '금속 표면에 물방울이 맺히는 모습에 빗대어 금이 수를 돕는다고 봐요.',
};
export const place = (i, field) => '연월일시'[i] + (field === 'stem' ? '간' : '지');
export const name = (e) => e + '(' + nature[e] + ')';
export function particle(word, options) {
  return options[(word.charCodeAt(word.length - 1) - 0xac00) % 28 ? 0 : 1];
}
const pointLabel = (c) => (!c.weight ? '일간' : c.points + '점');

export function grid(pillars, support) {
  const { cells } = support;
  function row(field, title) {
    return `<tr><th scope="row">${termButton(title)}</th>${columns
      .map((i) => {
        if (!pillars[i]) return field === 'stem' ? '<td class="no-hour" rowspan="2">미상</td>' : '';
        const c = cells[i][field];
        const letter = pillars[i][field];
        const label = !c.weight ? '나를 나타내는 일간' : c.points + '점';
        return `<td><button type="button" data-column="${i}" data-field="${field}" ${tip(cellGuide(pillars, support, i, field).hint)} class="${!c.weight ? 'base-cell' : c.points ? 'helps' : ''}" aria-pressed="false" aria-label="${place(i, field)} ${letter}, ${polarityOf(field, letter)}${c.element}, ${label}">
      <b>${glyph(field, letter)} ${letter}</b><span>${polarityOf(field, letter)}${c.element} · ${pointLabel(c)}</span></button></td>`;
      })
      .join('')}</tr>`;
  }
  return `<table aria-label="내 원국에서 일간을 돕는 글자와 점수"><thead><tr><th></th>${columns.map((i) => `<th scope="col">${termButton(pillarNames[i])}</th>`).join('')}</tr></thead><tbody>${row('stem', '천간')}${row('branch', '지지')}</tbody></table>`;
}

function roleOf(link) {
  if (link.direction === 0)
    return ['비겁', '나와 같은 오행이에요. 같은 편에서 힘을 보태는 동료에 빗대요.'];
  if (link.kind === '생')
    return link.direction < 0
      ? ['인성', '나를 키워 주는 관계예요. 배우거나 도움을 받는 모습에 빗대요.']
      : ['식상', '내가 다른 오행을 키워요. 배운 것을 표현하거나 무언가를 만드는 모습에 빗대요.'];
  return link.direction > 0
    ? ['재성', '내가 상대를 제어하는 관계예요. 시간이나 돈을 계획에 맞게 쓰는 일에 빗대요.']
    : ['관성', '상대가 나를 제어하는 관계예요. 규칙이나 책임이 내 행동의 범위를 정하는 모습에 빗대요.'];
}

function cellGuide(pillars, { self, cells }, i, field) {
  const p = pillars[i],
    { weight, points } = cells[i][field];
  const day = pillars[2].stem;
  const title = place(i, field) + ' · ' + p[field];
  if (!weight) {
    const text = '일간은 다른 글자를 읽는 기준이라 점수에서 빼요.';
    const next = `이번에는 월지 ‘${pillars[1].branch}’ 칸을 눌러 보세요. 태어난 계절이 점수에 어떻게 반영되는지 볼 수 있어요.`;
    return {
      hint: title + '\n' + text + ' ' + next,
      html: `<b>${title}</b> ${text}<div>${next}</div>`,
    };
  }
  const branch = field === 'branch';
  const target = branch ? p.hidden.at(-1) : p.stem;
  const link = stemLink(day, target);
  const [group, meaning] = roleOf(link);
  const reason = godGuide(link).reason;
  const basis = branch
    ? `지지 ${p.branch}(${polarityOf('branch', p.branch)}${p.branchElement}) 속 대표 글자(정기) ${target}(${link.other.polarity}${link.other.element})${particle(target, '을를')} 기준으로 봐요. `
    : '';
  const weightRule = weight === 2 ? '월지는 계절을 나타내서 다른 칸의 두 배로 세요. ' : '';
  const pointsRule = points
    ? link.direction === 0
      ? `일간과 같은 ${self} 기운이라 ${points}점을 더해요.`
      : `일간을 돕는 기운이라 ${points}점을 더해요.`
    : '일간에 힘을 보태는 쪽만 세므로 이 칸은 0점이에요.';
  const heading = `${title} · ${points}점`;
  const role = group + ' · ' + link.name;
  return {
    hint: heading + ' · ' + role + '\n' + basis + reason + '\n' + meaning,
    html: `<b>${heading}</b><strong>${role}</strong><div>${basis}${reason}</div><div>${meaning}</div><div class="score-reason">${weightRule}${pointsRule}</div>`,
  };
}

export function explainCell(pillars, support, i, field) {
  return cellGuide(pillars, support, i, field).html;
}

export function strengthGuide(pillars, { support, strength }) {
  const { self, resource, cells } = support;
  const total = strength.total;
  const intro = `<h3><span class="step-index">2</span>일간을 돕는 글자 찾기</h3>
  <p>일간과 같은 <b>${name(self)}</b>, 일간을 키우는 <b>${name(resource)}</b> 두 종류를 세요. ${feeds[self]}</p>`;
  const parts = [self, resource].map((element, index) => {
    const places = columns.flatMap((i) =>
      ['stem', 'branch'].flatMap((field) => {
        const c = cells[i]?.[field];
        if (!c?.points || c.element !== element) return [];
        return [{ label: place(i, field) + ' ' + pillars[i][field], points: c.points }];
      }),
    );
    const sum = places.reduce((value, c) => value + c.points, 0);
    const labels = places.map((c) => c.label + ' ' + c.points + '점').join(' + ') || '해당 칸 없음';
    return {
      sum,
      html: `<div class="score-line"><b style="color:${colors[element]}">${element} · ${index ? '나를 도움' : '나와 같음'}</b><span>${labels}</span></div>`,
    };
  });
  const lines = '<div class="score-lines">' + parts.map((c) => c.html).join('') + '</div>';
  if (total === undefined)
    return (
      intro +
      lines +
      '<p>출생 시각을 몰라 두 칸이 비어 있어요. 지금은 보이는 글자만 살펴봐요. 전체 점수와 신강약·용신·격국은 판단을 미뤄요.</p>'
    );
  const result =
    total === 4
      ? '일간에 힘을 보태는 쪽이 정확히 절반이에요.'
      : total > 4
        ? '일간에 힘을 보태는 쪽이 절반보다 많아요.'
        : '일간에 힘을 보태는 쪽이 절반보다 적어요.';
  const month = cells[1].branch;
  return (
    intro +
    lines +
    `
    <div class="row score-title"><span>${self} ${parts[0].sum}점 + ${resource} ${parts[1].sum}점</span><strong>${total} / 8점</strong></div>
    <div class="score-bars" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<i ${i < total ? 'style="background:' + colors[i < parts[0].sum ? self : resource] + '"' : ''}></i>`).join('')}</div>
    <div class="score-scale">${['신약 · 0~3점', '균형 · 4점', '신강 · 5~8점'].map((s, i) => `<span class="${i === (total < 4 ? 0 : total === 4 ? 1 : 2) ? 'current' : ''}">${s}</span>`).join('')}</div>
    <p><b>${strength.label}</b>　${result}</p>
    <details class="score-rule"><summary>일간을 빼면 일곱 칸인데 왜 8점인가요?</summary>
    <p>계절을 나타내는 월지에는 2점, 나머지 여섯 칸에는 각 1점씩 배정해요. 그중 ${self}·${resource}에 해당하는 칸의 점수만 더해요.</p>
    <p>이 원국의 월지 ‘${pillars[1].branch}’${particle(pillars[1].branch, '은는')} ${month.element} 기운이라 ${month.points}점이에요. 0점은 이 합계에 더하지 않는다는 뜻이에요. 그 글자에도 고유한 역할이 있어요.</p>
    <p>사주맵이 계산 과정을 보여주기 위해 정한 배점이에요. 지장간이나 글자 사이의 합·충은 따로 살펴봐요.</p></details>`
  );
}
export function roleList(pillars) {
  const day = pillars[2].stem;
  const groups = new Map();
  for (const s of stems) {
    const link = stemLink(day, s);
    const [group, meaning] = roleOf(link);
    if (!groups.has(group))
      groups.set(group, { element: link.other.element, meaning, names: [], examples: [], hidden: [] });
    groups.get(group).names[link.samePolarity ? 0 : 1] = link.name;
  }
  for (const i of columns) {
    const p = pillars[i];
    if (!p) continue;
    p.hidden.slice(0, -1).forEach((s, k) => {
      const link = stemLink(day, s);
      const [group] = roleOf(link);
      groups
        .get(group)
        .hidden.push(
          `<button type="button" class="link" data-source="${i}" data-stem-index="${k}">${place(i, 'branch')} ${p.branch} 속 ${hiddenLevel(p, k)} ${s} · ${link.name} →</button>`,
        );
    });
    for (const field of ['stem', 'branch']) {
      if (i === 2 && field === 'stem') continue;
      const link = stemLink(day, field === 'stem' ? p.stem : p.hidden.at(-1));
      const [group] = roleOf(link);
      const entry = place(i, field) + ' ' + p[field] + ' · ' + link.name;
      const g = godGuide(link);
      groups
        .get(group)
        .examples.push(
          `<button type="button" class="term-help" ${tip(entry + '\n' + g.meaning + '\n' + g.reason)}>${entry}</button>`,
        );
    }
  }
  return (
    '<div class="role-list">' +
    ['비겁', '인성', '식상', '재성', '관성']
      .map((group) => {
        const { element, meaning, names, examples, hidden } = groups.get(group);
        const text = examples.length
          ? examples.join('')
          : hidden.length
            ? '<small>겉에 보이는 칸에는 없지만 지장간에서 찾을 수 있어요.</small>' + hidden.join('')
            : '<small>확인한 칸과 지장간에는 없어요.</small>';
        return `<div><div><b style="color:${colors[element]}">${group} · ${element}</b><small>${names.join(' / ')}</small></div><div>${meaning}<div class="role-examples">${text}</div></div></div>`;
      })
      .join('') +
    '</div>'
  );
}
