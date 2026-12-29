import { candidates } from './report.js';
import { analyze } from './myeong.js';
import { natalRelations } from './structure.js';
import { stemLink } from './ganji.js';

export function personChart(profile, choice = 0) {
  const options = candidates(profile);
  const selection = options[choice] ? choice : 0;
  const birth = options[selection].birth;
  const { pillars } = analyze(birth.pillars, birth.pillars);
  const columns = ['시주', '일주', '월주', '년주'].map((label, i) => ({
    label,
    pillar: pillars[3 - i],
    empty: '시각 미상',
  }));
  return { profile, options, selection, columns, base: pillars[2], birth };
}

export function betweenPeople(a, b) {
  const positions = [a, b].flatMap((person, side) =>
    person.columns.flatMap(({ pillar, label }, index) =>
      pillar ? [{ side, label, index, pillar }] : [],
    ),
  );
  const links = natalRelations(positions.map((p) => p.pillar))
    .map(({ kind, field, pair, indices }) => ({
      kind,
      field,
      pair,
      points: indices.map((i) => positions[i]),
    }))
    .filter((link) => link.points.some((p) => p.side === 0) && link.points.some((p) => p.side === 1));
  return { links, fromA: stemLink(a.base.stem, b.base.stem), fromB: stemLink(b.base.stem, a.base.stem) };
}
