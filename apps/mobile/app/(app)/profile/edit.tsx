import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../../../src/lib/api';
import { useAuth } from '../../../src/contexts/AuthContext';
import type { FullProfile } from '@ss/shared';

const inp = { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, backgroundColor: '#fff', marginBottom: 12, color: '#111827' } as const;

export default function EditProfileScreen() {
  const { user: me } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<FullProfile | null>(null);
  const [headline, setHeadline] = useState('');
  const [about, setAbout] = useState('');
  const [saving, setSaving] = useState(false);

  // Skill state
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    if (!me) return;
    api.get<{ data: FullProfile }>(`/users/${me.id}`)
      .then((r) => {
        setProfile(r.data.data);
        setHeadline(r.data.data.headline ?? '');
        setAbout(r.data.data.about ?? '');
      });
  }, [me]);

  async function saveBasicInfo() {
    setSaving(true);
    try {
      await api.patch('/users/me', { headline, about });
      Alert.alert('Saved', 'Profile updated');
    } catch {
      Alert.alert('Error', 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function addSkill() {
    const name = skillInput.trim();
    if (!name) return;
    try {
      await api.post('/users/me/skills', { name });
      setSkillInput('');
      if (me) {
        const r = await api.get<{ data: FullProfile }>(`/users/${me.id}`);
        setProfile(r.data.data);
      }
    } catch {
      Alert.alert('Error', 'Could not add skill');
    }
  }

  async function deleteSkill(id: string) {
    try {
      await api.delete(`/users/me/skills/${id}`);
      setProfile((p) => p ? { ...p, skills: p.skills.filter((s) => s.id !== id) } : p);
    } catch {
      Alert.alert('Error', 'Could not delete skill');
    }
  }

  if (!profile) return <View style={s.center}><ActivityIndicator color="#1d4ed8" /></View>;

  return (
    <ScrollView style={s.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Text style={s.back}>← Back</Text></TouchableOpacity>
        <Text style={s.headerTitle}>Edit Profile</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>Basic info</Text>
        <Text style={s.label}>Headline</Text>
        <TextInput style={inp} value={headline} onChangeText={setHeadline} maxLength={220} placeholder="e.g. Software Engineer" />
        <Text style={s.label}>About</Text>
        <TextInput style={[inp, { height: 100, textAlignVertical: 'top' }]} value={about} onChangeText={setAbout} maxLength={2600} multiline placeholder="Tell your professional story…" />
        <TouchableOpacity style={[s.btn, saving && s.btnDisabled]} onPress={saveBasicInfo} disabled={saving}>
          <Text style={s.btnText}>{saving ? 'Saving…' : 'Save changes'}</Text>
        </TouchableOpacity>
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>Skills</Text>
        <View style={s.row}>
          <TextInput style={[inp, { flex: 1, marginBottom: 0, marginRight: 8 }]} value={skillInput} onChangeText={setSkillInput} placeholder="Add a skill…" />
          <TouchableOpacity style={s.addBtn} onPress={addSkill}><Text style={s.addBtnText}>Add</Text></TouchableOpacity>
        </View>
        <View style={s.skillsWrap}>
          {profile.skills.map((sk) => (
            <View key={sk.id} style={s.skillChip}>
              <Text style={s.skillText}>{sk.name}</Text>
              <TouchableOpacity onPress={() => deleteSkill(sk.id)} style={{ marginLeft: 4 }}>
                <Text style={s.skillDelete}>×</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>Experience &amp; Education</Text>
        <Text style={s.hint}>Use the web app to add or edit experience and education entries.</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  headerTitle: { fontSize: 16, fontWeight: '600', color: '#111827' },
  back: { color: '#1d4ed8', fontSize: 15, width: 60 },
  card: { backgroundColor: '#fff', borderRadius: 16, margin: 12, marginBottom: 0, padding: 16, borderWidth: 1, borderColor: '#e5e7eb' },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: '#111827', marginBottom: 12 },
  label: { fontSize: 12, color: '#6b7280', marginBottom: 4 },
  btn: { backgroundColor: '#1d4ed8', borderRadius: 10, paddingVertical: 10, alignItems: 'center', marginTop: 4 },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  addBtn: { backgroundColor: '#1d4ed8', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10 },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  skillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skillChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#eff6ff', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  skillText: { color: '#1d4ed8', fontSize: 12, fontWeight: '500' },
  skillDelete: { color: '#93c5fd', fontSize: 16, lineHeight: 18 },
  hint: { fontSize: 13, color: '#9ca3af', lineHeight: 20 },
});
