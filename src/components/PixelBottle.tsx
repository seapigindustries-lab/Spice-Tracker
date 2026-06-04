import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getAmountColor } from '../utils/refillCalculator';

export type BottleType = 'spice' | 'sauce';

interface PixelBottleProps {
  name: string;
  amountPercent: number;
  type?: BottleType;
  size?: 'small' | 'medium' | 'large';
  onPress?: () => void;
}

const PIXEL_SIZE = {
  small: 4,
  medium: 6,
  large: 8,
};

const BOTTLE_STYLES = {
  spice: {
    bodyColor: '#32CD32',
    bodyDark: '#228B22',
    bodyLight: '#98FB98',
    neckColor: '#90EE90',
    capColor: '#8B4513',
    capLight: '#CD853F',
    liquidBase: '#90EE90',
  },
  sauce: {
    bodyColor: '#8B4513',
    bodyDark: '#5D3A1A',
    bodyLight: '#A0522D',
    neckColor: '#D2691E',
    capColor: '#2F4F4F',
    capLight: '#696969',
    liquidBase: '#4A2C0A',
  },
};

export function PixelBottle({ 
  name, 
  amountPercent, 
  type = 'spice', 
  size = 'medium', 
  onPress 
}: PixelBottleProps) {
  const pixel = PIXEL_SIZE[size];
  const fillColor = getAmountColor(amountPercent);
  const fillLevel = Math.round(amountPercent / 15);
  const style = BOTTLE_STYLES[type];
  
  const bottleWidth = type === 'sauce' ? 8 : 7;
  const bottleHeight = type === 'sauce' ? 10 : 12;
  const neckHeight = 2;
  const capHeight = type === 'sauce' ? 3 : 2;
  
  const getPixelColor = (row: number, col: number): string | null => {
    const inNeck = row < neckHeight;
    const inBody = row >= neckHeight && row < neckHeight + bottleHeight;
    const inCap = row >= neckHeight + bottleHeight;
    
    const bodyWidth = bottleWidth;
    const neckWidth = type === 'sauce' ? 4 : 3;
    const capWidth = type === 'sauce' ? 6 : 5;
    
    const bodyStartCol = 0;
    const neckStartCol = (bodyWidth - neckWidth) / 2;
    const capStartCol = (bodyWidth - capWidth) / 2;
    
    if (inCap) {
      const relCol = col - capStartCol;
      if (relCol >= 0 && relCol < capWidth) {
        return row === neckHeight + bottleHeight ? style.capColor : style.capLight;
      }
      return null;
    }
    
    if (inNeck) {
      const relCol = col - neckStartCol;
      if (relCol >= 0 && relCol < neckWidth) {
        return style.neckColor;
      }
      return null;
    }
    
    if (inBody) {
      const relCol = col - bodyStartCol;
      if (relCol >= 0 && relCol < bodyWidth) {
        const bodyRow = row - neckHeight;
        const maxFillRows = bottleHeight * (fillLevel / 6.67);
        
        if (bodyRow >= bottleHeight - maxFillRows - 1) {
          return fillColor;
        }
        
        if (bodyRow === bottleHeight - 1) {
          return style.liquidBase;
        }
        
        const isEdge = relCol === 0 || relCol === bodyWidth - 1;
        if (isEdge) {
          return bodyRow < 2 ? style.neckColor : style.bodyDark;
        }
        
        return bodyRow < 2 ? style.bodyLight : style.bodyColor;
      }
      return null;
    }
    
    return null;
  };
  
  const totalRows = bottleHeight + neckHeight + capHeight;
  const totalCols = bottleWidth;
  
  const pixels: React.ReactNode[] = [];
  for (let row = 0; row < totalRows; row++) {
    for (let col = 0; col < totalCols; col++) {
      const color = getPixelColor(row, col);
      if (color) {
        pixels.push(
          <View
            key={`${row}-${col}`}
            style={[
              styles.pixel,
              {
                width: pixel,
                height: pixel,
                backgroundColor: color,
                left: col * pixel,
                top: row * pixel,
              },
            ]}
          />
        );
      }
    }
  }
  
  const displayName = name.length > 8 ? name.substring(0, 7) + '...' : name;
  
  return (
    <View style={[styles.container, { width: totalCols * pixel + 8, height: totalRows * pixel + 24 }]} onTouchEnd={onPress}>
      <View style={[styles.bottle, { width: totalCols * pixel, height: totalRows * pixel }]}>
        {pixels}
      </View>
      <Text style={[styles.label, { fontSize: size === 'small' ? 10 : size === 'large' ? 14 : 12 }]}>
        {displayName}
      </Text>
      <Text style={[styles.percent, { color: fillColor, fontSize: size === 'small' ? 9 : size === 'large' ? 12 : 10 }]}>
        {amountPercent}%
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 4,
  },
  bottle: {
    position: 'relative',
  },
  pixel: {
    position: 'absolute',
  },
  label: {
    color: '#333',
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
  },
  percent: {
    fontWeight: 'bold',
  },
});
