import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../src/domain/myeong.js';
import { structure } from '../src/domain/structure.js';
import { structureSummary } from '../src/ui/structure-summary.js';
import { stems, branches } from '../src/domain/ganji.js';

function summary(...pairs) {
  const analysis = analyze(pairs, pairs);
  return structureSummary(analysis.pillars, structure(analysis)).replace(/<[^>]+>/g, '');
}

test('종합 해석은 격국과 강약을 일상 예시로 연결하고 월지와 일지의 관계를 명시한다', () => {
  const text = summary('계유', '정사', '기해', '신미');
  assert.match(text, /기토 일간 · 균형권 · 정인격 후보/);
  assert.match(text, /월지 사\(정인\).*일지 해\(정재\).*사해충.*준비하기.*예산.*우선순위/);
  assert.match(text, /4점이라 용신 판단을 미뤄요/);
  assert.match(summary('신유', '임신', '정사', '경자'), /사신합·사신파/);
  assert.match(summary('기미', '정해', '정해', '신축'), /해해자형/);
  assert.match(summary('기미', '무진', '갑술', '신축'), /진술충.*실행 방법/);
});
test('투간한 중기로 잡은 격국과 정기로 구한 월지 십성을 구분한다', () => {
  const text = summary('경신', '기사', '갑자', '경오');
  assert.match(text, /편관격 후보/);
  assert.match(text, /중기 경이 천간에도/);
  assert.match(text, /월지 사\(식신\)/);
  assert.match(text, /수\(인성\)를 용신 후보/);
  assert.match(summary('임자', '정묘', '갑자', '경오'), /화\(식상\)를 용신 후보/);
});
test('시각 미상은 부분 해석만, 극단 점수는 용신 유보 근거만 제시한다', () => {
  const partial = summary('병인', '기해', '갑자');
  assert.match(partial, /원국 부분 해석.*갑목 일간/);
  assert.doesNotMatch(partial, /격 후보|점으로|점이라|용신 후보|신강 경향|신약 경향|균형권/);
  for (const text of [
    summary('갑자', '갑인', '갑자', '갑자'),
    summary('경신', '병오', '갑오', '경오'),
  ]) {
    assert.match(text, /용신을 정하기 어려워요/);
    assert.doesNotMatch(text, /용신 후보/);
  }
});
test('모든 일간과 월지·일지 조합에 해석 문구가 있다', () => {
  for (const s of stems)
    for (const m of branches)
      for (const d of branches) {
        if (stems.indexOf(s) % 2 !== branches.indexOf(d) % 2) continue;
        const month = stems[branches.indexOf(m) % 2] + m;
        const text = summary('계유', month, s + d, '신미');
        assert.doesNotMatch(text, /undefined|null|NaN/);
        assert.match(text, /일상에 빗대면/);
      }
});
