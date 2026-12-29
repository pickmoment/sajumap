import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../src/domain/myeong.js';
import { god, hiddenLevel, branches, stems, polarityOf } from '../src/domain/ganji.js';
import { compute } from '../src/domain/report.js';
import { table } from '../src/ui/overview.js';
import { overview, cellReading } from '../src/domain/overview.js';
const slots = [0, 1, 2, 3];
const natalModel = (pillars) => ({
  base: pillars[2],
  columns: ['시주', '일주', '월주', '년주'].map((label, i) => ({
    label,
    pillar: pillars[3 - i],
    empty: '시각 미상',
  })),
});

const natal = ['계유', '정사', '기해', '신미'];
const current = ['병오', '경자', '정축', '병오'];
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, '');

test('사주 표만 역순으로 표시하고 천간·지지·십성·지장간의 열을 맞춘다', () => {
  const { pillars } = analyze(natal, current);
  const snapshot = structuredClone(pillars);
  const html = table(natalModel(pillars), slots, '원국', true);
  assert.deepEqual(pillars, snapshot);
  assert.match(
    text(html),
    /시주일주월주년주천간辛신·금식신己기·토일간丁정·화편인癸계·수편재지지未미·토비견亥해·수정재巳사·화정인酉유·금식신여기丁정화편인戊무토겁재戊무토겁재庚경금상관중기乙을목편관甲갑목정관庚경금상관—정기己기토비견壬임수정재丙병화정인辛신금식신/,
  );
  assert.match(html, /birth-base" data-slot="1-stem"[^>]*>\s*<b>己/);
});
test('외부운의 세운부터 시운까지는 비교 시점의 네 기둥이며 십성은 출생 일간 기준이다', () => {
  for (const solar of [false, true])
    for (const time of [null, '14:30'])
      for (const at of ['2026-12-29 00:10', '2026-02-04 04:50', '2026-12-29 16:00']) {
        const r = compute(
          { date: '1993-05-18', time, place: '서울', direction: '양방향 비교', solar },
          at,
        );
        const m = overview(r);
        const html = table(m, [4, 5, 6, 7, 8], '외부운', true);
        const other = m.columns.slice(5);
        assert.deepEqual(
          other.map((c) => c.label),
          ['세운', '월운', '일진', '시운'],
        );
        assert.deepEqual(
          other.map((c) => c.pillar.stem + c.pillar.branch),
          r.now.pillars,
        );
        other.forEach(({ pillar }, j) => {
          assert.ok(html.includes('data-slot="' + (5 + j) + '-stem"'));
          assert.equal(pillar.god, god(r.birth.pillars[2][0], pillar.stem));
        });
        assert.doesNotMatch(html, /birth-gem|birth-base|undefined/);
      }
});
test('시각을 모르면 시주만 비우고 천간 신과 지지 신을 구분한다', () => {
  const { pillars } = analyze(['경신', '신사', '갑자'], current);
  const html = table(natalModel(pillars), slots, '원국', true);
  assert.match(text(html), /시주일주월주년주천간시각미상甲갑·목일간/);
  assert.match(text(html), /辛신·금/);
  assert.match(text(html), /申신·금/);
  assert.doesNotMatch(html, /data-slot="0-/);
});

test('지지 12개 모두 지장간 행과 원국 일간 기준 비교 십성이 맞는다', () => {
  for (const [j, b] of [...branches].entries()) {
    const { pillars } = analyze(['갑자', '경오', (j % 2 ? '정' : '병') + b, '기해'], current);
    const model = natalModel(pillars);
    model.base = { stem: '기' };
    const html = table(model, slots, '지장간', true);
    const p = pillars[2];
    const expected = '자묘유'.includes(b) ? ['여기', '정기'] : ['여기', '중기', '정기'];
    assert.deepEqual(
      p.hidden.map((_, i) => hiddenLevel(p, i)),
      expected,
    );
    p.hidden.forEach((s, i) => {
      const label = html.match(new RegExp(`data-slot="1-hidden-${i}"[^>]*aria-label="([^"]+)"`))[1];
      assert.ok(label.includes(expected[i] + ' ' + s));
      assert.ok(label.includes(god('기', s) + ' · '));
    });
  }
});
test('출생 사령과 미상 시각의 후보는 출생 표의 월지에만 표시한다', () => {
  for (const time of ['14:30', null]) {
    const report = compute(
      { date: '1993-05-18', time, place: '서울', direction: '양방향 비교', solar: false },
      '2026-12-29 12:00',
    );
    const { command } = report;
    const model = overview(report);
    const html = table(model, slots, '원국', true);
    const marked = [...html.matchAll(/data-slot="(\d)-hidden-(\d)"[^>]+(?:출생 사령|사령 후보)/g)];
    assert.deepEqual(
      marked.map((m) => [+m[1], +m[2]]),
      command.possible.map((p) => [2, command.phases.indexOf(p)]),
    );
    assert.ok(html.includes(time ? '출생 사령' : '사령 후보'));
    assert.doesNotMatch(table(model, [4, 5, 6, 7, 8], '외부운', true), /birth-gem/);
  }
});
test('천간과 지지는 각각 양부터 번갈아 표시하며 辛과 申을 구분한다', () => {
  assert.deepEqual(
    [...stems].filter((s) => polarityOf('stem', s) === '양'),
    [...'갑병무경임'],
  );
  assert.deepEqual(
    [...branches].filter((b) => polarityOf('branch', b) === '양'),
    [...'자인진오신술'],
  );
  assert.equal(polarityOf('stem', '신'), '음');
  assert.equal(polarityOf('branch', '신'), '양');
});
test('지지의 부호는 지지 자체의 음양을 따르고 십성은 정기를 기준으로 정한다', () => {
  const different = [];
  for (const [j, b] of [...branches].entries()) {
    const model = natalModel(
      analyze(['갑자', '경오', (j % 2 ? '정' : '병') + b, '기해'], current).pillars,
    );
    const reading = cellReading(model, 1, 'branch');
    const p = model.columns[1].pillar;
    assert.equal(reading.polarity, j % 2 ? '음' : '양');
    assert.equal(reading.name, god(model.base.stem, p.hidden.at(-1)));
    if (reading.polarity !== reading.link.other.polarity) different.push(b);
    const html = table(model, slots, '원국', true);
    assert.ok(
      html.includes(
        'data-slot="1-branch" data-polarity="' +
          reading.polarity +
          '" data-sign="' +
          (j % 2 ? '−' : '+') +
          '"',
      ),
    );
    assert.ok(
      html.includes(
        '지지 ' +
          b +
          '(' +
          reading.polarity +
          p.branchElement +
          ') · 십성은 정기 ' +
          p.hidden.at(-1) +
          '(' +
          reading.link.other.polarity +
          reading.link.other.element +
          ')',
      ),
    );
    p.hidden.forEach((s, k) => {
      assert.ok(
        html.includes('data-slot="1-hidden-' + k + '" data-polarity="' + polarityOf('stem', s) + '"'),
      );
    });
  }
  assert.deepEqual(different, [...'자사오해']);
});
