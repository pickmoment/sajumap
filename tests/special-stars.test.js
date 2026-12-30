import test from 'node:test';
import assert from 'node:assert/strict';
import { branches, stems } from '../src/domain/ganji.js';
import { analyze } from '../src/domain/myeong.js';
import { specialStars } from '../src/domain/special-stars.js';
import { starResult, starSummary } from '../src/ui/special-stars.js';

test('귀인은 일간별 대상 지지를 모든 원국 자리에서 찾는다', () => {
  const byStem = {
    갑: ['축미', '사'],
    을: ['자신', '오'],
    병: ['유해', '신'],
    정: ['유해', '유'],
    무: ['축미', '신'],
    기: ['자신', '유'],
    경: ['축미', '해'],
    신: ['인오', '자'],
    임: ['묘사', '인'],
    계: ['묘사', '묘'],
  };
  for (const stem of stems) {
    for (const branch of branches) {
      const rules = specialStars(Array.from({ length: 4 }, () => ({ stem, branch })));
      byStem[stem].forEach((targets, i) => {
        assert.deepEqual(rules[i].indices, targets.includes(branch) ? [0, 1, 2, 3] : []);
      });
    }
  }
});

test('60갑자에서 괴강 네 일주와 백호 일곱 일주만 골라내고 다른 기둥은 제외한다', () => {
  const hits = { 괴강살: [], 백호살: [] };
  for (let i = 0; i < 60; i++) {
    const day = stems[i % 10] + branches[i % 12];
    const natal = ['경진', '갑진', day, '계축'];
    const { pillars } = analyze(natal, natal);
    for (const rule of specialStars(pillars).slice(2)) {
      if (!rule.indices.length) continue;
      assert.deepEqual(rule.indices, [2]);
      hits[rule.name].push(day);
    }
  }
  assert.deepEqual(hits.괴강살.sort(), ['경진', '경술', '임진', '무술'].sort());
  assert.deepEqual(hits.백호살.sort(), ['갑진', '을미', '병술', '정축', '무진', '임술', '계축'].sort());
});

test('27강 사례의 천을귀인과 백호살이 함께 표시되고 미상인 시주를 비운다', () => {
  const natal = ['경오', '계미', '갑진'];
  const { pillars } = analyze(natal, natal);
  const rules = specialStars(pillars);
  assert.deepEqual(
    rules.map((r) => r.indices),
    [[1], [], [], [2]],
  );
  const html = starSummary(pillars);
  assert.match(html, /data-course-link="27"/);
  assert.match(html, /월주 해당/);
  assert.match(html, /일주 해당/);
  assert.match(html, /시각 미상/);
  assert.doesNotMatch(html, /undefined|NaN/);
  for (const rule of rules) assert.ok(html.includes(starResult(rule, pillars)));
});
