// White screens and deep court green. Red and blue are only for the two teams, yellow only for winners.
export const C = {
  bg: '#ffffff', soft: '#f3f5f7', line: '#e3e7ec', ink: '#13201d', mut: '#5a6765',
  coral: '#0c6b51', hero: '#0b3d31', heroL: '#125a47', blue: '#0f5c47', sun: '#f2c14e', sunL: '#fbf3dd', mint: '#0c6b51', bad: '#b93222', goL: '#dff0e9',
  A: ['#cf4a35', '#b83a27'], B: ['#3566b8', '#28529b'],
};
export const TINT = [['#eaf1f8', '#23528a'], ['#faf2df', '#7d5600'], ['#e4f2ec', '#0c5d47'], ['#f8ebe8', '#9d3323']];
export const F = { num: 'BC800i', head: 'BC700', body: 'B500', bold: 'B700' };
const AV = ['#8c4a3c', '#35608f', '#94702c', '#2f7a5f', '#8a4a6e', '#5d5590', '#2f7484', '#75603f'];
export const avColor = p => AV[(p?.c ?? 0) % AV.length];
export const N_COLORS = AV.length;
