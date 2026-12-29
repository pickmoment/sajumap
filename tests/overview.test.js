import test from 'node:test';
import assert from 'node:assert/strict';
import { compute } from '../src/domain/report.js';
import { overview, cellReading, hiddenConnections } from '../src/domain/overview.js';
import { god } from '../src/domain/ganji.js';
import { sourceLayers } from '../src/domain/network.js';
import { boardMarkup } from '../src/ui/overview.js';

const sample = {
  date: '1993-05-18',
  time: '14:30',
  place: '서울',
  direction: '양방향 비교',
  solar: false,
};
const at = '2026-12-29 15:30';
const pairs = (m) => m.columns.map(({ pillar: p }) => (p ? p.stem + p.branch : null));

test('아홉 기둥의 표시 순서가 맞고 원국 자료가 그대로 유지된다', () => {
  const report = compute(sample, at);
  const original = structuredClone(report.analysis);
  const model = overview(report, '순행');
  assert.deepEqual(pairs(model), [
    '신미',
    '기해',
    '정사',
    '계유',
    '경신',
    '병오',
    '경자',
    '정축',
    '무신',
  ]);
  assert.deepEqual(
    model.columns.map((c) => c.label),
    ['시주', '일주', '월주', '년주', '대운', '세운', '월운', '일진', '시운'],
  );
  const html = boardMarkup(report, model);
  assert.match(html, /출생 원국 네 기둥/);
  assert.match(html, /세운 천간 병화 정인/);
  assert.match(html, /세운 지지 오화 편인/);
  assert.match(html, /일진 천간 정화 편인/);
  assert.deepEqual(report.analysis, original);
});
test('모든 운의 천간·대표 지장간·나머지 지장간은 출생 일간을 기준으로 읽는다', () => {
  const model = overview(compute(sample, at));
  model.columns.forEach(({ pillar: p }, i) => {
    assert.equal(cellReading(model, i, 'stem').name, i === 1 ? '일간' : god('기', p.stem));
    assert.equal(cellReading(model, i, 'branch').name, god('기', p.hidden.at(-1)));
    p.hidden.forEach((s, k) => assert.equal(cellReading(model, i, 'hidden', k).name, god('기', s)));
  });
});
test('세운의 천간합·방합·투간 및 운끼리의 충이 실제 열과 연결된다', () => {
  const model = overview(compute(sample, at));
  for (const [kind, pair, indices] of [
    ['천간합', '병신', [0, 5]],
    ['방합', '사오미', [0, 2, 5]],
    ['충', '자오', [5, 6]],
  ]) {
    assert.deepEqual(model.links.find((l) => l.kind === kind && l.pair === pair).indices, indices);
  }
  assert.deepEqual(
    hiddenConnections(model, 5, 'stem').map((m) => m.index),
    [2, 5],
  );
  assert.ok(hiddenConnections(model, 2, 'hidden', 2).some((m) => m.index === 5 && m.kind === '투간'));
  assert.ok(
    hiddenConnections(model, 1, 'stem').some((m) => m.index === 5 && m.k === 1 && m.kind === '통근'),
  );
});
test('날짜·시간과 대운 방향을 바꿔도 원국 열은 고정되고 관계 지도와 일치한다', () => {
  const report = compute(sample, at);
  const original = pairs(overview(report, '순행'));
  const backward = pairs(overview(report, '역행'));
  assert.equal(backward[4], '갑인');
  assert.deepEqual(
    backward.slice(4),
    sourceLayers(report, '역행')
      .slice(1)
      .map((l) => l.items[0].pillar),
  );
  const nextHour = pairs(overview(compute(sample, '2026-12-29 17:30')));
  assert.deepEqual(original.slice(0, 8), nextHour.slice(0, 8));
  assert.notEqual(original[8], nextHour[8]);
  const nextDay = pairs(overview(compute(sample, '2026-12-30 15:30')));
  assert.deepEqual(original.slice(0, 7), nextDay.slice(0, 7));
  assert.notEqual(original[7], nextDay[7]);
});
test('시각 미상과 첫 대운 전에도 운의 자리 번호가 밀리지 않는다', () => {
  const r = compute({ ...sample, time: null }, at);
  const m = overview(r);
  assert.deepEqual(pairs(m), [null, '기해', '정사', '계유', null, '병오', '경자', '정축', '무신']);
  assert.ok(m.links.every((l) => !l.indices.includes(0) && !l.indices.includes(4)));
  assert.doesNotMatch(boardMarkup(r, m), /data-slot="[04]-|undefined|NaN/);
  const early = compute(sample, '1993-05-19 00:00');
  const first = overview(early);
  assert.equal(first.columns[4].pillar, null);
  assert.match(boardMarkup(early, first), /첫 대운은/);
});
