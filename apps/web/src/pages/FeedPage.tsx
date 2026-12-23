import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export function FeedPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <span className="text-lg font-bold text-blue-700">Sindhishohrat</span>
        <div className="flex items-center gap-4">
          <Link to="/connections" className="text-sm text-gray-500 hover:text-gray-800">Connections</Link>
          <Link to={`/profile/${user?.id}`} className="text-sm text-gray-600 hover:underline">
            {user?.firstName} {user?.lastName}
          </Link>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 hover:text-gray-800 transition-colors"
          >
            Sign out
          </button>
        </div>
      </header>
      <main className="max-w-2xl mx-auto py-10 px-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-gray-400">
          Feed coming soon — posts, connections &amp; more
        </div>
      </main>
    </div>
  );
}
