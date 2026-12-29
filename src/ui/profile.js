import { $, set } from './dom.js';
import { toLunar, toSolar } from '../domain/lunar.js';
import { places } from '../domain/time.js';
import { daylight } from '../domain/korea.js';

import { defaults, example } from '../profiles.js';
import { candidates, lunarLabel } from '../domain/report.js';
import { directionFor } from '../domain/luck.js';
import { stems } from '../domain/ganji.js';
export function bindProfile(book, get, apply) {
  let editing = null;
  let forComparison = null;
  function notice(text = '') {
    set('profileError', text || book.error);
    set('bookStatus', '');
  }
  function error(message) {
    notice(message);
    $('profileError').scrollIntoView({ block: 'nearest' });
  }
  function directionNote() {
    if ($('unknown').checked) return '대운 시작 시점을 계산하려면 출생 시각이 필요해요.';
    const direction = $('direction').value;
    if (direction === '양방향 비교') return '성별과 관계없이 순행과 역행을 모두 계산해요.';
    if (direction !== '자동') return `성별과 관계없이 직접 선택한 ${direction}을 적용해요.`;
    if (!$('gender').value)
      return '성별을 선택하면 대운 방향을 자동으로 정해요. 미선택 시 양방향을 비교해요.';
    if ($('born').value) {
      try {
        const p = readForm();
        const year = candidates(p)[0].birth.pillars[0];
        const polarity = stems.indexOf(year[0]) % 2 ? '음' : '양';
        return `입춘 기준 ${year}년 · 연간 ${year[0]}(${polarity}) · ${p.gender} → ${directionFor(year, p.gender)}`;
      } catch {
        // The user may still be entering a date or a leap month.
      }
    }
    return '출생일과 시각을 입력하면 연간의 음양과 성별로 방향을 계산해요.';
  }
  const updateDirection = () => set('directionNote', directionNote());
  for (const id of ['direction', 'gender', 'place', 'solar', 'summer']) $(id).onchange = updateDirection;
  function showBook(open) {
    $('bookToggle').setAttribute('aria-expanded', String(open));
    set('bookToggle', '저장 목록 ' + book.items.length + '명 ' + (open ? '접기 −' : '보기 ＋'));
  }
  function renderList(confirming = null) {
    const list = $('profileList');
    const query = $('profileSearch').value.trim().toLowerCase();
    list.replaceChildren();
    set('profileCount', book.items.length + '명');
    showBook($('bookToggle').getAttribute('aria-expanded') === 'true');
    for (const p of book.items) {
      const date = p.calendar === '음력' ? lunarLabel(p.date) : p.date;
      if (![p.alias, p.place, p.date, date].join(' ').toLowerCase().includes(query)) continue;
      const card = document.createElement('div');
      card.className = 'saved-profile';
      if (get().id === p.id) card.setAttribute('aria-current', 'true');
      const title = document.createElement('strong');
      title.textContent = p.alias;
      const detail = document.createElement('small');
      detail.textContent = [
        p.gender,
        date,
        p.time || '시각 미상',
        p.place,
        p.solar ? '진태양시' : '표준시',
      ]
        .filter(Boolean)
        .join(' · ');
      const actions = document.createElement('div');
      function action(name, fn) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = name;
        button.setAttribute('aria-label', p.alias + ' ' + name);
        button.onclick = () => {
          notice();
          try {
            fn();
          } catch (e) {
            error(e.message);
          }
        };
        actions.append(button);
      }
      card.append(title, detail);
      if (confirming === p.id) {
        const confirm = document.createElement('p');
        confirm.textContent = '이 정보를 목록에서 삭제할까요?';
        card.append(confirm);
        action('취소', () => renderList());
        action('삭제 확인', () => {
          book.remove(p.id);
          if (get().id === p.id) apply(example);
          if (editing === p.id) fill(get());
          renderList();
          set('bookStatus', '목록에서 삭제했어요.');
        });
      } else {
        action('불러오기', () => {
          apply(book.select(p.id));
          $('dialog').close();
        });
        action('수정', () => {
          fill(p);
          showBook(false);
          $('alias').focus();
        });
        action('삭제', () => renderList(p.id));
      }
      card.append(actions);
      list.append(card);
    }
    if (!list.children.length)
      list.textContent = book.items.length ? '검색 결과가 없어요.' : '저장한 출생 정보가 없어요.';
  }
  $('profileSearch').oninput = () => renderList();
  $('bookToggle').onclick = () => showBook($('bookToggle').getAttribute('aria-expanded') !== 'true');
  $('newProfile').onclick = () => {
    fill(defaults);
    showBook(false);
    renderList();
    $('alias').focus();
  };

  $('place').replaceChildren(...Object.keys(places).map((p) => new Option(p, p)));
  const lunar = () => $('calendarType').value === '음력';
  function updateSummer() {
    let date;
    try {
      date = lunar() ? lunarDate() : $('birth').value;
    } catch {
      date = null;
    }
    const state = date && !$('unknown').checked ? daylight(date, $('born').value) : null;
    $('summerOptions').hidden = !state;
    $('summer').checked = state === 'summer';
    $('summer').disabled = state === 'gap';
    updateDirection();
    set(
      'summerNote',
      state === 'fold'
        ? '종료일에 두 번 나타나는 시각입니다. 먼저 온 시각이면 체크하세요.'
        : state === 'gap'
          ? '서머타임 시작으로 건너뛴 시각입니다. 표준시로 처리하므로 출생 기록을 확인하세요.'
          : '서머타임 시행 기간입니다. 이미 표준시로 보정했다면 체크를 해제하세요.',
    );
  }
  function switchFields() {
    $('solarFields').hidden = $('birth').disabled = lunar();
    $('lunarFields').hidden = !lunar();
    for (const id of ['ly', 'lm', 'ld', 'leap']) $(id).disabled = !lunar();
    $('born').disabled = $('direction').disabled = $('unknown').checked;
  }
  function setLunar(date) {
    const { year, month, day, leap } = toLunar(date);
    $('ly').value = year;
    $('lm').value = month;
    $('ld').value = day;
    $('leap').checked = leap;
  }
  const lunarDate = () =>
    toSolar({
      year: +$('ly').value,
      month: +$('lm').value,
      day: +$('ld').value,
      leap: $('leap').checked,
    });
  function fill(p) {
    editing = book.items.find((item) => item.id === p.id)?.id ?? null;
    set('editLabel', editing ? '저장 정보 수정' : p.sample ? '예시 정보' : '정보 입력');
    set('saveProfile', editing ? '수정하고 적용' : '저장하고 적용');
    $('saveProfile').disabled = !!book.error;
    $('alias').value = p.alias || '';
    $('calendarType').value = p.calendar || '양력';
    $('birth').value = p.date;
    if (p.date) setLunar(p.date);
    else {
      for (const id of ['ly', 'lm', 'ld']) $(id).value = '';
      $('leap').checked = false;
    }
    $('unknown').checked = !!p.date && !p.time;
    $('born').value = p.time || '';
    $('gender').value = p.gender;
    $('direction').value = p.direction;
    $('place').value = p.place;
    $('solar').checked = p.solar;
    switchFields();
    updateSummer();
    if (!p.sample && !$('summerOptions').hidden) {
      $('summer').checked = !!p.summer;
      updateDirection();
    }
    notice();
  }
  function openDialog(letter, onInput) {
    forComparison = onInput;
    $('dialog').classList.toggle('comparison-input', !!forComparison);
    set('profileTitle', forComparison ? '두 사람 비교 · ' + letter + ' 출생 정보' : '출생 정보');
    book.refresh();
    $('profileSearch').value = '';
    fill(forComparison ? defaults : get());
    if (forComparison) {
      set('editLabel', '개인 화면의 선택은 유지돼요.');
      set('saveProfile', '저장하고 비교');
    } else renderList();
    set('applyOnly', forComparison ? '저장 없이 비교' : '저장 없이 적용');
    showBook(false);
    $('dialog').showModal();
    $('dialog').scrollTop = 0;
    if (forComparison) $('alias').focus();
  }
  $('open').onclick = () => openDialog(null, null);
  $('unknown').onchange = () => {
    switchFields();
    updateSummer();
  };
  for (const id of ['birth', 'ly', 'lm', 'ld', 'leap', 'born']) $(id).oninput = updateSummer;
  $('calendarType').onchange = () => {
    try {
      if (lunar()) setLunar($('birth').value);
      else $('birth').value = lunarDate();
    } catch {
      /* Keep the previous value of the other calendar when input is incomplete. */
    }
    switchFields();
    updateSummer();
    set('profileError', '');
  };
  $('close').onclick = () => $('dialog').close();
  function readForm() {
    const date = lunar() ? lunarDate() : $('birth').value;
    toLunar(date);
    return {
      alias: $('alias').value.trim(),
      gender: $('gender').value,
      calendar: $('calendarType').value,
      date,
      time: $('unknown').checked ? null : $('born').value,
      place: $('place').value,
      solar: $('solar').checked,
      summer: !$('summerOptions').hidden && $('summer').checked,
      direction: $('direction').value,
    };
  }
  $('profile').onsubmit = (e) => {
    e.preventDefault();
    try {
      let p = readForm();
      if (e.submitter === $('saveProfile')) {
        if (!p.alias) {
          $('alias').focus();
          throw Error('저장할 이름 또는 별칭을 입력하세요.');
        }
        p = book.save(p, editing, { activate: !forComparison });
      }
      if (forComparison) forComparison(p);
      else apply(p);
      $('dialog').close();
    } catch (err) {
      error(err.message);
    }
  };
  return openDialog;
}
