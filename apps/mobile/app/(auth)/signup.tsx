import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { api } from '../../src/lib/api';
import { useAuth } from '../../src/contexts/AuthContext';
import type { AuthTokens } from '@ss/shared';

export default function SignupScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function handleSignup() {
    if (!form.firstName || !form.lastName || !form.email || !form.password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post<{ data: AuthTokens }>('/auth/signup', form);
      login(res.data.data);
      router.replace('/(app)/feed');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: { message?: string } } } })
        ?.response?.data?.error?.message ?? 'Signup failed';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Join Sindhishohrat</Text>
        <Text style={styles.subtitle}>Make the most of your professional life</Text>

        {(['firstName', 'lastName'] as const).map((k) => (
          <TextInput
            key={k}
            style={styles.input}
            placeholder={k === 'firstName' ? 'First name' : 'Last name'}
            placeholderTextColor="#9ca3af"
            value={form[k]}
            onChangeText={set(k)}
          />
        ))}
        <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#9ca3af" keyboardType="email-address" autoCapitalize="none" value={form.email} onChangeText={set('email')} />
        <TextInput style={styles.input} placeholder="Password (8+ chars)" placeholderTextColor="#9ca3af" secureTextEntry value={form.password} onChangeText={set('password')} />

        <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleSignup} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Creating account…' : 'Agree & Join'}</Text>
        </TouchableOpacity>

        <Link href="/(auth)/login" style={styles.link}>Already a member? Sign in</Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#f9fafb', alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#1d4ed8', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#6b7280', marginBottom: 28, textAlign: 'center' },
  input: { width: '100%', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, backgroundColor: '#fff', marginBottom: 12, color: '#111827' },
  button: { width: '100%', backgroundColor: '#1d4ed8', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 4 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  link: { marginTop: 20, color: '#1d4ed8', fontSize: 14 },
});
