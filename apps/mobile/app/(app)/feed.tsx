import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';

export default function FeedScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.replace('/(auth)/login');
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>Sindhishohrat</Text>
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <TouchableOpacity onPress={() => router.push('/(app)/connections')}>
            <Text style={styles.logoutBtn}>Connections</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push(`/(app)/profile/${user?.id}`)}>
            <Text style={styles.logoutBtn}>Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout}>
            <Text style={styles.logoutBtn}>Sign out</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.welcome}>Welcome, {user?.firstName}!</Text>
        <Text style={styles.placeholder}>Feed coming soon — posts, connections &amp; more</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb', paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 56 },
  logo: { fontSize: 18, fontWeight: 'bold', color: '#1d4ed8' },
  logoutBtn: { fontSize: 14, color: '#6b7280' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  welcome: { fontSize: 20, fontWeight: '600', color: '#111827', marginBottom: 8 },
  placeholder: { fontSize: 14, color: '#9ca3af', textAlign: 'center' },
});
