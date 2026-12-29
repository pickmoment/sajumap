import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../src/domain/myeong.js';
const natal = Object.freeze(['병오', '경자', '정축', '병오']);
const day = (pair) => ['갑자', '병인', pair, '갑자'];

test('원국 표면 여덟 글자, 정화 기준 십성, 기둥별 중복 충과 합', () => {
  const result = analyze(natal, day('무자'));
  assert.deepEqual(result.counts, { 목: 0, 화: 5, 토: 1, 금: 1, 수: 1 });
  assert.deepEqual(result.pillars[0], {
    stem: '병',
    branch: '오',
    stemElement: '화',
    branchElement: '화',
    god: '겁재',
    hidden: ['병', '기', '정'],
  });
  assert.deepEqual(
    result.pillars.map((p) => p.god),
    ['겁재', '정재', '일간', '겁재'],
  );
  assert.equal(result.dailyGod, '상관');
  assert.deepEqual(result.links, [
    { index: 0, kind: '충', label: '자오충' },
    { index: 2, kind: '육합', label: '자축합' },
    { index: 3, kind: '충', label: '자오충' },
  ]);
});

test('갑목 기준 열 천간의 십성 순서', () => {
  const pairs = ['갑자', '을축', '병인', '정묘', '무진', '기사', '경오', '신미', '임신', '계유'];
  assert.deepEqual(
    pairs.map((pair) => analyze(day('갑자'), day(pair)).dailyGod),
    ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'],
  );
});

test('모든 지지 쌍의 방향 대칭, 중복 관계와 해', () => {
  const pairs = [
    '갑자',
    '을축',
    '병인',
    '정묘',
    '무진',
    '기사',
    '경오',
    '신미',
    '임신',
    '계유',
    '갑술',
    '을해',
  ];
  const labels = (a, b) =>
    analyze(day(a), day(b))
      .links.filter((l) => l.index === 2)
      .map((l) => l.label);
  for (const a of pairs) {
    let total = 0;
    for (const b of pairs) {
      const links = labels(a, b);
      assert.deepEqual(links, labels(b, a));
      total += links.length;
    }
    assert.equal(total, 4);
  }
  assert.deepEqual(labels('을해', '병인'), ['인해합', '인해파']);
  assert.deepEqual(labels('기사', '임신'), ['사신합', '사신파']);
  assert.deepEqual(labels('신미', '갑자'), ['자미해']);
  assert.deepEqual(labels('갑자', '갑자'), []);
});

test('누락, 음양이 맞지 않는 간지, 미지원 표기 거부', () => {
  assert.throws(() => analyze([], natal), TypeError);
  for (const invalid of [day('갑축'), day('甲子'), day('미상'), Array(4)]) {
    assert.throws(() => analyze(natal, invalid), RangeError);
  }
});

test('호출별 지장간 분리', () => {
  const read = () => analyze(natal, natal).pillars[1].hidden;
  read().pop();
  assert.equal(read().join(''), '임계');
});
