import test from 'node:test';
import assert from 'node:assert/strict';
import { stems, stemLink } from '../src/domain/ganji.js';
import { branchRules } from '../src/domain/structure.js';
import { godGuide, godTip, relationGuide, relationTip } from '../src/ui/meaning.js';
import { overview, hiddenConnections } from '../src/domain/overview.js';
import { example } from '../src/profiles.js';
import { compute } from '../src/domain/report.js';
import { explanation } from '../src/ui/overview.js';

test('십성 열 가지의 뜻과 일간 기준의 생극 방향을 안내한다', () => {
  const names = new Set();
  for (const a of stems)
    for (const b of stems) {
      const link = stemLink(a, b);
      const guide = godGuide(link);
      names.add(link.name);
      assert.ok(guide.reason.includes(link.name));
      assert.ok(godTip(link).includes(guide.meaning));
      assert.ok(guide.meaning && guide.keywords);
      assert.doesNotMatch(godTip(link), /undefined|NaN/);
    }
  assert.equal(names.size, 10);
  assert.match(godTip(stemLink('기', '병')), /병화가 일간 기토를 돕고/);
  assert.match(godTip(stemLink('병', '기')), /일간 병화가 기토를 돕고/);
  assert.match(godTip(stemLink('기', '기'), true), /일간.*기토/);
});
test('천간합과 지지 관계는 조합별 원리와 의미를 안내한다', () => {
  const links = [
    ...branchRules,
    ...['갑기', '을경', '병신', '정임', '무계'].map((pair) => ({ kind: '천간합', pair })),
  ];
  for (const l of links) {
    const g = relationGuide(l);
    assert.ok(g.meaning && g.reason);
    assert.doesNotMatch(relationTip(l), /undefined|NaN/);
    if (['육합', '충', '해', '파'].includes(l.kind))
      assert.deepEqual(relationGuide({ kind: l.kind, label: l.pair + l.kind }), g);
  }
  assert.match(relationTip({ pair: '사유축', kind: '삼합' }), /금 기운/);
  assert.match(relationTip({ pair: '사오미', kind: '방합' }), /여름의 화/);
  assert.match(relationTip({ pair: '자미', kind: '해' }), /자·축.*축·미/);
});
test('통합표의 모든 글자와 관계 버튼은 해당 글자와 선택한 관계만 설명한다', () => {
  const m = overview(compute(example, '2026-12-29 16:00'));
  for (const [index, { pillar }] of m.columns.entries()) {
    const selections = [
      { index, field: 'stem' },
      { index, field: 'branch' },
      ...pillar.hidden.map((_, k) => ({ index, field: 'hidden', k })),
    ];
    for (const selection of selections) {
      const links = m.links.filter((r) => r.field === selection.field && r.indices.includes(index));
      const matches = hiddenConnections(m, index, selection.field, selection.k);
      const all = [...links, ...matches];
      for (let j = 0; j < Math.max(1, all.length); j++) {
        const html = explanation(m, selection, links, matches, j);
        assert.doesNotMatch(html, /undefined|NaN/);
        assert.equal((html.match(/aria-pressed="true"/g) || []).length, all.length ? 1 : 0);
        if (all.length) assert.ok(html.split('class="board-guide')[1].includes(all[j].kind));
      }
    }
  }
});
