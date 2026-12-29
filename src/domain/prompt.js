const pillarNames = ['연주', '월주', '일주', '시주'];
const elements = ['목', '화', '토', '금', '수'];
export const natalTopic = '원국 종합 해석';
const topicGuidance = {
  [natalTopic]:
    '출생 원국만으로 핵심 해석을 먼저 두 문장으로 요약해 주세요. 일간·월지·십성의 관계와 통근·투간, 합충형파해가 그 해석을 어떻게 뒷받침하거나 제한하는지 설명해 주세요. 일과 관계에서 나타날 수 있는 모습과 균형을 잡는 방법을 구체적인 예로 들어 주세요. 격국과 용신은 후보로만 다루고, 판단을 유보한 항목은 그 이유를 설명해 주세요.',
  '오늘의 흐름': '원국과 대상 시점의 관계를 바탕으로, 오늘 점검해 볼 태도나 선택을 제안해 주세요.',
  '비교일의 흐름': '원국과 비교일의 관계를 살펴보고, 그날 점검해 볼 태도나 선택을 제안해 주세요.',
  '일과 진로': '일과 진로에서 생각해 볼 선택지와 스스로에게 물어볼 질문을 제안해 주세요.',
  관계: '관계에서 돌아볼 소통 방식이나 기대를 설명해 주세요. 상대의 성격이나 마음을 단정하지 마세요.',
  '명리 공부': '제공된 명리 지표의 뜻과, 그 지표를 해석에 연결하는 과정을 설명해 주세요.',
  '자유 질문':
    '추가 질문에 답해 주세요. 추가 질문이 비어 있으면 제공된 데이터에서 눈에 띄는 점을 설명해 주세요.',
};

function formatPillars(pillars, includeTime) {
  const names = includeTime && pillars.length !== 3 ? pillarNames : pillarNames.slice(0, 3);
  return names.map((name, index) => `${name} ${pillars[index] || '미제공'}`).join(' · ');
}

function formatPillarDetails(pillar, index) {
  const details = [];
  if (pillar.stem && pillar.stemElement) details.push(`천간 ${pillar.stem}(${pillar.stemElement})`);
  if (pillar.branch && pillar.branchElement)
    details.push(`지지 ${pillar.branch}(${pillar.branchElement})`);
  if (pillar.god) details.push(`십성 ${pillar.god}`);
  if (pillar.hidden?.length) details.push(`지장간 ${pillar.hidden.join('·')}`);
  return details.length ? `- ${pillarNames[index]}: ${details.join(', ')}` : '';
}

function build({
  birth,
  now,
  analysis = {},
  topic = '오늘의 흐름',
  question = '',
  detail = '쉽게',
  includeTime = true,
  solar,
  extra = [],
}) {
  if (!Object.hasOwn(topicGuidance, topic)) topic = '오늘의 흐름';
  const natalOnly = topic === natalTopic;
  const lines = [
    '아래는 사주맵에서 계산한 데이터입니다. 제공된 자료로 다음 질문에 한국어로 답해 주세요.',
    '',
    `[질문 주제] ${topic}`,
    topicGuidance[topic],
  ];

  if (question.trim()) lines.push('', '[추가 질문]', question.trim());

  lines.push('', '[계산 데이터]', `- 출생 원국: ${formatPillars(birth?.pillars ?? [], true)}`);
  if (!natalOnly) {
    lines.push(`- 대상 시점: ${formatPillars(now?.pillars ?? [], includeTime)}`);
    if (!includeTime) lines.push('- 대상 시주의 정보는 제공하지 않습니다.');
    if (now?.term?.name) lines.push(`- 대상 절기: ${now.term.name}`);
  }
  if (typeof solar === 'boolean') lines.push(`- 진태양시 보정: ${solar ? '적용' : '미적용'}`);

  if (birth?.pillars?.length === 3)
    lines.push('- 출생 시각 미상. 시주와 대운은 유보하고 제공된 세 기둥만 사용해 주세요.');
  if (extra.length) lines.push('', '[선택한 분석 자료]', ...extra);
  const pillarDetails = (analysis.pillars ?? []).slice(0, 4).map(formatPillarDetails).filter(Boolean);
  if (pillarDetails.length) lines.push('', '[원국 세부]', ...pillarDetails);

  const counts = analysis.counts ?? {};
  const elementCounts = elements.filter((element) => Number.isFinite(counts[element]));
  if (elementCounts.length) {
    lines.push(
      `- 원국 오행 개수: ${elementCounts.map((element) => `${element} ${counts[element]}`).join(' · ')}`,
    );
  }
  if (!natalOnly && analysis.dailyGod)
    lines.push(`- 대상 일간의 십성(원국 일간 기준): ${analysis.dailyGod}`);

  const links = (analysis.links ?? [])
    .map(({ index, kind, label }) => [pillarNames[index], kind, label].filter(Boolean).join(' · '))
    .filter(Boolean);
  if (!natalOnly && links.length)
    lines.push('', '[원국 지지와 대상 일지의 관계]', ...links.map((link) => `- ${link}`));

  lines.push(
    '',
    '[답변 방식]',
    detail === '심층'
      ? '- 해석을 뒷받침하는 계산 항목을 짚고, 가능한 해석과 그 한계를 설명해 주세요. 전문 용어는 짧게 풀어 주세요.'
      : '- 명리를 처음 접하는 사람을 위해 쉬운 말과 짧은 문장으로 설명해 주세요.',
    '- 명리의 전통적 해석과 계산된 사실을 구분해 주세요. 미래 사건이나 개인의 성격을 단정하지 마세요.',
    '- 주어진 자료에 없는 대운, 용신, 신강·신약 등은 계산되었다고 가정하거나 추측하지 마세요. 정보가 부족한 부분은 자료가 부족하다고 밝혀 주세요.',
  );

  return lines.join('\n');
}

export { build };
