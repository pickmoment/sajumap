import { god, hiddenLevel } from '../domain/ganji.js';
import { particle } from './structure-score.js';

// 십성을 일상에 빗댄 예시. 앞은 격국의 주제, 뒤는 지지의 정기를 읽을 때 쓴다.
const themes = {
  비견: ['스스로 기준을 세우고 동료와 대등하게 협력하기', '내 방식대로 결정하기'],
  겁재: ['경쟁하는 사이에서도 각자의 몫을 조율하기', '여럿이 역할과 몫을 나누기'],
  식신: ['익힌 기술을 꾸준히 써서 결과물로 만들기', '연습한 기술로 결과물 만들기'],
  상관: ['익숙한 규칙을 다시 살피고 새로운 방법을 제안하기', '기존 방식을 바꿔 보기'],
  편재: ['여러 사람과 자원을 연결해 새로운 기회를 찾기', '새로운 기회에 자원 쓰기'],
  정재: ['한정된 시간과 비용을 계획적으로 관리하기', '정해진 예산 지키기'],
  편관: ['갑작스러운 요구에 맞서 우선순위를 정하기', '급한 문제부터 해결하기'],
  정관: ['공동의 기준을 지키며 맡은 책임을 다하기', '약속한 절차 따르기'],
  편인: ['관심 있는 문제를 자기 방식으로 깊게 파고들기', '혼자 깊이 탐구하기'],
  정인: ['주변의 도움을 받아 배운 것을 내 것으로 만들기', '충분히 배우고 준비하기'],
};

function focus(day, month, pattern) {
  const pair = `일간 ${day.stem}${day.stemElement}${particle(day.stemElement, '과와')} 월지 ${month.branch}${month.branchElement}`;
  if (pattern.rule === 'geonrok')
    return [
      '스스로 방향을 정하고 일을 이끌어 가기',
      `${pair}의 조합은 일간이 계절에서 힘을 얻는 건록에 해당해요.`,
    ];
  if (pattern.rule === 'yangin')
    return [
      '강한 추진력을 어디에 쓸지 정하기',
      `${pair}의 조합은 양의 일간이 계절에서 큰 힘을 얻는 양인에 해당해요.`,
    ];

  const level = hiddenLevel(month, month.hidden.indexOf(pattern.selected));
  const source = `월지 ${month.branch}의 ${level} ${pattern.selected}`;
  const reason =
    pattern.rule === 'visible'
      ? `${source}${particle(pattern.selected, '이가')} 천간에도 나타나요.`
      : `월지의 지장간이 투간하지 않아 ${source}${particle(pattern.selected, '을를')} 기준으로 삼아요.`;
  const held = pattern.label === '격국 유보' ? ' 격국 이름은 따로 정하지 않아요.' : '';
  return [
    themes[pattern.role][0],
    `${reason} ${day.stem}${day.stemElement} 일간에서 보면 ${pattern.selected}${particle(pattern.selected, '은는')} ${pattern.role}${particle(pattern.role, ['이에요', '예요'])}.${held}`,
  ];
}

// 격국에서 선택된 지장간과 달리 월지·일지의 십성은 항상 각각의 정기로 구한다.
function example(day, month, links) {
  const role = (p) => god(day.stem, p.hidden.at(-1));
  const a = role(month),
    b = role(day);
  const subject = `월지 ${month.branch}(${a})${particle(month.branch, '과와')} 일지 ${day.branch}(${b})`;
  const pairs = links.filter(
    (l) => l.field === 'branch' && l.indices.length === 2 && l.indices[0] === 1 && l.indices[1] === 2,
  );
  const kinds = pairs.map((l) => l.kind);
  const names = pairs.map((l) => l.pair + (l.kind === '육합' ? '합' : l.kind)).join('·');
  const first = themes[a][1],
    second = themes[b][1];
  if (a === b) {
    const repeat = kinds.includes('자형')
      ? ` ${names}은 그 일을 스스로에게 과하게 요구하는 모습에 빗대요.`
      : kinds.includes('충')
        ? ` ${names}은 목표는 같아도 실행 방법이 엇갈리는 모습에 빗대요.`
        : '';
    return `${subject}에 같은 십성이 있어 ‘${first}’라는 주제가 반복돼요.${repeat}`;
  }
  const actions = `‘${first}’와 ‘${second}’`;
  if (!kinds.length)
    return `${subject}${particle(day.branch, '을를')} 함께 보면 ${actions} 두 과제를 어떻게 병행할지 생각해 볼 수 있어요.`;
  const relation =
    kinds.length > 1
      ? '가 서로 맞물리지만, 합의한 방식을 다시 조율해야 하는'
      : {
          충: ' 사이에서 우선순위를 정해야 하는',
          육합: '가 서로를 도와 하나의 목표로 이어지는',
          해: '를 함께 추진하다가 한쪽이 다른 쪽을 뜻밖에 가로막는',
          파: '를 함께 하던 방식에 작은 균열이 생기는',
          형: '에 필요한 기준이 달라 서로 부담이 되는',
        }[kinds[0]];
  return `${subject} 사이에 <b>${names}</b> 관계가 있어요. ${actions}${relation} 상황에 빗댈 수 있어요.`;
}

function balance({ support, strength }) {
  const { self, resource, output } = support;
  const t = strength.total;
  if (t === 8 || t === 0)
    return `일간을 받쳐 주는 비겁과 인성이 ${t === 8 ? '배점 전체를 차지해요' : '배점에 포함된 칸에 없어요'}. 한쪽으로 치우쳐 단순히 부족한 오행을 보충하는 방식으로는 용신을 정하기 어려워요.`;
  if (t === 4)
    return `일간을 돕는 쪽이 8점 중 4점이라 용신 판단을 미뤄요. 일상에서는 도움을 받는 과정과 직접 해내는 과정을 함께 살펴볼 수 있어요. 예를 들어 새로 배운 내용을 작은 작업에 바로 적용해 보는 거예요.`;
  return t < 4
    ? `일간을 받쳐 주는 힘이 8점 중 ${t}점으로 적어, ${self}${particle(self, '을를')} 생하는 <b>${resource}(인성)</b>${particle(resource, '을를')} 용신 후보로 봐요. 일을 더 맡기 전에 필요한 지식과 도움을 확보하는 모습이에요.`
    : `일간을 받쳐 주는 힘이 8점 중 ${t}점으로 많아, ${self}${particle(self, '이가')} 생하는 <b>${output}(식상)</b>${particle(output, '을를')} 용신 후보로 봐요. 가진 지식을 글이나 작업물로 표현하는 모습이에요.`;
}

export function structureSummary(pillars, data) {
  const [, month, day] = pillars;
  const partial = data.strength.total === undefined;
  const [title, basis] = partial
    ? [
        '출생 시각 미상 · 월지와 일지만 살펴보기',
        '시주에 따라 결과가 달라질 수 있어 신강약·격국·용신 판단은 미뤄요.',
      ]
    : focus(day, month, data.pattern);
  const labels = [day.stem + day.stemElement + ' 일간'];
  if (!partial) labels.push(data.strength.label, data.pattern.label);
  return `<section class="natal-reading" aria-labelledby="structureTitle">
    <div class="row"><h2 id="structureTitle" tabindex="-1">${partial ? '원국 부분 해석' : '원국 종합 해석'}</h2><span>${labels.join(' · ')}</span></div>
    <h3>${title}</h3><p>${basis}</p>
    <dl><dt>일상에 빗대면</dt><dd>${example(day, month, data.links)}</dd>
    ${partial ? '' : `<dt>균형과 용신</dt><dd>${balance(data)}</dd>`}</dl>
    <div class="row"><small>전통 명리의 관점에서 든 예시예요. 성격이나 미래를 단정하지 않아요.</small>
    <button type="button" class="link" data-ask-natal>원국 해석용 AI 질문 만들기 →</button></div>
  </section>`;
}
