import { $, set } from './ui/dom.js';
import { bindHelp, pageHelp } from './ui/help.js';
import { map } from './ui/map.js';
import { createCourse } from './ui/course.js';
import { lessons, parts } from './course/index.js';
import { chart, showChartPanel } from './ui/chart.js';
import { compare, setComparisonPerson } from './ui/compare.js';
import { flow } from './ui/flow.js';
import { network, prepareStarPractice } from './ui/network.js';
import { bindQuestion, question } from './ui/question.js';
import { natalTopic } from './domain/prompt.js';
import { bindProfile } from './ui/profile.js';
import { example, profileBook } from './profiles.js';
import { terms } from './domain/calendar.js';
import { compute } from './domain/report.js';
import { birthStamp, standardOffset } from './domain/korea.js';
import { clock, shift, valid, moveMonth, firstDate, lastDate } from './domain/time.js';
for (const id of ['date', 'birth']) {
  $(id).min = firstDate;
  $(id).max = lastDate;
}
$('ly').min = Number(firstDate.slice(0, 4)) - 1;
$('ly').max = lastDate.slice(0, 4);
set('rangeLabel', `양력 환산 ${firstDate.slice(0, 4)}–${lastDate.slice(0, 4)}년 · 한국 표준시`);
const views = {
  map: ['SOLAR MAP', '태양과 절기', map],
  chart: ['FOUR PILLARS', '원국과 외부운', chart],
  compare: ['TWO PEOPLE', '두 사람 비교', (report) => compare(book, report.profile)],
  network: ['EARTHLY BRANCHES', '12지지 관계 지도', (report) => network(report, jump)],
  course: [
    `${parts.length}부 · ${lessons.length}강`,
    '현대인을 위한 사주 명리학',
    (report) => course.render(report),
  ],
  prompt: ['AI PROMPT', 'AI 질문 만들기', question],
};
const book = profileBook();
let profile = book.active ?? example;
let report,
  anchor,
  choice = 0,
  view = 'map';
function show(name) {
  view = name;
  $('practiceBar').hidden = true;
  set('profileAction', name === 'compare' ? '개인 출생 정보' : '출생 정보');
  for (const id of ['datebox', 'personalNotices', 'personalFooter', 'who'])
    $(id).hidden = name === 'compare';
  if (name === 'chart') showChartPanel('overview');
  else pageHelp(name);
  for (const k of Object.keys(views)) $(k).hidden = k !== view;
  for (const btn of document.querySelectorAll('nav button')) {
    if (btn.dataset.view === view) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  }
  const [kicker, title, render] = views[name];
  set('title', title);
  set('kicker', kicker);
  document.title = '사주맵 · ' + title;
  render(report, anchor);
  window.scrollTo(0, 0);
}
function jump(at, lock = false) {
  if (!valid(at)) return;
  report = compute(profile, at, choice);
  const { date, time, birth, now, options } = report;
  if (!lock) anchor = valid(now.term.at) ? now.term : terms(+date.slice(0, 4))[0];
  $('date').value = date;
  $('time').value = time;
  $('prev').disabled = date === firstDate;
  $('next').disabled = date === lastDate;
  $('possibilities').hidden = options.length < 2;
  if (options.length > 1) {
    $('interval').replaceChildren(...options.map((o, i) => new Option(o.label, i)));
    $('interval').value = choice;
  }
  set(
    'who',
    (profile.sample ? '예시 · ' : profile.alias ? profile.alias + ' · ' : '') +
      profile.place +
      ' ' +
      profile.date,
  );
  set(
    'basis',
    '양력 · ' + profile.place + ' · KST · ' + (profile.solar ? '진태양시' : '표준시') + ' 자정 기준',
  );
  const messages = [];
  if (profile.summer)
    messages.push('출생 기록에 서머타임을 반영했습니다. 표준시 ' + birthStamp(profile) + ' 기준입니다.');
  if (standardOffset(profile.date) !== 540)
    messages.push(
      '출생일 기준 ' +
        (profile.date < '1908-04-01' ? '서울 지방평균시 근사값 UTC+08:28' : '한국 표준시 UTC+08:30') +
        '을 적용했습니다.',
    );
  if (!profile.time) messages.push('출생 시각 미상 · 세 기둥만 표시하며 대운과 구조 판단은 유보합니다.');
  for (const [name, q] of [
    ['출생', birth],
    ['비교', now],
  ])
    if (q.nearBoundary)
      messages.push(
        name +
          ' 시점이 ' +
          q.boundaryReasons.join('·') +
          ' 변경 전후 10분 이내여서 공표 역서와 다를 수 있습니다.',
      );
  $('warning').hidden = !messages.length;
  set('warning', messages.join(' '));
  views[view][2](report, anchor);
}
function changeDate() {
  if (!$('date').validity.valid || !$('time').validity.valid) {
    $('date').value = report.date;
    $('time').value = report.time;
    set(
      'warning',
      `양력 ${firstDate} ~ ${lastDate} 날짜와 시각을 입력하세요. 마지막 선택 시점으로 돌아왔습니다.`,
    );
    $('warning').hidden = false;
    return;
  }
  jump($('date').value + ' ' + $('time').value);
}
const openComparisonInput = bindProfile(
  book,
  () => profile,
  (p) => {
    profile = p;
    choice = 0;
    jump(report.at);
  },
);
bindHelp();
bindQuestion(() => report);
const course = createCourse((target, unit) => {
  if (target === 'prompt') $('topic').value = natalTopic;
  if (unit.id === 26) prepareStarPractice();
  if (['map', 'network', 'compare', 'prompt'].includes(target)) show(target);
  else {
    show('chart');
    if (target !== 'calendar') showChartPanel(target);
  }
  const bar = $('practiceBar');
  $(target === 'calendar' ? 'flow' : 'course').before(bar);
  bar.hidden = false;
  $('practiceBar').querySelector('span').textContent = unit.id + '강 · ' + unit.practice;
  if (target === 'calendar') bar.scrollIntoView({ block: 'start' });
  if (unit.id === 27) {
    const summary = $('overview').querySelector('.star-summary');
    summary.open = true;
    summary.scrollIntoView({ block: 'start' });
  }
  $('returnLesson').focus({ preventScroll: true });
});
$('returnLesson').onclick = () => {
  show('course');
  $('courseGo').focus({ preventScroll: true });
  $('coursePractice').scrollIntoView({ block: 'center' });
};
$('chart').addEventListener('click', (e) => {
  const lesson = e.target.closest('[data-course-link]');
  if (!lesson) return;
  course.read(+lesson.dataset.courseLink);
  show('course');
  $('lessonName').focus({ preventScroll: true });
});
$('interval').onchange = (e) => {
  choice = +e.target.value;
  jump(report.at);
};
document.querySelectorAll('[data-view]').forEach((btn) => (btn.onclick = () => show(btn.dataset.view)));
$('structure').addEventListener('click', (e) => {
  if (!e.target.closest('[data-ask-natal]')) return;
  $('topic').value = natalTopic;
  show('prompt');
  $('topic').focus({ preventScroll: true });
});
$('mapCommand').onclick = () => {
  show('chart');
  showChartPanel('monthCommand');
};
for (const [index, letter] of ['A', 'B'].entries()) {
  $('addPerson' + letter).onclick = () =>
    openComparisonInput(letter, (p) => setComparisonPerson(index, p));
}
$('dialog').addEventListener('close', () => {
  if (view === 'compare') compare(book, profile);
});
$('date').onchange = $('time').onchange = changeDate;
$('today').onclick = () => jump(clock());
for (const delta of [-1, 1]) {
  const id = delta < 0 ? 'prev' : 'next';
  $(id).onclick = () => jump(shift(report.at, delta * 1440));
  $(id + 'Month').onclick = () => jump(moveMonth(report.date, delta) + ' ' + report.time);
}
$('calendar').onclick = (e) => {
  const cell = e.target.closest('[data-day]');
  if (cell) jump(cell.dataset.day + ' ' + report.time);
};
$('filter').onchange = () => flow(report);
$('toCalendar').onclick = () => {
  $('monthTitle').focus({ preventScroll: true });
  $('monthGrid').scrollIntoView({ block: 'start' });
};
for (const button of document.querySelectorAll('.back-board')) {
  button.onclick = () => {
    showChartPanel('overview');
    $('chartMode').querySelector('[data-panel="overview"]').focus({ preventScroll: true });
    $('chart').scrollIntoView({ block: 'start' });
  };
}
$('wheel').onclick = (e) => {
  if (e.target.dataset.jump) jump(e.target.dataset.jump);
};
$('days').oninput = (e) =>
  jump(shift(report.date.slice(0, 4) + '-01-01 ' + report.time, (e.target.value - 1) * 1440));
$('hours').oninput = (e) => jump(shift(report.date + ' 00:00', Number(e.target.value)));
$('spring').onclick = () => jump(terms(+report.date.slice(0, 4))[2].at);
$('before').onclick = () => jump(shift(anchor.at, -1), true);
$('after').onclick = () => jump(anchor.at, true);
jump(valid(clock()) ? clock() : '2026-12-29 12:00');
show(location.hash === '#course' ? 'course' : 'map');
