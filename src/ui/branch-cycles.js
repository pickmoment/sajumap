import { branchCycles } from '../domain/branch-cycles.js';
import { termButton, tip } from './help.js';
import { meanings } from '../cycle-meanings.js';

export function cycleGuide(dayStem, yearBranch, target) {
  const { stage, star, start, forward, trine } = branchCycles(dayStem, yearBranch, target);
  return {
    stage: {
      name: stage,
      title: '12운성',
      basis: `출생 일간 ${dayStem} · ${start}에서 장생으로 시작해 ${forward ? '순행' : '역행'}해요.`,
    },
    star: {
      name: star,
      title: '12신살',
      basis: `출생 연지 ${yearBranch} · ${trine} 삼합의 첫 글자 ${trine[0]}에서 지살로 시작해요.`,
    },
  };
}

export function cycleText(entry) {
  return `${entry.title} ${entry.name} · ${meanings[entry.name]}\n${entry.basis}`;
}

export function cycleButton(entry, label) {
  const { name, title, basis } = entry;
  const heading = `${label} · ${title} ${name}`;
  return `<button type="button" class="term-help" aria-label="${heading}" ${tip(heading + '\n' + meanings[name] + '\n' + basis)}>${name}</button>`;
}

export function cycleRows(model, columns) {
  const guides = columns.map(({ pillar }) =>
    pillar ? cycleGuide(model.base.stem, model.columns[3].pillar.branch, pillar.branch) : null,
  );
  function row(key, title) {
    const cells = guides.map((guide, i) => {
      if (!guide) return '<td class="board-blank">—</td>';
      const { label, pillar } = columns[i];
      return `<td>${cycleButton(guide[key], label + ' 지지 ' + pillar.branch)}</td>`;
    });
    return `<tr><th scope="row">${termButton(title)}</th>${cells.join('')}</tr>`;
  }
  return `<tbody class="board-cycles">${row('stage', '12운성')}${row('star', '12신살')}</tbody>`;
}
