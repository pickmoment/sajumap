import test from 'node:test';
import assert from 'node:assert/strict';
import * as PromptKit from '../src/domain/prompt.js';
const input = {
  birth: {
    pillars: ['갑진', '병인', '갑진', '경오'],
    date: '1999-02-03',
    time: '07:13',
    place: '출생 지역',
    longitude: 123.456,
    term: { name: '동지', angle: 270, at: '1999-12-22 22:22' },
  },
  now: {
    pillars: ['병오', '경자', '정묘', '기유'],
    longitude: 245.678,
    term: { name: '대설', angle: 255, at: '2026-12-07 09:38' },
  },
  analysis: {
    pillars: [
      {
        stem: '갑',
        branch: '진',
        stemElement: '목',
        branchElement: '토',
        god: '비견',
        hidden: ['을', '계', '무'],
      },
    ],
    counts: { 목: 3, 화: 2, 토: 2, 금: 1, 수: 0 },
    dailyGod: '상관',
    links: [{ index: 0, kind: '해', label: '묘진해' }],
  },
  topic: '일과 진로',
  question: '  새 프로젝트를 시작할 때 무엇을 점검하면 좋을까요?  ',
  detail: '쉽게',
  includeTime: true,
  solar: false,
};

test('출생 시각 미상과 분석 자료를 반영한다', () => {
  const raw = PromptKit.build({
    ...input,
    birth: { pillars: input.birth.pillars.slice(0, 3) },
    extra: ['월령 기초'],
  });
  assert.match(raw, /출생 시각 미상/);
  assert.match(raw, /월령 기초/);
  assert.doesNotMatch(raw, /시주 경오/);
});

test('계산 데이터와 사용자 질문을 담고 원본 날짜·위치 등의 필드는 제외한다', () => {
  const prompt = PromptKit.build(input);
  for (const expected of [
    '[질문 주제] 일과 진로',
    '새 프로젝트를 시작할 때 무엇을 점검하면 좋을까요?',
    '출생 원국: 연주 갑진 · 월주 병인 · 일주 갑진 · 시주 경오',
    '대상 시점: 연주 병오 · 월주 경자 · 일주 정묘 · 시주 기유',
    '대상 절기: 대설',
    '진태양시 보정: 미적용',
    '천간 갑(목), 지지 진(토), 십성 비견, 지장간 을·계·무',
    '목 3 · 화 2 · 토 2 · 금 1 · 수 0',
    '대상 일간의 십성(원국 일간 기준): 상관',
    '연주 · 해 · 묘진해',
    '쉬운 말과 짧은 문장',
    '미래 사건이나 개인의 성격을 단정하지',
    '자료가 부족하다고',
  ]) {
    assert.ok(prompt.includes(expected), expected);
  }

  for (const excluded of [
    '1999-02-03',
    '07:13',
    '출생 지역',
    '123.456',
    '동지',
    '1999-12-22 22:22',
    '270',
    '2026-12-07 09:38',
    '255',
    '245.678',
  ]) {
    assert.ok(!prompt.includes(excluded), excluded);
  }
});

test('대상 시주 선택은 출생 시주에 영향을 주지 않는다', () => {
  const prompt = PromptKit.build({ ...input, includeTime: false, solar: true, detail: '심층' });
  assert.match(prompt, /출생 원국: .*시주 경오/);
  assert.match(prompt, /대상 시점: 연주 병오 · 월주 경자 · 일주 정묘\n/);
  assert.doesNotMatch(prompt, /기유/);
  assert.match(prompt, /진태양시 보정: 적용/);
  assert.match(prompt, /가능한 해석과 그 한계/);
});

test('원국 종합 해석은 핵심 해석과 사례를 묻고 비교일 자료는 제외한다', () => {
  for (const includeTime of [true, false]) {
    const prompt = PromptKit.build({
      ...input,
      topic: PromptKit.natalTopic,
      includeTime,
      extra: ['격국 · 건록격 후보'],
    });
    assert.match(prompt, /원국 종합 해석/);
    assert.match(prompt, /핵심 해석.*구체적인 예/);
    assert.match(prompt, /시주 경오/);
    assert.match(prompt, /건록격 후보/);
    assert.doesNotMatch(prompt, /대상 |기유|대설|묘진해/);
  }
});

test('지원하는 각 주제를 반영하고 공백 질문은 생략한다', () => {
  for (const topic of ['오늘의 흐름', '일과 진로', '관계', '명리 공부', '자유 질문']) {
    const prompt = PromptKit.build({ ...input, topic, question: '   ' });
    assert.ok(prompt.includes(`[질문 주제] ${topic}`));
    assert.doesNotMatch(prompt, /추가 질문\]/);
  }
});
