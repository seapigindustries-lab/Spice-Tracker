import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { getAmountColor, getAmountLabel } from '../utils/refillCalculator';

interface AmountSliderProps {
  value: number;
  onChange: (value: number) => void;
}

const PERCENTAGES = [0, 15, 30, 45, 60, 75, 90, 100];

export function AmountSlider({ value, onChange }: AmountSliderProps) {
  const currentIndex = PERCENTAGES.indexOf(value);
  const amountColor = getAmountColor(value);
  
  const handleDecrement = () => {
    if (currentIndex > 0) {
      onChange(PERCENTAGES[currentIndex - 1]);
    }
  };
  
  const handleIncrement = () => {
    if (currentIndex < PERCENTAGES.length - 1) {
      onChange(PERCENTAGES[currentIndex + 1]);
    }
  };
  
  const handleSelect = (percent: number) => {
    onChange(percent);
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.displaySection}>
        <TouchableOpacity style={styles.button} onPress={handleDecrement} disabled={currentIndex === 0}>
          <Text style={[styles.buttonText, currentIndex === 0 && styles.buttonTextDisabled]}>−</Text>
        </TouchableOpacity>
        
        <View style={styles.valueContainer}>
          <Text style={[styles.percentText, { color: amountColor }]}>{value}%</Text>
          <Text style={styles.labelText}>{getAmountLabel(value)}</Text>
        </View>
        
        <TouchableOpacity style={styles.button} onPress={handleIncrement} disabled={currentIndex === PERCENTAGES.length - 1}>
          <Text style={[styles.buttonText, currentIndex === PERCENTAGES.length - 1 && styles.buttonTextDisabled]}>+</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.sliderContainer}>
        <View style={styles.trackBg}>
          <View style={[styles.trackFill, { width: `${value}%`, backgroundColor: amountColor }]} />
        </View>
        
        <View style={styles.ticksContainer}>
          {PERCENTAGES.map((percent) => (
            <TouchableOpacity
              key={percent}
              style={[
                styles.tick,
                { left: `${percent}%` },
                percent === value && { backgroundColor: amountColor, transform: [{ scale: 1.3 }] },
              ]}
              onPress={() => handleSelect(percent)}
            />
          ))}
        </View>
      </View>
      
      <View style={styles.labelsContainer}>
        {PERCENTAGES.map((percent) => (
          <Text
            key={percent}
            style={[
              styles.label,
              percent === value && { color: amountColor, fontWeight: 'bold' },
            ]}
            onPress={() => handleSelect(percent)}
          >
            {percent}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#FFF',
    borderRadius: 12,
  },
  displaySection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  button: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  buttonTextDisabled: {
    color: '#CCC',
  },
  valueContainer: {
    alignItems: 'center',
  },
  percentText: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  labelText: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  sliderContainer: {
    height: 24,
    position: 'relative',
    marginBottom: 8,
  },
  trackBg: {
    position: 'absolute',
    top: 8,
    left: 0,
    right: 0,
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
  },
  trackFill: {
    height: '100%',
    borderRadius: 4,
  },
  ticksContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 24,
  },
  tick: {
    position: 'absolute',
    top: 6,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#999',
    marginLeft: -6,
  },
  labelsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 10,
    color: '#999',
    width: 40,
    textAlign: 'center',
  },
});
