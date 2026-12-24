import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { FeedPage } from './pages/FeedPage';
import { ProfilePage, ProfileMeRedirect } from './pages/ProfilePage';
import { EditProfilePage } from './pages/EditProfilePage';
import { ConnectionsPage } from './pages/ConnectionsPage';
import { MessagesPage } from './pages/MessagesPage';
import { SearchPage } from './pages/SearchPage';
import { VerificationPage } from './pages/VerificationPage';
import { AdminPage } from './pages/AdminPage';
import { WallOfFamePage } from './pages/WallOfFamePage';
import { SubmitAchievementPage } from './pages/SubmitAchievementPage';
import { VillageLeaderboardPage } from './pages/VillageLeaderboardPage';
import { VillageProfilePage } from './pages/VillageProfilePage';
import { InstitutionsPage } from './pages/InstitutionsPage';
import { InstitutionProfilePage } from './pages/InstitutionProfilePage';
import { AddInstitutionPage } from './pages/AddInstitutionPage';
import { FindMentorPage } from './pages/FindMentorPage';
import { BecomeMentorPage } from './pages/BecomeMentorPage';
import { MyMentorshipsPage } from './pages/MyMentorshipsPage';
import { GroupsPage } from './pages/GroupsPage';
import { GroupPage } from './pages/GroupPage';
import { CreateGroupPage } from './pages/CreateGroupPage';
import { BooksPage } from './pages/BooksPage';
import { BookDetailPage } from './pages/BookDetailPage';
import { SellBookPage } from './pages/SellBookPage';
import { MyBooksPage } from './pages/MyBooksPage';
import { CampaignsPage } from './pages/CampaignsPage';
import { CampaignDetailPage } from './pages/CampaignDetailPage';
import { CreateCampaignPage } from './pages/CreateCampaignPage';
import { MyCampaignsPage } from './pages/MyCampaignsPage';
import { JobsPage } from './pages/JobsPage';
import { JobDetailPage } from './pages/JobDetailPage';
import { PostJobPage } from './pages/PostJobPage';
import { MyJobsPage } from './pages/MyJobsPage';
import { EventsPage } from './pages/EventsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { CreateEventPage } from './pages/CreateEventPage';
import NewsPage from './pages/NewsPage';
import NewsDetailPage from './pages/NewsDetailPage';
import CreateNewsPage from './pages/CreateNewsPage';
import PollsPage from './pages/PollsPage';
import PollDetailPage from './pages/PollDetailPage';
import CreatePollPage from './pages/CreatePollPage';
import DirectoryPage from './pages/DirectoryPage';
import DirectoryListingPage from './pages/DirectoryListingPage';
import AddListingPage from './pages/AddListingPage';
import MarketplacePage from './pages/MarketplacePage';
import MarketListingPage from './pages/MarketListingPage';
import PostAdPage from './pages/PostAdPage';
import MyAdsPage from './pages/MyAdsPage';

function AppSplash() {
  return (
    <div className="min-h-screen bg-[#EEF2F8] flex flex-col items-center justify-center gap-5">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center shadow-xl shadow-blue-200">
        <span className="text-white font-black text-3xl leading-none">S</span>
      </div>
      <div className="w-7 h-7 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function RootRoute() {
  const { user } = useAuth();
  return user ? <Navigate to="/feed" replace /> : <LandingPage />;
}

function AppRoutes() {
  const { loading } = useAuth();
  if (loading) return <AppSplash />;
  return (
    <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/feed" element={<ProtectedRoute><FeedPage /></ProtectedRoute>} />
        <Route path="/profile/edit" element={<ProtectedRoute><EditProfilePage /></ProtectedRoute>} />
        <Route path="/profile/me" element={<ProfileMeRedirect />} />
        <Route path="/profile/:id" element={<ProfilePage />} />
        <Route path="/connections" element={<ProtectedRoute><ConnectionsPage /></ProtectedRoute>} />
        <Route path="/messages" element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />
        <Route path="/search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
        <Route path="/verify" element={<ProtectedRoute><VerificationPage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
        <Route path="/wall-of-fame" element={<WallOfFamePage />} />
        <Route path="/achievements/submit" element={<ProtectedRoute><SubmitAchievementPage /></ProtectedRoute>} />
        <Route path="/villages" element={<VillageLeaderboardPage />} />
        <Route path="/villages/:id" element={<VillageProfilePage />} />
        <Route path="/institutions" element={<InstitutionsPage />} />
        <Route path="/institutions/add" element={<ProtectedRoute><AddInstitutionPage /></ProtectedRoute>} />
        <Route path="/institutions/:id" element={<InstitutionProfilePage />} />
        <Route path="/mentors" element={<FindMentorPage />} />
        <Route path="/mentors/become" element={<ProtectedRoute><BecomeMentorPage /></ProtectedRoute>} />
        <Route path="/mentors/my" element={<ProtectedRoute><MyMentorshipsPage /></ProtectedRoute>} />
        <Route path="/groups" element={<GroupsPage />} />
        <Route path="/groups/create" element={<ProtectedRoute><CreateGroupPage /></ProtectedRoute>} />
        <Route path="/groups/:id" element={<GroupPage />} />
        <Route path="/books" element={<BooksPage />} />
        <Route path="/books/sell" element={<ProtectedRoute><SellBookPage /></ProtectedRoute>} />
        <Route path="/books/mine" element={<ProtectedRoute><MyBooksPage /></ProtectedRoute>} />
        <Route path="/books/:id" element={<BookDetailPage />} />
        <Route path="/campaigns" element={<CampaignsPage />} />
        <Route path="/campaigns/create" element={<ProtectedRoute><CreateCampaignPage /></ProtectedRoute>} />
        <Route path="/campaigns/mine" element={<ProtectedRoute><MyCampaignsPage /></ProtectedRoute>} />
        <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/jobs/post" element={<ProtectedRoute><PostJobPage /></ProtectedRoute>} />
        <Route path="/jobs/mine" element={<ProtectedRoute><MyJobsPage /></ProtectedRoute>} />
        <Route path="/jobs/:id" element={<JobDetailPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/create" element={<ProtectedRoute><CreateEventPage /></ProtectedRoute>} />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/news/create" element={<ProtectedRoute><CreateNewsPage /></ProtectedRoute>} />
        <Route path="/news/:id" element={<NewsDetailPage />} />
        <Route path="/polls" element={<PollsPage />} />
        <Route path="/polls/create" element={<ProtectedRoute><CreatePollPage /></ProtectedRoute>} />
        <Route path="/polls/:id" element={<PollDetailPage />} />
        <Route path="/directory" element={<DirectoryPage />} />
        <Route path="/directory/add" element={<ProtectedRoute><AddListingPage /></ProtectedRoute>} />
        <Route path="/directory/:id" element={<DirectoryListingPage />} />
        <Route path="/marketplace" element={<MarketplacePage />} />
        <Route path="/marketplace/post" element={<ProtectedRoute><PostAdPage /></ProtectedRoute>} />
        <Route path="/marketplace/mine" element={<ProtectedRoute><MyAdsPage /></ProtectedRoute>} />
        <Route path="/marketplace/:id" element={<MarketListingPage />} />
        <Route path="/" element={<RootRoute />} />
      </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
