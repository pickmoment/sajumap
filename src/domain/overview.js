import { describePillar } from './myeong.js';
import { sourceLayers } from './network.js';
import { natalRelations } from './structure.js';
import { polarityOf, stemLink } from './ganji.js';

const durations = ['10년', '1년', '절기월', '하루', '두 시간'];
const natal = ['시주', '일주', '월주', '년주'];

export function overview(report, direction) {
  const layers = sourceLayers(report, direction);
  const base = report.analysis.pillars[2];
  const columns = natal.map((label, i) => ({
    label,
    pillar: report.analysis.pillars[3 - i],
    empty: '시각 미상',
  }));
  for (const [i, layer] of layers.slice(1).entries()) {
    const pair = layer.items[0]?.pillar;
    columns.push({
      label: layer.label,
      duration: durations[i],
      pillar: pair ? describePillar(pair, base.stem) : null,
      empty: layer.reason,
    });
  }
  // Exclude unavailable entries from matching, but keep their physical column slots.
  const active = columns.flatMap((c, i) => (c.pillar ? [i] : []));
  const links = natalRelations(active.map((i) => columns[i].pillar)).map((link) => ({
    ...link,
    indices: link.indices.map((i) => active[i]),
  }));
  return {
    base,
    columns,
    links,
    luck: layers[1],
    command: report.command,
    unknown: !report.profile.time,
  };
}

export function cellReading(model, index, field, hiddenIndex) {
  const p = model.columns[index].pillar;
  if (!p) return null;
  const target = field === 'stem' ? p.stem : p.hidden[hiddenIndex ?? p.hidden.length - 1];
  const link = stemLink(model.base.stem, target);
  const reference = index === 1 && field === 'stem';
  const polarity = field === 'branch' ? polarityOf('branch', p.branch) : link.other.polarity;
  return { link, reference, polarity, name: reference ? '일간' : link.name };
}

// A root is a hidden stem in the day element. Exposure requires the same
// character, excluding the day stem itself, just as in the natal chart.
export function hiddenConnections(model, index, field, k) {
  const p = model.columns[index].pillar;
  if (!p) return [];
  const out = [];
  if (field === 'stem') {
    model.columns.forEach(({ pillar }, i) =>
      pillar?.hidden.forEach((s, j) => {
        const match = index === 1 ? stemLink(p.stem, s).kind === '동일' : s === p.stem;
        if (match) out.push({ index: i, field: 'hidden', k: j, kind: index === 1 ? '통근' : '투간' });
      }),
    );
  } else {
    const s = p.hidden[k ?? p.hidden.length - 1];
    model.columns.forEach(({ pillar }, i) => {
      if (!pillar) return;
      const match = i === 1 ? stemLink(pillar.stem, s).kind === '동일' : s === pillar.stem;
      if (match) out.push({ index: i, field: 'stem', kind: i === 1 ? '통근' : '투간' });
    });
  }
  return out;
}
