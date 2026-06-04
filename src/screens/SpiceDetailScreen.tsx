import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSpices } from '../hooks/useSpices';
import { AmountSlider } from '../components/AmountSlider';
import { formatDate, calculateRefillEstimate, getEstimateColor } from '../utils/refillCalculator';

type RootStackParamList = {
  Home: undefined;
  AddSpice: { barcode?: string };
  SpiceDetail: { spiceId: string };
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'SpiceDetail'>;
type SpiceDetailRouteProp = RouteProp<RootStackParamList, 'SpiceDetail'>;

export function SpiceDetailScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<SpiceDetailRouteProp>();
  const { getSpiceById, updateSpiceAmount, refill, removeSpice } = useSpices();
  
  const [spice, setSpice] = useState(getSpiceById(route.params.spiceId));
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  
  useEffect(() => {
    const loadedSpice = getSpiceById(route.params.spiceId);
    setSpice(loadedSpice);
    if (loadedSpice) {
      setEditName(loadedSpice.name);
    }
  }, [route.params.spiceId]);
  
  if (!spice) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Spice not found</Text>
      </View>
    );
  }
  
  const estimate = calculateRefillEstimate(spice);
  const estimateColor = getEstimateColor(estimate.daysRemaining);
  
  const handleAmountChange = async (newAmount: number) => {
    await updateSpiceAmount(spice.id, newAmount);
    const updated = getSpiceById(spice.id);
    setSpice(updated);
  };
  
  const handleRefill = async () => {
    await refill(spice.id);
    const updated = getSpiceById(spice.id);
    setSpice(updated);
  };
  
  const handleDelete = () => {
    Alert.alert(
      'Delete Spice',
      `Are you sure you want to delete ${spice.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await removeSpice(spice.id);
            navigation.goBack();
          },
        },
      ]
    );
  };
  
  const handleSaveName = async () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }
    
    const { updateSpice } = await import('../database/spiceDb');
    const updated = { ...spice, name: editName.trim(), dateUpdated: Date.now() };
    await updateSpice(updated);
    
    setSpice(updated);
    setIsEditing(false);
  };
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        {isEditing ? (
          <View style={styles.editContainer}>
            <TextInput
              style={styles.editInput}
              value={editName}
              onChangeText={setEditName}
              autoFocus
            />
            <View style={styles.editButtons}>
              <TouchableOpacity
                style={[styles.editButton, styles.cancelEditButton]}
                onPress={() => {
                  setIsEditing(false);
                  setEditName(spice.name);
                }}
              >
                <Text style={styles.cancelEditText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.editButton, styles.saveEditButton]}
                onPress={handleSaveName}
              >
                <Text style={styles.saveEditText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.nameContainer}>
            <Text style={styles.name}>{spice.name}</Text>
            <TouchableOpacity onPress={() => setIsEditing(true)}>
              <Text style={styles.editLabel}>Edit</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      
      {spice.barcode && (
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Barcode:</Text>
          <Text style={styles.infoValue}>{spice.barcode}</Text>
        </View>
      )}
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Amount</Text>
        <AmountSlider
          value={spice.amountPercent}
          onChange={handleAmountChange}
        />
      </View>
      
      {spice.amountPercent < 100 && estimate.daysRemaining !== null && (
        <View style={styles.estimateCard}>
          <Text style={styles.estimateTitle}>Estimated Refill</Text>
          <Text style={[styles.estimateDays, { color: estimateColor }]}>
            {estimate.daysRemaining === 0
              ? 'Due now!'
              : `${estimate.daysRemaining} days`}
          </Text>
          <Text style={styles.estimateConfidence}>
            Based on {estimate.basedOnRefills} refill{estimate.basedOnRefills !== 1 ? 's' : ''}
            {estimate.confidence === 'low' && ' (collect more data)'}
          </Text>
        </View>
      )}
      
      <View style={styles.section}>
        <TouchableOpacity
          style={[
            styles.refillButton,
            spice.amountPercent >= 100 && styles.refillButtonDisabled,
          ]}
          onPress={handleRefill}
          disabled={spice.amountPercent >= 100}
        >
          <Text style={styles.refillButtonText}>
            {spice.amountPercent >= 100 ? 'Already Full' : 'Refill Now'}
          </Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.datesSection}>
        <View style={styles.dateRow}>
          <Text style={styles.dateLabel}>Purchased:</Text>
          <Text style={styles.dateValue}>{formatDate(spice.datePurchased)}</Text>
        </View>
        <View style={styles.dateRow}>
          <Text style={styles.dateLabel}>Last Updated:</Text>
          <Text style={styles.dateValue}>{formatDate(spice.dateUpdated)}</Text>
        </View>
        {spice.lastRefillDate && (
          <View style={styles.dateRow}>
            <Text style={styles.dateLabel}>Last Refill:</Text>
            <Text style={styles.dateValue}>{formatDate(spice.lastRefillDate)}</Text>
          </View>
        )}
      </View>
      
      {spice.depletionHistory.length > 0 && (
        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Refill History</Text>
          <View style={styles.historyGrid}>
            {spice.depletionHistory.map((days, index) => (
              <View key={index} style={styles.historyItem}>
                <Text style={styles.historyDays}>{days}</Text>
                <Text style={styles.historyLabel}>days</Text>
              </View>
            ))}
          </View>
          <Text style={styles.historyAvg}>
            Average:{' '}
            {Math.round(
              spice.depletionHistory.reduce((a, b) => a + b, 0) /
                spice.depletionHistory.length
            )}{' '}
            days
          </Text>
        </View>
      )}
      
      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <Text style={styles.deleteButtonText}>Delete Spice</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#FFF',
    padding: 20,
    marginBottom: 16,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  editLabel: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  editContainer: {
    gap: 12,
  },
  editInput: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    borderBottomWidth: 2,
    borderBottomColor: '#4CAF50',
    paddingVertical: 8,
  },
  editButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  editButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelEditButton: {
    backgroundColor: '#F5F5F5',
  },
  cancelEditText: {
    color: '#666',
    fontWeight: 'bold',
  },
  saveEditButton: {
    backgroundColor: '#4CAF50',
  },
  saveEditText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  infoRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  section: {
    padding: 20,
    backgroundColor: '#FFF',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  estimateCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  estimateTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  estimateDays: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  estimateConfidence: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  refillButton: {
    backgroundColor: '#4CAF50',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  refillButtonDisabled: {
    backgroundColor: '#BDBDBD',
  },
  refillButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  datesSection: {
    backgroundColor: '#FFF',
    padding: 20,
    marginBottom: 16,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dateLabel: {
    fontSize: 14,
    color: '#666',
  },
  dateValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  historySection: {
    backgroundColor: '#FFF',
    padding: 20,
    marginBottom: 16,
  },
  historyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  historyItem: {
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 60,
  },
  historyDays: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  historyLabel: {
    fontSize: 10,
    color: '#666',
  },
  historyAvg: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  deleteButton: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F44336',
  },
  deleteButtonText: {
    color: '#F44336',
    fontWeight: 'bold',
    fontSize: 16,
  },
  errorText: {
    fontSize: 18,
    color: '#F44336',
    textAlign: 'center',
    marginTop: 40,
  },
});
