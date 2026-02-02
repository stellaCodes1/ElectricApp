import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lrxfmsyxufnamchpckre.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxyeGZtc3l4dWZuYW1jaHBja3JlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY5ODk1NTUsImV4cCI6MjA4MjU2NTU1NX0.P-PDnJqmCi_XI7zqhEP6g1gZl3EUtF4dBOwQrI3PWPY';

// Create the client with the required Auth configuration for React Native
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage as any, // Cast to any to avoid strict type mismatches with AsyncStorage
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  // Note: Custom fetch wrapper removed for better compatibility
  // Network errors are handled in individual components
});