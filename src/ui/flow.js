import { godTip, relationTip } from './meaning.js';
import { tip, termButton } from './help.js';
import { stemLink } from '../domain/ganji.js';
import { $, set } from './dom.js';
import { lunarLabel, monthDays } from '../domain/report.js';
import { valid, moveMonth } from '../domain/time.js';
import { god } from '../domain/myeong.js';
export function flow({ cycles, profile, time, date, now, birth, analysis, observe, at }) {
  set(
    'luckstatus',
    !profile.time
      ? '출생 시각 미상'
      : cycles.length === 2
        ? '양방향 비교'
        : profile.direction === '자동'
          ? `전통 기준 · ${profile.gender} · ${cycles[0].direction}`
          : cycles[0].direction,
  );
  const dayStem = birth.pillars[2][0];
  const open = [...$('luck').querySelectorAll('details')].map((d) => d.open);
  $('luck').innerHTML =
    cycles
      .map((c) => {
        const status = c.current
          ? c.current.pillar + ' 대운 · ' + god(dayStem, c.current.pillar[0])
          : at < profile.date + ' ' + profile.time
            ? '출생 전'
            : '첫 대운 전';
        const items = c.periods
          .map(
            (p) =>
              '<li tabindex="0" ' +
              tip(
                p.pillar +
                  ' 대운 · ' +
                  p.start.slice(0, 10) +
                  ' 시작\n' +
                  godTip(stemLink(dayStem, p.pillar[0])),
              ) +
              ' ' +
              (p.active ? 'aria-current="step"' : '') +
              '><strong>' +
              p.pillar +
              '</strong><small>' +
              p.start.slice(0, 4) +
              '</small></li>',
          )
          .join('');
        const dates = c.periods
          .map((p) => '<li>' + p.pillar + ' · ' + p.start + ' ~ ' + p.end + ' 직전</li>')
          .join('');
        return (
          '<div class="band"><div class="row"><h3>' +
          c.direction +
          '　' +
          status +
          '</h3><small>첫 대운 약 ' +
          c.startAge +
          ' 후</small></div><ol class="timeline">' +
          items +
          '</ol><details><summary>계산 근거와 전환 시각</summary><p>기준 절입 ' +
          c.boundary +
          ' · 출생과 ' +
          c.gapMinutes.toLocaleString('ko-KR') +
          '분 차이 · 6시간을 한 달로 환산</p><ol class="exact">' +
          dates +
          '</ol></details></div>'
        );
      })
      .join('') || '<p>대운 시작 시점을 정하려면 출생 시각이 필요합니다.</p>';
  $('luck')
    .querySelectorAll('details')
    .forEach((d, i) => {
      d.open = !!open[i];
    });
  const filter = $('filter').value;
  const days = monthDays({ date, time, birth, observe }, filter);
  const start = new Date(days[0].day + 'T00:00Z').getUTCDay();
  set('monthTitle', date.slice(0, 4) + '년 ' + Number(date.slice(5, 7)) + '월');
  $('prevMonth').disabled = !valid(moveMonth(date, -1));
  $('nextMonth').disabled = !valid(moveMonth(date, 1));
  let html = Array.from('일월화수목금토', (v) => '<small>' + v + '</small>').join('');
  html += days
    .map(
      ({ day, pillar, dailyGod, event, match }, i) =>
        '<button ' +
        tip(godTip(stemLink(dayStem, pillar[0]))) +
        ' data-day="' +
        day +
        '" style="' +
        (i ? '' : 'grid-column:' + (start + 1)) +
        '" class="' +
        (match ? '' : 'faded') +
        '" aria-pressed="' +
        (day === date) +
        '" aria-label="' +
        day +
        ' ' +
        pillar +
        ' ' +
        dailyGod +
        ' ' +
        (event?.name || '') +
        '"><small>' +
        (i + 1) +
        '</small><strong>' +
        pillar +
        '</strong><small class="' +
        (event ? 'special' : '') +
        '">' +
        (event?.name || dailyGod) +
        '</small></button>',
    )
    .join('');
  const focused = document.activeElement.dataset.day;
  $('calendar').innerHTML = html;
  if (focused)
    $('calendar')
      .querySelector('[data-day="' + focused + '"]')
      ?.focus({ preventScroll: true });
  set(
    'matches',
    time +
      ' 기준 · ' +
      days.filter((d) => d.match).length +
      '일 표시 · 절기일에는 십성 대신 절기를 표시합니다.',
  );
  set('selectedDay', date + ' · ' + now.pillars[2] + '일');
  set('dayLunar', lunarLabel(date) + ' · ' + time);
  $('periods').innerHTML = now.pillars
    .map(
      (p, i) =>
        '<div class="row"><span>' +
        termButton(['세운', '월운', '일진', '시운'][i]) +
        '</span><strong>' +
        p +
        '</strong><button type="button" class="term-help" ' +
        tip(godTip(stemLink(dayStem, p[0]))) +
        '>' +
        god(dayStem, p[0]) +
        '</button></div>',
    )
    .join('');
  $('dayLinks').innerHTML =
    '원국과 일진의 관계 · ' +
    (analysis.links
      .map(
        (l) =>
          `<button type="button" class="term-help" ${tip(relationTip(l))}>${'연월일시'[l.index]}지 ${l.label}</button>`,
      )
      .join('') || '육합·충·해·파 없음');
  const event = days.find((v) => v.day === date).event;
  set(
    'season',
    event
      ? event.name + ' 시작 ' + event.at.slice(11)
      : '다음 절기 ' + now.nextTerm.name + ' · ' + now.nextTerm.at,
  );
}
