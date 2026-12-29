// 원국의 구조만 다룬다. 비교일이나 대운에 따라 결과가 바뀌지 않는다.
import {
  god as godOf,
  stems as STEMS,
  elements as ELEMENTS,
  relations,
  hiddenLevel as level,
} from './ganji.js';
const POS = '연월일시';
const PAIRS = [
  ['천간합', 'stem', ['갑기', '을경', '병신', '정임', '무계']],
  ...relations.map(([kind, , pairs]) => [kind, 'branch', pairs]),
  ['형', 'branch', ['자묘']],
  ['자형', 'branch', ['진진', '오오', '유유', '해해']],
];
const GROUPS = [
  ['삼합', ['신자진', '해묘미', '인오술', '사유축']],
  ['방합', ['인묘진', '사오미', '신유술', '해자축']],
  ['삼형', ['인사신', '축술미']],
];

// 원국 표와 원형 지도는 동일한 지지 조합을 사용한다.
export const branchRules = [
  ...PAIRS.filter(([, field]) => field === 'branch').map(([kind, , pairs]) => [kind, pairs]),
  ...GROUPS,
].flatMap(([kind, pairs]) => pairs.map((pair) => ({ kind, pair })));

const elementOf = (stem) => ELEMENTS[Math.floor(STEMS.indexOf(stem) / 2)];

export function natalRelations(pillars) {
  const result = [];
  pillars.forEach((a, i) => {
    for (let j = i + 1; j < pillars.length; j++) {
      for (const [kind, field, pairs] of PAIRS) {
        const x = a[field],
          y = pillars[j][field];
        const pair = pairs.find((p) => p === x + y || p === y + x);
        if (pair) result.push({ kind, field, indices: [i, j], pair });
      }
    }
  });
  for (const [kind, triples] of GROUPS) {
    for (const triple of triples) {
      if (![...triple].every((b) => pillars.some((p) => p.branch === b))) continue;
      const indices = pillars.flatMap((p, i) => (triple.includes(p.branch) ? [i] : []));
      result.push({ kind, field: 'branch', indices, pair: triple });
    }
  }
  return result;
}

function monthlyPattern(pillars) {
  const month = pillars[1],
    day = pillars[2].stem;
  const pos = STEMS.indexOf(day);
  const prefix = `${day} 일간 · ${month.branch}월`;
  if ('인묘사오사오신유해자'[pos] === month.branch) {
    return {
      rule: 'geonrok',
      label: '건록격 후보',
      reason: prefix + ' · 월지가 일간의 녹지인 경우를 우선합니다.',
    };
  }
  if (pos % 2 === 0 && '묘오오유자'[pos / 2] === month.branch) {
    return {
      rule: 'yangin',
      label: '양인격 후보',
      reason: prefix + ' · 양간의 양인지를 월지에서 확인했습니다.',
    };
  }
  const visible = pillars.filter((_, i) => i !== 2).map((p) => p.stem);
  const exposed = month.hidden.findLast((s) => visible.includes(s));
  const selected = exposed ?? month.hidden.at(-1);
  const role = godOf(day, selected);
  const name = level(month, month.hidden.indexOf(selected));
  const basis = exposed ? '투간 우선' : '투간 없어 정기 적용';
  const reason = `${prefix} · ${basis} · ${name} ${selected}(${role})`;
  const basisInfo = { rule: exposed ? 'visible' : 'main', selected, role };
  return role === '비견' || role === '겁재'
    ? {
        ...basisInfo,
        label: '격국 유보',
        reason: reason + ' · 비겁의 별격 분류는 유보합니다.',
      }
    : { ...basisInfo, label: role + '격 후보', reason };
}

function supportTable(pillars) {
  const index = ELEMENTS.indexOf(pillars[2].stemElement);
  const self = ELEMENTS[index],
    resource = ELEMENTS[(index + 4) % 5];
  const cells = pillars.map((p, i) => {
    function cell(element, weight) {
      const supports = element === self || element === resource;
      return { element, weight, points: supports ? weight : 0 };
    }
    return {
      stem: cell(p.stemElement, i === 2 ? 0 : 1),
      branch: cell(p.branchElement, i === 1 ? 2 : 1),
    };
  });
  return { self, resource, output: ELEMENTS[(index + 1) % 5], cells };
}

function balance({ self, resource, output, cells }) {
  const stems = cells.reduce((sum, c) => sum + c.stem.points, 0);
  const branches = cells.reduce((sum, c, i) => sum + (i === 1 ? 0 : c.branch.points), 0);
  const month = cells[1].branch.points;
  const total = stems + branches + month;
  const label = total > 4 ? '신강 경향' : total < 4 ? '신약 경향' : '균형권';
  const reason = `억부 간이 기준 · 비겁(${self})과 인성(${resource}) ${total}/8 · 월지 ${month}/2, 그 외 지지 ${branches}/3, 일간 외 천간 ${stems}/3. 지장간 가중치와 합화는 제외했습니다.`;
  let useful;
  if (total === 4 || total === 0 || total === 8) {
    useful = {
      label: '판단 유보',
      reason:
        total === 4
          ? '생조와 극설이 같아 억부 방향을 정하기 어렵습니다.'
          : '한쪽으로 치우쳐 종격 등 특수 구조를 별도로 검토해야 합니다.',
    };
  } else if (total > 4) {
    useful = {
      label: output + ' · 식상 후보',
      reason: `억부법에서 ${self} 일간이 생하는 식상으로 설기하는 방향입니다. 조후와 통관은 별도 검토가 필요합니다.`,
    };
  } else {
    useful = {
      label: resource + ' · 인성 후보',
      reason: `억부법에서 ${self} 일간을 생하는 인성으로 돕는 방향입니다. 조후와 통관은 별도 검토가 필요합니다.`,
    };
  }
  return { strength: { total, label, reason }, useful };
}

export function structure({ pillars }) {
  if (!Array.isArray(pillars) || ![3, 4].includes(pillars.length)) {
    throw new TypeError('원국의 연·월·일주와 시주(선택)가 필요합니다.');
  }
  const roots = [],
    exposed = [],
    matches = [];
  pillars.forEach((p, i) => {
    p.hidden.forEach((stem, k) => {
      const source = `${POS[i]}지 ${p.branch} · ${level(p, k)} ${stem}`;
      const root = elementOf(stem) === pillars[2].stemElement;
      if (root) roots.push(source);
      const targets = pillars.flatMap((q, j) => (j !== 2 && q.stem === stem ? [j] : []));
      if (targets.length) exposed.push(source + ' → ' + targets.map((j) => POS[j] + '간').join('·'));
      if (root || targets.length) matches.push({ index: i, stem, level: level(p, k), root, targets });
    });
  });
  const links = natalRelations(pillars);
  const facts = {
    support: supportTable(pillars),
    matches,
    roots,
    exposed,
    links,
    relations: links.map(
      ({ indices, pair, kind }) => `${indices.map((i) => POS[i]).join('·')}주 ${pair} ${kind}`,
    ),
  };
  if (pillars.length === 3) {
    const defer = (reason) => ({
      label: '판단 유보',
      reason: '출생 시각 미상 · ' + reason,
    });
    return {
      ...facts,
      strength: defer('시주의 생조와 극설을 확인할 수 없습니다.'),
      pattern: defer('월지 지장간의 시간 투간 여부가 미정입니다.'),
      useful: defer('신강약이 미정이므로 억부 방향을 정하지 않습니다.'),
    };
  }
  return { ...facts, ...balance(facts.support), pattern: monthlyPattern(pillars) };
}
