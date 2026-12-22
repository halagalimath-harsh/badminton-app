// Bright and clean: white screens, big coral and blue blocks, sun yellow for serve and winners.
export const C = {
  bg: '#ffffff', soft: '#f2f4f9', line: '#e6e8f0', ink: '#171a2b', mut: '#5d6279',
  coral: '#e8402d', hero: '#f4503b', heroL: '#ff8a4d', blue: '#2563eb', sun: '#ffc24a', sunL: '#ffe9b0', mint: '#0b7a5a',
  A: ['#ff6a4d', '#e8402d'], B: ['#3f86ff', '#2156e0'],
};
export const TINT = [['#e6efff', '#1c4ec4'], ['#ffefd2', '#935000'], ['#dff7ec', '#08694d'], ['#ffe4df', '#b92a1a']];
export const F = { num: 'BC800i', head: 'BC700', body: 'B500', bold: 'B700' };
const AV = [['#ff9a6b', '#e8324f'], ['#3cc4ff', '#2563eb'], ['#ffc24a', '#e87a12'], ['#3fdca0', '#0b8a68'], ['#ff8fc4', '#d02a78'], ['#b49cff', '#6a45d8'], ['#6fdcf0', '#127f97'], ['#d9b27c', '#93602a']];
export const avColor = p => AV[(p?.c ?? 0) % AV.length];
export const N_COLORS = AV.length;
