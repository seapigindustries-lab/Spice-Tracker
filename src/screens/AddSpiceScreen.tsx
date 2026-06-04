import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSpices } from '../hooks/useSpices';
import { BottleType } from '../types/Spice';
import { typeSelectorStyles } from '../styles/typeSelector';

type RootStackParamList = {
  Home: undefined;
  AddSpice: { barcode?: string };
  SpiceDetail: { spiceId: string };
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'AddSpice'>;
type AddSpiceRouteProp = RouteProp<RootStackParamList, 'AddSpice'>;

export function AddSpiceScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<AddSpiceRouteProp>();
  const { addNewSpice, checkBarcode } = useSpices();
  
  const [spiceName, setSpiceName] = useState('');
  const [itemType, setItemType] = useState<BottleType>('spice');
  const [barcode, setBarcode] = useState(route.params?.barcode || '');
  const [loading, setLoading] = useState(false);
  const [showBarcodeInput, setShowBarcodeInput] = useState(false);
  
  const handleSave = async () => {
    if (!spiceName.trim()) {
      Alert.alert('Error', 'Please enter a name');
      return;
    }
    
    setLoading(true);
    try {
      await addNewSpice({
        name: spiceName.trim(),
        type: itemType,
        barcode: barcode || null,
        amountPercent: 100,
        lastRefillDate: null,
      });
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save');
    } finally {
      setLoading(false);
    }
  };
  
  const handleCheckBarcode = async () => {
    if (!barcode.trim()) return;
    
    const existing = await checkBarcode(barcode.trim());
    if (existing) {
      Alert.alert(
        'Spice Exists',
        `${existing.name} is already in your collection. Use that name?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Use Name',
            onPress: () => {
              setSpiceName(existing.name);
            },
          },
        ]
      );
    }
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>Add New Item</Text>
        
        <View style={styles.inputSection}>
          <Text style={styles.label}>Type</Text>
          <View style={typeSelectorStyles.typeSelector}>
            <TouchableOpacity
              style={[
                typeSelectorStyles.typeButton,
                itemType === 'spice' && typeSelectorStyles.typeButtonActive
              ]}
              onPress={() => setItemType('spice')}
            >
              <Text style={[
                typeSelectorStyles.typeButtonText,
                itemType === 'spice' && typeSelectorStyles.typeButtonTextActive
              ]}>
                🧂 Spice
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                typeSelectorStyles.typeButton,
                itemType === 'sauce' && typeSelectorStyles.typeButtonActive
              ]}
              onPress={() => setItemType('sauce')}
            >
              <Text style={[
                typeSelectorStyles.typeButtonText,
                itemType === 'sauce' && typeSelectorStyles.typeButtonTextActive
              ]}>
                🍶 Sauce
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.inputSection}>
          <Text style={styles.label}>Name *</Text>
          <TextInput
            style={styles.input}
            value={spiceName}
            onChangeText={setSpiceName}
            placeholder={itemType === 'spice' ? "e.g., Paprika, Cumin, Oregano" : "e.g., Soy Sauce, Rice Vinegar"}
            placeholderTextColor="#999"
            autoFocus
          />
        </View>
        
        <TouchableOpacity 
          style={styles.toggleButton} 
          onPress={() => setShowBarcodeInput(!showBarcodeInput)}
        >
          <Text style={styles.toggleButtonText}>
            {showBarcodeInput ? '▼ Hide Barcode' : '▶ Add Barcode (Optional)'}
          </Text>
        </TouchableOpacity>
        
        {showBarcodeInput && (
          <View style={styles.inputSection}>
            <Text style={styles.label}>Barcode</Text>
            <View style={styles.barcodeRow}>
              <TextInput
                style={[styles.input, styles.barcodeInput]}
                value={barcode}
                onChangeText={setBarcode}
                placeholder="Enter barcode number"
                placeholderTextColor="#999"
                keyboardType="number-pad"
              />
              <TouchableOpacity 
                style={styles.checkButton}
                onPress={handleCheckBarcode}
                disabled={!barcode.trim()}
              >
                <Text style={styles.checkButtonText}>Check</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.hint}>
              Manual entry - camera scanner coming soon!
            </Text>
          </View>
        )}
        
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.button, styles.saveButton, loading && styles.buttonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.saveButtonText}>Save</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  formContainer: {
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 24,
  },
  inputSection: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    fontSize: 18,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  toggleButton: {
    padding: 12,
    marginBottom: 16,
  },
  toggleButtonText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
  },
  barcodeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  barcodeInput: {
    flex: 1,
  },
  checkButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: 'center',
  },
  checkButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    fontStyle: 'italic',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: 'bold',
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: '#4CAF50',
  },
  saveButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
