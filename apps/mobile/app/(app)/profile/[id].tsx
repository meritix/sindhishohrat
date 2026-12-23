import { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api } from '../../../src/lib/api';
import { useAuth } from '../../../src/contexts/AuthContext';
import type { FullProfile, ExperienceItem, EducationItem, ConnectionStatusResult } from '@ss/shared';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function formatExpDates(e: ExperienceItem) {
  const start = `${MONTHS[e.startMonth - 1]} ${e.startYear}`;
  const end = e.current ? 'Present' : e.endYear ? `${MONTHS[(e.endMonth ?? 1) - 1]} ${e.endYear}` : '';
  return `${start} – ${end}`;
}

function formatEduYears(e: EducationItem) {
  return e.current ? `${e.startYear} – Present` : e.endYear ? `${e.startYear} – ${e.endYear}` : `${e.startYear}`;
}

export default function ProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user: me } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<FullProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [connStatus, setConnStatus] = useState<ConnectionStatusResult | null>(null);
  const [connLoading, setConnLoading] = useState(false);
  const isOwn = me?.id === id;

  useEffect(() => {
    api.get<{ data: FullProfile }>(`/users/${id}`)
      .then((r) => setProfile(r.data.data))
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!me || isOwn || !id) return;
    api.get<{ data: ConnectionStatusResult }>(`/connections/status/${id}`)
      .then((r) => setConnStatus(r.data.data))
      .catch(() => {});
  }, [id, me, isOwn]);

  const refreshConnStatus = useCallback(() => {
    if (!id) return;
    api.get<{ data: ConnectionStatusResult }>(`/connections/status/${id}`)
      .then((r) => setConnStatus(r.data.data))
      .catch(() => {});
  }, [id]);

  async function handleConnect() {
    setConnLoading(true);
    try {
      if (!connStatus || connStatus.status === 'NONE') {
        await api.post('/connections', { receiverId: id });
      } else if (connStatus.status === 'PENDING' && connStatus.isSender) {
        await api.delete(`/connections/${connStatus.connectionId}/withdraw`);
      } else if (connStatus.status === 'PENDING' && !connStatus.isSender) {
        await api.post(`/connections/${connStatus.connectionId}/accept`);
      }
      refreshConnStatus();
    } catch {/* ignore */}
    finally { setConnLoading(false); }
  }

  if (loading) return <View style={s.center}><ActivityIndicator color="#1d4ed8" /></View>;
  if (!profile) return <View style={s.center}><Text style={s.error}>Profile not found</Text></View>;

  const fullName = `${profile.firstName} ${profile.lastName}`;
  const initials = fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <ScrollView style={s.container} contentContainerStyle={{ paddingBottom: 32 }}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Text style={s.back}>← Back</Text></TouchableOpacity>
        {isOwn
          ? <TouchableOpacity onPress={() => router.push('/(app)/profile/edit')}><Text style={s.editBtn}>Edit</Text></TouchableOpacity>
          : (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {connStatus && connStatus.status !== 'ACCEPTED' && (
                <TouchableOpacity onPress={handleConnect} disabled={connLoading} style={connStatus.status === 'NONE' ? s.connectBtn : s.pendingBtn}>
                  <Text style={connStatus.status === 'NONE' ? s.connectBtnText : s.pendingBtnText}>
                    {connLoading ? '…' : connStatus.status === 'NONE' ? 'Connect' : connStatus.isSender ? 'Pending…' : 'Accept'}
                  </Text>
                </TouchableOpacity>
              )}
              {me && (
                <TouchableOpacity
                  style={s.msgBtn}
                  onPress={async () => {
                    const r = await api.post<{ data: { id: string } }>('/conversations', { otherUserId: id });
                    router.push(`/(app)/messages/${r.data.data.id}`);
                  }}
                >
                  <Text style={s.msgBtnText}>Message</Text>
                </TouchableOpacity>
              )}
            </View>
          )
        }
      </View>

      {/* Hero card */}
      <View style={s.card}>
        <View style={s.heroRow}>
          {profile.avatarUrl
            ? <Image source={{ uri: profile.avatarUrl }} style={s.avatar} />
            : <View style={s.avatarPlaceholder}><Text style={s.avatarInitials}>{initials}</Text></View>
          }
          <View style={{ flex: 1 }}>
            <Text style={s.name}>{fullName}</Text>
            {profile.headline ? <Text style={s.headline}>{profile.headline}</Text> : null}
          </View>
        </View>
        {profile.about ? <Text style={s.about}>{profile.about}</Text> : null}
      </View>

      {/* Experience */}
      {profile.experiences.length > 0 && (
        <View style={s.card}>
          <Text style={s.sectionTitle}>Experience</Text>
          {profile.experiences.map((e) => (
            <View key={e.id} style={s.item}>
              <View style={s.itemIcon}><Text style={s.itemIconText}>{e.company.slice(0, 2).toUpperCase()}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={s.itemTitle}>{e.title}</Text>
                <Text style={s.itemSub}>{e.company}{e.location ? ` · ${e.location}` : ''}</Text>
                <Text style={s.itemDate}>{formatExpDates(e)}</Text>
                {e.description ? <Text style={s.itemDesc}>{e.description}</Text> : null}
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Education */}
      {profile.educations.length > 0 && (
        <View style={s.card}>
          <Text style={s.sectionTitle}>Education</Text>
          {profile.educations.map((e) => (
            <View key={e.id} style={s.item}>
              <View style={s.itemIcon}><Text style={s.itemIconText}>{e.school.slice(0, 2).toUpperCase()}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={s.itemTitle}>{e.school}</Text>
                {(e.degree || e.field) ? <Text style={s.itemSub}>{[e.degree, e.field].filter(Boolean).join(', ')}</Text> : null}
                <Text style={s.itemDate}>{formatEduYears(e)}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Skills */}
      {profile.skills.length > 0 && (
        <View style={s.card}>
          <Text style={s.sectionTitle}>Skills</Text>
          <View style={s.skillsWrap}>
            {profile.skills.map((sk) => (
              <View key={sk.id} style={s.skillChip}><Text style={s.skillText}>{sk.name}</Text></View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  error: { color: '#ef4444' },
  header: { backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  back: { color: '#1d4ed8', fontSize: 15 },
  editBtn: { color: '#1d4ed8', fontSize: 15, fontWeight: '600' },
  card: { backgroundColor: '#fff', borderRadius: 16, margin: 12, marginBottom: 0, padding: 16, borderWidth: 1, borderColor: '#e5e7eb' },
  heroRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  avatar: { width: 64, height: 64, borderRadius: 32 },
  avatarPlaceholder: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#dbeafe', alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { color: '#1d4ed8', fontWeight: 'bold', fontSize: 22 },
  name: { fontSize: 18, fontWeight: 'bold', color: '#111827', flexShrink: 1 },
  headline: { fontSize: 14, color: '#4b5563', marginTop: 2 },
  about: { fontSize: 13, color: '#374151', marginTop: 10, lineHeight: 20 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: '#111827', marginBottom: 12 },
  item: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  itemIcon: { width: 36, height: 36, borderRadius: 6, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  itemIconText: { fontSize: 11, fontWeight: 'bold', color: '#9ca3af' },
  itemTitle: { fontSize: 14, fontWeight: '600', color: '#111827' },
  itemSub: { fontSize: 13, color: '#6b7280' },
  itemDate: { fontSize: 12, color: '#9ca3af' },
  itemDesc: { fontSize: 12, color: '#6b7280', marginTop: 3 },
  skillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skillChip: { backgroundColor: '#eff6ff', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  skillText: { color: '#1d4ed8', fontSize: 12, fontWeight: '500' },
  connectBtn: { backgroundColor: '#1d4ed8', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6 },
  connectBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  pendingBtn: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6 },
  pendingBtnText: { color: '#6b7280', fontSize: 13 },
  msgBtn: { borderWidth: 1, borderColor: '#1d4ed8', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  msgBtnText: { color: '#1d4ed8', fontSize: 13, fontWeight: '600' },
});
