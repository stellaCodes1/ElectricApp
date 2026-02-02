import React, { useState, useEffect } from 'react';
import { View, Text, Button, StyleSheet, Alert, Platform } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useCart } from '../context/CartContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Details'>;

export default function DetailsScreen({ route, navigation }: Props) {
  const { item } = route.params;
  const { addToCart } = useCart();
  
  const [date, setDate] = useState<Date>(new Date());
  const [showPicker, setShowPicker] = useState(false);

  // Cleanup: Close picker when component unmounts or navigates away
  useEffect(() => {
    return () => {
      if (Platform.OS === 'android' && showPicker) {
        setShowPicker(false);
      }
    };
  }, [showPicker]);

  const handleAction = () => {
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      type: item.type,
      quantity: 1,
      scheduled_for: item.type === 'service' ? date : undefined,
    });
    Alert.alert("Success", `${item.name} added to cart!`);
    navigation.goBack();
  };

  // Handle DateTimePicker change event - fix for Android dismiss error
  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    try {
      // Only update date if user didn't cancel (Android) or if date was selected
      if (event.type !== 'dismissed' && selectedDate) {
        setDate(selectedDate);
      }
      // Don't auto-close on Android - let user click "Done" button
    } catch (error: any) {
      // Silently handle any dismiss errors
      if (error?.message?.includes('dismiss')) {
        // Ignore dismiss errors - they're harmless
        return;
      }
      console.warn('DateTimePicker error:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{item.name}</Text>
      <Text>{item.description}</Text>
      <Text style={styles.price}>Price: ${item.price}</Text>
      
      {item.type === 'service' && (
        <View style={{ marginVertical: 20 }}>
          <Text style={{ marginBottom: 10 }}>Select Installation Date:</Text>
          {Platform.OS === 'android' ? (
            <>
              <Button 
                title={`Selected: ${date.toLocaleDateString()} ${date.toLocaleTimeString()}`}
                onPress={() => setShowPicker(true)}
              />
              {showPicker && (
                <View style={{ marginTop: 10 }}>
                  <DateTimePicker 
                    key="android-datetime-picker"
                    value={date} 
                    mode="datetime" 
                    display="spinner"
                    onChange={onDateChange}
                    minimumDate={new Date()}
                  />
                  <Button 
                    title="Done" 
                    onPress={() => setShowPicker(false)}
                    color="#007AFF"
                  />
                </View>
              )}
            </>
          ) : (
            <DateTimePicker 
              key="ios-datetime-picker"
              value={date} 
              mode="datetime" 
              display="default" 
              onChange={onDateChange}
              minimumDate={new Date()}
            />
          )}
        </View>
      )}

      <Button 
        title={item.type === 'service' ? "Confirm Booking" : "Add to Cart"} 
        onPress={handleAction} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold' },
  price: { fontSize: 20, marginVertical: 10, color: 'green' }
});