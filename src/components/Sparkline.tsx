import React from 'react';
import Svg, { Circle, Polyline } from 'react-native-svg';
import { useTheme } from '../theme';

export function Sparkline({ data, width = 120, height = 32 }: { data: number[]; width?: number; height?: number }) {
  const t = useTheme();
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pad = 4;
  const pts = data.map((v, i) => {
    const x = pad + (i * (width - pad * 2)) / (data.length - 1);
    const y = height - pad - ((v - min) / span) * (height - pad * 2);
    return [x, y] as const;
  });
  const last = pts[pts.length - 1];
  return (
    <Svg width={width} height={height} accessibilityLabel={`Progress: ${data.join(', ')}`}>
      <Polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={t.gold} strokeWidth={2} strokeLinejoin="round" />
      <Circle cx={last[0]} cy={last[1]} r={3} fill={t.accent} />
    </Svg>
  );
}
