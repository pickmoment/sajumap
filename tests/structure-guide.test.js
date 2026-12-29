import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../src/domain/myeong.js';
import { structure } from '../src/domain/structure.js';
import { structureGuide, explainCell } from '../src/ui/structure.js';

function example(...pairs) {
  const { pillars } = analyze(pairs, pairs);
  const data = structure({ pillars });
  const html = structureGuide(pillars, data);
  assert.doesNotMatch(html, /undefined|NaN|null|억부|극설|생조/);
  assert.doesNotMatch(html, /(?:해|달|날|시각) (?:위|아래)|윗줄|아랫줄/);
  return { pillars, data, html };
}
test('기둥별 도움말과 여덟 칸의 이름이 시주부터 년주 순서로 표시된다', () => {
  const { html } = example('계유', '정사', '기해', '신미');
  assert.deepEqual(
    Array.from(html.matchAll(/scope="col"><button[^>]*>([^<]+)<\/button>/g), (m) => m[1]),
    ['시주', '일주', '월주', '년주'],
  );
  assert.deepEqual(
    Array.from(html.matchAll(/aria-label="([연월일시][간지] .),/g), (m) => m[1]),
    ['시간 신', '일간 기', '월간 정', '연간 계', '시지 미', '일지 해', '월지 사', '연지 유'],
  );
  for (const pair of ['시간(時干)과 시지', '일간과 일지', '월간과 월지', '연간과 연지']) {
    assert.ok(html.includes(pair));
  }
  assert.doesNotMatch(html, /일간 · 기 · 일간/);
});
test('기본 원국에서 1+2+1, 일간 제외와 월지 배점을 같은 자료로 설명한다', () => {
  const { data, pillars, html } = example('계유', '정사', '기해', '신미');
  assert.deepEqual(
    data.support.cells.map((c) => [c.stem.points, c.branch.points]),
    [
      [0, 0],
      [1, 2],
      [0, 0],
      [0, 1],
    ],
  );
  assert.equal(data.strength.total, 4);
  assert.match(html, /4 \/ 8점/);
  assert.match(html, /토 1점 \+ 화 3점/);
  assert.match(html, /화가 토를 돕고 음양이 달라서/);
  assert.match(html, /토\(흙\)/);
  assert.match(html, /정인격 후보/);
  assert.match(html, /대표 글자/);
  assert.match(html, /월지 ‘사’ ↔ 일지 ‘해’ · 충/);
  assert.match(explainCell(pillars, data.support, 1, 'branch'), /2점.*계절/);
  assert.match(explainCell(pillars, data.support, 2, 'stem'), /기준/);
  assert.match(explainCell(pillars, data.support, 2, 'branch'), /0점/);
});
test('시간 미상인 원국은 6칸과 확인한 관계만 표시하고 총점을 내지 않는다', () => {
  const { data, html } = example('병인', '기해', '갑자');
  assert.equal(data.strength.total, undefined);
  assert.equal((html.match(/data-column=/g) || []).length, 6);
  assert.doesNotMatch(html, /\/ 8점|score-bars/);
  assert.match(html, /두 칸이 비어/);
  assert.match(html, /연지 ‘인’ 안의 병\(중기\) → 연간 ‘병’/);
});
test('표의 가중치와 강약, 격국 후보에 맞는 이유를 보여 준다', () => {
  for (const [pairs, total, why] of [
    [['임자', '병인', '갑자', '경오'], 5, /건록이라고/],
    [['임자', '정묘', '갑자', '경오'], 5, /양인이라고/],
    [['경신', '기사', '갑자', '경오'], 1, /투간한 지장간 중에서/],
    [['갑자', '갑인', '갑자', '갑자'], 8, /한쪽으로 쏠리면/],
    [['경신', '병오', '갑오', '경오'], 0, /한쪽으로 쏠리면/],
  ]) {
    const { data, html } = example(...pairs);
    assert.equal(data.strength.total, total);
    assert.equal(
      data.support.cells.reduce((s, c) => s + c.stem.weight + c.branch.weight, 0),
      8,
    );
    assert.match(html, why);
    assert.ok(html.includes(data.pattern.label));
    assert.ok(html.includes(data.useful.label));
  }
});
test('점수의 출처와 0점 칸의 역할을 실제 원국에서 설명한다', () => {
  const { data, pillars, html } = example('계유', '정사', '기해', '신미');
  assert.match(html, /월간 정 1점 \+ 월지 사 2점/);
  assert.match(html, /시지 미 1점/);
  assert.match(html, /시지 미 · 비견/);
  const zero = explainCell(pillars, data.support, 2, 'branch');
  assert.match(zero, /해\(음수\).*임\(양수\)/);
  assert.match(zero, /재성 · 정재/);
  assert.match(zero, /0점/);
  assert.match(html, /월지 사 속 정기|선택한 정기 ‘병’/);
  assert.match(html, /일지 해 속 중기 갑 · 정관/);
  assert.match(html, /시지 미 속 중기 을 · 편관/);
  assert.match(html, /받는 힘[\s\S]*쓰는 힘/);
  assert.match(html, /신약 · 0~3점/);
  assert.equal((html.match(/class="phase-choice picked"/g) || []).length, 1);
});
test('지장간 이동 버튼은 실제로 존재하는 원국 위치만 가리킨다', () => {
  for (const pairs of [
    ['계유', '정사', '기해', '신미'],
    ['병인', '기해', '갑자'],
    ['경신', '기사', '갑자', '경오'],
  ]) {
    const { html, pillars, data } = example(...pairs);
    for (const match of html.matchAll(/data-source="(\d)" data-stem-index="(\d)">([^<]+)/g)) {
      const [, i, k, label] = match;
      const letter = pillars[i].hidden[k];
      assert.ok(letter && label.includes(letter));
    }
    if (pairs.length === 3) assert.doesNotMatch(html, /phase-choices|balance-flow|score-scale/);
    if (data.pattern.rule === 'visible') {
      assert.ok(html.includes('‘' + data.pattern.selected + '’ 통합표에서 보기'));
      assert.match(html, /에 보임/);
    }
  }
});
test('모든 일간의 십성 그룹과 배점 설명이 월지에 맞게 구성된다', () => {
  const days = ['갑자', '을축', '병인', '정묘', '무진', '기사', '경오', '신미', '임신', '계유'];
  for (const day of days) {
    const { html, pillars, data } = example('계유', '정사', day, '신미');
    assert.equal((html.match(/class="role-examples"/g) || []).length, 5);
    for (const group of ['비겁', '인성', '식상', '재성', '관성'])
      assert.ok(html.includes(group + ' · '));
    const cell = explainCell(pillars, data.support, 1, 'branch');
    assert.match(cell, /계절/);
    assert.ok(cell.includes(data.support.cells[1].branch.points + '점'));
    assert.ok(html.includes(data.strength.total + ' / 8점'));
  }
});
