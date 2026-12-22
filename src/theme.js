// Floodlit evening court: deep teal ground, coral against azure, gold for winners.
export const C = {
  bg0: '#0a4a49', bg1: '#04262b', bg2: '#021519',
  card: '#0b393b', card2: '#114a4b', line: '#1f5d5c',
  ink: '#ffffff', mut: '#a9cfca',
  A: ['#ff8a5c', '#e8324f'], B: ['#3cc4ff', '#2563eb'],
  gold: '#ffd35c', goldD: '#f29b1d', silver: '#d6e4ea', bronze: '#e8a06c',
  dark: '#06262a',
};
export const F = { num: 'BC800i', head: 'BC700', body: 'B500', bold: 'B700' };
const AV = [['#ff9a6b', '#e8324f'], ['#3cc4ff', '#2563eb'], ['#ffd35c', '#f0861a'], ['#5ff0b0', '#0f9d78'], ['#ff9ecb', '#d9317f'], ['#c3b1ff', '#7450e0'], ['#a8f0ff', '#1795a8'], ['#ffe9c2', '#c98343']];
export const avColor = p => AV[(p?.c ?? 0) % AV.length];
export const N_COLORS = AV.length;
