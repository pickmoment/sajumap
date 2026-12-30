import { lessons, parts, searchTerms, routeFor, routes, studyRecord } from '../course/index.js';
import { tip } from './help.js';
import { mountLab } from './course-lab.js';
import { draw } from './overview.js';
import { $ } from './dom.js';

function partOf(id) {
  return parts.find((p) => p.units.some((unit) => unit.id === id));
}
const two = (n) => String(n).padStart(2, '0');
function lessonButton(unit, record) {
  const active = unit.id === record.current;
  const done = record.done(unit.id);
  return `<button data-lesson="${unit.id}" ${active ? 'aria-current="step"' : ''}><span>${two(unit.id)}</span>${unit.title}${done ? '<b aria-label="완료">✓</b>' : ''}</button>`;
}

function outline(record, opened) {
  return parts
    .map((p) => {
      const complete = p.units.filter((l) => record.done(l.id)).length;
      return `<div class="course-chapter"><button aria-expanded="${opened === p.number}" data-part="${p.number}"><span>${p.number}부</span> ${p.title} <small>${complete}/${p.units.length}</small></button>
    <div ${opened === p.number ? '' : 'hidden'}>${p.units.map((l) => lessonButton(l, record)).join('')}</div></div>`;
    })
    .join('');
}

export function dictionary(query) {
  const results = searchTerms(query);
  return (
    `<small role="status">${results.length ? '용어 ' + results.length + '개' : '일치하는 용어가 없어요. 다른 단어로 찾아보세요.'}</small>` +
    results
      .map(
        (t) =>
          `<div><b>${t.word}</b><p>${t.definition}</p>${t.ids.map((i) => `<button class="link" data-lesson="${i}" aria-label="${i}강 ${lessons[i - 1].title}">${i}강 ↗</button>`).join('')}</div>`,
      )
      .join('')
  );
}

function quiz(unit, record) {
  return unit.quiz
    .map(({ q, options, answer, why }, i) => {
      const selected = record.choice(i),
        correct = selected === answer;
      return `<fieldset><legend><b>${i + 1}.</b> ${q}</legend>
      ${options.map((opt, k) => `<button data-quiz="${i}" data-option="${k}" aria-pressed="${selected === k}" ${correct ? 'aria-disabled="true"' : ''} class="${selected === k ? (correct ? 'right' : 'wrong') : ''}"><span>${['①', '②', '③'][k]}</span>${opt}</button>`).join('')}
      ${selected !== undefined ? `<p class="${correct ? 'right' : 'wrong'}"><b>${correct ? '정답이에요.' : '다시 선택해 보세요.'}</b> ${why}</p>` : ''}
    </fieldset>`;
    })
    .join('');
}

export function lessonMarkup(unit) {
  const { id, title, question, sections, example, practice, takeaway, terms } = unit;
  const part = partOf(id);
  const target = routeFor(id);
  const final = id === lessons.length;
  const explanation = ([heading, text]) => `<h3>${heading}</h3><p>${text}</p>`;
  return `<div class="row lesson-meta"><span>${part.number}부　${part.title}</span><span>${two(id)} / ${lessons.length}강</span></div>
    <h2 id="lessonName" tabindex="-1">${title}</h2>
    <p class="lesson-question">${question}</p>
    <div class="lesson-terms">${terms.map(([word, meaning]) => `<button class="term-help" ${tip(word + '\n' + meaning)}>${word}</button>`).join('')}</div>
    ${explanation(sections[0])}
    <div id="courseLab"></div>
    ${sections.slice(1).map(explanation).join('')}
    <div class="lesson-case"><h3>사례로 이해하기</h3><p>${example}</p></div>
    <div id="coursePractice"><h3>직접 해 보기</h3><p>${practice}</p>
    <button id="courseGo">${routes[target][0]}에서 실습하기 ↗</button></div>
    <details class="study-notes" ${final ? 'open' : ''}>
      <summary>${final ? '나의 원국 보고서' : '실습 메모'}</summary>
      ${final ? '<div id="studyReview"></div>' : ''}
      <label>${id}강 기록<textarea id="studyText" rows="${final ? 8 : 4}" placeholder="${final ? '1. 원국에서 확인한 사실&#10;2. 적용한 명리 원리와 해석&#10;3. 내 경험으로 확인할 질문' : '관찰한 글자, 관계와 그 근거를 적어 보세요.'}"></textarea></label>
      <small>실습 메모는 출생 정보와 별개로 이 창에서만 유지돼요. 새로고침 전에 파일로 저장하세요.</small>
      <button class="link" id="saveNotes">전체 메모 저장 (.txt)</button>
    </details>
    <p class="takeaway"><b>한 줄 정리</b> ${takeaway}</p>
    <section class="course-check"><div class="row"><h3>확인 문제</h3><button class="link" id="lessonRetry">다시 풀기</button></div><small>두 문제를 모두 맞히면 이 강의가 완료돼요.</small>
    <div id="questions"></div><div role="status" id="lessonResult"></div></section>
    <div class="lesson-nav"><button data-lesson="${id - 1}" ${id === 1 ? 'disabled' : ''}>← 이전 강의</button>
    ${id < lessons.length ? `<button class="cta" data-lesson="${id + 1}">다음 강의 →</button>` : '<button class="cta" id="reviewCourse">남은 강의 확인</button>'}</div>`;
}

export function createCourse(startPractice) {
  const record = studyRecord();
  let opened = partOf(record.current).number,
    glossary = false,
    currentReport,
    search = '';
  const host = $('course');
  const notes = new Map();
  function loadNotes() {
    const id = record.current;
    const area = $('studyText');
    area.value = notes.get(id) || '';
    if ($('studyReview')) {
      for (const lesson of lessons.slice(0, -1)) {
        if (!notes.has(lesson.id)) continue;
        const p = document.createElement('p');
        p.textContent = lesson.id + '강 · ' + lesson.title + '\n' + notes.get(lesson.id);
        $('studyReview').append(p);
      }
    }
    $('saveNotes').disabled = !notes.size;
    area.oninput = () => {
      if (area.value.trim()) notes.set(id, area.value);
      else notes.delete(id);
      $('saveNotes').disabled = !notes.size;
    };
    $('saveNotes').onclick = () => {
      const content = lessons
        .filter((l) => notes.has(l.id))
        .map((l) => l.id + '강 · ' + l.title + '\n' + notes.get(l.id))
        .join('\n\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\ufeff', content], { type: 'text/plain;charset=utf-8' }));
      a.download = '사주맵-강의메모.txt';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
  }
  const current = () => lessons[record.current - 1];
  const observer = new ResizeObserver(() => {
    if ($('courseLab')) draw($('courseLab'));
  });
  function progress() {
    const n = record.count,
      total = lessons.length;
    $('studyMeter').innerHTML =
      `<div class="study-ring" style="--fill:${(n / total) * 360}deg"><b>${Math.round((100 * n) / total)}%</b></div>
    <div><b>${n === total ? '전 과정 완료' : '나의 학습 진도'}</b><small>${n} / ${total}강 완료</small></div>`;
    $('studyWarning').hidden = record.local;
    if (!glossary) $('lessonIndex').innerHTML = outline(record, opened);
  }
  function sidebar() {
    $('courseList').setAttribute('aria-pressed', String(!glossary));
    $('courseGlossary').setAttribute('aria-pressed', String(glossary));
    $('lessonIndex').hidden = glossary;
    $('studyWords').hidden = !glossary;
    if (glossary) {
      $('lessonWords').innerHTML = dictionary(search);
      $('searchTerms').value = search;
    }
    progress();
  }
  function check() {
    const unit = current();
    $('questions').innerHTML = quiz(unit, record);
    const done = record.done(unit.id);
    $('lessonRetry').hidden = !unit.quiz.some((_, i) => record.choice(i) !== undefined);
    $('lessonResult').textContent = done
      ? record.count === lessons.length
        ? lessons.length + '강을 모두 마쳤어요. 목차에서 원하는 강의를 복습하세요.'
        : unit.id + '강을 마쳤어요.'
      : unit.quiz.some((item, i) => record.choice(i) === item.answer)
        ? '한 문제 더 맞히면 완료예요.'
        : '';
    if ($('reviewCourse'))
      $('reviewCourse').textContent =
        record.count === lessons.length ? '1강부터 복습하기' : '남은 강의 확인';
    progress();
  }
  function lab() {
    observer.disconnect();
    const box = $('courseLab');
    mountLab(box, record.current, currentReport);
    observer.observe(box);
  }
  function render(report) {
    currentReport = report;
    if ($('lessonBody').dataset.unit !== String(record.current)) {
      $('lessonBody').dataset.unit = record.current;
      $('lessonBody').innerHTML = lessonMarkup(current());
      loadNotes();
      sidebar();
      check();
    }
    lab();
  }
  function read(id) {
    record.read(id);
    glossary = false;
    opened = partOf(record.current).number;
    $('lessonBody').dataset.unit = '';
    menu(false);
  }
  function menu(open) {
    $('studyMenu').setAttribute('aria-expanded', String(open));
    $('studySidebar').classList.toggle('expanded', open);
    if (open) revealCurrent();
  }
  function revealCurrent() {
    const item = $('lessonIndex').querySelector('[aria-current]');
    if (item) $('lessonIndex').scrollTop = item.offsetTop - 50;
  }
  function choose(id) {
    read(id);
    render(currentReport);
    $('lessonName').focus({ preventScroll: true });
    window.scrollTo(0, 0);
    revealCurrent();
  }
  host.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const { part, lesson, quiz: q, option } = b.dataset;
    if (part) {
      opened = opened === +part ? 0 : +part;
      progress();
      const button = $('lessonIndex').querySelector('[data-part="' + part + '"]');
      button.focus({ preventScroll: true });
      $('lessonIndex').scrollTop = button.offsetTop;
    } else if (lesson) choose(+lesson);
    else if (q !== undefined && b.getAttribute('aria-disabled') !== 'true') {
      record.answer(+q, +option);
      check();
      $('questions')
        .querySelector('[data-quiz="' + q + '"][data-option="' + option + '"]')
        .focus({ preventScroll: true });
      const result = $('questions').querySelectorAll('fieldset')[+q].querySelector('p');
      result.scrollIntoView({ block: 'nearest' });
    } else if (b.id === 'lessonRetry') {
      record.retry();
      check();
      $('questions').querySelector('button').focus();
    } else if (b.id === 'studyMenu') menu(b.getAttribute('aria-expanded') !== 'true');
    else if (b.id === 'courseList' || b.id === 'courseGlossary') {
      glossary = b.id === 'courseGlossary';
      sidebar();
      if (glossary) $('searchTerms').focus();
    } else if (b.id === 'courseGo') startPractice(routeFor(record.current), current());
    else if (b.id === 'reviewCourse') choose(lessons.find((l) => !record.done(l.id))?.id ?? 1);
  });
  $('searchTerms').oninput = (e) => {
    search = e.target.value;
    $('lessonWords').innerHTML = dictionary(search);
    $('lessonWords').scrollTop = 0;
  };
  return { render, read };
}
