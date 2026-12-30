import { stems } from './ganji.js';

// 귀인은 일간별 대상 지지를 찾고, 두 살은 일주 전체를 대조하는 기준을 사용한다.
const noble = ['축미', '자신', '해유', '해유', '축미', '자신', '축미', '인오', '묘사', '묘사'];
const literary = '사오신유신유해자인묘';
const strongDays = ['경진', '경술', '임진', '무술'];
const whiteTigerDays = ['갑진', '을미', '병술', '정축', '무진', '임술', '계축'];

export function specialStars(pillars) {
  const { stem, branch } = pillars[2];
  const index = stems.indexOf(stem);
  const day = stem + branch;
  function byStem(name, targets) {
    return {
      name,
      basis: '일간 ' + stem + ' → 지지 ' + [...targets].join('·'),
      indices: pillars.flatMap((p, i) => (targets.includes(p.branch) ? [i] : [])),
    };
  }
  function byDay(name, days) {
    return {
      name,
      basis: '일주 ' + day + ' ↔ ' + days.join('·'),
      indices: days.includes(day) ? [2] : [],
    };
  }
  return [
    byStem('천을귀인', noble[index]),
    byStem('문창귀인', literary[index]),
    byDay('괴강살', strongDays),
    byDay('백호살', whiteTigerDays),
  ];
}
