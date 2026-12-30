import { branches, stems, polarityOf } from './ganji.js';
import { trineElements } from './network.js';

// 갑부터 계까지의 장생지. 무·기는 각각 병·정과 같은 자리를 쓴다.
const starts = '해오인유인유사자신묘';
export const stages = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
// 연지가 속한 삼합의 첫 글자에서 지살로 시작한다.
export const stars = [
  '지살',
  '년살',
  '월살',
  '망신살',
  '장성살',
  '반안살',
  '역마살',
  '육해살',
  '화개살',
  '겁살',
  '재살',
  '천살',
];

export function branchCycles(dayStem, yearBranch, target) {
  const forward = polarityOf('stem', dayStem) === '양';
  const trine = Object.keys(trineElements).find((group) => group.includes(yearBranch));
  if (!trine || yearBranch.length !== 1 || !branches.includes(target) || target.length !== 1)
    throw new RangeError('연지와 대상 지지는 각각 한 글자여야 합니다.');
  const start = starts[stems.indexOf(dayStem)];
  const offset = (from) => branches.indexOf(target) - branches.indexOf(from);
  return {
    stage: stages[(12 + offset(start) * (forward ? 1 : -1)) % 12],
    star: stars[(12 + offset(trine[0])) % 12],
    start,
    forward,
    trine,
  };
}
