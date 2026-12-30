import { levelText } from './hidden.js';

const pages = {
  course:
    '명리학 강좌\n현재 선택한 원국을 실습표로 사용해요. 실습 중에는 강의로 돌아가기를 눌러 이어서 학습할 수 있어요.\n두 문제를 모두 맞히면 완료돼요. 마지막 강의와 답안은 이 브라우저에 저장되며 출생 정보를 바꿔도 유지돼요.',
  map: '태양과 절기\n태양이 하늘에서 한 해 동안 지나가는 길을 360°로 나눈 위치가 황경이에요. 15°마다 절기가 바뀌어요.\n입춘을 눌러 전후를 비교해 보세요. 사주에서 해와 달을 나타내는 두 기둥이 함께 바뀌어요.',
  overview:
    '원국과 운 읽는 순서\n원국은 태어난 시각·날·달·해를 두 글자씩 적은 표예요. 먼저 일간(일주의 천간)을 찾으세요.\n외부운에서 일진을 누르면 선택한 날의 글자와 내 일간의 관계를 볼 수 있어요.',
  structure:
    '원국 구조\n종합 해석은 격국 후보에서 중심 주제를, 월지와 일지에서 일상 예시를 가져와요. 그 아래에서 해석의 근거를 확인해 보세요.\n금색 칸은 일간이고 청록색 칸은 일간을 돕는 글자예요. 신강은 도움을 주는 쪽이 많고 신약은 적다는 뜻이에요.',
  monthCommand:
    '월지와 사령\n월지는 월주의 지지예요. 월지 속 지장간마다 한 달 중 맡는 구간이 있어요.\n출생 시점이 어느 구간에 속하는지 보고 그때 주도한다고 보는 글자를 사령이라고 해요.',
  elementGuide:
    '오행의 관계\n목·화·토·금·수는 자연의 변화를 다섯 가지로 나눈 전통적인 분류예요.\n나무가 불을 키우듯 돕는 관계는 생, 물이 불을 끄듯 제어하는 관계는 극이에요. 둘 다 균형을 설명하는 방식이에요.',
  compare:
    '두 사람 비교\n각 표 안의 십성은 각자의 일간을 기준으로 읽어요. 아래에서는 상대의 일간이 나에게 어떤 십성인지 양쪽에서 살펴봐요.\n보라색 선은 두 사람 사이의 조합이에요. 궁합 점수를 뜻하지 않아요.',
  network:
    '관계 지도\n원의 열두 자리는 각 기둥의 아랫글자인 지지예요. 먼저 원국만 켠 다음 일진을 더해 보세요.\n새로 생긴 관계에는 ‘추가’가 붙어요. ‘관계 원리’에서는 다른 조합도 연습할 수 있어요.',
  flow: '대운과 달력\n대운은 출생 정보를 기준으로 정하는 약 10년 단위의 흐름이에요. 순행·역행은 간지를 읽어 가는 방향이에요.\n달력에서 날짜를 누르면 그날의 두 글자(일진)와 내 사주 사이의 관계를 볼 수 있어요.',
  prompt:
    'AI 질문 만들기\n처음에는 ‘명리 공부’와 ‘쉽게’를 고르고, 궁금한 글자를 질문해 보세요. 예를 들어 “내 일간과 오늘 일진의 관계를 쉽게 설명해 줘.”\n복사한 질문을 원하는 AI에 직접 붙여 넣어 사용해요.',
};

const terms = {
  '출생 원국': '내가 태어난 때를 나타내는 네 기둥이에요. 비교 시점을 바꿔도 출생 원국은 그대로예요.',
  외부운:
    '세운·월운·일진·시운은 선택한 시점의 년주·월주·일주·시주예요. 대운은 내 출생 정보로 따로 계산해요.',
  시주: '태어난 시각을 나타내는 시간(時干)과 시지예요. 출생 시각을 모르면 이 칸은 비워 둬요.',
  일주: '태어난 날을 나타내는 일간과 일지예요. 일간은 십성을 정하는 기준이에요.',
  월주: '태어난 달을 나타내는 월간과 월지예요. 입춘·경칩 등 열두 절이 시작되는 시각에 바뀌어요.',
  년주: '태어난 해를 나타내는 연간과 연지예요. 사주맵에서는 입춘에 새해가 시작돼요.',
  대운: '태어난 달의 두 글자에서 출발해 약 10년씩 이어지는 흐름이에요. 시작 시점과 진행 방향은 출생 정보에 따라 달라져요.',
  세운: '비교 시점의 년주예요. 선택한 해를 나타내는 두 글자예요. 입춘에 바뀌며, 같은 해의 글자도 출생 일간에 따라 십성이 달라져요.',
  월운: '비교 시점의 월주예요. 선택한 달을 나타내는 두 글자예요. 입춘·경칩처럼 새 절기월이 시작될 때 바뀌어요.',
  일진: '비교 시점의 일주예요. 선택한 하루를 나타내는 두 글자예요. 태어난 날의 일주와 구별해서 읽어요.',
  시운: '비교 시점의 시주예요. 선택한 시각이 속하는 약 두 시간의 구간을 나타내는 두 글자예요.',
  천간: '각 기둥의 윗글자예요. 갑·을·병·정·무·기·경·신·임·계의 열 글자를 써요.',
  지지: '각 기둥의 아랫글자예요. 자·축·인·묘·진·사·오·미·신·유·술·해의 열두 글자를 써요.',
  '12운성':
    '출생 일간이 각 지지에서 어떤 단계에 놓이는지 생명의 순환에 빗댄 분류예요. 양간은 순행하고 음간은 역행해요. 각 칸을 눌러 뜻을 확인하세요.',
  '12신살':
    '출생 연지가 속한 삼합을 기준으로 각 지지에 붙이는 열두 가지 이름이에요. 각 칸을 누르면 상징과 계산 기준이 나와요. 실제 사건이나 길흉을 예측하지 않아요.',
  지장간: '지지 안에 들어 있다고 보는 두세 개의 천간이에요. 대표 글자 하나만 볼 때는 정기를 써요.',
  ...levelText,
};
export const tip = (text) =>
  'data-tip="' + text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;') + '"';
export const polarityKey = `<button type="button" class="term-help polarity-key" ${tip('음양과 오행\n양(+)은 밖으로 펼치는 모습, 음(−)은 안으로 모으는 모습에 빗대요. 색은 목·화·토·금·수 오행을 나타내요.\n기호는 글자 자체의 음양이에요. 지지의 십성을 정할 때는 그 안의 대표 글자(정기)를 일간과 비교해요. 좋고 나쁨을 뜻하지 않아요.')}>+ 양　− 음</button>`;
export function termButton(name, suffix = '') {
  const meaning = terms[name];
  return `<button class="term-help" type="button" ${tip(name + '\n' + meaning)}>${name}${suffix}</button>`;
}
export function pageHelp(id) {
  document.getElementById('pageHelp').dataset.tip = pages[id];
}

// One floating description for both static labels and controls redrawn on selection.
export function bindHelp() {
  document.getElementById('flowHelp').dataset.tip = pages.flow;
  const box = document.getElementById('hint');
  let current,
    timer,
    pinned = false;
  const target = (el) => el?.closest?.('[data-tip]');
  document.querySelector('#termtype').dataset.tip =
    '절과 중기\n한 달을 두 구간으로 나눠요. 절에서 월주가 바뀌고, 다음 중기에서는 월주가 유지돼요.';
  function hide() {
    clearTimeout(timer);
    if (current) current.removeAttribute('aria-describedby');
    current = null;
    pinned = false;
    box.hidden = true;
  }
  function show(el, pin = false) {
    hide();
    if (!el?.isConnected || !el.getClientRects().length) return;
    current = el;
    pinned = pin;
    const [title, ...body] = el.dataset.tip.split('\n');
    box.querySelector('b').textContent = title;
    box.querySelector('span').textContent = body.join('\n');
    box.hidden = false;
    el.setAttribute('aria-describedby', box.id);
    const r = el.getBoundingClientRect(),
      gap = 8;
    const left = Math.min(innerWidth - box.offsetWidth - gap, r.left + (r.width - box.offsetWidth) / 2);
    const top = r.top >= box.offsetHeight + gap * 2 ? r.top - box.offsetHeight - gap : r.bottom + gap;
    box.style.left = Math.max(gap, left) + 'px';
    box.style.top = Math.max(gap, Math.min(innerHeight - box.offsetHeight - gap, top)) + 'px';
  }
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch' || pinned) return;
    if (box.contains(e.target)) {
      clearTimeout(timer);
      return;
    }
    const el = target(e.target);
    if (!el || el === target(e.relatedTarget || {})) return;
    clearTimeout(timer);
    timer = setTimeout(() => show(el), 240);
  });
  document.addEventListener('pointerout', (e) => {
    if (pinned || e.pointerType === 'touch') return;
    const el = target(e.target);
    if (!box.contains(e.target) && (!el || el === target(e.relatedTarget || {}))) return;
    clearTimeout(timer);
    timer = setTimeout(hide, 110);
  });
  document.addEventListener('focusin', (e) => {
    const el = target(e.target);
    if (el && el.matches(':focus-visible')) show(el);
    else if (el !== current) hide();
  });
  document.addEventListener('focusout', (e) => {
    if (current === e.target) hide();
  });
  document.addEventListener('click', (e) => {
    const el = target(e.target);
    if (
      el &&
      (el.classList.contains('term-help') || e.pointerType === 'touch') &&
      el.isConnected &&
      !(pinned && current === el)
    )
      show(el, true);
    else hide();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hide();
  });
  window.addEventListener(
    'scroll',
    (e) => {
      if (e.target !== box) hide();
    },
    true,
  );
  window.addEventListener('resize', hide);
}
