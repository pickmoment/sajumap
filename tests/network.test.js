import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sourceLayers,
  branchNetwork,
  ruleExamples,
  branchAngle,
  seasonFor,
  category,
  matchingRules,
  relationKey,
  categories,
} from '../src/domain/network.js';
import { branchRules, natalRelations } from '../src/domain/structure.js';
import { compute } from '../src/domain/report.js';
import { branches } from '../src/domain/ganji.js';
import { terms } from '../src/domain/calendar.js';
import { shift } from '../src/domain/time.js';
import { branchCircle, drawRelation } from '../src/ui/branch-circle.js';

const sample = {
  date: '1993-05-18',
  time: '14:30',
  place: '서울',
  direction: '양방향 비교',
  solar: false,
};
const at = '2026-12-29 12:00';
const items = (chars) => [...chars].map((branch) => ({ branch }));
const keys = (links) => links.map(relationKey).sort();
test('지지 12개 전체의 쌍과 세 글자 조합이 기존 원국 표와 일치한다', () => {
  for (const a of branches)
    for (const b of branches)
      for (const c of branches) {
        const list = items(a + b + c);
        const expected = natalRelations(list).filter((l) => l.field === 'branch');
        assert.deepEqual(keys(matchingRules(list)), [...new Set(keys(expected))]);
      }
  assert.deepEqual(keys(matchingRules(items('인해'))), ['육합-인해', '파-인해'].sort());
  assert.deepEqual(keys(matchingRules(items('진'))), []);
  assert.deepEqual(keys(matchingRules(items('진진진'))), ['자형-진진']);
});
test('원국에 없는 관계만 추가로 구별하고 켠 운끼리도 비교한다', () => {
  const r = compute(sample, at);
  const layers = sourceLayers(r);
  assert.deepEqual(keys(branchNetwork(layers, ['원국']).links), ['충-사해']);
  const { links } = branchNetwork(layers, ['원국', '일진']);
  assert.deepEqual(keys(links.filter((l) => l.added)), ['충-축미', '삼합-사유축'].sort());
  assert.deepEqual(
    links.find((l) => l.kind === '삼합').sources.map((s) => s.label),
    ['월지', '연지', '일진'],
  );
  assert.deepEqual(keys(branchNetwork(layers, ['세운', '월운']).links), ['충-자오']);
  assert.deepEqual(branchNetwork(layers, []), { items: [], links: [] });
  const repeated = branchNetwork(
    [
      { label: '원국', items: items('인해') },
      { label: '일진', items: items('인') },
    ],
    ['원국', '일진'],
  );
  assert.equal(repeated.links.length, 2);
  assert.ok(repeated.links.every((l) => !l.added && l.sources.length === 3));
});
test('대운 방향 하나만 적용하고 첫 대운 전과 출생 시각 미상은 비운다', () => {
  const r = compute(sample, at);
  for (const cycle of r.cycles) {
    const layers = sourceLayers(r, cycle.direction);
    assert.deepEqual(
      branchNetwork(layers, ['대운']).items.map((s) => s.pillar),
      [cycle.current.pillar],
    );
  }
  const previous = sourceLayers(compute(sample, '1993-05-19 12:00'));
  assert.equal(previous[1].items.length, 0);
  const unknown = sourceLayers(compute({ ...sample, time: null }, at));
  assert.equal(unknown[0].items.length, 3);
  assert.equal(unknown[1].items.length, 0);
});
test('12절의 전후 1분과 원형 월지의 황경이 일치한다', () => {
  assert.equal(branchAngle('묘'), 0);
  for (const t of terms(2026).filter((t) => t.angle % 30 === 15)) {
    const before = compute(sample, shift(t.at, -1)),
      after = compute(sample, t.at);
    assert.equal(branchAngle(sourceLayers(before)[3].items[0].branch), (t.angle + 345) % 360);
    assert.equal(branchAngle(sourceLayers(after)[3].items[0].branch), (t.angle + 15) % 360);
    assert.equal(before.now.pillars[0] !== after.now.pillars[0], t.name === '입춘');
  }
});
test('원리별로 원형 지도의 충·삼합·방합과 형·파·해를 모두 그린다', () => {
  assert.equal(categories.flatMap(ruleExamples).length, branchRules.length);
  for (const link of branchRules) {
    const path = drawRelation(link);
    assert.doesNotMatch(path, /NaN|undefined/);
    assert.match(path, new RegExp('data-geometry="' + link.kind + '"'));
    const angles = [...link.pair].map(branchAngle).sort((a, b) => a - b);
    if (link.kind === '충') assert.equal(angles[1] - angles[0], 180);
    if (link.kind === '삼합')
      assert.deepEqual(
        angles.map((a) => a - angles[0]),
        [0, 120, 240],
      );
    if (link.kind === '방합') assert.equal(new Set([...link.pair].map(seasonFor)).size, 1);
    if (['삼형', '자형'].includes(link.kind)) assert.equal(category(link.kind), '형');
  }
  const r = compute(sample, at);
  const html = branchCircle(r, [], ruleExamples('충'), '', '', true);
  assert.equal((html.match(/data-node=/g) || []).length, 12);
  assert.equal((html.match(/data-geometry="충"/g) || []).length, 6);
});
