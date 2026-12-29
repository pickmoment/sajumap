import { toLunar } from './domain/lunar.js';
import { places } from './domain/time.js';
import { daylight } from './domain/korea.js';
import { directionSettings } from './domain/luck.js';

export const defaults = {
  calendar: '양력',
  date: '',
  time: null,
  place: '서울',
  solar: true,
  summer: false,
  gender: '',
  direction: '자동',
};
export const example = { ...defaults, date: '1993-05-18', time: '14:30', sample: true };
const key = 'sajumap.profiles.v1';

function normalize(p) {
  const alias = typeof p.alias === 'string' ? p.alias.trim() : '';
  if (!alias || alias.length > 30) throw Error('저장할 이름이나 별칭을 30자 이내로 입력하세요.');
  toLunar(p.date);
  if (p.time !== null && (typeof p.time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(p.time)))
    throw Error('출생 시각을 확인하세요.');
  if (!Object.hasOwn(places, p.place) || !['양력', '음력'].includes(p.calendar))
    throw Error('출생 정보의 지역과 달력을 확인하세요.');
  return {
    alias,
    calendar: p.calendar,
    date: p.date,
    time: p.time,
    place: p.place,
    solar: p.solar !== false,
    summer: p.summer === true && ['summer', 'fold'].includes(daylight(p.date, p.time)),
    ...directionSettings(p),
  };
}

// Explicit saves only. Failed reads/writes must never replace an existing list.
export function profileBook(getStorage = () => window.localStorage) {
  let state = { items: [], active: null };
  let error = '',
    snapshot = null;
  function refresh() {
    try {
      const raw = getStorage().getItem(key);
      const data = raw === null ? { items: [], active: null } : JSON.parse(raw);
      const seen = new Set();
      const items = data.items.map((p) => {
        if (typeof p.id !== 'string' || !p.id || seen.has(p.id)) throw Error();
        seen.add(p.id);
        return { ...normalize(p), id: p.id };
      });
      state = { items, active: seen.has(data.active) ? data.active : null };
      snapshot = raw;
      error = '';
    } catch {
      error =
        '저장 목록을 읽을 수 없어요. 브라우저 저장 권한과 데이터를 확인하세요. 저장 없이 적용할 수 있어요.';
    }
  }
  function commit(next) {
    if (error) throw Error(error);
    const raw = JSON.stringify(next);
    let storage;
    try {
      storage = getStorage();
      if (storage.getItem(key) !== snapshot) storage = null;
    } catch {
      throw Error('이 브라우저에서 저장소를 사용할 수 없어요.');
    }
    if (!storage) throw Error('다른 창에서 목록이 변경됐어요. 출생 정보를 닫았다가 다시 열어 주세요.');
    try {
      storage.setItem(key, raw);
    } catch {
      throw Error('목록을 저장하지 못했어요. 브라우저 저장 공간과 권한을 확인하세요.');
    }
    state = next;
    snapshot = raw;
  }
  function lookup(id) {
    const p = state.items.find((p) => p.id === id);
    if (!p) throw Error('목록에서 해당 출생 정보를 찾을 수 없어요.');
    return p;
  }
  refresh();
  return {
    refresh,
    get error() {
      return error;
    },
    get items() {
      return state.items;
    },
    get active() {
      return state.items.find((p) => p.id === state.active);
    },
    save(input, id = null, { activate = true } = {}) {
      const clean = normalize(input);
      if (id) lookup(id);
      const saved = {
        ...clean,
        id: id ?? crypto.randomUUID?.() ?? Date.now() + '-' + state.items.length,
      };
      commit({
        active: activate ? saved.id : state.active,
        items: [saved, ...state.items.filter((p) => p.id !== id)],
      });
      return saved;
    },
    select(id) {
      const p = lookup(id);
      if (state.active !== id) commit({ ...state, active: id });
      return p;
    },
    remove(id) {
      lookup(id);
      commit({
        items: state.items.filter((p) => p.id !== id),
        active: state.active === id ? null : state.active,
      });
    },
  };
}
