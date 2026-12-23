import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { connectionsApi } from '../lib/connectionsApi';
import { Avatar } from './Avatar';

export function RightSidebar() {
  const qc = useQueryClient();

  const { data: suggestions = [] } = useQuery({
    queryKey: ['connections-suggestions'],
    queryFn: () => connectionsApi.suggestions(5),
  });

  const sendMut = useMutation({
    mutationFn: (id: string) => connectionsApi.send(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['connections-suggestions'] }),
  });

  return (
    <aside className="w-72 shrink-0 space-y-3 sticky top-20 self-start">
      {/* People you may know */}
      {suggestions.length > 0 && (
        <div className="card overflow-hidden">
          <div className="px-4 pt-4 pb-2">
            <h3 className="text-sm font-bold text-slate-900">People you may know</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {suggestions.map((person) => {
              const name = `${person.firstName} ${person.lastName}`;
              return (
                <div key={person.id} className="px-4 py-3 flex items-center gap-3">
                  <Link to={`/profile/${person.id}`} className="shrink-0">
                    <Avatar url={person.avatarUrl} name={name} size="md" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/profile/${person.id}`} className="text-sm font-semibold text-slate-900 hover:text-blue-700 hover:underline block leading-tight">
                      {name}
                    </Link>
                    {person.headline && (
                      <p className="text-xs text-slate-500 truncate mt-0.5">{person.headline}</p>
                    )}
                  </div>
                  <button
                    onClick={() => sendMut.mutate(person.id)}
                    disabled={sendMut.isPending}
                    className="shrink-0 text-xs font-semibold border-2 border-blue-700 text-blue-700 rounded-full px-3 py-1 hover:bg-blue-50 transition-colors disabled:opacity-50"
                  >
                    + Connect
                  </button>
                </div>
              );
            })}
          </div>
          <div className="px-4 py-3 border-t border-slate-100">
            <Link to="/connections?tab=suggestions" className="text-sm text-slate-500 hover:text-blue-700 font-medium transition-colors">
              Show more →
            </Link>
          </div>
        </div>
      )}

      {/* Community highlights */}
      <div className="card px-4 py-4">
        <h3 className="text-sm font-bold text-slate-900 mb-3">Community Spotlight</h3>
        <div className="space-y-3">
          {SPOTLIGHTS.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center shrink-0 text-sm">
                {item.emoji}
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer links */}
      <div className="px-2">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {['About', 'Help', 'Privacy', 'Terms'].map((l) => (
            <span key={l} className="text-xs text-slate-400 hover:text-blue-700 cursor-pointer">{l}</span>
          ))}
        </div>
        <p className="text-xs text-slate-400 mt-2">Sindhishohrat © 2026</p>
      </div>
    </aside>
  );
}

const SPOTLIGHTS = [
  { emoji: '🌍', title: 'Global Sindhi Network', sub: 'Connect across 50+ countries' },
  { emoji: '💼', title: 'Business Hub', sub: 'Opportunities & partnerships' },
  { emoji: '🎓', title: 'Knowledge Exchange', sub: 'Learn from community leaders' },
];
