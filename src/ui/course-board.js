import { table, draw } from './overview.js';
import { overview, cellReading } from '../domain/overview.js';
import { hiddenLevel, stemLink, stems } from '../domain/ganji.js';
import { dayGuide, godGuide, relationGuide } from './meaning.js';
import { scenario } from './direction.js';
import { place } from './structure-score.js';

const roles = {
  15: '비견 겁재',
  16: '식신 상관',
  17: '편재 정재',
  18: '편관 정관',
  19: '편인 정인',
  36: '식신 상관 편관 정관',
  37: '편재 정재 식신 상관',
};
const groups = {
  4: '음양',
  7: '천간',
  8: '지지',
  10: '기둥',
  13: '일간',
  14: '십성',
  21: '통근과 투간',
  22: '신강약',
  23: '천간합',
  24: '지지 관계',
  29: '용신',
  30: '종합 해석',
  36: '일과 표현',
  37: '생산과 관리',
  39: '원국 보고서',
};
const periods = { 31: 5, 33: 6, 34: 7, 35: 7 };
const natal = [0, 1, 2, 3];
const key = (i, field, k) => [i, field, k].filter((v) => v !== undefined).join('-');
const describe = (i, field, p, k) =>
  place(3 - i, field === 'stem' ? 'stem' : 'branch') +
  ' ' +
  (k == null ? p[field] : p.branch + ' 속 ' + hiddenLevel(p, k) + ' ' + p.hidden[k]);

// A view of the very same cells used by the main board. Only the teaching focus changes.
export function boardSteps(id, report, model) {
  const {
    structure: s,
    analysis: { pillars },
  } = report;
  const result = [];
  const add = (label, text, slots = [], wire = false, external = null) =>
    result.push({ label, text, slots, wire, external });
  const day = model.base;
  const self = day.stem + day.stemElement;
  function match(field, test) {
    return natal
      .filter((i) => model.columns[i].pillar && test(model.columns[i].pillar, i))
      .map((i) => key(i, field));
  }
  if (id in periods) {
    const order = [periods[id], ...[5, 6, 7, 8, 4].filter((i) => i !== periods[id])];
    for (const n of order) {
      const col = model.columns[n],
        p = col.pillar;
      if (!p) continue;
      const links = model.links.filter(
        (l) => l.indices.includes(n) && l.indices.every((i) => i < 4 || i === n),
      );
      const label = col.label + (n === 4 ? ' · ' + model.luck.direction : '');
      const basic =
        label +
        ' ' +
        p.stem +
        p.branch +
        ' · 출생 일간 ' +
        self +
        ' 기준으로 천간은 ' +
        p.god +
        ', 지지의 십성은 ' +
        cellReading(model, n, 'branch').name +
        '입니다.';
      add(
        label,
        basic +
          (links.length
            ? ' 표 아래에서 연결할 관계를 골라 보세요.'
            : ' 원국과 직접 연결되는 합·충·형·파·해는 없어요.'),
        [key(n, 'stem'), key(n, 'branch')],
        false,
        n,
      );
      for (const l of links)
        add(
          l.pair + ' ' + l.kind,
          l.indices
            .map((i) => model.columns[i].label + ' ' + model.columns[i].pillar[l.field])
            .join(' ↔ ') +
            ' · ' +
            relationGuide(l).meaning,
          l.indices.map((i) => key(i, l.field)),
          true,
          n,
        );
    }
  } else if (id === 21) {
    for (const m of s.matches) {
      const index = 3 - m.index,
        k = pillars[m.index].hidden.indexOf(m.stem);
      const text = describe(index, 'hidden', pillars[m.index], k),
        slot = key(index, 'hidden', k);
      if (m.root)
        add(
          '통근 · ' + place(m.index, 'branch') + ' ' + m.stem,
          text + ' ↔ 일간 ' + self + ' · 두 글자의 오행이 같아요.',
          [slot, '1-stem'],
        );
      if (m.targets.length)
        add(
          '투간 · ' + place(m.index, 'branch') + ' ' + m.stem,
          text + ' → ' + m.targets.map((i) => place(i, 'stem') + ' ' + m.stem).join(' · '),
          [slot, ...m.targets.map((i) => key(3 - i, 'stem'))],
        );
    }
    if (!result.length)
      add(
        '지장간',
        '확인한 지장간에 통근이나 투간이 없어요. 정기부터 하나씩 눌러 오행과 글자를 비교해 보세요.',
      );
  } else if (id === 23 || id === 24) {
    const field = id === 23 ? 'stem' : 'branch';
    for (const l of s.links.filter((l) => l.field === field))
      add(
        l.pair + ' ' + l.kind,
        l.indices.map((i) => place(i, field) + ' ' + pillars[i][field]).join(' ↔ ') +
          ' · ' +
          relationGuide(l).meaning,
        l.indices.map((i) => key(3 - i, field)),
        true,
      );
    if (!result.length)
      add(
        groups[id],
        '이 원국에서 확인한 ' +
          groups[id] +
          ' 조합은 없어요. ' +
          (id === 23
            ? '천간합의 다섯 짝과 대조해 보세요.'
            : '관계 지도의 관계 원리에서 다른 짝을 살펴보세요.'),
        match(field, () => true),
      );
  } else if (id in roles) {
    for (const name of roles[id].split(' ')) {
      const link = Array.from(stems, (t) => stemLink(day.stem, t)).find((l) => l.name === name);
      const hits = [],
        slots = [];
      for (const i of natal) {
        const p = model.columns[i].pillar;
        if (!p) continue;
        for (const field of ['stem', 'branch']) {
          if (cellReading(model, i, field).name === name) {
            hits.push(describe(i, field, p));
            slots.push(key(i, field));
          }
        }
        p.hidden.slice(0, -1).forEach((letter, k) => {
          if (letter === link.other.stem) {
            hits.push(describe(i, 'hidden', p, k));
            slots.push(key(i, 'hidden', k));
          }
        });
      }
      add(
        name,
        godGuide(link).reason +
          ' ' +
          (hits.length ? hits.join(' · ') : '확인한 원국과 지장간에 이 십성은 없어요.'),
        slots,
      );
    }
    result.sort((a, b) => Number(!a.slots.length) - Number(!b.slots.length));
  } else if (id === 4) {
    for (const sign of ['양', '음']) {
      const slots = ['stem', 'branch'].flatMap((f) =>
        match(f, (_, i) => cellReading(model, i, f).polarity === sign),
      );
      add(
        sign === '양' ? '+ 양' : '− 음',
        sign +
          '으로 분류된 글자 ' +
          slots.length +
          '개 · 지지의 부호는 지지 자체의 음양이에요. 십성은 정기로 결정해요.',
        slots,
      );
    }
  } else if ([22, 29, 30, 39].includes(id)) {
    const support = s.support;
    const slots = ['stem', 'branch'].flatMap((f) => match(f, (_, i) => support.cells[3 - i][f].points));
    const score = s.strength.total;
    const strength =
      score === undefined
        ? '시주 미상 · 보이는 칸만 확인해요. 전체 판단은 미뤄요.'
        : s.strength.label +
          ' · ' +
          score +
          '/8점. 월지에만 두 배의 비중을 두고 ' +
          support.self +
          '·' +
          support.resource +
          '에 해당하는 칸을 세요.';
    add('신강약', strength, slots);
    if (score !== undefined) {
      add('격국', s.pattern.label + ' · ' + s.pattern.reason, ['2-branch', '1-stem']);
      add('용신', s.useful.label + ' · ' + s.useful.reason, ['1-stem']);
      if (id === 29) result.unshift(result.pop());
    }
  } else if (id === 7 || id === 8) {
    const field = id === 7 ? 'stem' : 'branch';
    add(
      groups[id],
      natal
        .map((i) => model.columns[i].pillar)
        .filter(Boolean)
        .map((p) => p[field] + p[field + 'Element'])
        .join(' · '),
      match(field, () => true),
    );
  } else if (id === 10 || id === 1) {
    for (const i of natal) {
      const c = model.columns[i],
        p = c.pillar;
      if (p)
        add(
          c.label,
          c.label +
            ' ' +
            p.stem +
            p.branch +
            ' · ' +
            place(3 - i, 'stem') +
            ' ' +
            p.stem +
            ' + ' +
            place(3 - i, 'branch') +
            ' ' +
            p.branch +
            ' · ' +
            ['태어난 시각을', '태어난 날을', '태어난 절기월을', '입춘 기준 출생 연도를'][i] +
            ' 나타내요.',
          [key(i, 'stem'), key(i, 'branch')],
        );
    }
  } else {
    add('일간 ' + self, dayGuide, ['1-stem']);
    for (const i of natal) {
      const p = model.columns[i].pillar;
      if (!p) continue;
      const field = i === 1 ? 'branch' : 'stem';
      add(describe(i, field, p), godGuide(cellReading(model, i, field).link).reason, [
        '1-stem',
        key(i, field),
      ]);
    }
  }
  return result;
}

export function mountStudyBoard(host, id, report) {
  const model = overview(report, scenario.direction);
  const steps = boardSteps(id, report, model);
  const hidden = id === 21 || id in roles;
  const select = (idx) => {
    const step = steps[idx],
      ext = step.external;
    const controls = (filter, caption) =>
      `<div class="lesson-options" role="group" aria-label="${caption}">${steps.map((s, i) => (filter(s) ? `<button data-step="${i}" aria-pressed="${i === idx || (s.external !== null && s.external === ext && !s.wire)}">${s.label}</button>` : '')).join('')}</div>`;
    const indices = ext === null ? natal : [...natal, ext];
    host.innerHTML = `<div class="row"><b>${ext !== null ? '원국과 외부운' : groups[id] || '출생 원국'}</b><small>${ext !== null ? report.at : '시주 · 일주 · 월주 · 년주'}</small></div>
    ${controls((s) => !s.wire || ext === null, '학습 항목')}
    <div class="board-grid"><section>${table(model, indices, '강의 실습표', hidden, false)}</section><svg class="board-wires" aria-hidden="true"></svg></div>
    ${ext !== null ? controls((s) => s.external === ext && s.wire, '원국과의 관계') : ''}
    <p class="lab-read" aria-live="polite"></p><small>칸을 누르면 해당 글자의 음양과 관계를 볼 수 있어요.${hidden ? ' 지지의 십성은 정기 기준이에요.' : ''}${ext !== null && !model.columns[4].pillar ? ' 대운 제외 · ' + model.columns[4].empty : ''}</small>`;
    const detail = host.querySelector('.lab-read');
    detail.textContent = step.text;
    host.querySelectorAll('[data-slot]').forEach((b) => {
      const slot = b.dataset.slot;
      if (step.slots.includes(slot)) {
        b.setAttribute(step.wire ? 'data-linked' : 'data-echo', '');
        b.setAttribute('aria-label', b.getAttribute('aria-label') + ' · 강조');
      }
      const [i, field, k] = slot.split('-');
      const c = model.columns[i],
        p = c.pillar;
      const read = cellReading(model, +i, field, k === undefined ? undefined : +k);
      const letter = field === 'hidden' ? p.hidden[k] : p[field];
      const title = field === 'hidden' ? hiddenLevel(p, +k) : field === 'stem' ? '천간' : '지지';
      b.onclick = () => {
        host
          .querySelectorAll('[data-slot]')
          .forEach((item) => item.setAttribute('aria-pressed', String(item === b)));
        detail.textContent =
          c.label +
          ' ' +
          title +
          ' ' +
          letter +
          ' · ' +
          read.polarity +
          (field === 'branch' ? p.branchElement : read.link.other.element) +
          ' · ' +
          read.name +
          '　' +
          (field === 'branch' ? '정기 ' + p.hidden.at(-1) + ' 기준. ' : '') +
          (read.reference ? dayGuide : godGuide(read.link).reason);
      };
    });
    host.querySelectorAll('[data-step]').forEach(
      (button) =>
        (button.onclick = () => {
          select(+button.dataset.step);
          host.querySelector('[data-step="' + button.dataset.step + '"]').focus({ preventScroll: true });
        }),
    );
    draw(host);
  };
  select(id === 1 || id === 10 ? steps.findIndex((s) => s.label === '일주') : 0);
}
