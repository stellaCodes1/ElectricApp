import React from 'react';
import { View, Text, FlatList, Button, StyleSheet } from 'react-native';
import { useCart } from '../context/CartContext';

export default function CartScreen() {
  const { cart, removeFromCart, clearCart } = useCart();
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <View style={styles.container}>
      <FlatList
        data={cart}
        keyExtractor={(item, index) => item.id + index}
        renderItem={({ item }) => (
          <View style={styles.cartItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text>{item.type === 'service' ? `Date: ${item.scheduled_for?.toLocaleDateString()}` : `Qty: ${item.quantity}`}</Text>
            </View>
            <Text style={styles.price}>${(item.price * item.quantity).toFixed(2)}</Text>
            <Button title="X" color="red" onPress={() => removeFromCart(item.id)} />
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Your cart is empty</Text>}
      />
      
      {cart.length > 0 && (
        <View style={styles.footer}>
          <Text style={styles.totalText}>Total: ${total.toFixed(2)}</Text>
          <Button title="Checkout" onPress={() => alert("Checking out...")} />
          <View style={{ marginTop: 10 }}>
            <Button title="Clear All" color="#666" onPress={clearCart} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  cartItem: { flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderColor: '#eee' },
  itemName: { fontSize: 16, fontWeight: 'bold' },
  price: { fontSize: 16, marginHorizontal: 10 },
  empty: { textAlign: 'center', marginTop: 50, color: '#999' },
  footer: { padding: 20, borderTopWidth: 2, borderColor: '#eee' },
  totalText: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 }
});