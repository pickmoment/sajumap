import { glyph } from './pillars.js';
import { colors } from './diagrams.js';
import { godGuide, guideText } from './meaning.js';
const tones = { 생: 'var(--aqua)', 극: 'var(--control-arrow)', 동일: 'var(--violet)' };
export function explain(link) {
  const guide = godGuide(link);
  return `<div class="relation-name"><b>${link.name}</b><span>${guide.keywords}</span></div>${guideText(guide)}`;
}
function node(label, item) {
  return `<div class="stem-node"><small>${label}</small><strong style="color:${colors[item.element]}">${glyph('stem', item.stem)} ${item.stem}</strong><span>${item.polarity}${item.element}</span></div>`;
}
export function pairLine(link, label) {
  const { base, other, direction, kind } = link;
  return `<div class="stem-pair">
 ${node('출생 일간', base)}
 <div class="flow-rule" style="color:${tones[kind]}"><strong>${link.label}</strong><span>${direction === 0 ? '＝' : direction > 0 ? '⟶' : '⟵'}</span></div>
 ${node(label, other)}
 </div>`;
}
