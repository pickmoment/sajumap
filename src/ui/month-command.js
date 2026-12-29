import { godTip, signOf } from './meaning.js';
import { tip } from './help.js';
import { $, deg } from './dom.js';
import { colors } from './diagrams.js';
import { glyph } from './pillars.js';
import { explain, pairLine } from './relations.js';
import { commandSummary } from '../domain/month-command.js';

const descriptions = {
  여기: '월지의 첫 구간입니다. 이전 달에서 이어진 기운을 뜻합니다.',
  중기: '여기와 정기 사이에 배정된 기운입니다. 자·묘·유월에는 이 구간이 없습니다.',
  정기: '월지를 대표하는 기운입니다. 원국 표에서 지지의 십성을 정할 때 기본으로 씁니다.',
};
const elapsed = (m) =>
  Math.floor(m / 1440) + '일 ' + Math.floor((m % 1440) / 60) + '시간 ' + (m % 60) + '분';
const edge = (term) =>
  `<div><strong>${term.name} · ${term.angle}°</strong><small>${term.at}</small></div>`;
const color = (p) => colors[p.link.other.element];
export function mountCommand(report, openPanel) {
  const { profile, birth, command, options, choice } = report;
  const { branch, phases, possible, duration, earliest, latest } = command;
  const unknown = !profile.time;
  const initial = phases.indexOf(possible[0]);
  const host = $('monthCommand');
  const range = options[choice];
  const source = unknown
    ? '출생 가능 시간 ' + range.first + '–' + range.last.slice(11)
    : '출생 ' + range.first + ' · 황경 ' + deg(birth);
  const elapsedLabel = unknown
    ? '절입 후 ' + elapsed(earliest) + ' ~ ' + elapsed(latest)
    : '절입 후 ' + elapsed(earliest);
  const markStart = (100 * earliest) / duration;
  const markEnd = (100 * (latest + 1)) / duration;
  const focusLabel = unknown ? '가능 구간' : '출생';
  const bands = phases
    .map(
      (p, i) =>
        `<button type="button" ${tip(p.name + '\n' + descriptions[p.name])} data-stripe="${i}" aria-label="${p.name} ${p.link.other.stem} 구간 보기" style="width:${(100 * (p.end - p.start)) / duration}%;--tint:${color(p)}">${p.name}</button>`,
    )
    .join('');
  const buttons = phases
    .map((p, i) => {
      const target = p.link.other;
      return `<button type="button" ${tip(godTip(p.link, false, p.name))} data-phase="${i}" aria-pressed="false" style="--tint:${color(p)}">
 <span class="phase-name">${p.name}${p.possible ? '<em>' + (unknown ? '후보' : '출생') + '</em>' : ''}</span>
 <span class="phase-stem"><b>${glyph('stem', target.stem)}</b> ${target.stem}${target.element} <span aria-label="${target.polarity}">${signOf(target.polarity)}</span></span>
 <span>${p.link.name}</span>
 <small>${p.weight}/30 · ${((p.weight / 30) * 100).toFixed(1)}%</small>
 </button>`;
    })
    .join('');
  host.innerHTML = `<div class="row"><h2 id="commandTitle">출생 월지와 사령</h2><small>${source} · 표준시</small></div>
 <p class="command-result"><b>${glyph('branch', branch)} ${branch}월</b>　${commandSummary(command, unknown)}</p>
 <div class="phase-edges">${edge(birth.monthStart)}${edge(birth.nextMonth)}</div>
 <div class="phase-track" role="group" aria-label="절입 사이의 시간 비율">${bands}
 <span class="phase-mark ${unknown ? 'range' : ''}" style="left:${markStart}%;width:${unknown ? markEnd - markStart : 0}%"></span>
 <span class="mark-caption" style="left:clamp(30px,${(markStart + markEnd) / 2}%,100% - 30px)">${focusLabel}</span></div>
 <div class="row phase-elapsed"><span>${elapsedLabel}</span><small>절입 간격 ${elapsed(duration)}</small></div>
 ${command.nearBoundary ? '<p class="phase-warning">사령이 바뀌는 경계에 걸쳐 있거나 경계와 10분 이내입니다. 양쪽 구간을 함께 확인하세요.</p>' : ''}
 <div class="phase-body">
 <div class="phase-picker" role="group" aria-label="월지 지장간 선택">${buttons}</div>
 <div class="phase-reading" aria-live="polite"></div>
 </div>
 <details><summary>사령을 어떻게 계산했나요?</summary>
 <p>태양이 황경 ${birth.monthStart.angle}°에 이르는 ${birth.monthStart.name}부터 다음 절인 ${birth.nextMonth.name}까지가 ${branch}월입니다. 이 기간에 월지의 지장간 중 어느 글자가 주도하는지 보는 전통적인 방법이 사령입니다.</p>
 <p>이 화면은 두 절입 사이의 시간을 ${phases.map((p) => p.name + ' ' + p.weight).join(' · ')} 비율로 나눕니다. 비율은 30일을 기준으로 정한 시간 배분이며 기운의 세기를 뜻하지 않습니다. 배분과 적용 방식은 학파마다 다를 수 있습니다.</p>
 <p>경계는 분 단위 근삿값이며 경계 시각부터 새 구간이 시작됩니다. 태양시 보정은 일간과 십성에 영향을 줄 수 있습니다. 사령으로 월지의 정기나 신강약 판정을 바꾸지는 않습니다.</p>
 </details>`;
  const buttonsList = [...host.querySelectorAll('[data-phase]')];
  const stripes = host.querySelectorAll('[data-stripe]');
  function select(index) {
    const selected = phases[index];
    buttonsList.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(index === i));
      stripes[i].classList.toggle('inspected', index === i);
      stripes[i].setAttribute('aria-pressed', String(index === i));
    });
    host.querySelector('.phase-reading').innerHTML =
      `<div class="phase-dates">${selected.name} · ${selected.from} ~ ${selected.to} 직전</div>
   ${pairLine(selected.link, branch + '월 ' + selected.name)}${explain(selected.link)}
   <p class="fine">${descriptions[selected.name]}</p>`;
  }
  function reveal(index) {
    openPanel();
    select(index);
    buttonsList[index].focus({ preventScroll: true });
    host.scrollIntoView({ block: host.offsetHeight + 40 > window.innerHeight ? 'start' : 'center' });
  }
  for (const [i, b] of buttonsList.entries()) b.onclick = stripes[i].onclick = () => select(i);
  select(initial);
  return { select, reveal };
}
