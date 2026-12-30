import { specialStars } from '../domain/special-stars.js';
import { meanings } from '../cycle-meanings.js';

const positions = ['년주', '월주', '일주', '시주'];

export function starResult(rule, pillars) {
  const { name, basis, indices } = rule;
  const matches = indices.map((i) => positions[i]).join('·');
  const partial = pillars.length < 4 && name.endsWith('귀인');
  return `<b>${name}</b> · ${basis}
    <div class="star-matches">${[3, 2, 1, 0]
      .map((i) => {
        const p = pillars[i];
        const hit = indices.includes(i);
        return `<span class="${hit ? 'match' : ''}">${positions[i]}<strong>${p ? p.stem + p.branch : '—'}</strong>${hit ? '✓ 해당' : ''}</span>`;
      })
      .join('')}</div>
    <small>${matches ? matches + ' 해당' : '확인한 자리에는 없어요.'}${partial ? ' · 시각 미상으로 시지는 제외했어요.' : ''}</small>
    <p>${meanings[name]}</p>`;
}

export function starSummary(pillars) {
  const rules = specialStars(pillars);
  return `<details class="star-summary"><summary>주요 신살과 귀인</summary>
    <p>천을귀인과 문창귀인은 출생 일간과 원국의 각 지지를, 괴강살과 백호살은 일주만 대조해요. 학파마다 적용 범위가 달라요.</p>
    <div>${rules.map((rule) => `<div>${starResult(rule, pillars)}</div>`).join('')}</div>
    <button class="link" data-course-link="27">27강에서 기준 살펴보기 →</button>
  </details>`;
}
