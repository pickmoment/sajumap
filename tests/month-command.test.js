import test from 'node:test';
import assert from 'node:assert/strict';
import { compute } from '../src/domain/report.js';
import { shift } from '../src/domain/time.js';
import { commandSummary } from '../src/domain/month-command.js';
import { terms } from '../src/domain/calendar.js';
import { god } from '../src/domain/ganji.js';

function read(date, time = '12:00', extra = {}, choice = 0, compare = '2026-12-29 12:00') {
  return compute(
    { date, time, place: '서울', direction: '양방향 비교', solar: false, ...extra },
    compare,
    choice,
  );
}
test('인월은 실제 절입 사이의 시간을 7·7·16 비율로 나누고, 출생 일간으로 십성을 배정한다', () => {
  const { command, birth } = read('2026-02-14');
  assert.equal(command.branch, '인');
  assert.deepEqual(
    command.phases.map((p) => [p.name, p.weight, p.link.other.stem]),
    [
      ['여기', 7, '무'],
      ['중기', 7, '병'],
      ['정기', 16, '갑'],
    ],
  );
  assert.equal(command.possible.length, 1);
  assert.equal(command.possible[0].link.name, god(birth.pillars[2][0], '병'));
  assert.equal(command.possible[0].name, '중기');
  assert.equal(command.phases[1].start, Math.round((command.duration * 7) / 30));
  assert.equal(command.phases[2].start, Math.round((command.duration * 14) / 30));
  assert.equal(command.phases.at(-1).to, birth.nextMonth.at);
});
test('열두 월지의 배분 총합과 지장간을 점검하고 각 경계 1분 전과 전환 시각을 비교한다', () => {
  const seen = new Set();
  for (const term of terms(2026).filter((t) => t.angle % 30)) {
    const data = read(...term.at.split(' '));
    const { branch, phases, earliest, possible } = data.command;
    seen.add(branch);
    assert.equal(earliest, 0);
    assert.equal(possible[0].name, '여기');
    assert.equal(
      phases.reduce((sum, p) => sum + p.weight, 0),
      30,
    );
    assert.deepEqual(
      phases.map((p) => p.link.other.stem),
      data.analysis.pillars[1].hidden,
    );
    assert.equal(phases.length, '자묘유'.includes(branch) ? 2 : 3);
    for (const [i, p] of phases.entries()) {
      assert.equal(read(...p.from.split(' ')).command.possible[0].name, p.name);
      assert.equal(read(...shift(p.to, -1).split(' ')).command.possible[0].name, p.name);
      if (i) assert.equal(phases[i - 1].end, p.start);
    }
  }
  assert.equal(seen.size, 12);
});
test('시각 미상은 해당 범위에 겹치는 사령만 후보로 남긴다', () => {
  const { command } = read('2026-02-11', null);
  assert.deepEqual(
    command.possible.map((p) => p.name),
    ['여기', '중기'],
  );
  const labels = commandSummary(command, true);
  assert.match(labels, /후보.*여기.*또는 중기/);
  assert.doesNotMatch(labels, /2026|03:37/);
  assert.equal(read('2026-02-04', null).command.branch, '축');
  assert.equal(read('2026-02-04', null, {}, 1).command.branch, '인');
});
test('서머타임 환산과 비교일 이동은 같은 출생 순간의 사령을 보존한다', () => {
  const a = read('1988-07-15', '11:30', { summer: true });
  const b = read('1988-07-15', '10:30', {}, 0, '2025-01-01 02:00');
  assert.deepEqual(a.command, b.command);
  for (const date of ['1900-01-01', '1954-03-21', '1961-08-10', '2035-12-31']) {
    const { command } = read(date);
    assert.equal(command.possible.length, 1);
  }
});
test('예시 원국의 정기 십성과 사령 십성은 서로 별도로 유지한다', () => {
  const r = read('1993-05-18', '14:30');
  assert.equal(r.command.possible[0].link.name, '상관');
  assert.equal(r.command.phases.at(-1).link.name, '정인');
  assert.equal(r.analysis.pillars[1].hidden.at(-1), '병');
});
