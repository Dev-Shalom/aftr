import React from 'react';
import Svg, { Path, Polygon } from 'react-native-svg';

export function Chevron({ size = 24, color = '#FFFFFF' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={(size * 78) / 120} viewBox="0 0 120 78">
      <Polygon points="0,78 50,0 70,0 120,78 95,78 60,26 25,78" fill={color} />
    </Svg>
  );
}

export function Wordmark({ width = 220, color = '#FFFFFF' }: { width?: number; color?: string }) {
  return (
    <Svg width={width} height={(width * 90) / 455} viewBox="0 0 455 90">
      <Polygon points="0,78 50,0 70,0 120,78 95,78 60,26 25,78" fill={color} />
      <Polygon points="132,0 200,0 200,17 156,17 156,34 192,34 192,50 156,50 156,78 132,78" fill={color} />
      <Polygon points="207,0 327,0 327,17 279,17 279,78 255,78 255,17 207,17" fill={color} />
      <Path
        fillRule="evenodd"
        fill={color}
        d="M337 0H425Q455 0 455 28Q455 50 428 54L455 90H425L395 56H361V78H337Z M361 17V40H420Q431 40 431 28Q431 17 420 17Z"
      />
    </Svg>
  );
}
