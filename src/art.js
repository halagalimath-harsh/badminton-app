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

// Floodlit hall: beams, crowd shadow, court in perspective, racket and shuttle in flight.
export function Hall({ width, height }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
      <Defs>
        <LinearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#0c5a58" /><Stop offset=".55" stopColor="#0a4647" /><Stop offset="1" stopColor="#04262b" /></LinearGradient>
        <LinearGradient id="hb" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#f3ffe9" stopOpacity=".5" /><Stop offset="1" stopColor="#f3ffe9" stopOpacity="0" /></LinearGradient>
        <LinearGradient id="hc" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#128a7c" /><Stop offset="1" stopColor="#0a5f5b" /></LinearGradient>
        <LinearGradient id="hr" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#ffb06b" /><Stop offset="1" stopColor="#e8324f" /></LinearGradient>
        <LinearGradient id="ht" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor="#ffd35c" stopOpacity="0" /><Stop offset="1" stopColor="#ffd35c" stopOpacity=".95" /></LinearGradient>
      </Defs>
      <Rect width="400" height="300" fill="url(#hs)" />
      {[0, 1].map(r => [...Array(24)].map((_, i) => <Ellipse key={r + '-' + i} cx={i * 18 + r * 9 - 4} cy={150 + r * 10} rx="8" ry="10" fill={r ? '#06363a' : '#083f42'} />))}
      <Rect x="0" y="166" width="400" height="140" fill="#052c31" />
      <Polygon points="40,18 100,18 210,300 -60,300" fill="url(#hb)" />
      <Polygon points="300,18 360,18 460,300 190,300" fill="url(#hb)" />
      {[40, 300].map(x => <G key={x}><Rect x={x} y="8" width="60" height="16" rx="5" fill="#052c31" />{[0, 1, 2, 3].map(i => <Circle key={i} cx={x + 9 + i * 14} cy="16" r="5" fill="#fffbe0" />)}</G>)}
      <Polygon points="104,182 296,182 392,300 8,300" fill="url(#hc)" stroke="#fff" strokeWidth="3" />
      <G stroke="#ffffff" strokeWidth="2" opacity=".9">
        <Line x1="200" y1="182" x2="200" y2="206" /><Line x1="85" y1="206" x2="315" y2="206" /><Line x1="50" y1="248" x2="350" y2="248" />
        <Line x1="200" y1="248" x2="200" y2="300" /><Line x1="120" y1="182" x2="38" y2="300" /><Line x1="280" y1="182" x2="362" y2="300" />
      </G>
      <G><Rect x="58" y="186" width="5" height="46" rx="2" fill="#ffd35c" /><Rect x="337" y="186" width="5" height="46" rx="2" fill="#ffd35c" />
        <Rect x="62" y="190" width="276" height="26" fill="#021519" opacity=".38" />
        {[...Array(34)].map((_, i) => <Line key={i} x1={66 + i * 8} y1="192" x2={66 + i * 8} y2="216" stroke="#e8fffb" strokeWidth=".6" opacity=".6" />)}
        {[198, 204, 210].map(y => <Line key={y} x1="62" y1={y} x2="338" y2={y} stroke="#e8fffb" strokeWidth=".6" opacity=".6" />)}
        <Rect x="62" y="187" width="276" height="5" fill="#fff" /></G>
      <Path d="M120 150 Q190 40 282 66 L282 74 Q196 56 120 150 Z" fill="url(#ht)" />
      <G rotation="-38" origin="98,170">
        <Rect x="94" y="176" width="8" height="42" rx="2" fill="#cfe8e4" /><Rect x="91" y="212" width="14" height="52" rx="5" fill="#e8324f" /><Rect x="91" y="224" width="14" height="3" fill="#ffb06b" /><Rect x="91" y="236" width="14" height="3" fill="#ffb06b" />
        <Ellipse cx="98" cy="132" rx="35" ry="46" fill="#ffffff" fillOpacity=".08" stroke="url(#hr)" strokeWidth="7" />
        <G stroke="#ffffff" strokeWidth="1" opacity=".75">{[-24, -16, -8, 0, 8, 16, 24].map(x => { const h = 42 * Math.sqrt(1 - (x / 32) ** 2); return <Line key={x} x1={98 + x} y1={132 - h} x2={98 + x} y2={132 + h} />; })}
          {[-32, -24, -16, -8, 0, 8, 16, 24, 32].map(y => { const w = 32 * Math.sqrt(1 - (y / 43) ** 2); return <Line key={y} x1={98 - w} y1={132 + y} x2={98 + w} y2={132 + y} />; })}</G>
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
export const Crown = ({ size = 30 }) => <Svg width={size} height={size * .7} viewBox="0 0 60 42"><Path d="M5 36 L2 10 L17 21 L30 3 L43 21 L58 10 L55 36 Z" fill="#ffd35c" stroke="#d97a12" strokeWidth="2.500" strokeLinejoin="round" /><Circle cx="30" cy="27" r="4" fill="#e8324f" /></Svg>;

const I = {
  home: 'M3 11 12 4l9 7v9h-6v-6H9v6H3z', rank: 'M4 20v-7h5v7M9 20V5h6v15M15 20v-10h5v10M2 20h20', hist: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',
  people: 'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 20c0-4 3-6 7-6s7 2 7 6M16 4.500a4 4 0 0 1 0 7M18 14.500c2.500.8 4 2.600 4 5.500',
  undo: 'M9 7H4V2M4 7c3-3 8-4 12-1 5 4 5 11 0 14-3 2-7 1-9-1', close: 'M6 6l12 12M18 6 6 18', sound: 'M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', mute: 'M4 9v6h4l5 4V5L8 9zM17 10l4 4M21 10l-4 4',
  share: 'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8', plus: 'M12 5v14M5 12h14', shuffle: 'M3 7h4l10 10h4M18 14l3 3-3 3M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3', edit: 'M4 20h4L20 8l-4-4L4 16z', swap: 'M7 4v16M4 7l3-3 3 3M17 20V4M14 17l3 3 3-3', right: 'M9 5l7 7-7 7',
  fire: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2-5 1 2 2 2 2 2 0-3 0-5 2-8z', bolt: 'M13 2 5 14h6l-1 8 8-12h-6z', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2', run: 'M3 17l6-6 4 4 8-9M15 6h6v6', star: 'M12 3l2.800 5.900 6.200.8-4.500 4.400 1.100 6.400L12 17.400 6.400 20.500l1.100-6.400L3 9.700l6.200-.8z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2', pair: 'M8 12a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M16 12a3.500 3.500 0 1 0 0-7M2 20c0-4 2.500-6 6-6s6 2 6 6M16 14c3.500 0 6 2 6 6',
};
export const Icon = ({ n, size = 24, color = '#fff', w = 2 }) => <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={I[n]} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>;
