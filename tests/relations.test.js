import test from 'node:test';
import assert from 'node:assert/strict';
import { stems, stemLink, god } from '../src/domain/ganji.js';
import { analyze } from '../src/domain/myeong.js';
import { structure } from '../src/domain/structure.js';

test('십성 100쌍의 음양·방향·명칭이 실제 기준 일간과 일치한다', () => {
  for (const day of stems)
    for (const target of stems) {
      const link = stemLink(day, target);
      assert.equal(link.name, god(day, target));
      assert.equal(link.samePolarity, link.base.polarity === link.other.polarity);
      const inverse = stemLink(target, day);
      assert.equal(link.direction + inverse.direction, 0);
      assert.equal(link.label, inverse.label);
    }
});
test('갑목의 상생, 상극, 동일 오행은 생극 주체에서 상대를 향한다', () => {
  for (const [target, name, label, direction] of [
    ['을', '겁재', '같은 오행', 0],
    ['병', '식신', '목생화', 1],
    ['기', '정재', '목극토', 1],
    ['경', '편관', '금극목', -1],
    ['계', '정인', '수생목', -1],
  ]) {
    const link = stemLink('갑', target);
    assert.deepEqual([link.name, link.label, link.direction], [name, label, direction]);
  }
});
test('원국 합충 시각화는 같은 글자가 반복된 자리와 천간·지지를 구분한다', () => {
  const pairs = ['경신', '임자', '갑진', '무진'];
  const { links } = structure(analyze(pairs, pairs));
  assert.deepEqual(links.find((l) => l.kind === '삼합').indices, [0, 1, 2, 3]);
  assert.deepEqual(links.find((l) => l.kind === '자형').indices, [2, 3]);
  const three = ['병인', '기해', '갑자'];
  assert.deepEqual(
    structure(analyze(three, three)).links.map((l) => [l.field, l.kind, l.indices]),
    [
      ['branch', '육합', [0, 1]],
      ['branch', '파', [0, 1]],
      ['stem', '천간합', [1, 2]],
    ],
  );
});
