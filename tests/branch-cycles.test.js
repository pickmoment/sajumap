import test from 'node:test';
import assert from 'node:assert/strict';
import { branches, stems } from '../src/domain/ganji.js';
import { branchCycles } from '../src/domain/branch-cycles.js';
import { compute } from '../src/domain/report.js';
import { overview } from '../src/domain/overview.js';
import { personChart } from '../src/domain/compare.js';
import { boardMarkup, table } from '../src/ui/overview.js';
import { branchCircle } from '../src/ui/branch-circle.js';
import { example } from '../src/profiles.js';

const at = '2026-12-29 15:30';
test('일간별 장생부터 양까지 양간은 순행하고 음간은 역행한다', () => {
  const order = [
    '해자축인묘진사오미신유술',
    '오사진묘인축자해술유신미',
    '인묘진사오미신유술해자축',
    '유신미오사진묘인축자해술',
    '인묘진사오미신유술해자축',
    '유신미오사진묘인축자해술',
    '사오미신유술해자축인묘진',
    '자해술유신미오사진묘인축',
    '신유술해자축인묘진사오미',
    '묘인축자해술유신미오사진',
  ];
  for (const [i, stem] of [...stems].entries()) {
    const stages = [...order[i]].map((b) => branchCycles(stem, '자', b).stage);
    assert.equal(stages.join(' '), '장생 목욕 관대 건록 제왕 쇠 병 사 묘 절 태 양', stem);
  }
});

test('연지의 삼합마다 겁살부터 화개살까지 열두 지지가 한 번씩 배정된다', () => {
  for (const [group, order] of Object.entries({
    신자진: '사오미신유술해자축인묘진',
    해묘미: '신유술해자축인묘진사오미',
    인오술: '해자축인묘진사오미신유술',
    사유축: '인묘진사오미신유술해자축',
  })) {
    for (const year of group) {
      const stars = [...order].map((b) => branchCycles('갑', year, b).star);
      assert.equal(
        stars.join(' '),
        '겁살 재살 천살 지살 년살 월살 망신살 장성살 반안살 역마살 육해살 화개살',
        year,
      );
    }
  }
});

test('통합표의 원국과 외부운은 출생 기준을 공유하고 비어 있는 시주와 대운은 건너뛴다', () => {
  for (const time of ['14:30', null]) {
    const report = compute({ ...example, date: '1993-05-18', time, solar: false }, at);
    const html = boardMarkup(report, overview(report));
    assert.match(html, /일주 지지 해 · 12운성 태/);
    assert.match(html, /일주 지지 해 · 12신살 역마살/);
    assert.match(html, /세운 지지 오 · 12운성 건록/);
    assert.match(html, /세운 지지 오 · 12신살 년살/);
    assert.equal((html.match(/aria-label="[^"]+ · 12운성 /g) || []).length, time ? 9 : 7);
    assert.equal((html.match(/aria-label="[^"]+ · 12신살 /g) || []).length, time ? 9 : 7);
    assert.doesNotMatch(html, /undefined|NaN/);
  }
});

test('두 사람 비교와 관계 지도는 각자의 일간과 연지를 사용하고 관계 원리에서는 숨긴다', () => {
  for (const date of ['1993-05-18', '1988-10-25']) {
    const profile = { ...example, date };
    const report = compute(profile, at);
    const chart = personChart(profile);
    const html = table(chart, [0, 1, 2, 3], '비교', false);
    const year = chart.columns[3].pillar.branch;
    assert.ok(html.includes('출생 일간 ' + chart.base.stem));
    assert.ok(html.includes('출생 연지 ' + year));
    for (const key of ['stage', 'star']) {
      const circle = branchCircle(report, [], [], '', '', false, key);
      const expected = [...branches].map((b) => branchCycles(chart.base.stem, year, b)[key]);
      assert.deepEqual(
        [...circle.matchAll(/<small>(.*?)<\/small>/g)].map((m) => m[1]),
        expected,
      );
      assert.doesNotMatch(circle, /undefined|NaN/);
      assert.doesNotMatch(branchCircle(report, [], [], '', '', true, key), /12운성|12신살/);
    }
  }
});
