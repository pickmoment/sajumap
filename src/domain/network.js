import { branchRules } from './structure.js';
import { branches, relations } from './ganji.js';

export const trineElements = { 신자진: '수', 해묘미: '목', 인오술: '화', 사유축: '금' };
const partners = relations.find(([kind]) => kind === '육합')[2];
export const partnerOf = (branch) => partners.find((pair) => pair.includes(branch)).replace(branch, '');

export const categories = ['육합', '충', '삼합', '방합', '형', '파', '해'];
export const category = (kind) => (kind.endsWith('형') ? '형' : kind);
export const branchAngle = (branch) => ((branches.indexOf(branch) + 9) % 12) * 30;
export const seasonFor = (branch) => Math.floor(((branchAngle(branch) + 45) % 360) / 90);
export const relationKey = (link) => link.kind + '-' + link.pair;

export function sourceLayers(report, direction) {
  const { birth, now, cycles } = report;
  const cycle = cycles.find((c) => c.direction === direction) ?? cycles[0];
  const item = (label, pillar) => ({ label, pillar, branch: pillar[1] });
  const source = (label, pillar) => ({ label, items: pillar ? [item(label, pillar)] : [] });
  return [
    {
      label: '원국',
      items: birth.pillars
        .map((pillar, i) => item(['연지', '월지', '일지', '시지'][i], pillar))
        .reverse(),
    },
    {
      ...source('대운', cycle?.current?.pillar),
      direction: cycle?.direction,
      period: cycle?.current,
      reason: cycle ? '첫 대운 전' : '시각 미상',
    },
    ...['세운', '월운', '일진', '시운'].map((name, i) => source(name, now.pillars[i])),
  ];
}

// Each geometric relation appears once even when more than one pillar
// occupies the same point. A self-punishment still needs two distinct slots.
export function matchingRules(items, rules = branchRules) {
  const counts = new Map();
  for (const item of items) counts.set(item.branch, (counts.get(item.branch) ?? 0) + 1);
  return rules.filter(({ pair, kind }) =>
    kind === '자형' ? counts.get(pair[0]) >= 2 : [...pair].every((b) => counts.has(b)),
  );
}

export function branchNetwork(layers, enabled) {
  const selected = layers.filter((layer) => enabled.includes(layer.label));
  const items = selected.flatMap((layer) => layer.items);
  const natal = new Set(matchingRules(layers[0].items).map(relationKey));
  const links = matchingRules(items).map((rule) => ({
    ...rule,
    added: !natal.has(relationKey(rule)),
    sources: items.filter((item) => rule.pair.includes(item.branch)),
  }));
  return { items, links };
}

export function ruleExamples(filter) {
  return branchRules.filter((r) => category(r.kind) === filter);
}
