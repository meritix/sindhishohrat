import { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { mentorsApi } from '../lib/mentorsApi';
import { Layout } from '../components/Layout';
import { MENTOR_SUBJECTS } from '@ss/shared';

export function BecomeMentorPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: existing, isLoading } = useQuery({ queryKey: ['my-mentor-profile'], queryFn: mentorsApi.myProfile });

  const [subjects, setSubjects] = useState<string[]>([]);
  const [bio, setBio] = useState('');
  const [availability, setAvailability] = useState('');
  const [maxMentees, setMaxMentees] = useState(5);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (existing) {
      setSubjects(existing.subjects);
      setBio(existing.bio ?? '');
      setAvailability(existing.availability ?? '');
      setMaxMentees(existing.maxMentees);
      setIsActive(existing.isActive);
    }
  }, [existing]);

  const upsertMut = useMutation({
    mutationFn: () => mentorsApi.upsertProfile({ subjects, bio: bio || undefined, availability: availability || undefined, maxMentees, isActive }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['my-mentor-profile'] }); navigate('/mentors'); },
  });

  const deleteMut = useMutation({
    mutationFn: mentorsApi.deleteProfile,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['my-mentor-profile'] }); navigate('/mentors'); },
  });

  function toggleSubject(s: string) {
    setSubjects(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  }

  if (isLoading) return <Layout><div className="max-w-2xl mx-auto px-4 py-10 text-center text-slate-400">Loading…</div></Layout>;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-5">
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-5">
            <h1 className="text-xl font-black text-white">{existing ? 'Edit Mentor Profile' : 'Become a Mentor'}</h1>
            <p className="text-blue-100 text-sm mt-0.5">Share your knowledge and guide the next generation of Sindhi achievers</p>
          </div>
          <div className="p-6 space-y-6">
            {/* Active toggle (only if editing) */}
            {existing && (
              <div className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
                <div>
                  <p className="font-semibold text-slate-800 text-sm">Profile active</p>
                  <p className="text-xs text-slate-500">When off, you won't appear in search</p>
                </div>
                <button
                  onClick={() => setIsActive(!isActive)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${isActive ? 'bg-blue-600' : 'bg-slate-300'}`}
                >
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isActive ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </button>
              </div>
            )}

            {/* Subjects */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Areas you can mentor in *</label>
              <div className="flex flex-wrap gap-2">
                {MENTOR_SUBJECTS.map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSubject(s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${subjects.includes(s) ? 'gradient-brand text-white border-transparent shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              {subjects.length === 0 && <p className="text-xs text-red-500 mt-1">Select at least one subject</p>}
            </div>

            {/* Bio */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Your mentor bio</label>
              <textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                rows={4}
                className="input-field resize-none"
                placeholder="Share your journey, what you've achieved, and how you can help others. Aspirants will read this to decide if you're the right fit for them."
              />
            </div>

            {/* Availability */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Availability</label>
              <input
                value={availability}
                onChange={e => setAvailability(e.target.value)}
                className="input-field"
                placeholder="e.g. 1 hour/week via chat, weekends only, available for calls"
              />
            </div>

            {/* Max mentees */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Maximum mentees at a time: <span className="text-blue-700 font-black">{maxMentees}</span></label>
              <input
                type="range" min={1} max={20} value={maxMentees}
                onChange={e => setMaxMentees(+e.target.value)}
                className="w-full accent-blue-600"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-0.5"><span>1</span><span>20</span></div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={(e: FormEvent) => { e.preventDefault(); upsertMut.mutate(); }}
                disabled={subjects.length === 0 || upsertMut.isPending}
                className="flex-1 gradient-brand text-white font-bold py-3 rounded-xl hover:opacity-90 disabled:opacity-60 shadow-lg shadow-blue-200"
              >
                {upsertMut.isPending ? 'Saving…' : existing ? 'Save Changes' : 'Create Mentor Profile'}
              </button>
              {existing && (
                <button
                  type="button"
                  onClick={() => { if (confirm('Remove your mentor profile?')) deleteMut.mutate(); }}
                  disabled={deleteMut.isPending}
                  className="bg-red-100 text-red-700 font-bold px-4 py-3 rounded-xl hover:bg-red-200 disabled:opacity-50 text-sm"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
