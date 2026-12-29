import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, example, profileBook } from '../src/profiles.js';
import { compute } from '../src/domain/report.js';
import { toLunar } from '../src/domain/lunar.js';
import { terms } from '../src/domain/calendar.js';
import { shift } from '../src/domain/time.js';

const person = { ...example, alias: '가족' };
test('성별은 자동 방향에만 반영하고 원국과 외부 시점은 유지한다', () => {
  const at = '2026-12-29 15:30';
  const data = (gender, direction = '자동') => compute({ ...person, gender, direction }, at);
  const man = data('남성'),
    woman = data('여성');
  assert.deepEqual(man.birth.pillars, woman.birth.pillars);
  assert.deepEqual(man.now.pillars, woman.now.pillars);
  assert.deepEqual(
    man.cycles.map((c) => c.direction),
    ['역행'],
  );
  assert.deepEqual(
    woman.cycles.map((c) => c.direction),
    ['순행'],
  );
  assert.deepEqual(data('').cycles, [woman.cycles[0], man.cycles[0]]);
  assert.equal(data('여성', '양방향 비교').cycles.length, 2);
  assert.deepEqual(data('여성', '역행').cycles, man.cycles);
  assert.deepEqual(compute({ ...person, gender: '남성', time: null }, at).cycles, []);
});
test('입춘 직전과 직후 성별 자동 방향은 실제 연주로 정한다', () => {
  const spring = terms(2026).find((t) => t.name === '입춘').at;
  const result = [shift(spring, -1), spring].map((stamp) => {
    const [date, time] = stamp.split(' ');
    return compute({ ...person, date, time, gender: '남성' }, '2026-12-29 12:00').cycles[0].direction;
  });
  assert.deepEqual(result, ['역행', '순행']);
});
test('기존 저장 목록의 성별 기준을 분리하고 수동 방향도 유지한다', () => {
  const db = memory();
  const items = ['남성', '여성', '순행', '역행', '양방향 비교'].map((direction, i) => ({
    ...person,
    gender: undefined,
    direction,
    id: String(i),
  }));
  db.setItem('', JSON.stringify({ items, active: '0' }));
  const book = profileBook(() => db);
  assert.deepEqual(
    book.items.map((p) => [p.gender, p.direction]),
    [
      ['남성', '자동'],
      ['여성', '자동'],
      ['', '순행'],
      ['', '역행'],
      ['', '양방향 비교'],
    ],
  );
  book.save({ ...book.active, gender: '여성' }, book.active.id);
  const restored = profileBook(() => db).active;
  assert.equal(restored.gender, '여성');
  assert.equal(restored.direction, '자동');
});
function memory() {
  let raw = null;
  return {
    getItem: () => raw,
    setItem: (k, v) => {
      raw = v;
    },
  };
}
test('진태양시는 새 항목에 기본 적용하고 표준시로 저장한 값은 유지한다', () => {
  const storage = memory();
  const open = () => profileBook(() => storage);
  const book = open();
  assert.equal(example.solar, true);
  assert.equal(defaults.solar, true);
  const a = book.save(person);
  const b = book.save({ ...person, solar: false, calendar: '음력', time: null });
  assert.notEqual(a.id, b.id);
  assert.equal(open().items.length, 2);
  assert.equal(open().active.solar, false);
  assert.equal(open().active.time, null);
  assert.equal(open().active.calendar, '음력');
  assert.equal(toLunar(open().active.date).leap, true);
  assert.equal(book.select(a.id).id, a.id);
  assert.equal(open().active.solar, true);
  assert.equal(open().active.sample, undefined);
});
test('두 사람 비교에서 새 항목을 저장해도 개인 화면의 선택과 복원 값은 유지한다', () => {
  const db = memory();
  const open = () => profileBook(() => db);
  const book = open();
  const a = book.save(person, null, { activate: false });
  assert.equal(open().active, undefined);
  book.select(a.id);
  const b = book.save({ ...person, alias: '비교 상대' }, null, { activate: false });
  assert.deepEqual(open().items, [b, a]);
  assert.equal(open().active.id, a.id);
});
test('수정과 삭제는 같은 별칭도 개별 관리하며 활성 정보만 초기화한다', () => {
  const db = memory();
  const book = profileBook(() => db);
  const a = book.save(person),
    b = book.save(person);
  book.save({ ...person, alias: '본인', place: '부산', direction: '남성' }, a.id);
  assert.equal(book.items.length, 2);
  book.remove(b.id);
  assert.equal(book.active.alias, '본인');
  assert.equal(book.active.place, '부산');
  const r = compute(book.active, '2026-12-29 15:30');
  assert.equal(r.cycles.length, 1);
  assert.equal(r.cycles[0].direction, '역행');
  book.remove(a.id);
  assert.equal(profileBook(() => db).active, undefined);
  assert.equal(book.items.length, 0);
});
test('정사월에서 순행과 역행은 각각 다음·이전 간지에서 시작한다', () => {
  const r = compute(person, '2026-12-29 15:30');
  assert.equal(r.birth.pillars[1], '정사');
  assert.deepEqual(
    r.cycles.map((c) => c.periods.slice(0, 3).map((p) => p.pillar)),
    [
      ['무오', '기미', '경신'],
      ['병진', '을묘', '갑인'],
    ],
  );
  assert.equal(r.cycles[0].boundary, r.birth.nextMonth.at);
  assert.equal(r.cycles[1].boundary, r.birth.monthStart.at);
});
test('저장 오류·중복 탭·잘못된 입력은 기존 목록을 바꾸지 않는다', () => {
  const storage = memory();
  const a = profileBook(() => storage),
    b = profileBook(() => storage);
  for (const props of [{ alias: ' ' }, { time: '25:00' }, { date: '2026-02-30' }, { place: '없음' }])
    assert.throws(() => a.save({ ...person, ...props }));
  assert.equal(a.items.length, 0);
  const first = a.save(person);
  assert.throws(() => b.save(person), /다른 창/);
  storage.setItem = () => {
    throw Error('quota');
  };
  assert.throws(() => a.remove(first.id), /저장하지 못했어요/);
  assert.equal(a.active.id, first.id);
  const bad = profileBook(() => ({ getItem: () => '{broken' }));
  assert.match(bad.error, /읽을 수 없어요/);
  assert.throws(() => bad.save(person));
  assert.equal(
    profileBook(() => {
      throw Error('disabled');
    }).active,
    undefined,
  );
});
