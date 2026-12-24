import { useState, useRef, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { groupsApi } from '../lib/groupsApi';
import { Layout } from '../components/Layout';
import type { GroupType } from '@ss/shared';
import { GROUP_TYPE_LABELS, GROUP_TYPE_EMOJI } from '@ss/shared';

const TYPES = Object.keys(GROUP_TYPE_LABELS) as GroupType[];

export function CreateGroupPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<GroupType>('GENERAL');
  const [isPrivate, setIsPrivate] = useState(false);
  const [cover, setCover] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const mut = useMutation({
    mutationFn: () => groupsApi.create({ name, description: description || undefined, type, isPrivate }, cover ?? undefined),
    onSuccess: (data) => navigate(`/groups/${data.id}`),
  });

  const handleCover = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setCover(f);
    setCoverPreview(URL.createObjectURL(f));
  };

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-5">
        <div className="card overflow-hidden">
          <div className="gradient-brand px-6 py-6">
            <h1 className="text-2xl font-black text-white">Create a Group</h1>
            <p className="text-blue-100 text-sm mt-1">Build a community for your village, exam, city or profession</p>
          </div>
          <form onSubmit={(e: FormEvent) => { e.preventDefault(); mut.mutate(); }} className="p-6 space-y-5">
            {/* Cover image */}
            <div>
              <div
                className="relative h-28 rounded-xl overflow-hidden cursor-pointer border-2 border-dashed border-slate-300 hover:border-blue-400 transition-colors"
                onClick={() => fileRef.current?.click()}
              >
                {coverPreview ? (
                  <img src={coverPreview} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                    <span className="text-3xl">🖼️</span>
                    <span className="text-xs mt-1">Add cover image (optional)</span>
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleCover} />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-1.5">Group name *</label>
              <input value={name} onChange={e => setName(e.target.value)} className="input-field w-full" placeholder="e.g. Larkana UPSC Aspirants" required minLength={3} />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-1.5">Description</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} className="input-field w-full resize-none" placeholder="What is this group about?" />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">Type</label>
              <div className="grid grid-cols-5 gap-2">
                {TYPES.map(t => (
                  <button key={t} type="button" onClick={() => setType(t)} className={`flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all text-xs font-semibold ${type === t ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}>
                    <span className="text-xl">{GROUP_TYPE_EMOJI[t]}</span>
                    <span className="leading-tight text-center">{GROUP_TYPE_LABELS[t]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
              <input id="private" type="checkbox" checked={isPrivate} onChange={e => setIsPrivate(e.target.checked)} className="w-4 h-4 accent-blue-600" />
              <label htmlFor="private" className="flex-1">
                <div className="text-sm font-semibold text-slate-900">Private group</div>
                <div className="text-xs text-slate-500">Members can only join by invitation; posts not visible to outsiders</div>
              </label>
            </div>

            {mut.isError && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">Failed to create group. Please try again.</p>}

            <div className="flex gap-3">
              <button type="button" onClick={() => navigate('/groups')} className="btn-secondary flex-1 py-2.5">Cancel</button>
              <button type="submit" disabled={!name.trim() || mut.isPending} className="btn-primary flex-1 py-2.5 disabled:opacity-50">
                {mut.isPending ? 'Creating…' : 'Create Group'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
