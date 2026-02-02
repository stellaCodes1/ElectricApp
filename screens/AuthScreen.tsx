import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet, Alert, Text } from 'react-native';
import { supabase } from '../lib/supabase';

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  async function signIn() {
    if (!email || !password) {
      Alert.alert("Error", "Please enter both email and password");
      return;
    }
    
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        // Check if error is due to unconfirmed email
        if (error.message.includes('Email not confirmed') || error.message.includes('email_not_confirmed')) {
          setNeedsConfirmation(true);
          Alert.alert(
            "Email Not Confirmed", 
            "Please check your email and click the confirmation link. If the link expired, use 'Resend Confirmation' below.",
            [{ text: "OK" }]
          );
        } else {
          Alert.alert("Login Error", error.message);
        }
      } else if (data?.session) {
        // Login successful - session will be updated via auth state change listener
        console.log('Login successful, session:', data.session.user.email);
      }
    } catch (err: any) {
      Alert.alert("Network Error", err.message || "Unable to connect. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  }

  async function signUp() {
    if (!email || !password) {
      Alert.alert("Error", "Please enter both email and password");
      return;
    }
    
    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters long");
      return;
    }
    
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        Alert.alert("Signup Error", error.message);
      } else {
        setNeedsConfirmation(true);
        Alert.alert(
          "Check Your Email", 
          "We've sent you a confirmation email. Please click the link in the email to verify your account. The link expires in 1 hour.",
          [{ text: "OK" }]
        );
      }
    } catch (err: any) {
      Alert.alert("Network Error", err.message || "Unable to connect. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  }

  async function resendConfirmation() {
    if (!email) {
      Alert.alert("Error", "Please enter your email address");
      return;
    }
    
    setLoading(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
      });
      
      if (error) {
        Alert.alert("Error", error.message);
      } else {
        Alert.alert("Success", "A new confirmation email has been sent! Please check your inbox.");
      }
    } catch (err: any) {
      Alert.alert("Network Error", err.message || "Unable to connect. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Electric Booking & Store</Text>
      <TextInput 
        placeholder="Email" 
        onChangeText={setEmail} 
        value={email} 
        style={styles.input} 
        autoCapitalize="none" 
      />
      <TextInput 
        placeholder="Password" 
        onChangeText={setPassword} 
        value={password} 
        secureTextEntry 
        style={styles.input} 
      />
      <View style={{ gap: 10 }}>
        <Button title={loading ? "Loading..." : "Sign In"} onPress={signIn} disabled={loading} />
        <Button title="Sign Up" onPress={signUp} disabled={loading} color="#666" />
        {needsConfirmation && (
          <View style={{ marginTop: 10 }}>
            <Button 
              title="Resend Confirmation Email" 
              onPress={resendConfirmation} 
              disabled={loading}
              color="#007AFF"
            />
            <Text style={styles.helpText}>
              If your confirmation link expired, click above to receive a new one.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
  header: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 30 },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#ddd' },
  helpText: { fontSize: 12, color: '#666', textAlign: 'center', marginTop: 10, paddingHorizontal: 10 },
});