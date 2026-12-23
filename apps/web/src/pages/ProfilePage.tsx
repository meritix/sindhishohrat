import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { profileApi } from '../lib/profileApi';
import { connectionsApi } from '../lib/connectionsApi';
import { messagesApi } from '../lib/messagesApi';
import type { ExperienceItem, EducationItem } from '@ss/shared';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function formatExpDates(e: ExperienceItem) {
  const start = `${MONTHS[e.startMonth - 1]} ${e.startYear}`;
  const end = e.current ? 'Present' : e.endYear ? `${MONTHS[(e.endMonth ?? 1) - 1]} ${e.endYear}` : '';
  return `${start} – ${end}`;
}

function formatEduYears(e: EducationItem) {
  return e.current ? `${e.startYear} – Present` : e.endYear ? `${e.startYear} – ${e.endYear}` : `${e.startYear}`;
}

function Avatar({ url, name, size = 20 }: { url: string | null; name: string; size?: number }) {
  if (url) return <img src={url} alt={name} className={`w-${size} h-${size} rounded-full object-cover`} />;
  const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className={`w-${size} h-${size} rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xl`}>
      {initials}
    </div>
  );
}

export function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();

  const { data: profile, isLoading, isError } = useQuery({
    queryKey: ['profile', id],
    queryFn: () => profileApi.get(id!),
    enabled: !!id,
  });

  const isOwn = !!me && me.id === id;

  const { data: connStatus } = useQuery({
    queryKey: ['conn-status', id],
    queryFn: () => connectionsApi.statusWith(id!),
    enabled: !!me && !!id && !isOwn,
  });

  const invalidateConn = () => {
    qc.invalidateQueries({ queryKey: ['conn-status', id] });
    qc.invalidateQueries({ queryKey: ['connections'] });
    qc.invalidateQueries({ queryKey: ['connections-suggestions'] });
  };

  const sendMut = useMutation({ mutationFn: () => connectionsApi.send(id!), onSuccess: invalidateConn });
  const withdrawMut = useMutation({ mutationFn: () => connectionsApi.withdraw(connStatus!.connectionId!), onSuccess: invalidateConn });
  const acceptMut = useMutation({ mutationFn: () => connectionsApi.accept(connStatus!.connectionId!), onSuccess: invalidateConn });

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading…</div>;
  if (isError || !profile) return <div className="min-h-screen flex items-center justify-center text-red-500">Profile not found.</div>;

  const fullName = `${profile.firstName} ${profile.lastName}`;

  function ConnectionButton() {
    if (isOwn || !me) return null;
    if (!connStatus || connStatus.status === 'NONE')
      return <button onClick={() => sendMut.mutate()} disabled={sendMut.isPending} className="shrink-0 text-sm bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold px-4 py-1.5 rounded-lg transition-colors">Connect</button>;
    if (connStatus.status === 'ACCEPTED')
      return <span className="shrink-0 text-sm border border-gray-300 rounded-lg px-3 py-1.5 text-gray-500">Connected</span>;
    if (connStatus.status === 'PENDING' && connStatus.isSender)
      return <button onClick={() => withdrawMut.mutate()} disabled={withdrawMut.isPending} className="shrink-0 text-sm border border-gray-300 rounded-lg px-3 py-1.5 text-gray-500 hover:bg-gray-50 transition-colors">Pending…</button>;
    // receiver — can accept
    return <button onClick={() => acceptMut.mutate()} disabled={acceptMut.isPending} className="shrink-0 text-sm bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold px-4 py-1.5 rounded-lg transition-colors">Accept</button>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <Link to="/feed" className="text-lg font-bold text-blue-700">Sindhishohrat</Link>
        {me && (
          <Link to={`/profile/${me.id}`} className="text-sm text-gray-500 hover:text-gray-800">
            My Profile
          </Link>
        )}
      </header>

      <main className="max-w-2xl mx-auto py-6 px-4 space-y-4">
        {/* Card: hero */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-start gap-5">
            <Avatar url={profile.avatarUrl} name={fullName} size={20} />
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold text-gray-900">{fullName}</h1>
              {profile.headline && <p className="text-gray-600 mt-0.5">{profile.headline}</p>}
              <p className="text-xs text-gray-400 mt-1">Member since {new Date(profile.createdAt).getFullYear()}</p>
            </div>
            {isOwn
              ? <Link to="/profile/edit" className="shrink-0 text-sm border border-gray-300 rounded-lg px-3 py-1.5 hover:bg-gray-50 text-gray-700 transition-colors">Edit profile</Link>
              : (
                <div className="flex gap-2">
                  <ConnectionButton />
                  {me && (
                    <button
                      onClick={async () => {
                        const conv = await messagesApi.getOrCreate(id!);
                        navigate(`/messages?conv=${conv.id}`);
                      }}
                      className="shrink-0 text-sm border border-blue-700 text-blue-700 hover:bg-blue-50 font-semibold px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Message
                    </button>
                  )}
                </div>
              )
            }
          </div>
          {profile.about && (
            <p className="mt-4 text-sm text-gray-700 whitespace-pre-line">{profile.about}</p>
          )}
        </div>

        {/* Experience */}
        {profile.experiences.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Experience</h2>
            <ul className="space-y-4">
              {profile.experiences.map((e) => (
                <li key={e.id} className="flex gap-3">
                  <div className="mt-0.5 w-9 h-9 rounded bg-gray-100 flex items-center justify-center text-gray-400 text-xs font-bold shrink-0">
                    {e.company.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{e.title}</p>
                    <p className="text-sm text-gray-600">{e.company}{e.location ? ` · ${e.location}` : ''}</p>
                    <p className="text-xs text-gray-400">{formatExpDates(e)}</p>
                    {e.description && <p className="mt-1 text-xs text-gray-500 whitespace-pre-line">{e.description}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Education */}
        {profile.educations.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Education</h2>
            <ul className="space-y-4">
              {profile.educations.map((e) => (
                <li key={e.id} className="flex gap-3">
                  <div className="mt-0.5 w-9 h-9 rounded bg-gray-100 flex items-center justify-center text-gray-400 text-xs font-bold shrink-0">
                    {e.school.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{e.school}</p>
                    {(e.degree || e.field) && (
                      <p className="text-sm text-gray-600">{[e.degree, e.field].filter(Boolean).join(', ')}</p>
                    )}
                    <p className="text-xs text-gray-400">{formatEduYears(e)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Skills */}
        {profile.skills.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-3">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <span key={s.id} className="bg-blue-50 text-blue-700 text-xs font-medium px-3 py-1 rounded-full">
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
