import { useState, useRef, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { profileApi, type ExpInput, type EduInput } from '../lib/profileApi';
import type { ExperienceItem, EducationItem, SkillItem } from '@ss/shared';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// ---- small shared input style ----
const inp = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';
const btn = (variant: 'primary' | 'secondary' | 'danger') => ({
  primary: 'bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold px-4 py-1.5 rounded-lg transition-colors',
  secondary: 'border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm px-4 py-1.5 rounded-lg transition-colors',
  danger: 'text-red-500 hover:text-red-700 text-sm transition-colors',
}[variant]);

// ---- Experience form ----
const blankExp = (): Partial<ExpInput> => ({ title: '', company: '', location: '', startMonth: 1, startYear: new Date().getFullYear(), current: false });

function ExperienceForm({ initial, onSave, onCancel }: { initial: Partial<ExpInput>; onSave: (v: ExpInput) => void; onCancel: () => void }) {
  const [v, setV] = useState(initial);
  const set = (k: keyof ExpInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setV((p) => ({ ...p, [k]: k === 'startMonth' || k === 'startYear' || k === 'endMonth' || k === 'endYear' ? Number(e.target.value) : k === 'current' ? (e as React.ChangeEvent<HTMLInputElement>).target.checked : e.target.value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    onSave(v as ExpInput);
  }

  const years = Array.from({ length: 60 }, (_, i) => new Date().getFullYear() - i);

  return (
    <form onSubmit={submit} className="space-y-3 bg-gray-50 rounded-xl p-4 border border-gray-200">
      <div className="grid grid-cols-2 gap-3">
        <div><label className="text-xs text-gray-500 mb-1 block">Title *</label><input className={inp} required value={v.title ?? ''} onChange={set('title')} /></div>
        <div><label className="text-xs text-gray-500 mb-1 block">Company *</label><input className={inp} required value={v.company ?? ''} onChange={set('company')} /></div>
      </div>
      <div><label className="text-xs text-gray-500 mb-1 block">Location</label><input className={inp} value={v.location ?? ''} onChange={set('location')} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Start</label>
          <div className="flex gap-2">
            <select className={inp} value={v.startMonth} onChange={set('startMonth')}>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
            <select className={inp} value={v.startYear} onChange={set('startYear')}>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
        {!v.current && (
          <div>
            <label className="text-xs text-gray-500 mb-1 block">End</label>
            <div className="flex gap-2">
              <select className={inp} value={v.endMonth ?? 1} onChange={set('endMonth')}>
                {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
              <select className={inp} value={v.endYear ?? new Date().getFullYear()} onChange={set('endYear')}>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
        <input type="checkbox" checked={!!v.current} onChange={set('current')} /> I currently work here
      </label>
      <div><label className="text-xs text-gray-500 mb-1 block">Description</label><textarea className={inp} rows={2} value={v.description ?? ''} onChange={set('description')} /></div>
      <div className="flex gap-2 justify-end">
        <button type="button" className={btn('secondary')} onClick={onCancel}>Cancel</button>
        <button type="submit" className={btn('primary')}>Save</button>
      </div>
    </form>
  );
}

// ---- Education form ----
const blankEdu = (): Partial<EduInput> => ({ school: '', degree: '', field: '', startYear: new Date().getFullYear(), current: false });

function EducationForm({ initial, onSave, onCancel }: { initial: Partial<EduInput>; onSave: (v: EduInput) => void; onCancel: () => void }) {
  const [v, setV] = useState(initial);
  const set = (k: keyof EduInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setV((p) => ({ ...p, [k]: k === 'startYear' || k === 'endYear' ? Number(e.target.value) : k === 'current' ? (e as React.ChangeEvent<HTMLInputElement>).target.checked : e.target.value }));

  const years = Array.from({ length: 60 }, (_, i) => new Date().getFullYear() + 6 - i);

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(v as EduInput); }} className="space-y-3 bg-gray-50 rounded-xl p-4 border border-gray-200">
      <div><label className="text-xs text-gray-500 mb-1 block">School *</label><input className={inp} required value={v.school ?? ''} onChange={set('school')} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="text-xs text-gray-500 mb-1 block">Degree</label><input className={inp} value={v.degree ?? ''} onChange={set('degree')} /></div>
        <div><label className="text-xs text-gray-500 mb-1 block">Field of study</label><input className={inp} value={v.field ?? ''} onChange={set('field')} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Start year</label>
          <select className={inp} value={v.startYear} onChange={set('startYear')}>{years.map((y) => <option key={y} value={y}>{y}</option>)}</select>
        </div>
        {!v.current && (
          <div>
            <label className="text-xs text-gray-500 mb-1 block">End year</label>
            <select className={inp} value={v.endYear ?? new Date().getFullYear()} onChange={set('endYear')}>{years.map((y) => <option key={y} value={y}>{y}</option>)}</select>
          </div>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
        <input type="checkbox" checked={!!v.current} onChange={set('current')} /> I currently study here
      </label>
      <div className="flex gap-2 justify-end">
        <button type="button" className={btn('secondary')} onClick={onCancel}>Cancel</button>
        <button type="submit" className={btn('primary')}>Save</button>
      </div>
    </form>
  );
}

// ---- Main page ----
export function EditProfilePage() {
  const navigate = useNavigate();
  const { user: me } = useAuth();
  const qc = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ['profile', me?.id],
    queryFn: () => profileApi.get(me!.id),
    enabled: !!me,
  });

  // Basic info state
  const [headline, setHeadline] = useState('');
  const [about, setAbout] = useState('');
  const [infoSaved, setInfoSaved] = useState(false);

  // Populate once loaded
  const [infoInit, setInfoInit] = useState(false);
  if (profile && !infoInit) { setHeadline(profile.headline ?? ''); setAbout(profile.about ?? ''); setInfoInit(true); }

  // Avatar
  const fileRef = useRef<HTMLInputElement>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  // Experience / Education forms
  const [showExpForm, setShowExpForm] = useState(false);
  const [editingExp, setEditingExp] = useState<ExperienceItem | null>(null);
  const [showEduForm, setShowEduForm] = useState(false);
  const [editingEdu, setEditingEdu] = useState<EducationItem | null>(null);

  // Skill input
  const [skillInput, setSkillInput] = useState('');

  const invalidate = () => qc.invalidateQueries({ queryKey: ['profile', me?.id] });

  const updateInfoMut = useMutation({
    mutationFn: () => profileApi.update({ headline, about }),
    onSuccess: () => { setInfoSaved(true); setTimeout(() => setInfoSaved(false), 2000); invalidate(); },
  });

  const avatarMut = useMutation({
    mutationFn: (file: File) => profileApi.uploadAvatar(file),
    onSuccess: invalidate,
  });

  const addExpMut = useMutation({ mutationFn: profileApi.addExperience, onSuccess: () => { setShowExpForm(false); invalidate(); } });
  const updateExpMut = useMutation({ mutationFn: ({ id, body }: { id: string; body: Partial<ExpInput> }) => profileApi.updateExperience(id, body), onSuccess: () => { setEditingExp(null); invalidate(); } });
  const delExpMut = useMutation({ mutationFn: profileApi.deleteExperience, onSuccess: invalidate });

  const addEduMut = useMutation({ mutationFn: profileApi.addEducation, onSuccess: () => { setShowEduForm(false); invalidate(); } });
  const updateEduMut = useMutation({ mutationFn: ({ id, body }: { id: string; body: Partial<EduInput> }) => profileApi.updateEducation(id, body), onSuccess: () => { setEditingEdu(null); invalidate(); } });
  const delEduMut = useMutation({ mutationFn: profileApi.deleteEducation, onSuccess: invalidate });

  const addSkillMut = useMutation({ mutationFn: (name: string) => profileApi.addSkill(name), onSuccess: () => { setSkillInput(''); invalidate(); } });
  const delSkillMut = useMutation({ mutationFn: (id: string) => profileApi.deleteSkill(id), onSuccess: invalidate });

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarPreview(URL.createObjectURL(file));
    avatarMut.mutate(file);
  }

  const avatarUrl = avatarPreview ?? profile?.avatarUrl ?? null;
  const fullName = profile ? `${profile.firstName} ${profile.lastName}` : '';

  return (
    <div className="min-h-screen bg-[#EEF2F8]">
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm sticky top-0 z-40">
        <Link to="/feed" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center">
            <span className="text-white font-black text-base leading-none">S</span>
          </div>
          <span className="text-base font-black text-slate-900">Sindhishohrat</span>
        </Link>
        <Link to={`/profile/${me?.id}`} className="btn-secondary text-sm">View profile</Link>
      </header>

      <main className="max-w-2xl mx-auto py-6 px-4 space-y-4">
        {/* Avatar + basic info */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Basic info</h2>
          <div className="flex items-center gap-4">
            <div className="relative cursor-pointer group" onClick={() => fileRef.current?.click()}>
              {avatarUrl
                ? <img src={avatarUrl} alt={fullName} className="w-16 h-16 rounded-full object-cover" />
                : <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-2xl">{fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}</div>
              }
              <div className="absolute inset-0 rounded-full bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-white text-xs font-medium">Change</span>
              </div>
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
            <div>
              <p className="font-medium text-gray-900">{fullName}</p>
              <p className="text-xs text-gray-400">{profile?.email}</p>
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Headline</label>
            <input className={inp} maxLength={220} value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g. Software Engineer at Acme" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">About</label>
            <textarea className={inp} rows={4} maxLength={2600} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="Tell your professional story…" />
          </div>
          <div className="flex justify-end">
            <button className={btn('primary')} onClick={() => updateInfoMut.mutate()} disabled={updateInfoMut.isPending}>
              {infoSaved ? 'Saved ✓' : updateInfoMut.isPending ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>

        {/* Experience */}
        <div className="card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Experience</h2>
            <button className={btn('secondary')} onClick={() => { setShowExpForm(true); setEditingExp(null); }}>+ Add</button>
          </div>
          {showExpForm && !editingExp && (
            <ExperienceForm initial={blankExp()} onSave={(v) => addExpMut.mutate(v)} onCancel={() => setShowExpForm(false)} />
          )}
          {profile?.experiences.map((e) => (
            <div key={e.id}>
              {editingExp?.id === e.id ? (
                <ExperienceForm
                  initial={{ ...e, location: e.location ?? undefined, endMonth: e.endMonth ?? undefined, endYear: e.endYear ?? undefined, description: e.description ?? undefined }}
                  onSave={(v) => updateExpMut.mutate({ id: e.id, body: v })}
                  onCancel={() => setEditingExp(null)}
                />
              ) : (
                <div className="flex gap-3 items-start group">
                  <div className="mt-0.5 w-8 h-8 rounded bg-gray-100 flex items-center justify-center text-gray-400 text-xs font-bold shrink-0">{e.company.slice(0, 2).toUpperCase()}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-gray-900">{e.title}</p>
                    <p className="text-sm text-gray-500">{e.company}</p>
                    <p className="text-xs text-gray-400">{MONTHS[e.startMonth - 1]} {e.startYear} – {e.current ? 'Present' : e.endYear ? `${MONTHS[(e.endMonth ?? 1) - 1]} ${e.endYear}` : ''}</p>
                  </div>
                  <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className={btn('secondary')} onClick={() => { setEditingExp(e); setShowExpForm(false); setEditingEdu(null); }}>Edit</button>
                    <button className={btn('danger')} onClick={() => delExpMut.mutate(e.id)}>Delete</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Education */}
        <div className="card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Education</h2>
            <button className={btn('secondary')} onClick={() => { setShowEduForm(true); setEditingEdu(null); }}>+ Add</button>
          </div>
          {showEduForm && !editingEdu && (
            <EducationForm initial={blankEdu()} onSave={(v) => addEduMut.mutate(v)} onCancel={() => setShowEduForm(false)} />
          )}
          {profile?.educations.map((e) => (
            <div key={e.id}>
              {editingEdu?.id === e.id ? (
                <EducationForm
                  initial={{ ...e, degree: e.degree ?? undefined, field: e.field ?? undefined, endYear: e.endYear ?? undefined, description: e.description ?? undefined }}
                  onSave={(v) => updateEduMut.mutate({ id: e.id, body: v })}
                  onCancel={() => setEditingEdu(null)}
                />
              ) : (
                <div className="flex gap-3 items-start group">
                  <div className="mt-0.5 w-8 h-8 rounded bg-gray-100 flex items-center justify-center text-gray-400 text-xs font-bold shrink-0">{e.school.slice(0, 2).toUpperCase()}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-gray-900">{e.school}</p>
                    {(e.degree || e.field) && <p className="text-sm text-gray-500">{[e.degree, e.field].filter(Boolean).join(', ')}</p>}
                    <p className="text-xs text-gray-400">{e.startYear} – {e.current ? 'Present' : e.endYear ?? ''}</p>
                  </div>
                  <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className={btn('secondary')} onClick={() => { setEditingEdu(e); setShowEduForm(false); }}>Edit</button>
                    <button className={btn('danger')} onClick={() => delEduMut.mutate(e.id)}>Delete</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Skills */}
        <div className="card p-6 space-y-3">
          <h2 className="font-semibold text-gray-900">Skills</h2>
          <div className="flex gap-2">
            <input
              className={inp}
              placeholder="Add a skill…"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (skillInput.trim()) addSkillMut.mutate(skillInput.trim()); } }}
            />
            <button className={btn('primary')} onClick={() => { if (skillInput.trim()) addSkillMut.mutate(skillInput.trim()); }} disabled={!skillInput.trim()}>Add</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile?.skills.map((s) => (
              <span key={s.id} className="flex items-center gap-1 bg-blue-50 text-blue-700 text-xs font-medium px-3 py-1 rounded-full">
                {s.name}
                <button onClick={() => delSkillMut.mutate(s.id)} className="ml-1 text-blue-400 hover:text-blue-700 leading-none">×</button>
              </span>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
