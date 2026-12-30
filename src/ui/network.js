import { relationGuide, relationTip } from './meaning.js';
import { tip } from './help.js';
import { $, deg } from './dom.js';
import { glyph } from './pillars.js';
import { branchCircle, palette, seasons } from './branch-circle.js';
import { cycleGuide, cycleButton } from './branch-cycles.js';
import {
  branchAngle,
  seasonFor,
  branchNetwork,
  sourceLayers,
  ruleExamples,
  category,
  categories,
  relationKey,
} from '../domain/network.js';
import { terms } from '../domain/calendar.js';
import { scenario, directionPicker } from './direction.js';

const enabled = new Set(['원국', '일진']);
let mode = 'personal',
  display = 'source',
  filter = '전체',
  selected = '',
  branch = '';
const help = {
  육합: '두 지지가 짝을 이뤄요. 합이 생겨도 오행이 바뀌는지는 따로 살펴봐요.',
  충: '서로 정반대에 있는 두 자리예요. 월지로 보면 가운데 황경이 180° 차이 나요.',
  삼합: '120°씩 떨어진 세 지지가 정삼각형을 이뤄요.',
  방합: '한 계절에 속하는 세 지지가 나란히 모여요.',
  형: '자는 묘와 짝을 이뤄 형으로 분류해요.',
  자형: '같은 지지가 두 자리 이상에 있어요. 원 안에서 같은 글자로 되돌아오는 고리로 표시해요.',
  삼형: '세 지지가 모두 있어야 삼형으로 보는 기준을 사용해요.',
  파: '두 지지 사이에 균열이 생긴다고 보는 관계예요. 육합과 함께 나타날 수도 있어요.',
  해: '한 지지가 다른 지지의 육합 상대와 충을 이루는 관계예요.',
};
function explain(link) {
  const { meaning, reason } = relationGuide(link);
  return meaning + ' ' + reason;
}

function sourceControls(report, layers) {
  if (mode === 'rules')
    return '<p class="example-label">관계 원리 · 출생 정보와 상관없이 선택한 종류의 모든 조합을 그려요.</p>';
  const controls = layers
    .map((layer) => {
      const { label, items } = layer;
      const value =
        label === '원국' ? items.map((i) => i.branch).join(' · ') : (items[0]?.pillar ?? layer.reason);
      const description =
        label === '원국' ? items.map((i) => i.label + ' ' + i.branch).join(', ') : value;
      const on = items.length > 0 && enabled.has(label);
      return `<button data-layer="${label}" aria-label="${label} ${description}" aria-pressed="${on}" ${items.length ? '' : 'disabled'}><span>${label}</span><b>${value}</b></button>`;
    })
    .join('');
  const luck = layers[1];
  const order = report.profile.time ? '시·일·월·년' : '일·월·년';
  const select = directionPicker(report.cycles, luck.direction, 'branchDirection');
  return `<div class="layer-controls" role="group" aria-label="지도에 표시할 지지">${controls}${select}</div>
  <div class="layer-caption">원국은 ${order} 순서예요. ${luck.period ? `대운은 ${luck.direction} 기준 · ${luck.period.start} ~ ${luck.period.end} 직전` : luck.direction ? luck.direction + ' 대운이 아직 시작되지 않았어요.' : '출생 시각이 없어 시지와 대운을 제외했어요.'}</div>`;
}

function inspector(links, items, examples, report) {
  const related = branch ? links.filter((l) => l.pair.includes(branch)) : links;
  const chosen = related.find((l) => relationKey(l) === selected);
  const count = related.filter((l) => l.added).length;
  let title = examples ? filter + ' 조합' : '표시한 관계';
  if (branch) title = branch + '의 관계';
  const header = `<div class="row branch-title"><h2>${title} · ${related.length}개</h2>${branch || selected ? '<button data-clear class="link">선택 해제</button>' : !examples && count ? `<small>원국에 없는 조합 ${count}개</small>` : ''}</div>`;
  let info = '';
  if (branch) {
    const a = branchAngle(branch),
      start = (a + 345) % 360;
    const entries = items.filter((i) => i.branch === branch).map((i) => i.label + ' ' + i.pillar);
    const natal = report.analysis.pillars;
    const cycles = examples ? null : cycleGuide(natal[2].stem, natal[0].branch, branch);
    const t = terms(Number(report.date.slice(0, 4))).find((t) => t.angle === start);
    info = `<div class="branch-fact"><b>${glyph('branch', branch)} ${branch} · ${seasons[seasonFor(branch)]}</b>　${start}° ~ ${(a + 15) % 360}° 직전
    ${examples ? '' : `<p>${entries.join(' · ') || '선택한 항목에 이 글자가 없어요.'}</p>`}
    ${cycles ? `<p>12운성 ${cycleButton(cycles.stage, branch)} · 12신살 ${cycleButton(cycles.star, branch)}</p>` : ''}
    <button class="link" data-term="${t.at}">${t.at.slice(0, 10)} ${t.name} 시작 시각으로 이동 →</button></div>`;
  } else if (chosen) {
    info = `<div class="branch-fact"><b style="color:${palette[category(chosen.kind)]}">${chosen.pair} · ${chosen.kind}</b><p>${explain(chosen)}</p></div>`;
  } else if (filter !== '전체') {
    info = `<p class="branch-guide">${filter === '형' ? '자묘형, 같은 글자가 반복되는 자형, 세 글자가 모이는 삼형을 함께 표시해요.' : help[filter]}</p>`;
  } else {
    info =
      '<p class="branch-guide">관계 이름을 누르면 해당 선이 강조돼요. ‘관계 원리’에서 모든 조합을 볼 수 있어요.</p>';
  }
  const list = related
    .map((l) => {
      const key = relationKey(l);
      const sources = l.sources?.map((i) => i.label + ' ' + i.branch).join(' · ');
      const subtitle = sources || [...l.pair].map((b) => glyph('branch', b) + ' ' + b).join(' · ');
      return `<button ${tip(relationTip(l))} data-relation="${key}" aria-pressed="${selected === key}" style="--relation:${palette[category(l.kind)]}"><span><b>${l.pair} ${l.kind}</b>${l.added ? '<em>추가</em>' : ''}</span><small>${subtitle}</small></button>`;
    })
    .join('');
  const empty =
    !items.length && !examples
      ? '위에서 원국이나 운을 켜 보세요.'
      : '이 조건에서 성립하는 관계가 없어요.';
  return header + info + `<div class="branch-list">${list || '<p>' + empty + '</p>'}</div>`;
}

export function prepareStarPractice() {
  mode = 'personal';
  display = 'star';
  filter = '전체';
  selected = branch = '';
  enabled.add('원국');
}

export function network(report, jump) {
  const host = $('network');
  function render() {
    const focus = document.activeElement;
    const listOffset = focus.closest('.branch-list')?.scrollTop ?? 0;
    const key = ['layer', 'node', 'category', 'relation'].find((k) => focus.dataset[k]);
    const examples = mode === 'rules';
    const layers = sourceLayers(report, scenario.direction);
    const current = branchNetwork(layers, [...enabled]);
    const items = examples ? [] : current.items;
    const links = examples
      ? ruleExamples(filter)
      : current.links.filter((l) => filter === '전체' || category(l.kind) === filter);
    if (!links.some((l) => relationKey(l) === selected)) selected = '';
    host
      .querySelectorAll('[data-mode]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    $('branchSources').innerHTML = sourceControls(report, layers);
    $('branchFilters').innerHTML = (examples ? categories : ['전체', ...categories])
      .map(
        (c) =>
          `<button ${c === '전체' ? '' : tip(c + '\n' + help[c])} data-category="${c}" aria-pressed="${filter === c}" style="--relation:${palette[c] ?? 'var(--gold)'}">${c === '전체' ? '' : `<i></i>`}${c}</button>`,
      )
      .join('');
    $('branchLabels').hidden = examples;
    host
      .querySelectorAll('[data-label]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.label === display)));
    $('branchCircle').innerHTML = branchCircle(
      report,
      items,
      links,
      selected,
      branch,
      examples,
      display,
    );
    $('branchResult').innerHTML = inspector(links, items, examples, report);
    if (listOffset) host.querySelector('.branch-list').scrollTop = listOffset;
    const { now, birth, profile } = report;
    $('branchSolar').innerHTML =
      `<div class="legend"><span><b class="a"></b>출생 ${profile.time ? '' : '약 '}${deg(birth)}</span><span><b class="b"></b>비교일 ${deg(now)}</span></div>
    <p>${now.term.name} · ${now.pillars[1][1]}월　${now.monthStart.name} ${now.monthStart.angle}° ~ ${now.nextMonth.name} ${now.nextMonth.angle}° 직전</p>`;
    if (key) host.querySelector(`[data-${key}="${focus.dataset[key]}"]`)?.focus({ preventScroll: true });
    else if (focus.id === 'branchDirection') $('branchDirection')?.focus({ preventScroll: true });
    else if (focus.hasAttribute('data-clear'))
      host.querySelector('[data-category][aria-pressed=true]').focus({ preventScroll: true });
  }
  host.onchange = (e) => {
    if (e.target.id !== 'branchDirection') return;
    scenario.direction = e.target.value;
    if (report.cycles.find((c) => c.direction === scenario.direction)?.current) enabled.add('대운');
    selected = branch = '';
    render();
  };
  host.onclick = (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const d = button.dataset;
    if (d.label) {
      display = d.label;
      render();
      return;
    }
    if (d.term) {
      if (mode === 'personal') enabled.add('월운');
      jump(d.term);
      host.querySelector('[data-term]')?.focus({ preventScroll: true });
      return;
    }
    if (d.mode) {
      if (d.mode === mode) return;
      mode = d.mode;
      filter = mode === 'rules' ? (filter === '전체' ? '충' : filter) : '전체';
    } else if (d.layer) {
      if (enabled.has(d.layer)) enabled.delete(d.layer);
      else enabled.add(d.layer);
    } else if (d.category) filter = d.category;
    else if (d.node) {
      branch = branch === d.node ? '' : d.node;
      selected = '';
      render();
      return;
    } else if (d.relation) {
      selected = selected === d.relation ? '' : d.relation;
      branch = '';
      render();
      if (
        selected &&
        window.matchMedia('(max-width:880px)').matches &&
        $('branchCircle').getBoundingClientRect().top < 0
      )
        $('branchCircle').scrollIntoView({ block: 'start' });
      return;
    } else if (!button.hasAttribute('data-clear')) return;
    branch = selected = '';
    render();
  };
  render();
}
