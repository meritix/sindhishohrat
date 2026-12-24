import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Avatar } from './Avatar';
import { EditIcon, TrendingIcon, StarIcon, BriefcaseIcon } from './Icons';

export function LeftSidebar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fullName = user ? `${user.firstName} ${user.lastName}` : '';

  return (
    <aside className="w-56 shrink-0 space-y-3 sticky top-20 self-start">
      {/* Profile Card */}
      <div className="card overflow-hidden">
        {/* Cover */}
        <div className="h-14 gradient-brand" />
        {/* Avatar */}
        <div className="-mt-7 px-4 pb-4">
          <div className="mb-2">
            <Avatar url={user?.avatarUrl} name={fullName || 'U'} size="xl" className="ring-4 ring-white shadow-lg" />
          </div>
          <Link to={`/profile/${user?.id}`} className="block">
            <h3 className="font-bold text-slate-900 text-sm leading-tight hover:underline">{fullName}</h3>
            {user?.headline && (
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{user.headline}</p>
            )}
          </Link>
          <Link
            to="/profile/edit"
            className="mt-2 w-full flex items-center justify-center gap-1.5 text-xs text-blue-700 font-medium border border-blue-200 rounded-full py-1.5 hover:bg-blue-50 transition-colors"
          >
            <EditIcon className="w-3 h-3" />
            Edit profile
          </Link>
        </div>
        {/* Stats */}
        <div className="border-t border-slate-100 px-4 py-3 space-y-2">
          <button
            onClick={() => navigate('/connections')}
            className="w-full flex items-center justify-between text-xs group"
          >
            <span className="text-slate-500 group-hover:text-blue-700 transition-colors">Your connections</span>
            <span className="font-bold text-blue-700">→</span>
          </button>
        </div>
      </div>

      {/* Quick Links */}
      <div className="card px-4 py-3 space-y-1">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Community</p>
        <SideLink icon={<span>🏆</span>} label="Wall of Fame" to="/wall-of-fame" />
        <SideLink icon={<span>🏘️</span>} label="Village Rankings" to="/villages" />
        <SideLink icon={<span>🏛️</span>} label="Institutions" to="/institutions" />
        <SideLink icon={<span>👥</span>} label="Groups" to="/groups" />
        <SideLink icon={<span>📚</span>} label="Books Marketplace" to="/books" />
        <SideLink icon={<span>🤲</span>} label="Donations" to="/campaigns" />
        <SideLink icon={<span>💼</span>} label="Jobs Board" to="/jobs" />
        <SideLink icon={<span>📅</span>} label="Events" to="/events" />
        <SideLink icon={<span>💬</span>} label="Messages" to="/messages" />
        <SideLink icon={<span>📢</span>} label="News & Updates" to="/news" />
        <SideLink icon={<span>🗳️</span>} label="Community Polls" to="/polls" />
        <SideLink icon={<span>🗂️</span>} label="Sindhi Yellow Pages" to="/directory" />
        <SideLink icon={<span>🛒</span>} label="Marketplace" to="/marketplace" />
        <SideLink icon={<span>🎓</span>} label="Find Mentor" to="/mentors" />
        <SideLink icon={<span>🤝</span>} label="My Mentorships" to="/mentors/my" />
        <SideLink icon={<StarIcon className="w-4 h-4" />} label="People you may know" to="/connections?tab=suggestions" />
        <SideLink icon={<BriefcaseIcon className="w-4 h-4" />} label="Opportunities" to="/connections" />
        <SideLink icon={<TrendingIcon className="w-4 h-4" />} label="Trending posts" to="/feed" />
      </div>

      {/* Footer */}
      <p className="text-xs text-slate-400 px-2 leading-relaxed">
        © 2026 Sindhishohrat · Professional Network for Sindhis Worldwide
      </p>
    </aside>
  );
}

function SideLink({ icon, label, to }: { icon: React.ReactNode; label: string; to: string }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-blue-700 py-1.5 px-2 rounded-lg hover:bg-blue-50 transition-colors"
    >
      <span className="text-slate-400">{icon}</span>
      {label}
    </Link>
  );
}
