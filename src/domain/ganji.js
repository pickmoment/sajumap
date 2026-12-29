export const stems = '갑을병정무기경신임계';
export const branches = '자축인묘진사오미신유술해';
export const elements = '목화토금수';
export const hiddenLevels = ['여기', '중기', '정기'];
// 신(辛) is a yin stem, while 신(申) is a yang branch.
export function polarityOf(field, letter) {
  const list = field === 'branch' ? branches : stems;
  const index = list.indexOf(letter);
  if (index < 0 || letter.length !== 1) throw new RangeError('간지 한 글자가 필요합니다.');
  return index % 2 ? '음' : '양';
}
// 자·묘·유에는 중기가 없으므로 두 번째 글자가 정기다.
export function hiddenLevel(pillar, index) {
  return index === pillar.hidden.length - 1 ? '정기' : hiddenLevels[index];
}
// 같은 오행, 일간이 생함, 일간이 극함, 일간을 극함, 일간을 생함
const gods = [
  ['비견', '겁재'],
  ['식신', '상관'],
  ['편재', '정재'],
  ['편관', '정관'],
  ['편인', '정인'],
];
export const relations = [
  ['육합', '합', ['자축', '인해', '묘술', '진유', '사신', '오미']],
  ['충', '충', ['자오', '축미', '인신', '묘유', '진술', '사해']],
  ['해', '해', ['자미', '축오', '인사', '묘진', '신해', '유술']],
  ['파', '파', ['자유', '축진', '인해', '묘오', '사신', '미술']],
];

export function god(day, target) {
  const a = stems.indexOf(day);
  const b = stems.indexOf(target);
  const distance = (Math.floor(b / 2) - Math.floor(a / 2) + 5) % 5;
  return gods[distance][(a + b) % 2];
}

// Characterize the same relation used by god(), keeping the direction of 生 and 剋.
export function stemLink(day, target) {
  function describe(s) {
    const i = stems.indexOf(s);
    if (i < 0 || s.length !== 1) throw new RangeError('천간 한 글자가 필요합니다.');
    return { stem: s, element: elements[Math.floor(i / 2)], polarity: polarityOf('stem', s) };
  }
  const base = describe(day),
    other = describe(target);
  const delta = (elements.indexOf(other.element) - elements.indexOf(base.element) + 5) % 5;
  const direction = delta === 0 ? 0 : delta <= 2 ? 1 : -1;
  const kind = ['동일', '생', '극', '극', '생'][delta];
  const [from, to] = direction < 0 ? [other, base] : [base, other];
  return {
    base,
    other,
    direction,
    kind,
    name: god(day, target),
    label: direction === 0 ? '같은 오행' : from.element + kind + to.element,
    samePolarity: base.polarity === other.polarity,
  };
}
