import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';

interface Props {
  color?: string;
  height?: number;
}

export default function Barcode({ color = '#333', height = 28 }: Props) {
  const bars = useMemo(() => {
    const result: number[] = [];
    for (let i = 0; i < 38; i++) {
      result.push(Math.random() > 0.5 ? 1 : 2);
    }
    return result;
  }, []);

  return (
    <View style={[styles.container, { height }]}>
      {bars.map((width, i) => (
        <View
          key={i}
          style={{
            width,
            height: i % 5 === 0 ? height : height * 0.75,
            backgroundColor: color,
            marginHorizontal: 0.5,
            borderRadius: 0.5,
            alignSelf: 'flex-end',
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
