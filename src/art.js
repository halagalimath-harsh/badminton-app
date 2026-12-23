import React from 'react';
import Svg, { Defs, LinearGradient, RadialGradient, Stop, Path, G, Circle, Rect } from 'react-native-svg';

// A feather shuttlecock, cork at the bottom.
export function Shuttle({ size = 48, tilt = 0, style }) {
  const f = [[-30, -8], [-20, -13], [-10, -16], [0, -17], [10, -16], [20, -13], [30, -8]];
  return (
    <Svg width={size} height={size} viewBox="-10 -10 120 120" style={style}>
      <Defs>
        <LinearGradient id="sf" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor="#ffffff" /><Stop offset=".6" stopColor="#f3f6f5" /><Stop offset="1" stopColor="#c3ceca" /></LinearGradient>
        <RadialGradient id="sc" cx=".35" cy=".3" r=".9"><Stop offset="0" stopColor="#ffffff" /><Stop offset=".55" stopColor="#f3ead6" /><Stop offset="1" stopColor="#b89f78" /></RadialGradient>
      </Defs>
      <G rotation={tilt} origin="50,50">
        {f.map(([x, y], i) => <Path key={i} d={`M${50 + x * .32} 68 L${50 + x * 1.02 - 6} ${26 + y} Q${50 + x * 1.08} ${10 + y * .6} ${50 + x * 1.14 + 6} ${26 + y} Z`} fill="url(#sf)" stroke="#a4b1ad" strokeWidth=".9" />)}
        <Path d="M30 42 Q50 50 70 42 M35 54 Q50 60 65 54" stroke="#0c6b51" strokeWidth="1.800" fill="none" />
        <Path d="M38 66 H62 V72 Q62 90 50 90 Q38 90 38 72 Z" fill="url(#sc)" />
        <Rect x="37" y="65" width="26" height="5" rx="2" fill="#0c6b51" />
      </G>
    </Svg>
  );
}

export function Trophy({ size = 64 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs><LinearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#fff2b8" /><Stop offset=".45" stopColor="#ffd35c" /><Stop offset="1" stopColor="#d97a12" /></LinearGradient></Defs>
      <Path d="M26 20 H12 Q10 48 36 52 M74 20 H88 Q90 48 64 52" fill="none" stroke="url(#tg)" strokeWidth="7" strokeLinecap="round" />
      <Path d="M24 10 H76 Q78 62 50 64 Q22 62 24 10 Z" fill="url(#tg)" /><Path d="M34 16 Q34 44 44 54" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".7" fill="none" />
      <Path d="M44 62 H56 L59 78 H41 Z" fill="#d97a12" /><Rect x="30" y="77" width="40" height="13" rx="4" fill="url(#tg)" />
    </Svg>
  );
}
// A small gold medal for the best player.
export const Crown = ({ size = 30 }) => <Svg width={size * .8} height={size * .8} viewBox="0 0 40 40"><Circle cx="20" cy="20" r="18" fill="#f2c14e" /><Circle cx="20" cy="20" r="14.500" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.500" /><Path d="M20 10l3 6.300 6.900.9-5 4.800 1.200 6.800L20 25.500l-6.100 3.300 1.200-6.800-5-4.800 6.900-.9z" fill="#7d5600" /></Svg>;

const I = {
  cam: 'M4 8h3.500L9 5h6l1.500 3H20a1.500 1.500 0 0 1 1.500 1.500v9A1.500 1.500 0 0 1 20 20H4a1.500 1.500 0 0 1-1.500-1.500v-9A1.500 1.500 0 0 1 4 8zM12 17.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8', mail: 'M3 6h18v12H3zM3 7l9 6 9-6', down: 'M5 9l7 7 7-7', way: 'M12 21s-7-6-7-11.500a7 7 0 0 1 14 0C19 15 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5',
  play: 'M8 5.500v13l10.500-6.500z',
  cal: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4M8.500 15.500l2.500 2.500 4.500-4.500', more: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  home: 'M3 11 12 4l9 7v9h-6v-6H9v6H3z', rank: 'M4 20v-7h5v7M9 20V5h6v15M15 20v-10h5v10M2 20h20', hist: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',
  people: 'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 20c0-4 3-6 7-6s7 2 7 6M16 4.500a4 4 0 0 1 0 7M18 14.500c2.500.8 4 2.600 4 5.500',
  bell: 'M12 22a9 8.500 0 1 0 0-17 9 8.500 0 0 0 0 17M12 9v5l3 2M4 3 1.500 5.500M20 3l2.500 2.500', wallet: 'M4 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12v3M16 13.500h2', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', redo: 'M15 7h5V2M20 7c-3-3-8-4-12-1-5 4-5 11 0 14 3 2 7 1 9-1', undo: 'M9 7H4V2M4 7c3-3 8-4 12-1 5 4 5 11 0 14-3 2-7 1-9-1', close: 'M6 6l12 12M18 6 6 18', sound: 'M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', mute: 'M4 9v6h4l5 4V5L8 9zM17 10l4 4M21 10l-4 4',
  share: 'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8', plus: 'M12 5v14M5 12h14', shuffle: 'M3 7h4l10 10h4M18 14l3 3-3 3M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3', edit: 'M4 20h4L20 8l-4-4L4 16z', swap: 'M7 4v16M4 7l3-3 3 3M17 20V4M14 17l3 3 3-3', right: 'M9 5l7 7-7 7',
  me: 'M12 12a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7', back: 'M15 5l-7 7 7 7', check: 'M5 12.500l5 5L19.500 7', out: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9', bin: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', eye: 'M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', chart: 'M4 4v16h16M8 16v-4M12 16V8M16 16v-6',
  fire: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2-5 1 2 2 2 2 2 0-3 0-5 2-8z', bolt: 'M13 2 5 14h6l-1 8 8-12h-6z', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2', run: 'M3 17l6-6 4 4 8-9M15 6h6v6', star: 'M12 3l2.800 5.900 6.200.8-4.500 4.400 1.100 6.400L12 17.400 6.400 20.500l1.100-6.400L3 9.700l6.200-.8z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2', pair: 'M8 12a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M16 12a3.500 3.500 0 1 0 0-7M2 20c0-4 2.500-6 6-6s6 2 6 6M16 14c3.500 0 6 2 6 6',
};
export const Icon = ({ n, size = 24, color = '#13201d', w = 2 }) => <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={I[n]} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>;
