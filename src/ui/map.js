import { $, set, deg, heads } from './dom.js';
import { wheel, horizon } from './diagrams.js';
import { shift, stamp, valid } from '../domain/time.js';
import { terms as solarTerms } from '../domain/calendar.js';
import { birthStamp } from '../domain/korea.js';
function transition(anchor, read) {
  const pre = shift(anchor.at, -1);
  if (!valid(pre)) {
    $('before').disabled = $('after').disabled = true;
    set('switch', '지원 범위 밖');
    return;
  }
  $('before').disabled = $('after').disabled = false;
  const a = read(...pre.split(' ')),
    b = read(...anchor.at.split(' '));
  $('switch').innerHTML = [0, 1]
    .map(
      (i) =>
        '<small>' +
        heads[i] +
        '</small><span>' +
        a.pillars[i] +
        '</span><span>' +
        (a.pillars[i] === b.pillars[i] ? '=' : '→') +
        '</span><b>' +
        b.pillars[i] +
        '</b>',
    )
    .join('');
  set('precision', anchor.name + ' ' + anchor.at + ' 기준 · 분 단위 근삿값');
}

export function map({ date: d, time: t, at: dt, birth, now, profile, observe: read }, anchor) {
  const year = +d.slice(0, 4),
    terms = solarTerms(year);
  set('daylabel', d + ' · ' + now.pillars[2] + '일');
  $('days').max = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000;
  $('days').value = Math.floor((stamp(dt) - Date.UTC(year, 0, 1)) / 86400000) + 1;
  set('bdeg', (profile.time ? '' : '약 ') + deg(birth));
  set('ndeg', deg(now));
  wheel(birth, now, terms);
  const { term, monthStart, nextMonth } = now;
  set('period', term.angle + '°부터 · ' + term.at.slice(5).replace('-', '/'));
  set('term', term.name);
  set('termtype', term.angle % 30 ? '절 · 월주 변경' : '중기 · 월주 유지');
  set(
    'termtext',
    term.name +
      '에 태양 황경이 ' +
      term.angle +
      '°를 ' +
      (term.angle % 30
        ? '지나면서 ' + now.pillars[1] + '월이 시작됩니다.'
        : '지나도 ' + now.pillars[1] + '월이 이어집니다.') +
      ' 다음 월주는 ' +
      nextMonth.name +
      '에 바뀝니다.',
  );
  $('progress').style.width =
    (100 * (stamp(dt) - stamp(monthStart.at))) / (stamp(nextMonth.at) - stamp(monthStart.at)) + '%';
  $('boundaries').innerHTML = [monthStart, nextMonth]
    .map(
      (q) =>
        '<div><strong>' +
        q.name +
        ' ' +
        q.angle +
        '°</strong><br>' +
        q.at.slice(5).replace('-', '/') +
        '</div>',
    )
    .join('');
  transition(anchor, read);
  set('skyname', profile.place + '의 하루');
  set('light', '낮 ' + Math.floor(now.dayMinutes / 60) + '시간 ' + (now.dayMinutes % 60) + '분');
  horizon(now, read);
  $('hours').value = Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  set('hourlabel', t + ' KST');
  $('alt').innerHTML =
    '<span>일출 ' +
    now.sunrise +
    '</span><span>태양 고도 ' +
    now.altitude.toFixed(1) +
    '°</span><span>일몰 ' +
    now.sunset +
    '</span>';
  set(
    'clock',
    '표준시 ' +
      t +
      '에 경도와 균시차를 반영한 진태양시는 ' +
      (d === now.solarDate ? '' : now.solarDate + ' ') +
      now.solarTime +
      '입니다.' +
      (profile.time
        ? ' 출생 시점은 표준시 ' +
          birthStamp(profile).slice(11) +
          ', 진태양시 ' +
          (birth.solarDate === profile.date ? '' : birth.solarDate + ' ') +
          birth.solarTime +
          '입니다.'
        : ' 출생 시각 미상으로 출생 황경은 선택 구간의 중간 시각을 사용합니다.'),
  );
}
