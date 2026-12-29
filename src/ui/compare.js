import { $ } from './dom.js';
import { table, draw } from './overview.js';
import { personChart, betweenPeople } from '../domain/compare.js';
import { relationGuide, relationTip, godTip } from './meaning.js';
import { tip, polarityKey } from './help.js';
import { example } from '../profiles.js';
import { polarityOf, stemLink } from '../domain/ganji.js';

const samples = [
  { ...example, alias: '예시 1', id: 'demo-a' },
  { ...example, alias: '예시 2', id: 'demo-b', date: '1988-10-25', time: '10:10', place: '부산' },
];
const chosen = [null, null];
const unsaved = new Map();
let nextGuest = 1;
const choices = new Map();
let observer;

export function setComparisonPerson(side, profile) {
  const old = chosen[side];
  if (unsaved.delete(old)) choices.delete(old);
  if (profile.id) chosen[side] = profile.id;
  else {
    const id = 'guest-' + nextGuest++;
    unsaved.set(id, { ...profile, id, alias: profile.alias || '임시 입력' });
    chosen[side] = id;
  }
}

function panel(host, side, people, chart) {
  const letter = side === 0 ? 'A' : 'B';
  const { profile: p, options, selection, birth } = chart;
  host.innerHTML = `<label class="person-heading"><b>${letter}</b><select aria-label="${letter} 출생 정보" data-person></select></label>
    <div class="person-meta">양력 ${p.date} · ${p.time || '시각 미상'} · ${p.place} · ${p.solar ? '진태양시' : '표준시'}${p.summer ? ' · 서머타임' : ''}</div>
    ${table(chart, [0, 1, 2, 3], letter + ' 출생 원국', false)}
    ${options.length > 1 ? `<label class="person-range">출생 가능 구간<select aria-label="${letter} 출생 가능 구간" data-interval></select></label>` : ''}
    ${birth.nearBoundary ? '<small>절기나 간지가 바뀌는 경계 부근이에요.</small>' : ''}`;
  const select = host.querySelector('[data-person]');
  for (const item of people) {
    const option = new Option(item.alias + ' · ' + item.date, item.id, false, item.id === p.id);
    option.disabled = item.id === chosen[1 - side];
    select.add(option);
  }
  if (options.length > 1)
    host
      .querySelector('[data-interval]')
      .replaceChildren(...options.map((o, i) => new Option(o.label, String(i), false, i === selection)));
}

export function compare(book, active) {
  book.refresh();
  $('compareKey').innerHTML = polarityKey;
  const people = [...book.items, ...unsaved.values()];
  if (!active.sample && !active.id)
    people.unshift({ ...active, alias: active.alias || '현재 입력', id: 'temporary' });
  if (people.length === 1 && chosen.every((id) => samples.some((p) => p.id === id)))
    chosen[0] = people[0].id;
  if (people.length < 2) people.push(...samples);
  const sides = [$('personA'), $('personB')],
    host = $('pairBoard');
  const valid = (id) => people.some((p) => p.id === id);
  if (!valid(chosen[0]))
    chosen[0] =
      valid(active.id) && active.id !== chosen[1]
        ? active.id
        : people.find((p) => p.id !== chosen[1]).id;
  if (!valid(chosen[1]) || chosen[0] === chosen[1])
    chosen[1] = people.find((p) => p.id !== chosen[0]).id;
  let charts, links, fromA, fromB, focus, selected;
  function render() {
    charts = chosen.map((id) =>
      personChart(
        people.find((p) => p.id === id),
        choices.get(id),
      ),
    );
    charts.forEach((chart, i) => panel(sides[i], i, people, chart));
    ({ links, fromA, fromB } = betweenPeople(...charts));
    focus = null;
    selected = links[0];
    show();
  }
  function show() {
    const filtered = focus
      ? links.filter(
          (l) =>
            l.field === focus.field &&
            l.points.some((p) => p.side === focus.side && p.index === focus.index),
        )
      : links;
    host.querySelectorAll('[data-slot]').forEach((b) => {
      b.removeAttribute('data-linked');
      b.setAttribute('aria-pressed', 'false');
    });
    const at = (side, index, field) => sides[side].querySelector(`[data-slot="${index}-${field}"]`);
    for (const pt of selected?.points || [])
      at(pt.side, pt.index, selected.field).setAttribute('data-linked', '');
    let info = `A의 일간 ${fromA.base.stem}${fromA.base.element}에서 본 B는 <button class="term-help" ${tip(godTip(fromA))}>${fromA.name}</button> · B의 일간 ${fromB.base.stem}${fromB.base.element}에서 본 A는 <button class="term-help" ${tip(godTip(fromB))}>${fromB.name}</button>`;
    if (focus) {
      const { side, index, field } = focus;
      at(side, index, field).setAttribute('aria-pressed', 'true');
      const { pillar, label } = charts[side].columns[index];
      const other = charts[1 - side].base.stem;
      const target = field === 'stem' ? pillar.stem : pillar.hidden.at(-1);
      info = `${'AB'[side]} ${label} ${field === 'stem' ? '천간' : '지지'} ${pillar[field]}(${polarityOf(field, pillar[field])}) · ${'AB'[1 - side]}의 일간 ${other} 기준 <button class="term-help" ${tip(godTip(stemLink(other, target)))}>${stemLink(other, target).name}</button>${field === 'branch' ? ' (정기 ' + target + '·' + polarityOf('stem', target) + ' 기준)' : ''}`;
    }
    const names = (l) =>
      l.points.map((p) => 'AB'[p.side] + ' ' + p.label + ' ' + p.pillar[l.field]).join(' ↔ ');
    const buttons = filtered
      .map(
        (l) =>
          `<button ${tip(relationTip(l))} data-pair-link="${links.indexOf(l)}" aria-pressed="${selected === l}">${l.pair} ${l.kind}　${l.points.map((p) => 'AB'[p.side] + ' ' + p.label).join('·')}</button>`,
      )
      .join('');
    $('pairReading').innerHTML =
      `<div class="row"><span>${info}</span>${focus ? '<button class="link" data-all>전체 관계 보기</button>' : ''}</div>
      <div class="board-links">${buttons || '<small>선택한 범위에서 두 사람을 잇는 조합이 없어요.</small>'}</div>
      ${selected ? `<p>${names(selected)}　${relationGuide(selected).meaning}</p>` : ''}`;
    draw(host);
  }
  host.onchange = (e) => {
    const side = sides.findIndex((el) => el.contains(e.target));
    if (side < 0) return;
    const person = e.target.hasAttribute('data-person');
    if (person) chosen[side] = e.target.value;
    else choices.set(chosen[side], Number(e.target.value));
    render();
    sides[side]
      .querySelector(person ? '[data-person]' : '[data-interval]')
      .focus({ preventScroll: true });
  };
  host.onclick = (e) => {
    const button = e.target.closest('button');
    if (!button || button.classList.contains('term-help')) return;
    const { slot, pairLink } = button.dataset;
    if (slot) {
      const [i, field] = slot.split('-');
      const side = sides.findIndex((el) => el.contains(button));
      focus = { side, index: Number(i), field };
      selected = links.find(
        (l) => l.field === field && l.points.some((p) => p.side === side && p.index === focus.index),
      );
    } else if (pairLink !== undefined) {
      selected = links[+pairLink];
    } else {
      focus = null;
      selected = links[0];
    }
    show();
    if (pairLink !== undefined)
      host.querySelector(`[data-pair-link="${pairLink}"]`).focus({ preventScroll: true });
  };
  $('swapPeople').onclick = () => {
    chosen.reverse();
    render();
  };
  render();
  if (!observer) {
    observer = new ResizeObserver(() => draw(host));
    observer.observe(host);
  }
}
