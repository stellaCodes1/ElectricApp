import 'react-native-url-polyfill/auto';
import { enableScreens } from 'react-native-screens';
enableScreens();

import React, { useState, useEffect } from 'react';
import { Button, View, Text, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Session } from '@supabase/supabase-js';

// Internal Imports
import { supabase } from './lib/supabase';
import { CartProvider, useCart } from './context/CartContext';
import AuthScreen from './screens/AuthScreen';
import CatalogScreen from './screens/CatalogScreen';
import DetailsScreen from './screens/DetailsScreen';
import CartScreen from './screens/CartScreen';
import type { RootStackParamList } from './types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Added proper typing for navigation in CartIcon
function CartIcon({ navigation }: { navigation: any }) {
  const { cart } = useCart();
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <View style={{ marginRight: 10 }}>
      <Button 
        title={`Cart (${itemCount})`} 
        onPress={() => navigation.navigate('Cart')} 
        color="#007AFF"
      />
    </View>
  );
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // 2. Listen for changes (Login/Logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ marginTop: 10 }}>Connecting to Store...</Text>
      </View>
    );
  }

  return (
    <CartProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerBackTitle: 'Back' }}>
          {session && session.user ? (
            <>
              <Stack.Screen 
                name="Catalog" 
                component={CatalogScreen} 
                options={({ navigation }) => ({ 
                  title: 'Electric Shop',
                  headerRight: () => <CartIcon navigation={navigation} />
                })} 
              />
              <Stack.Screen 
                name="Details" 
                component={DetailsScreen} 
                options={{ title: 'Item Details' }}
              />
              <Stack.Screen 
                name="Cart" 
                component={CartScreen} 
                options={{ title: 'Your Bookings' }}
              />
            </>
          ) : (
            <Stack.Screen 
              name="Login" 
              component={AuthScreen} 
              options={{ headerShown: false }} 
            />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </CartProvider>
  );
}