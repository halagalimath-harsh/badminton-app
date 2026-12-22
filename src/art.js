import React from 'react';
import Svg, { Defs, LinearGradient, RadialGradient, Stop, Path, G, Circle, Ellipse, Line, Polygon, Rect } from 'react-native-svg';

// A feather shuttlecock, cork at the bottom.
export function Shuttle({ size = 48, tilt = 0, style }) {
  const f = [[-30, -8], [-20, -13], [-10, -16], [0, -17], [10, -16], [20, -13], [30, -8]];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={style}>
      <Defs>
        <LinearGradient id="sf" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor="#ffffff" /><Stop offset=".6" stopColor="#eef7f5" /><Stop offset="1" stopColor="#b4d3cf" /></LinearGradient>
        <RadialGradient id="sc" cx=".35" cy=".3" r=".9"><Stop offset="0" stopColor="#ffffff" /><Stop offset=".55" stopColor="#ffe7b0" /><Stop offset="1" stopColor="#d99a3c" /></RadialGradient>
      </Defs>
      <G rotation={tilt} origin="50,50">
        {f.map(([x, y], i) => <Path key={i} d={`M${50 + x * .32} 68 L${50 + x * 1.02 - 6} ${26 + y} Q${50 + x * 1.08} ${10 + y * .6} ${50 + x * 1.14 + 6} ${26 + y} Z`} fill="url(#sf)" stroke="#8fb9b4" strokeWidth=".9" />)}
        <Path d="M30 42 Q50 50 70 42 M35 54 Q50 60 65 54" stroke="#e8324f" strokeWidth="2" fill="none" />
        <Path d="M38 66 H62 V72 Q62 90 50 90 Q38 90 38 72 Z" fill="url(#sc)" />
        <Rect x="37" y="65" width="26" height="5" rx="2" fill="#e8324f" />
      </G>
    </Svg>
  );
}

// A player reaching up for a smash.
export function Player({ size = 200, shirt = '#ffffff', skin = '#a86742', hair = '#2a1a18', shorts = '#171a2b', band = '#ffc24a', flip, cheer, style }) {
  return (
    <Svg width={size} height={size * 1.5} viewBox="0 -44 200 300" style={[flip && { transform: [{ scaleX: -1 }] }, style]}>
      <G strokeLinecap="round" fill="none">
        <Path d="M86 160L58 206L40 246" stroke={skin} strokeWidth="20" /><Path d="M106 160L140 196L132 244" stroke={skin} strokeWidth="20" />
        <Path d="M47 228L41 243M133 226L132 242" stroke="#fff" strokeWidth="19" /><Path d="M34 250H58M128 250H152" stroke={band} strokeWidth="13" />
        <Path d="M88 152L70 188M104 152L128 182" stroke={shorts} strokeWidth="32" />
        <Path d={cheer ? 'M78 96L50 70L44 34' : 'M80 98L48 122L36 92'} stroke={skin} strokeWidth="15" /><Path d="M112 94L140 66L150 40" stroke={skin} strokeWidth="15" /><Path d="M149 45L148 49" stroke={band} strokeWidth="17" />
        <Path d="M150 40L160 8" stroke="#e8edf2" strokeWidth="5" />
      </G>
      <Path d="M74 84Q96 74 118 84L118 150Q96 160 74 150Z" fill={shirt} /><Path d={cheer ? 'M80 92L62 78M118 88L130 76' : 'M78 90L62 106M118 88L130 76'} stroke={shirt} strokeWidth="20" strokeLinecap="round" />
      <Path d="M103 80L118 84V150L106 154Z" fill="#000" opacity=".1" /><Path d="M88 80Q96 90 105 80" stroke="#00000022" strokeWidth="4" fill="none" />
      <Rect x="88" y="66" width="16" height="16" rx="6" fill={skin} /><Circle cx="96" cy="50" r="23" fill={skin} /><Circle cx="73" cy="52" r="5" fill={skin} />
      <Path d="M72 48Q68 22 97 21Q124 22 120 46Q112 37 96 38Q80 38 72 48Z" fill={hair} /><Path d="M72 44Q96 33 120 43" stroke={band} strokeWidth="6" fill="none" />
      <Circle cx="95" cy="53" r="2.600" fill="#1b1517" /><Circle cx="110" cy="52" r="2.600" fill="#1b1517" /><Path d="M95 61Q103 69 111 60" stroke="#fff" strokeWidth="3.500" fill="none" strokeLinecap="round" />
      <G rotation="14" origin="168,-16"><Ellipse cx="168" cy="-16" rx="17" ry="24" fill="#ffffff" fillOpacity=".25" stroke={band} strokeWidth="5" />{[-9, -3, 3, 9].map(x => <Line key={x} x1={168 + x} y1={-36 + Math.abs(x) * .4} x2={168 + x} y2={4 - Math.abs(x) * .4} stroke="#fff" strokeWidth="1" />)}{[-14, -7, 0, 7, 14].map(y => <Line key={y} x1={153 + Math.abs(y) * .2} y1={-16 + y} x2={183 - Math.abs(y) * .2} y2={-16 + y} stroke="#fff" strokeWidth="1" />)}</G>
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
export const Crown = ({ size = 30 }) => <Svg width={size} height={size * .7} viewBox="0 0 60 42"><Path d="M5 36 L2 10 L17 21 L30 3 L43 21 L58 10 L55 36 Z" fill="#ffd35c" stroke="#d97a12" strokeWidth="2.500" strokeLinejoin="round" /><Circle cx="30" cy="27" r="4" fill="#e8324f" /></Svg>;

const I = {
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
export const Icon = ({ n, size = 24, color = '#171a2b', w = 2 }) => <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={I[n]} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>;
