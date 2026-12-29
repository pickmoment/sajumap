import { stems, branches, elements, relations, god } from './ganji.js';
const branchElements = '수토목목토화화토금금토수';
// 월률분야의 여기 → 중기(있는 경우) → 정기
const hidden = [
  '임계',
  '계신기',
  '무병갑',
  '갑을',
  '을계무',
  '무경병',
  '병기정',
  '정을기',
  '무임경',
  '경신',
  '신정무',
  '무갑임',
];
function parse(input, name) {
  if (!Array.isArray(input) || ![3, 4].includes(input.length)) {
    throw new TypeError(name + '에 연·월·일·시 간지 3개 또는 4개가 필요합니다.');
  }
  return Array.from(input, (pair, i) => {
    if (
      typeof pair !== 'string' ||
      pair.length !== 2 ||
      !stems.includes(pair[0]) ||
      !branches.includes(pair[1]) ||
      stems.indexOf(pair[0]) % 2 !== branches.indexOf(pair[1]) % 2
    ) {
      throw new RangeError(name + '의 ' + (i + 1) + '번째 간지가 유효하지 않습니다.');
    }
    return pair;
  });
}

export function describePillar([stem, branch], day, reference = false) {
  const position = branches.indexOf(branch);
  return {
    stem,
    branch,
    stemElement: elements[Math.floor(stems.indexOf(stem) / 2)],
    branchElement: branchElements[position],
    god: reference ? '일간' : god(day, stem),
    hidden: Array.from(hidden[position]),
  };
}

function analyze(natal, current) {
  const birth = parse(natal, '원국');
  const today = parse(current, '현재')[2];
  const day = birth[2][0];
  const counts = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
  const links = [];
  const pillars = birth.map((pair, index) => {
    const pillar = describePillar(pair, day, index === 2);
    const { branch } = pillar;
    counts[pillar.stemElement]++;
    counts[pillar.branchElement]++;
    for (const [kind, suffix, pairs] of relations) {
      const pair = pairs.find((p) => p === branch + today[1] || p === today[1] + branch);
      if (pair) links.push({ index, kind, label: pair + suffix });
    }
    return pillar;
  });
  return { pillars, counts, dailyGod: god(day, today[0]), links };
}

export { analyze, god };
