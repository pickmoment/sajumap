// The overview and branch circle inspect the same scenario without editing the birth profile.
export const scenario = { direction: '' };
export function directionPicker(cycles, active, id) {
  if (cycles.length < 2) return '';
  return `<select id="${id}" aria-label="대운 방향">${cycles.map((c) => `<option ${c.direction === active ? 'selected' : ''}>${c.direction}</option>`).join('')}</select>`;
}
