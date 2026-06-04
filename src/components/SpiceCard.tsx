import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Spice } from '../types/Spice';
import { getAmountColor, formatDate, calculateRefillEstimate, getEstimateColor } from '../utils/refillCalculator';

interface SpiceCardProps {
  spice: Spice;
  onPress: () => void;
  onRefill: () => void;
}

export function SpiceCard({ spice, onPress, onRefill }: SpiceCardProps) {
  const amountColor = getAmountColor(spice.amountPercent);
  const estimate = calculateRefillEstimate(spice);
  const estimateColor = getEstimateColor(estimate.daysRemaining);
  
  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.leftSection}>
        <Text style={styles.name}>{spice.name}</Text>
        <View style={styles.amountContainer}>
          <View style={styles.amountBarBg}>
            <View
              style={[
                styles.amountBarFill,
                { width: `${spice.amountPercent}%`, backgroundColor: amountColor },
              ]}
            />
          </View>
          <Text style={[styles.amountText, { color: amountColor }]}>{spice.amountPercent}%</Text>
        </View>
        <Text style={styles.dateText}>
          Updated: {formatDate(spice.dateUpdated)}
        </Text>
      </View>
      
      <View style={styles.rightSection}>
        {estimate.daysRemaining !== null && spice.amountPercent < 100 && (
          <View style={styles.estimateContainer}>
            <Text style={[styles.estimateText, { color: estimateColor }]}>
              {estimate.daysRemaining === 0 ? 'Due now!' : `${estimate.daysRemaining}d`}
            </Text>
            <Text style={styles.confidenceText}>
              {estimate.basedOnRefills} refill{estimate.basedOnRefills !== 1 ? 's' : ''}
            </Text>
          </View>
        )}
        <TouchableOpacity
          style={[
            styles.refillButton,
            spice.amountPercent >= 100 && styles.refillButtonDisabled,
          ]}
          onPress={onRefill}
          disabled={spice.amountPercent >= 100}
        >
          <Text style={styles.refillButtonText}>
            {spice.amountPercent >= 100 ? 'Full' : 'Refill'}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  leftSection: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  amountBarBg: {
    flex: 1,
    height: 12,
    backgroundColor: '#E0E0E0',
    borderRadius: 6,
    overflow: 'hidden',
    marginRight: 12,
  },
  amountBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  amountText: {
    fontSize: 14,
    fontWeight: 'bold',
    width: 45,
    textAlign: 'right',
  },
  dateText: {
    fontSize: 12,
    color: '#666',
  },
  rightSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 16,
  },
  estimateContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  estimateText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  confidenceText: {
    fontSize: 10,
    color: '#999',
  },
  refillButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  refillButtonDisabled: {
    backgroundColor: '#BDBDBD',
  },
  refillButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
