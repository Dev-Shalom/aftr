import React from 'react';
import { View } from 'react-native';
import { T } from './ui';
import { Bar } from './XpBar';

export function AttributeBar({ name, value }: { name: string; value: number }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
        <T v="body">{name}</T>
        <T v="body" style={{ fontVariant: ['tabular-nums'] }}>
          {value}
        </T>
      </View>
      <Bar value={value} max={100} height={6} />
    </View>
  );
}
