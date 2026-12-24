import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { profileApi } from '../lib/profileApi';
import { connectionsApi } from '../lib/connectionsApi';
import { messagesApi } from '../lib/messagesApi';
import { Layout } from '../components/Layout';
import { Avatar } from '../components/Avatar';
import { EditIcon, BriefcaseIcon, CheckIcon } from '../components/Icons';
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

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card p-6">
      <h2 className="text-base font-bold text-slate-900 mb-5 flex items-center gap-2">{title}</h2>
      {children}
    </div>
  );
}

export function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();

  // /profile/me → redirect to actual user's profile
  if (id === 'me') {
    if (me) return <Navigate to={`/profile/${me.id}`} replace />;
    return <Navigate to="/login" replace />;
  }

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

  if (isLoading) return (
    <Layout hideSidebars>
      <div className="min-h-[60vh] flex items-center justify-center text-slate-400">Loading…</div>
    </Layout>
  );
  if (isError || !profile) return (
    <Layout hideSidebars>
      <div className="min-h-[60vh] flex items-center justify-center text-red-500">Profile not found.</div>
    </Layout>
  );

  const fullName = `${profile.firstName} ${profile.lastName}`;

  function ConnButton() {
    if (isOwn || !me) return null;
    if (!connStatus || connStatus.status === 'NONE')
      return <button onClick={() => sendMut.mutate()} disabled={sendMut.isPending} className="btn-primary">+ Connect</button>;
    if (connStatus.status === 'ACCEPTED')
      return (
        <span className="flex items-center gap-1.5 text-sm border-2 border-emerald-500 text-emerald-600 font-semibold rounded-full px-5 py-1.5">
          <CheckIcon className="w-3.5 h-3.5" /> Connected
        </span>
      );
    if (connStatus.status === 'PENDING' && connStatus.isSender)
      return <button onClick={() => withdrawMut.mutate()} disabled={withdrawMut.isPending} className="btn-secondary text-slate-500 border-slate-300">Pending…</button>;
    return <button onClick={() => acceptMut.mutate()} disabled={acceptMut.isPending} className="btn-primary">Accept</button>;
  }

  return (
    <Layout hideSidebars>
      <div className="max-w-2xl mx-auto py-6 px-4 space-y-4">
        {/* Hero card */}
        <div className="card overflow-hidden">
          {/* Cover */}
          <div className="h-32 gradient-brand relative">
            {isOwn && (
              <Link to="/profile/edit" className="absolute bottom-3 right-3 bg-white/20 backdrop-blur-sm text-white p-2 rounded-full hover:bg-white/30 transition-colors">
                <EditIcon className="w-4 h-4" />
              </Link>
            )}
          </div>
          {/* Body */}
          <div className="px-6 pb-6">
            <div className="flex items-end justify-between -mt-10 mb-4">
              <Avatar url={profile.avatarUrl} name={fullName} size="2xl" className="ring-4 ring-white shadow-xl" />
              <div className="flex gap-2 mb-1">
                {isOwn ? (
                  <Link to="/profile/edit" className="btn-secondary">
                    <EditIcon className="w-3.5 h-3.5" /> Edit profile
                  </Link>
                ) : (
                  <>
                    <ConnButton />
                    {me && (
                      <button
                        onClick={async () => {
                          const conv = await messagesApi.getOrCreate(id!);
                          navigate(`/messages?conv=${conv.id}`);
                        }}
                        className="btn-secondary"
                      >
                        Message
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
            <h1 className="text-xl font-bold text-slate-900">{fullName}</h1>
            {profile.headline && <p className="text-slate-600 mt-0.5">{profile.headline}</p>}
            <p className="text-xs text-slate-400 mt-1">Member since {new Date(profile.createdAt).getFullYear()}</p>
            {profile.about && (
              <p className="mt-4 text-sm text-slate-700 whitespace-pre-line leading-relaxed">{profile.about}</p>
            )}
          </div>
        </div>

        {/* Experience */}
        {(profile.experiences.length > 0 || isOwn) && (
          <SectionCard title="Experience">
            {profile.experiences.length === 0 ? (
              <Link to="/profile/edit" className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium">
                <span className="text-lg">+</span> Add experience
              </Link>
            ) : (
              <ul className="space-y-5">
                {profile.experiences.map((e) => (
                  <li key={e.id} className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center text-white text-xs font-black shrink-0">
                      <BriefcaseIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{e.title}</p>
                      <p className="text-sm text-slate-600">{e.company}{e.location ? ` · ${e.location}` : ''}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{formatExpDates(e)}</p>
                      {e.description && <p className="mt-1.5 text-xs text-slate-500 whitespace-pre-line leading-relaxed">{e.description}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        )}

        {/* Education */}
        {(profile.educations.length > 0 || isOwn) && (
          <SectionCard title="Education">
            {profile.educations.length === 0 ? (
              <Link to="/profile/edit" className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium">
                <span className="text-lg">+</span> Add education
              </Link>
            ) : (
              <ul className="space-y-5">
                {profile.educations.map((e) => (
                  <li key={e.id} className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center text-violet-700 text-xs font-black shrink-0">
                      {e.school.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{e.school}</p>
                      {(e.degree || e.field) && (
                        <p className="text-sm text-slate-600">{[e.degree, e.field].filter(Boolean).join(', ')}</p>
                      )}
                      <p className="text-xs text-slate-400 mt-0.5">{formatEduYears(e)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        )}

        {/* Skills */}
        {(profile.skills.length > 0 || isOwn) && (
          <SectionCard title="Skills">
            {profile.skills.length === 0 ? (
              <Link to="/profile/edit" className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium">
                <span className="text-lg">+</span> Add skills
              </Link>
            ) : (
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((s) => (
                  <span key={s.id} className="bg-gradient-to-r from-blue-50 to-violet-50 text-blue-700 border border-blue-100 text-xs font-semibold px-3.5 py-1.5 rounded-full">
                    {s.name}
                  </span>
                ))}
              </div>
            )}
          </SectionCard>
        )}
      </div>
    </Layout>
  );
}
