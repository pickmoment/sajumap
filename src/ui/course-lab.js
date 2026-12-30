import { terms } from '../domain/calendar.js';
import { shift } from '../domain/time.js';
import { observer } from '../domain/report.js';
import { birthStamp } from '../domain/korea.js';
import { branches, elements, stemLink, stems } from '../domain/ganji.js';
import { commandSummary } from '../domain/month-command.js';
import { colors, cycle, arc, line, polar, textAt } from './diagrams.js';
import { pairLine } from './relations.js';
import { godGuide } from './meaning.js';
import { mountStudyBoard } from './course-board.js';
import { seasonFor, sourceLayers } from '../domain/network.js';
import { describePillar } from '../domain/myeong.js';
import { glyph } from './pillars.js';
import { stages, stars } from '../domain/branch-cycles.js';
import { cycleGuide } from './branch-cycles.js';
import { meanings } from '../cycle-meanings.js';
import { specialStars } from '../domain/special-stars.js';
import { starResult } from './special-stars.js';
import { scenario } from './direction.js';

function selectLab(host, labels, start, render) {
  host.innerHTML = `<div class="lesson-options">${labels.map((label, i) => `<button data-lab-index="${i}">${label}</button>`).join('')}</div><div class="lab-result" aria-live="polite"></div>`;
  const result = host.querySelector('.lab-result');
  const buttons = [...host.querySelectorAll('[data-lab-index]')];
  function select(i) {
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    result.innerHTML = render(i);
  }
  buttons.forEach((b, i) => (b.onclick = () => select(i)));
  select(start);
}

function dial(angle, caption) {
  const [x, y] = polar(angle, 90);
  const circle = [colors.목, colors.화, colors.금, colors.수]
    .map(
      (color, i) =>
        `<path d="${arc(i * 90 - 44, 90, 88)}" stroke="${color}" stroke-width="7" fill="none" opacity=".6"/>` +
        textAt(i * 90, 119, ['춘분', '하지', '추분', '동지'][i], 14, color),
    )
    .join('');
  return `<svg role="img" aria-label="${caption} 황경 ${angle}도" viewBox="-143 -134 286 268">
  ${circle}${Array.from({ length: 24 }, (_, i) => line(i * 15, 73, 83, 'var(--orbit)')).join('')}
  <circle r="52" fill="var(--aqua-subtle)" stroke="var(--orbit)"/>
  ${textAt(0, 12, caption, 16, 'var(--paper)')}${textAt(180, 14, angle + '°', 15, 'var(--gold)')}
  ${line(angle, 52, 90, 'var(--gold-text)', 1.5)}<circle cx="${x}" cy="${y}" r="15" fill="#ffcc7844"/><circle cx="${x}" cy="${y}" r="8" fill="#ffcf82" stroke="#ffecbb"/></svg>`;
}

function seasonLab(host, id, { profile, observe, birth }) {
  const list = terms(+profile.date.slice(0, 4));
  const current = id === 3 ? 2 : list.findIndex((t) => t.name === birth.term.name);
  host.innerHTML = `<div class="lab-split"><div class="lab-figure"></div><div>
    <label>${profile.date.slice(0, 4)}년 절기 선택<select>${list.map((t) => `<option>${t.name} · ${t.angle}°</option>`).join('')}</select></label>
    <div class="lab-note" aria-live="polite"></div>
    <small>출생 황경 ${profile.time ? '' : '약 '}${birth.longitude.toFixed(1)}° · ${birth.term.name} 구간</small></div></div>`;
  const select = host.querySelector('select');
  select.selectedIndex = current;
  select.onchange = () => {
    const t = list[select.selectedIndex];
    const a = observe(...shift(t.at, -1).split(' ')),
      b = observe(...t.at.split(' '));
    host.querySelector('.lab-figure').innerHTML = dial(t.angle, t.name);
    host.querySelector('.lab-note').innerHTML =
      `<p>${t.at} · ${t.angle % 30 ? '절' : '중기'}</p><small>시작 1분 전 → 시작 시각</small>${[0, 1].map((i) => `<div class="lab-read">${['년주', '월주'][i]}　${a.pillars[i]} ${a.pillars[i] === b.pillars[i] ? '＝' : '→'} <b>${b.pillars[i]}</b></div>`).join('')}`;
  };
  select.onchange();
}

function elementLab(host, report) {
  host.innerHTML =
    '<div class="lab-split"><div class="lab-figure"></div><div class="lab-note"></div></div>';
  cycle(report.analysis.counts, host.querySelector('.lab-figure'), 'studyArrow');
  selectLab(
    host.querySelector('.lab-note'),
    [...elements],
    elements.indexOf(report.structure.support.self),
    (i) => {
      const e = elements[i];
      return `<p>${e} · 원국에 ${report.analysis.counts[e]}개</p>
    <div class="lab-read">상생　${elements[(i + 4) % 5]} → <b>${e}</b> → ${elements[(i + 1) % 5]}</div>
    <div class="lab-read">상극　${elements[(i + 3) % 5]} → <b>${e}</b> → ${elements[(i + 2) % 5]}</div>
    <small>실선은 생, 점선은 극이에요. 지장간을 따로 더하지 않은 글자 수예요.</small>`;
    },
  );
}

function sequenceLab(host, { birth }) {
  const pairs = Array.from({ length: 60 }, (_, i) => stems[i % 10] + branches[i % 12]);
  host.innerHTML = `<label>60갑자 순서 · 출생 일주 ${birth.pillars[2]}에서 시작<input type="range" min="1" max="60" value="${pairs.indexOf(birth.pillars[2]) + 1}"></label>
  <div class="lab-track" aria-live="polite"></div><div class="pair"><button>‹ 이전 간지</button><button>다음 간지 ›</button></div>`;
  const slider = host.querySelector('input');
  slider.oninput = () => {
    host.querySelector('.lab-track').innerHTML = [-1, 0, 1]
      .map((n) => {
        const i = (+slider.value - 1 + n + 60) % 60;
        return `<span class="${n === 0 ? 'on' : ''}">${i + 1}번째<b>${glyph('stem', pairs[i][0])}${glyph('branch', pairs[i][1])}</b>${pairs[i]}</span>`;
      })
      .join('');
  };
  host.querySelectorAll('button').forEach(
    (b, i) =>
      (b.onclick = () => {
        slider.value = ((+slider.value + 58 + i * 2) % 60) + 1;
        slider.oninput();
      }),
  );
  slider.oninput();
}

function clockLab(host, { profile, date, time }) {
  const at = profile.time ? birthStamp(profile) : date + ' ' + time;
  const readings = [false, true].map((solar) => observer({ ...profile, solar })(...at.split(' ')));
  const solar = readings[1];
  host.innerHTML = `<b>${profile.place} · ${profile.time ? '출생 시각' : '출생 시각 미상으로 비교 시점 실습'}</b>
    <div class="lab-track">${readings.map((r, i) => `<span class="${Boolean(i) === profile.solar ? 'on' : ''}">${i ? '진태양시' : '표준시'} · ${i ? solar.solarDate : at.slice(0, 10)}<b>${i ? solar.solarTime : at.slice(11)}</b>일주 ${r.pillars[2]} · 시주 ${r.pillars[3]}</span>`).join('')}</div>
    <small>경도와 균시차 보정 합계 ${solar.correction.toFixed(1)}분 · 금색이 현재 설정이에요.${profile.summer ? ' 서머타임은 먼저 제거했어요.' : ''}</small>`;
}

function phaseLab(host, id, { profile, command, structure }) {
  const chosen = structure.pattern.selected;
  const start = command.phases.findIndex((p) =>
    id === 28 && chosen ? p.link.other.stem === chosen : p.possible,
  );
  host.innerHTML = `<b>월지 ${command.branch} · 절입 사이의 기간을 30으로 나눈 비율</b><div class="lab-phases">${command.phases.map((p) => `<i style="flex:${p.weight};background:${colors[p.link.other.element]}">${p.weight}</i>`).join('')}</div><div class="lab-note"></div>
    <small>${commandSummary(command, !profile.time)}${id === 28 ? ' · ' + structure.pattern.label + (chosen ? ' / 격국 기준 ' + chosen : '') : ''}</small>`;
  selectLab(
    host.querySelector('.lab-note'),
    command.phases.map((p) => p.name + ' ' + p.link.other.stem),
    start,
    (i) => {
      const p = command.phases[i];
      return (
        pairLine(p.link, p.name) +
        `<div class="lab-read">${p.from} ~ ${p.to} 직전 · ${p.link.name}</div>`
      );
    },
  );
}

function luckLab(host, { cycles, birth }) {
  if (!cycles.length) {
    host.textContent =
      '출생 시각이 없어 대운의 시작 시점은 정하지 않아요. 60갑자에서 월주 ' +
      birth.pillars[1] +
      '의 다음과 이전 간지를 각각 찾아보세요.';
    return;
  }
  selectLab(
    host,
    cycles.map((c) => c.direction),
    0,
    (i) => {
      const c = cycles[i];
      return `<p>월주 ${birth.pillars[1]}에서 ${c.direction} · 첫 대운까지 약 ${c.startAge}</p>
    <div class="lab-track">${c.periods
      .slice(0, 3)
      .map(
        (p) =>
          `<span class="${p.active ? 'on' : ''}">${p.start.slice(0, 4)}년<b>${p.pillar}</b>시작</span>`,
      )
      .join('')}</div>
    <small>처음 세 대운의 시작 연도 · 비교 시점은 ${c.current ? c.current.pillar + ' 대운' : '첫 대운 전'}이에요.</small>`;
    },
  );
}

function partnerLab(host, { analysis }) {
  const day = analysis.pillars[2].stem;
  host.innerHTML = '<b>상대의 일간을 가정해 보세요</b><div class="lab-note"></div>';
  selectLab(host.querySelector('.lab-note'), [...stems], (stems.indexOf(day) + 2) % 10, (i) => {
    const link = stemLink(day, stems[i]),
      reverse = stemLink(stems[i], day);
    return (
      pairLine(link, '상대 일간') +
      `<div class="lab-read">내가 보는 상대 · ${link.name}　${godGuide(link).keywords}<br>상대가 보는 나 · ${reverse.name}　${godGuide(reverse).keywords}</div>`
    );
  });
}

export function cycleSteps(report, key) {
  const { pillars } = report.analysis;
  const layers = sourceLayers(report, scenario.direction);
  const items = layers.flatMap((layer) => layer.items);
  const sequence = key === 'stage' ? stages : stars;
  return Array.from(branches, (branch) => {
    const entry = cycleGuide(pillars[2].stem, pillars[0].branch, branch)[key];
    const positions = items.filter((item) => item.branch === branch).map((item) => item.label);
    return { branch, entry, positions, order: sequence.indexOf(entry.name) };
  }).sort((a, b) => a.order - b.order);
}

function cycleLab(host, report, key) {
  const steps = cycleSteps(report, key);
  const initial = steps.findIndex((step) => step.positions.includes('일지'));
  const labels = steps.map(
    ({ branch, entry, positions }) =>
      `<b>${branch}</b>${entry.name}<small>${positions.join(' · ') || '—'}</small>`,
  );
  host.innerHTML = `<b>${steps[0].entry.basis}</b>
    <div class="cycle-steps"></div>
    <small>아래쪽은 원국과 비교 시점의 자리예요. ‘—’는 이 지지가 없는 경우예요.</small>`;
  selectLab(host.querySelector('.cycle-steps'), labels, initial, (i) => {
    const { branch, entry, positions } = steps[i];
    return `<div class="lab-read"><b>${i + 1}번째 · ${branch} · ${entry.name}</b>${meanings[entry.name]}</div>
      <small>${positions.join(' · ') || '원국과 현재 운에 없는 지지예요.'}</small>`;
  });
}

function starLab(host, { analysis: { pillars } }) {
  const rules = specialStars(pillars);
  selectLab(
    host,
    rules.map((rule) => rule.name),
    0,
    (i) => starResult(rules[i], pillars),
  );
}

// Reference rows include characters missing from the selected chart.
function reference(id, { analysis: { pillars } }) {
  const day = pillars[2].stem;
  const group = (title, cells, cols = 5) =>
    `<div class="lesson-key"><small>${title}</small><div style="--n:${cols}">${cells.join('')}</div></div>`;
  const cell = (label, description, element) =>
    `<div style="color:${colors[element]}"><b>${label}</b>${description}</div>`;
  if (id === 7 || id === 14) {
    const row = (sign) =>
      [...stems]
        .filter((_, i) => i % 2 === sign)
        .map((s) => {
          const l = stemLink(day, s);
          return cell(
            glyph('stem', s) + ' ' + s,
            id === 7 ? l.other.polarity + l.other.element : l.name,
            l.other.element,
          );
        });
    return group(
      id === 7
        ? '양간과 음간 · 같은 열은 같은 오행'
        : '일간 ' + day + ' 기준 십성 · 다른 자리에 놓인 천간과 비교',
      [...row(0), ...row(1)],
    );
  }
  if (id === 8) {
    const clock = (n) => String((2 * n + 23) % 24).padStart(2, '0');
    return group(
      '십이지지 · 두 시간 구간과 계절',
      Array.from(branches, (s, i) => {
        const { branchElement } = describePillar([stems[i % 2], s], day);
        return cell(
          glyph('branch', s) + ' ' + s,
          clock(i) + '~' + clock(i + 1) + '시<br>' + ['봄', '여름', '가을', '겨울'][seasonFor(s)],
          branchElement,
        );
      }),
      4,
    );
  }
  if (id === 20) {
    const season = seasonFor(pillars[1].branch);
    const start = elements.indexOf('목화금수'[season]);
    return group(
      '월지 ' + pillars[1].branch + ' · ' + ['봄', '여름', '가을', '겨울'][season] + '의 왕상휴수사',
      [0, 1, 4, 3, 2].map((offset, i) => {
        const e = elements[(start + offset) % 5];
        return cell(e, ['왕', '상', '휴', '수(囚)', '사'][i], e);
      }),
    );
  }
  if (id === 23)
    return group(
      '천간합의 다섯 짝과 합화 후보',
      Array.from('토금수목화', (e, i) => cell(stems[i] + stems[i + 5], e, e)),
    );
  return '';
}
export function mountLab(host, id, report) {
  host.innerHTML = '<div class="lab-view"></div>' + reference(id, report);
  host = host.querySelector('.lab-view');
  if (id === 2 || id === 3) seasonLab(host, id, report);
  else if (id === 5 || id === 6) elementLab(host, report);
  else if (id === 9) sequenceLab(host, report);
  else if (id === 11) clockLab(host, report);
  else if ([12, 20, 28].includes(id)) phaseLab(host, id, report);
  else if (id === 25 || id === 26) cycleLab(host, report, id === 25 ? 'stage' : 'star');
  else if (id === 27) starLab(host, report);
  else if (id === 32) luckLab(host, report);
  else if (id === 38) partnerLab(host, report);
  else mountStudyBoard(host, id, report);
}
