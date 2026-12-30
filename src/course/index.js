import { basics } from './basics.js';
import { roles } from './roles.js';
import { application } from './application.js';
import { cycles } from './cycles.js';

export const lessons = [...basics, ...roles, ...cycles, ...application];
export const parts = [
  ['자연과 시간의 원리', 1, 6],
  ['사주팔자의 구조와 계산', 7, 12],
  ['일간과 십성', 13, 19],
  ['원국 종합 해석', 20, 30],
  ['대운과 외부운', 31, 35],
  ['현대인의 삶과 명리', 36, 39],
].map(([title, start, end], index) => ({
  number: index + 1,
  title,
  units: lessons.slice(start - 1, end),
}));

export const routes = {
  overview: ['통합표', 1, 4, 7, 8, 13, 14, 15, 16, 17, 18, 19, 25, 27, 31, 33, 34, 35],
  map: ['태양 지도', 2, 3, 10, 11],
  elementGuide: ['오행 원리', 5, 6],
  calendar: ['대운과 달력', 9, 32],
  monthCommand: ['월지·사령', 12, 20],
  structure: ['원국 구조', 21, 22, 23, 28, 29, 30, 36, 37],
  network: ['관계 지도', 24, 26],
  compare: ['두 사람 비교', 38],
  prompt: ['AI 질문', 39],
};
export function routeFor(id) {
  return Object.keys(routes).find((k) => routes[k].includes(id));
}

const entries = new Map();
for (const lesson of lessons) {
  for (const [word, definition] of lesson.terms) {
    if (!entries.has(word)) entries.set(word, { word, definition, ids: [] });
    entries.get(word).ids.push(lesson.id);
  }
}
export const glossary = [...entries.values()].sort((a, b) => a.word.localeCompare(b.word, 'ko'));
export function searchTerms(query) {
  const normalize = (text) => text.toLowerCase().replace(/\s/g, '');
  const target = normalize(query);
  return glossary
    .filter((t) => normalize(t.word + ' ' + t.definition).includes(target))
    .sort(
      (a, b) => Number(normalize(b.word).includes(target)) - Number(normalize(a.word).includes(target)),
    );
}

// Learning progress belongs to this browser, independent of the birth profile.
const key = 'sajumap.study.v2';
export function studyRecord(getStorage = () => window.localStorage) {
  const answers = new Map();
  let current = 1,
    local = true;
  const validId = (id) => Number.isInteger(id) && lessons[id - 1]?.id === id;
  function accept(id, q, choice) {
    if (
      !validId(id) ||
      !Number.isInteger(q) ||
      !Number.isInteger(choice) ||
      !lessons[id - 1].quiz[q]?.options[choice]
    )
      return false;
    if (!answers.has(id)) answers.set(id, []);
    answers.get(id)[q] = choice;
    return true;
  }
  try {
    const storage = getStorage();
    const raw = storage.getItem(key);
    const data = JSON.parse(raw ?? storage.getItem('sajumap.study.v1'));
    // v1 ended at lesson 36. Only the original lessons after 24 moved.
    const restore = (id) => {
      if (raw != null || id <= 24) return id;
      return id <= 36 ? id + 3 : null;
    };
    const last = restore(data?.current);
    if (validId(last)) current = last;
    for (const [id, list] of Object.entries(data?.answers ?? {}))
      if (Array.isArray(list)) list.forEach((choice, q) => accept(restore(+id), q, choice));
  } catch {
    local = false;
  }
  function persist() {
    if (!local) return;
    try {
      getStorage().setItem(key, JSON.stringify({ current, answers: Object.fromEntries(answers) }));
    } catch {
      local = false;
    }
  }
  function done(id) {
    return validId(id) && lessons[id - 1].quiz.every((item, i) => answers.get(id)?.[i] === item.answer);
  }
  return {
    get current() {
      return current;
    },
    get local() {
      return local;
    },
    get count() {
      return lessons.filter((l) => done(l.id)).length;
    },
    read(id) {
      if (validId(id)) {
        current = id;
        persist();
      }
    },
    answer(q, choice) {
      if (accept(current, q, choice)) persist();
    },
    choice(q) {
      return answers.get(current)?.[q];
    },
    retry() {
      answers.delete(current);
      persist();
    },
    done,
  };
}
