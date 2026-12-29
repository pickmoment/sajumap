import { levelText } from './hidden.js';
import { partnerOf, seasonFor, trineElements } from '../domain/network.js';

const gods = {
  비견: [
    '자기주장 · 동료',
    '나와 나란히 서는 동료에 빗대요. 스스로 결정하거나 동등한 입장에서 힘을 보태는 모습을 뜻해요.',
  ],
  겁재: ['경쟁 · 협력', '같은 목표를 두고 힘을 합치거나 한정된 몫을 나누는 관계에 빗대요.'],
  식신: [
    '표현 · 생산',
    '내가 가진 것을 꾸준히 밖으로 내놓는 모습이에요. 익힌 기술로 무언가를 만드는 일이 한 예예요.',
  ],
  상관: [
    '창의 · 비판',
    '생각을 밖으로 드러내 기존 방식을 바꾸는 모습이에요. 익숙한 규칙에 의문을 던지는 일에 빗대요.',
  ],
  편재: [
    '기회 · 교류',
    '여러 곳에서 자원을 모아 활용하는 모습이에요. 사람과 기회를 연결하는 일에 빗대요.',
  ],
  정재: [
    '관리 · 축적',
    '내가 맡은 자원을 꾸준히 관리하는 모습이에요. 예산을 세워 수입과 지출을 맞추는 일이 한 예예요.',
  ],
  편관: [
    '도전 · 긴장',
    '외부에서 강한 요구가 들어오는 관계예요. 촉박한 과제에 집중해 대응하는 모습에 빗대요.',
  ],
  정관: [
    '책임 · 규범',
    '정해진 기준이 내 행동의 범위를 잡아 주는 관계예요. 맡은 역할에 따라 약속을 지키는 모습에 빗대요.',
  ],
  편인: [
    '탐구 · 직관',
    '내 방식으로 지식과 도움을 받아들이는 모습이에요. 관심 있는 주제를 혼자 깊이 파고드는 일에 빗대요.',
  ],
  정인: [
    '학습 · 보호',
    '도움을 받으며 배워 가는 관계예요. 선생님의 설명이나 돌봄을 통해 성장하는 모습에 빗대요.',
  ],
};

const particle = (word, options) => options[(word.charCodeAt(word.length - 1) - 0xac00) % 28 ? 0 : 1];
export function godGuide(link) {
  const { base, other, direction, name, kind } = link;
  const [keywords, meaning] = gods[name];
  if (base.stem === other.stem)
    return {
      keywords,
      meaning,
      reason: `출생 일간과 똑같은 ‘${base.stem}’ 글자예요. 오행과 음양이 모두 같아서 비견이에요.`,
    };
  const [from, to] = direction < 0 ? [other, base] : [base, other];
  const role = (s) => (s === base ? '일간 ' : '') + s.stem + s.element;
  const rule =
    direction === 0
      ? `${role(base)}${particle(base.element, '과와')} ${role(other)}의 오행이 같고`
      : `${role(from)}${particle(from.element, '이가')} ${role(to)}${particle(to.element, '을를')} ${kind === '생' ? '돕고' : '제어하고'}`;
  const polarity = link.samePolarity ? `둘 다 ${base.polarity}이라서` : `음양이 서로 달라서`;
  return {
    keywords,
    meaning,
    reason: `${rule} ${polarity} ${name}${particle(name, ['이에요', '예요'])}.`,
  };
}

const transformations = { 갑기: '토', 을경: '금', 병신: '수', 정임: '목', 무계: '화' };

export const dayGuide =
  '일주의 천간이에요. 명리에서는 이 글자를 나로 놓고, 다른 글자가 나와 어떤 관계인지 열 가지 이름(십성)으로 구분해요.';
export const signOf = (polarity) => (polarity === '양' ? '+' : '−');
export function branchBasis(pillar, reading) {
  const {
    polarity,
    link: { other },
  } = reading;
  return `지지 ${pillar.branch}(${polarity}${pillar.branchElement}) · 십성은 정기 ${other.stem}(${other.polarity}${other.element}) 기준이에요.`;
}
export function cellTip(pillar, field, reading, level) {
  const { link, reference, polarity } = reading;
  const symbol = signOf(polarity);
  const title =
    field === 'branch'
      ? `${pillar.branch} · ${symbol} ${polarity}${pillar.branchElement}`
      : `${link.other.stem} · ${symbol} ${polarity}${link.other.element}`;
  if (reference) return title + ' · 일간\n' + dayGuide;
  const guide = godGuide(link);
  const basis =
    field === 'branch'
      ? branchBasis(pillar, reading) + '\n'
      : level
        ? level + ' · ' + levelText[level] + '\n'
        : '';
  return title + ' · ' + link.name + '\n' + basis + guide.meaning + '\n' + guide.reason;
}
export function godTip(link, reference = false, level = '') {
  if (reference) return '일간 · ' + link.base.stem + link.base.element + '\n' + dayGuide;
  const g = godGuide(link);
  return (
    link.name +
    ' · ' +
    g.keywords +
    '\n' +
    (level ? level + ' ' + link.other.stem + ' · ' + levelText[level] + '\n' : '') +
    g.meaning +
    '\n' +
    g.reason
  );
}
export function relationTip(link) {
  const g = relationGuide(link);
  return (link.pair || link.label.slice(0, 2)) + ' · ' + link.kind + '\n' + g.meaning + '\n' + g.reason;
}
const seasons = ['봄의 목', '여름의 화', '가을의 금', '겨울의 수'];

export function relationGuide({ kind, pair, label }) {
  // Daily links carry a short label such as 자축합, natal links carry a canonical pair.
  const key = pair ?? label.slice(0, 2);
  const letters = [...key].join('·');
  const [a, b] = key;
  switch (kind) {
    case '천간합':
      return {
        meaning:
          '두 천간이 서로 끌려 한 쌍으로 작용한다고 봐요. 각 글자가 따로 움직일 때보다 서로에게 묶이는 면도 살펴요.',
        reason: `${letters} 두 글자는 천간의 다섯 짝 중 하나예요. 전통적으로 ${transformations[key]} 기운과 연결하지만, 이 짝만으로 오행이 바뀌었다고 보지는 않아요.`,
      };
    case '육합':
      return {
        meaning: '두 지지가 서로 결합하는 관계예요. 함께 힘을 모으거나 서로에게 얽매이는 모습에 빗대요.',
        reason: `열두 지지를 두 개씩 묶는 여섯 쌍 가운데 한 쌍이 바로 ${letters}${particle(b, ['이에요', '예요'])}.`,
      };
    case '충':
      return {
        meaning:
          '서로 다른 방향의 힘이 맞서는 관계예요. 기존 균형이 흔들리거나 방향을 바꾸는 모습에 빗대요.',
        reason: `열두 지지를 원에 놓으면 ${letters} 두 자리는 여섯 칸(180°) 떨어져 정반대에 있어요.`,
      };
    case '해': {
      const partner = partnerOf(a);
      return {
        meaning: '한쪽이 다른 쪽의 결합을 가로막는 관계예요. 겉으로 잘 드러나지 않는 어긋남에 빗대요.',
        reason: `${a}·${partner} 두 글자는 육합으로 짝을 이루는데, ${partner}·${b} 두 글자는 서로 마주 보는 충 관계예요. 그래서 ${letters} 관계를 해라고 해요.`,
      };
    }
    case '파':
      return {
        meaning:
          '이미 맞물려 있던 것이 조금씩 헐거워지는 관계로 봐요. 합의한 방식에 작은 균열이 생기는 모습에 빗대요.',
        reason:
          `${letters} 두 글자는 지지의 원에서 세 칸(90°) 떨어진 자리 중 파로 분류하는 여섯 쌍에 속해요.` +
          (partnerOf(a) === b ? ' 이 쌍은 육합에도 해당해요.' : ''),
      };
    case '형':
      return {
        meaning:
          '서로의 방식이 상대를 압박한다고 봐요. 각자 맞다고 여기는 기준이 달라 마찰이 생기는 모습에 빗대요.',
        reason: '자·묘는 두 글자가 만났을 때 형으로 분류하는 짝이에요.',
      };
    case '자형':
      return {
        meaning: '같은 기운이 되풀이되면서 스스로를 압박하는 모습에 빗대요.',
        reason: `진·오·유·해 중 같은 글자가 두 자리에 있을 때 자형으로 봐요. 여기서는 ‘${a}’ 글자가 반복돼요.`,
      };
    case '삼형':
      return {
        meaning:
          '세 기운이 서로 제약을 주고받는 관계예요. 여러 조건이 얽혀 긴장이 이어지는 모습에 빗대요.',
        reason: `사주맵에서는 ${letters} 세 종류가 모두 모였을 때 삼형으로 표시해요.`,
      };
    case '삼합':
      return {
        meaning: `서로 다른 계절에 속한 세 지지가 하나의 오행인 ${trineElements[key]} 기운을 중심으로 모인다고 봐요.`,
        reason: `${letters} 세 자리는 지지의 원에서 네 칸(120°)씩 떨어져 정삼각형을 이뤄요. 가운데 글자 ‘${b}’가 중심이에요.`,
      };
    case '방합':
      return {
        meaning: `같은 계절의 세 지지가 한데 모여 ${seasons[seasonFor(a)]} 기운이 두드러진다고 봐요.`,
        reason: `${letters} 세 글자는 절기상 한 계절의 첫 달, 가운데 달, 마지막 달을 차례로 나타내요.`,
      };
  }
}

export function guideText({ meaning, reason }) {
  return `<div class="meaning-text"><p><strong>뜻</strong>${meaning}</p><p><strong>이유</strong>${reason}</p></div>`;
}
