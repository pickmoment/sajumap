import { $ } from './dom.js';
import { pageHelp } from './help.js';
import { cycle } from './diagrams.js';
import { mountCommand } from './month-command.js';
import { mountStructure } from './structure.js';
import { mountOverview } from './overview.js';
import { flow } from './flow.js';

export function showChartPanel(id) {
  pageHelp(id);
  for (const button of $('chartMode').querySelectorAll('[data-panel]')) {
    const active = button.dataset.panel === id;
    button.setAttribute('aria-pressed', String(active));
    $(button.dataset.panel).hidden = !active;
  }
}

let previous, month, board;
export function chart(report) {
  $('chartMode').onclick = (e) => {
    if (e.target.dataset.panel) showChartPanel(e.target.dataset.panel);
  };
  const { analysis, structure } = report;
  const newBirth = previous?.profile !== report.profile || previous.choice !== report.choice;
  if (newBirth) {
    month = mountCommand(report, () => showChartPanel('monthCommand'));
    mountStructure($('structure'), analysis.pillars, structure, (i, k) => {
      showChartPanel('overview');
      board.revealHidden(3 - i, k);
    });
    cycle(analysis.counts);
  }
  board = mountOverview($('overview'), report, month);
  previous = report;
  flow(report);
}
