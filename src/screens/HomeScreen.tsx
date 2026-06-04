import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSpices } from '../hooks/useSpices';
import { PixelBottle } from '../components/PixelBottle';
import { SpiceCard } from '../components/SpiceCard';
import { Spice } from '../types/Spice';

type RootStackParamList = {
  Home: undefined;
  AddSpice: { barcode?: string };
  SpiceDetail: { spiceId: string };
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { spices, loading, error, refresh, refill } = useSpices();
  const [viewMode, setViewMode] = useState<'rack' | 'list'>('rack');
  const [refreshing, setRefreshing] = useState(false);
  
  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };
  
  const handleAddSpice = () => {
    navigation.navigate('AddSpice', {});
  };
  
  const handleSpicePress = (spice: Spice) => {
    navigation.navigate('SpiceDetail', { spiceId: spice.id });
  };
  
  const handleRefill = async (spice: Spice) => {
    await refill(spice.id);
  };
  
  const renderPixelRack = () => (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.rackContainer}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      <View style={styles.rackFrame}>
        <View style={styles.rackShelf}>
          {spices.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No spices yet!</Text>
              <Text style={styles.emptySubtext}>Tap + to add your first spice</Text>
            </View>
          ) : (
            <View style={styles.bottleGrid}>
              {spices.map((spice) => (
                <PixelBottle
                  key={spice.id}
                  name={spice.name}
                  type={spice.type}
                  amountPercent={spice.amountPercent}
                  size="medium"
                  onPress={() => handleSpicePress(spice)}
                />
              ))}
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
  
  const renderListView = () => (
    <FlatList
      data={spices}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <SpiceCard
          spice={item}
          onPress={() => handleSpicePress(item)}
          onRefill={() => handleRefill(item)}
        />
      )}
      contentContainerStyle={styles.listContainer}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
      ListEmptyComponent={
        <View style={styles.emptyListState}>
          <Text style={styles.emptyText}>No spices yet!</Text>
          <Text style={styles.emptySubtext}>Tap + to add your first spice</Text>
        </View>
      }
    />
  );
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Spice Rack</Text>
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[styles.toggleButton, viewMode === 'rack' && styles.toggleButtonActive]}
            onPress={() => setViewMode('rack')}
          >
            <Text style={[styles.toggleText, viewMode === 'rack' && styles.toggleTextActive]}>
              Rack
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, viewMode === 'list' && styles.toggleButtonActive]}
            onPress={() => setViewMode('list')}
          >
            <Text style={[styles.toggleText, viewMode === 'list' && styles.toggleTextActive]}>
              List
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      
      {viewMode === 'rack' ? renderPixelRack() : renderListView()}
      
      <TouchableOpacity style={styles.fab} onPress={handleAddSpice}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: '#FFF',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
    padding: 2,
  },
  toggleButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  toggleButtonActive: {
    backgroundColor: '#FFF',
  },
  toggleText: {
    fontSize: 14,
    color: '#666',
  },
  toggleTextActive: {
    fontWeight: 'bold',
    color: '#333',
  },
  scrollView: {
    flex: 1,
  },
  rackContainer: {
    padding: 16,
  },
  rackFrame: {
    backgroundColor: '#8B4513',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  rackShelf: {
    backgroundColor: '#DEB887',
    borderRadius: 4,
    padding: 16,
    minHeight: 200,
  },
  bottleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 16,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyListState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
  listContainer: {
    paddingVertical: 8,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  fabText: {
    fontSize: 32,
    color: '#FFF',
    fontWeight: '300',
  },
});
