import React, { useEffect, useState } from 'react';
import { FlatList, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { supabase } from '../lib/supabase';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Catalog'>;

export default function CatalogScreen({ navigation }: Props) {
  const [items, setItems] = useState<any[]>([]);
  const [filter, setFilter] = useState<'product' | 'service'>('product');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCatalog();
  }, []);

  async function fetchCatalog() {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('catalog').select('*');
      if (error) {
        // Supabase API error (e.g., table doesn't exist, permission denied)
        console.warn('Catalog API error:', error.message);
        setItems([]);
      } else if (data) {
        setItems(data);
      } else {
        setItems([]);
      }
    } catch (err: any) {
      // Network-level error (no internet, timeout, etc.)
      console.warn('Network error - device may be offline or Supabase unreachable');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  const filteredItems = items.filter(item => item.type === filter);

  return (
    <View style={styles.container}>
      <View style={styles.tabContainer}>
        <TouchableOpacity onPress={() => setFilter('product')} style={[styles.tab, filter === 'product' && styles.activeTab]}>
          <Text style={filter === 'product' ? styles.activeText : styles.tabText}>Electronics</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setFilter('service')} style={[styles.tab, filter === 'service' && styles.activeTab]}>
          <Text style={filter === 'service' ? styles.activeText : styles.tabText}>Installations</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.card}
              onPress={() => navigation.navigate('Details', { item })}
            >
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemPrice}>${item.price}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.loadingContainer}>
              <Text style={styles.emptyText}>No items available</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  tabContainer: { flexDirection: 'row', borderBottomWidth: 1, borderColor: '#eee' },
  tab: { flex: 1, padding: 15, alignItems: 'center' },
  activeTab: { borderBottomWidth: 3, borderColor: '#007AFF' },
  tabText: { color: '#888' },
  activeText: { color: '#007AFF', fontWeight: 'bold' },
  card: { padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee' },
  itemName: { fontSize: 18, fontWeight: '500' },
  itemPrice: { color: '#2ecc71', marginTop: 5, fontSize: 16 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingText: { fontSize: 16, color: '#666' },
  emptyText: { fontSize: 16, color: '#999', textAlign: 'center' }
});