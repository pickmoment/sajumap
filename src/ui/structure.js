import { glyph } from './pillars.js';
import { relationGuide, godGuide } from './meaning.js';
import { stemLink, polarityOf, hiddenLevel } from '../domain/ganji.js';
import { seasonFor } from '../domain/network.js';
import {
  grid,
  feeds,
  explainCell,
  strengthGuide,
  place,
  name,
  particle,
  roleList,
} from './structure-score.js';
import { tip } from './help.js';
import { hiddenMeaning } from './hidden.js';
import { structureSummary } from './structure-summary.js';
export { explainCell };

function patternGuide(pillars, pattern) {
  const day = pillars[2].stem,
    month = pillars[1];
  const season = ['봄', '여름', '가을', '겨울'][seasonFor(month.branch)];
  const start = `절기로 보면 ‘${month.branch}’월은 ${season}에 속해요. 월지를 중심으로 원국의 특징에 붙이는 이름이 <b>격국</b>이에요.`;
  if (!pattern.rule)
    return (
      start +
      ' 출생 시각을 몰라 시간(時干)에 어떤 지장간이 드러나는지 확인할 수 없어요. 그래서 격국 판단을 미뤄요.'
    );
  if (['geonrok', 'yangin'].includes(pattern.rule)) {
    const special = pattern.rule === 'geonrok';
    return `${start}</p><p>일간 ‘${day}’${particle(day, '과와')} 월지 ‘${month.branch}’의 조합을 전통적으로 ${special ? '건록' : '양인'}이라고 해요. ${special ? '건록은 일간이 태어난 달에 자기 힘을 뿌리내린다고 보는 자리예요.' : '양인은 양의 일간이 태어난 달에 특히 강하게 힘을 얻는다고 보는 자리예요.'} 사주맵은 이 조합에 우선 이름을 붙여요. 전체 글자를 더하는 신강약 점수와는 기준이 달라요.`;
  }
  const { selected, role } = pattern;
  const link = stemLink(day, selected);
  const options = month.hidden
    .map((letter, k) => {
      const found = pillars.flatMap((p, i) => (i !== 2 && p.stem === letter ? [place(i, 'stem')] : []));
      const picked = letter === selected;
      return `<div class="phase-choice${picked ? ' picked' : ''}"><small>${hiddenLevel(month, k)}</small><b>${glyph('stem', letter)} ${letter}</b><span>${found.length ? found.join('·') + '에 보임' : '투간 없음'}</span>${picked ? '<strong>선택</strong>' : ''}</div>`;
    })
    .join('');
  const why =
    pattern.rule === 'visible'
      ? '투간한 지장간 중에서 정기 → 중기 → 여기 순으로 먼저 만나는 글자를 골라요.'
      : '투간한 지장간이 없어서 월지를 대표하는 정기를 골라요.';
  const [from, to] = link.direction < 0 ? [link.other, link.base] : [link.base, link.other];
  const rule =
    link.direction === 0
      ? '두 글자의 오행이 같고'
      : `${from.element}${particle(from.element, '이가')} ${to.element}${particle(to.element, '을를')} ${link.kind === '생' ? '돕고' : '제어하고'}`;
  const polarity = link.samePolarity ? '음양도 같아서' : '음양이 달라서';
  const ending =
    role === '비견' || role === '겁재'
      ? '비견과 겁재는 이 방식에서 격국 이름을 따로 정하지 않아요.'
      : `이 이름 뒤에 ‘격’을 붙여 <b>${role}격 후보</b>로 표시해요.`;
  return `${start}</p><p>월지 ‘${month.branch}’의 지장간이 천간에도 나타나면 <b>투간</b>이라고 해요. 일간은 제외하고 연간·월간·시간(時干)만 확인해요. ${why}</p>
    <div class="phase-choices">${options}</div>
    <button type="button" class="link" data-source="1" data-stem-index="${month.hidden.indexOf(selected)}">선택한 ${hiddenLevel(month, month.hidden.indexOf(selected))} ‘${selected}’ 통합표에서 보기 →</button>
    <p>일간 <b>${day}(${link.base.polarity}${link.base.element})</b>${particle(day, '과와')} 선택한 <b>${selected}(${link.other.polarity}${link.other.element})</b> 사이에서는 ${rule} ${polarity} <b>${role}</b>${particle(role, ['이에요', '예요'])}. ${ending}</p>
    <p><b>${role}의 뜻</b>　${godGuide(link).meaning} 격국은 어떤 관계를 중심으로 읽을지 알려 주는 이름이에요. 격국만으로 성격이나 진로를 단정할 수는 없어요.`;
}

function usefulGuide({ support, strength }) {
  const { self, resource, output } = support;
  const t = strength.total;
  const start = '일간이 받는 힘과 쓰는 힘의 균형을 맞추기 위해 살펴보는 오행을 <b>용신</b>이라고 해요. ';
  if (t === undefined)
    return start + '시각을 알 수 없어 전체 균형이 달라질 수 있으므로 후보를 고르지 않았어요.';
  if (t === 0 || t === 8)
    return (
      start +
      `이 원국의 ${t}점처럼 한쪽으로 쏠리면, 부족한 쪽을 채운다는 방법만으로 판단하기 어려워요. 그래서 용신을 정하지 않았어요.`
    );
  const direction =
    t === 4
      ? '이 원국은 8점 중 4점으로 양쪽이 같아요. 두 방향 중 어느 쪽을 먼저 볼지 정하기 어려워서 판단을 미뤄요.'
      : t < 4
        ? `이 원국은 ${t}점이라 일간이 받는 힘을 더하는 쪽을 먼저 봐요. ${name(resource)} 기운이 그 후보예요.`
        : `이 원국은 ${t}점이라 일간의 힘이 밖으로 흐르는 쪽을 먼저 봐요. ${name(output)} 기운이 그 후보예요.`;
  return (
    start +
    direction +
    `</p><div class="balance-flow" aria-label="일간을 돕는 오행과 일간이 돕는 오행">
    <span class="${t < 4 ? 'picked' : ''}"><b>${name(resource)}</b>인성 · 받는 힘</span><i>→</i>
    <span><b>${name(self)}</b>일간 · 나</span><i>→</i>
    <span class="${t > 4 ? 'picked' : ''}"><b>${name(output)}</b>식상 · 쓰는 힘</span></div>
    <p>${feeds[self]} 이번에는 일간이 돕는 쪽을 보세요. ${feeds[output]} 화살표는 도움을 주는 쪽에서 받는 쪽으로 향해요.`
  );
}

function more(pillars, data) {
  const { matches, links, pattern, useful, support } = data;
  const roots = matches.filter((m) => m.root);
  const visible = matches.filter((m) => m.targets.length);
  const location = (m) =>
    `${place(m.index, 'branch')} ‘${pillars[m.index].branch}’ 안의 ${m.stem}(${m.level})`;
  const jumpToHidden = (m, text) =>
    `<button type="button" class="link" data-source="${m.index}" data-stem-index="${pillars[m.index].hidden.indexOf(m.stem)}">${text} <span>원국에서 보기 →</span></button>`;
  function list(items, describe) {
    return items.length
      ? '<ul>' + items.map((item) => '<li>' + describe(item) + '</li>').join('') + '</ul>'
      : '<p>입력한 글자에서는 찾지 못했어요.</p>';
  }
  function detail(id, question, answer, text, items = '', note = '') {
    const lessons =
      id === 24
        ? [
            [23, '천간합'],
            [24, '지지 관계'],
          ]
        : [[id, '관련 강의']];
    const links = lessons
      .map(
        ([number, label]) =>
          `<button class="link" data-course-link="${number}">${label} · ${number}강 보기 →</button>`,
      )
      .join('　');
    return `<details><summary>${question} <span>${answer}</span></summary><p>${text}</p>${items}${note ? `<p>${note}</p>` : ''}${links}</details>`;
  }
  return (
    detail(
      14,
      '0점인 글자도 역할이 있나요?',
      '십성 · 다섯 가지 관계',
      '일간을 기준으로 글자들의 역할을 다섯 가지로 나눠요. 각 역할을 음양이 같은 경우와 다른 경우로 구분하면 열 가지 이름인 십성이 돼요. 각 줄에서 두 이름은 일간과 음양이 같은 경우, 다른 경우 순서예요.',
      roleList(pillars),
      '지지의 십성은 지장간 중 대표 글자인 정기를 기준으로 정해요. 특정 역할이 겉에 보이지 않을 때만 나머지 지장간도 찾아서 표시해요. 화살표를 누르면 통합표에서 확인할 수 있어요.',
    ) +
    detail(26, '균형을 맞추려면 어떤 오행을 볼까요?', '용신 · ' + useful.label, usefulGuide(data)) +
    detail(
      25,
      '월지로 격국을 어떻게 정하나요?',
      '격국 · ' + pattern.label,
      patternGuide(pillars, pattern),
    ) +
    detail(
      21,
      '지장간에 일간과 같은 오행이 있나요?',
      '통근 · ' + roots.length + '개',
      `지지 안에 숨어 있다고 보는 두세 개의 천간을 지장간이라고 해요. 일간 ‘${pillars[2].stem}’${particle(pillars[2].stem, '과와')} 글자가 달라도 같은 ${name(support.self)} 기운이 있으면 뿌리로 세요. ${roots.length ? hiddenMeaning.통근 : '확인한 지장간에 같은 오행이 없어요. 일간을 돕는 다른 오행도 함께 살펴보세요.'}`,
      list(roots, (m) => jumpToHidden(m, location(m) + ' → ' + name(support.self))),
      '여기·중기·정기는 각각 처음, 중간, 마지막에 해당해요. 정기가 지지를 대표해요. 목록에서 한 곳을 누르면 통합표에서 해당 지장간을 찾을 수 있어요.',
    ) +
    detail(
      21,
      '지장간이 천간에도 나타나나요?',
      '투간 · ' + visible.length + '개',
      hiddenMeaning.투간 +
        ' 통근은 오행이 같으면 되지만, 투간은 글자까지 같아야 해요. 일간은 제외하고 연간·월간·시간(時干)에서 찾아요.',
      list(visible, (m) =>
        jumpToHidden(
          m,
          location(m) + ' → ' + m.targets.map((i) => place(i, 'stem') + ' ‘' + m.stem + '’').join(', '),
        ),
      ),
      '한 지장간이 여러 천간에 나타나면 위치를 모두 적고 한 개로 세요. 통근과 투간은 위 점수에 따로 더하지 않아요.',
    ) +
    detail(
      24,
      '어떤 글자들이 짝을 이루거나 마주 보나요?',
      '합·충 등 · ' + links.length + '건',
      '천간끼리는 천간합을, 지지끼리는 합·충·형·파·해를 찾아요. 합은 힘이 모이는 모습, 충은 서로 다른 방향의 힘이 마주 보는 모습에 빗대요. 한 조합에 여러 관계가 성립할 수 있어요.',
      list(
        links,
        (l) =>
          `<b>${l.indices.map((i) => place(i, l.field) + ' ‘' + pillars[i][l.field] + '’').join(' ↔ ')} · ${l.kind}</b><br>${relationGuide(l).meaning} ${relationGuide(l).reason}`,
      ),
      '‘통합표’에서 해당 글자와 관계 이름을 누르면 연결된 자리가 표시돼요. 이 조합만으로 좋은 일이나 나쁜 일을 예측할 수는 없어요.',
    )
  );
}

export function structureGuide(pillars, data) {
  const day = pillars[2];
  const help = (title, explanation) =>
    `<button type="button" class="term-help" ${tip(title + '\n' + explanation)}>${title}</button>`;
  return `${structureSummary(pillars, data)}
  <h2>해석의 근거</h2>
  <p class="structure-intro">태어난 해·달·날·시각을 두 글자씩 적은 표가 <b>원국</b>이에요. 나를 나타내는 일간을 먼저 찾고, 나머지 글자들이 어떤 역할을 하는지 살펴봐요. 비교 날짜를 바꿔도 원국은 그대로예요.</p>
  <div class="structure-grid">
    <div><h3><span class="step-index">1</span>일간 찾기</h3>
    <p>이 원국의 ${help('일간', '일주의 천간으로, 나를 나타내요. 다른 글자와의 관계를 정하는 기준이에요.')}은 <b class="day-reading">${glyph('stem', day.stem)}(${day.stem}) · ${polarityOf('stem', day.stem)}${day.stemElement}</b>이고, <b>${name(day.stemElement)}</b> 기운을 나타내요.</p>
    ${grid(pillars, data.support)}
    <div class="cell-info" aria-live="polite">${explainCell(pillars, data.support, 2, 'stem')}</div></div>
    <div class="score-guide">${strengthGuide(pillars, data)}</div>
  </div>
  <p class="fine">청록색은 일간에 힘을 보태는 칸이에요. 사주맵은 이 칸들의 점수로 일간이 얼마나 도움을 받는지(신강약)를 설명해요. 성격이나 운의 좋고 나쁨을 뜻하지 않아요.</p>
  <h3 class="questions-title"><span class="step-index">3</span>궁금한 관계를 펼쳐 보세요</h3>
  ${more(pillars, data)}`;
}

export function mountStructure(host, pillars, data, reveal) {
  host.innerHTML = structureGuide(pillars, data);
  host.querySelectorAll('[data-source]').forEach((button) => {
    button.onclick = () => reveal(+button.dataset.source, +button.dataset.stemIndex);
  });
  const buttons = host.querySelectorAll('[data-column]');
  buttons.forEach((b) => {
    const i = Number(b.dataset.column),
      field = b.dataset.field;
    b.setAttribute('aria-pressed', String(i === 2 && field === 'stem'));
    b.onclick = () => {
      buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === b)));
      host.querySelector('.cell-info').innerHTML = explainCell(pillars, data.support, i, field);
    };
  });
}
