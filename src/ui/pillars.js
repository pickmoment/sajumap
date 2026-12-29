import { branches, stems } from '../domain/ganji.js';

export function glyph(type, reading) {
  return type === 'stem'
    ? '甲乙丙丁戊己庚辛壬癸'[stems.indexOf(reading)]
    : '子丑寅卯辰巳午未申酉戌亥'[branches.indexOf(reading)];
}
