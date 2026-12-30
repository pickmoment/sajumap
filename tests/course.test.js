import test from 'node:test';
import assert from 'node:assert/strict';
import {
  lessons,
  parts,
  routes,
  routeFor,
  studyRecord,
  searchTerms,
  glossary,
} from '../src/course/index.js';
import { lessonMarkup, dictionary } from '../src/ui/course.js';
import { boardSteps } from '../src/ui/course-board.js';
import { overview } from '../src/domain/overview.js';
import { compute } from '../src/domain/report.js';
import { example } from '../src/profiles.js';
import { table } from '../src/ui/overview.js';
import { cycleSteps } from '../src/ui/course-lab.js';
import { stages, stars } from '../src/domain/branch-cycles.js';

test('6부 39강의 본문, 사례, 사전, 실습 경로, 확인 문제 78개', () => {
  assert.deepEqual(
    parts.map((p) => p.units.length),
    [6, 6, 7, 11, 5, 4],
  );
  assert.deepEqual(
    parts.flatMap((p) => p.units),
    lessons,
  );
  assert.equal(new Set(lessons.map((l) => l.title)).size, 39);
  lessons.forEach((l, i) => {
    assert.equal(l.id, i + 1);
    assert.equal(Object.values(routes).filter((ids) => ids.includes(l.id)).length, 1);
    assert.ok(l.sections.length >= 3 && l.terms.length >= 3);
    for (const [title, p] of l.sections) assert.ok(title && p.length >= 65);
    assert.equal(l.quiz.length, 2);
    for (const item of l.quiz) {
      assert.equal(new Set(item.options).size, 3);
      assert.ok(item.q && item.options[item.answer] && item.why);
    }
    const html = lessonMarkup(l);
    for (const required of [
      l.title,
      l.question,
      l.practice,
      l.example,
      l.takeaway,
      routes[routeFor(l.id)][0],
    ])
      assert.ok(required && html.includes(required));
    assert.doesNotMatch(html, /undefined|NaN|null/);
  });
});

test('사전은 같은 용어가 여러 강의에 나올 때 강의를 함께 안내하고 두 중기를 구분한다', () => {
  assert.ok(glossary.length > 100);
  assert.ok(searchTerms('통 근')[0].ids.includes(21));
  const matches = searchTerms('중기').map((entry) => entry.word);
  assert.ok(matches.includes('중기(절기)') && matches.includes('중기(지장간)'));
  assert.match(dictionary('통근'), /data-lesson="21"/);
  assert.doesNotMatch(dictionary('<mark>'), /<mark>/);
  assert.ok(
    glossary.every(
      (t) =>
        t.definition && t.ids.every((id) => lessons[id - 1].terms.some(([name]) => name === t.word)),
    ),
  );
});

test('정답 두 개로 완료, 오답 재시도, 브라우저 재시작과 해당 강의만 다시 풀기', () => {
  let raw = null;
  const storage = () => ({
    getItem: () => raw,
    setItem: (_, value) => {
      raw = value;
    },
  });
  const r = studyRecord(storage);
  for (const l of lessons) {
    r.read(l.id);
    r.answer(0, (l.quiz[0].answer + 1) % 3);
    r.answer(1, l.quiz[1].answer);
    assert.equal(r.done(l.id), false);
    r.answer(0, l.quiz[0].answer);
    assert.equal(r.count, l.id);
  }
  assert.deepEqual(Object.keys(JSON.parse(raw)).sort(), ['answers', 'current']);
  const restored = studyRecord(storage);
  assert.equal(restored.current, 39);
  assert.equal(restored.count, 39);
  restored.retry();
  assert.equal(restored.count, 38);
  assert.equal(studyRecord(storage).choice(0), undefined);
});

test('손상된 진도 또는 차단된 저장소에서도 학습 가능', () => {
  for (const access of [
    () => {
      throw Error('blocked');
    },
    () => ({ getItem: () => '{bad' }),
  ]) {
    const r = studyRecord(access);
    assert.equal(r.local, false);
    r.read(24);
    r.read(45);
    r.answer(10, 11);
    assert.equal(r.current, 24);
    lessons[23].quiz.forEach((item, i) => r.answer(i, item.answer));
    assert.equal(r.count, 1);
  }
});

test('실습표의 강조 대상과 연결선은 선택한 원국과 외부운의 실제 위치만 가리킨다', () => {
  for (const p of [
    example,
    { ...example, time: null },
    { ...example, date: '1900-01-01', time: '00:10' },
    { ...example, date: '2035-12-31' },
  ]) {
    const report = compute(p, '2026-12-29 16:00');
    const model = overview(report);
    for (const { id } of lessons) {
      if ([2, 3, 5, 6, 9, 11, 12, 20, 25, 26, 27, 28, 32, 38].includes(id)) continue;
      const steps = boardSteps(id, report, model);
      assert.ok(steps.length);
      for (const step of steps) {
        assert.doesNotMatch(step.label + step.text, /undefined|null|NaN/);
        const indices = [0, 1, 2, 3];
        if (step.external !== null) indices.push(step.external);
        const html = table(model, indices, '실습표', true);
        for (const slot of step.slots)
          assert.ok(html.includes('data-slot="' + slot + '"'), id + '강 ' + slot);
        if (step.wire) assert.ok(step.slots.length >= 2);
      }
    }
    if (!p.time) {
      assert.equal(boardSteps(29, report, model).length, 1);
      assert.ok(!boardSteps(35, report, model).some((s) => s.external === 4));
    }
  }
});
test('기존 학습 기록은 24강까지 유지하고 25~36강은 새 번호로 한 번만 옮긴다', () => {
  const answers = Object.fromEntries(
    lessons
      .filter((l) => l.id < 25 || l.id > 27)
      .map((l) => [l.id > 27 ? l.id - 3 : l.id, l.quiz.map((item) => item.answer)]),
  );
  const original = JSON.stringify({ current: 25, answers });
  const data = new Map([['sajumap.study.v1', original]]);
  const storage = () => ({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) });
  const r = studyRecord(storage);
  assert.equal(r.current, 28);
  assert.equal(r.count, 36);
  for (const { id } of lessons) assert.equal(r.done(id), id < 25 || id > 27);
  r.read(26);
  r.answer(0, 0);
  const restored = studyRecord(storage);
  assert.equal(restored.current, 26);
  assert.equal(restored.choice(0), 0);
  assert.ok(restored.done(39));
  assert.equal(data.get('sajumap.study.v1'), original);
});
test('25~27강의 사전, 실습 이동, 39강의 원국 보고서가 연결된다', () => {
  for (const [id, title, route, terms] of [
    [25, '12운성', 'overview', stages],
    [26, '12신살', 'network', [...stars, '도화살']],
    [27, '주요 신살과 귀인', 'overview', ['천을귀인', '문창귀인', '괴강살', '백호살']],
  ]) {
    assert.ok(lessons[id - 1].title.includes(title));
    assert.equal(routeFor(id), route);
    for (const word of terms)
      assert.ok(searchTerms(word).some((t) => t.word === word && t.ids.includes(id)));
  }
  assert.doesNotMatch(lessonMarkup(lessons[35]), /studyReview/);
  assert.match(lessonMarkup(lessons[38]), /studyReview/);
});
test('강좌 실습은 출생 기준 순서대로 열두 지지를 보여주고 원국과 운의 중복을 보존한다', () => {
  for (const time of ['14:30', null]) {
    const r = compute({ ...example, date: '1993-05-18', time, solar: false }, '2026-12-29 15:30');
    const stagesLab = cycleSteps(r, 'stage');
    const starsLab = cycleSteps(r, 'star');
    assert.equal(stagesLab.map((s) => s.branch).join(''), '유신미오사진묘인축자해술');
    assert.equal(starsLab.map((s) => s.branch).join(''), '사오미신유술해자축인묘진');
    assert.ok(starsLab[6].positions.includes('일지'));
    for (const steps of [stagesLab, starsLab]) {
      const all = steps.flatMap((step) => step.positions);
      assert.equal(all.length, time ? 9 : 7);
      assert.equal(all.includes('시지'), !!time);
      assert.equal(all.includes('대운'), !!time);
      if (time) assert.deepEqual(steps.find((s) => s.branch === '신').positions, ['대운', '시운']);
    }
  }
});
test('예시 원국에서 통근·투간과 사해충을 실제 지장간과 지지에 연결한다', () => {
  const r = compute(example, '2026-12-29 16:00'),
    m = overview(r);
  const positions = boardSteps(21, r, m);
  assert.equal(positions.length, r.structure.roots.length + r.structure.exposed.length);
  assert.equal(new Set(positions.map((s) => s.label)).size, positions.length);
  assert.deepEqual(boardSteps(24, r, m)[0].slots, ['2-branch', '1-branch']);
  assert.match(boardSteps(24, r, m)[0].label, /사해 충/);
});
