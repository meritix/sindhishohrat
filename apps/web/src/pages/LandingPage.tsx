import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { achievementsApi } from '../lib/achievementsApi';
import { villagesApi } from '../lib/villagesApi';
import { donationsApi } from '../lib/donationsApi';
import { booksApi } from '../lib/booksApi';
import { eventsApi } from '../lib/eventsApi';
import type { AchievementItem } from '@ss/shared';
import type { VillageItem } from '@ss/shared';
import type { CampaignItem, EventItem, BookItem } from '@ss/shared';

/* ─── Types ─── */
interface NavItem { label: string; href: string; icon: string; desc: string }
interface NavGroup { label: string; items: NavItem[] }

/* ─── Constants ─── */
const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Education',
    items: [
      { label: 'Wall of Fame', href: '/wall-of-fame', icon: '🏆', desc: 'Top Sindhi exam achievers' },
      { label: 'Village Rankings', href: '/villages', icon: '🏘️', desc: 'Talent mapped by village' },
      { label: 'Institutions', href: '/institutions', icon: '🏛️', desc: 'Schools, colleges & hostels' },
      { label: 'Find a Mentor', href: '/mentors', icon: '🎓', desc: 'Exam prep & career guidance' },
    ],
  },
  {
    label: 'Community',
    items: [
      { label: 'Groups', href: '/groups', icon: '👥', desc: 'Village & interest groups' },
      { label: 'Events', href: '/events', icon: '📅', desc: 'Meetups & webinars' },
      { label: 'News', href: '/news', icon: '📢', desc: 'Community announcements' },
      { label: 'Polls', href: '/polls', icon: '🗳️', desc: 'Community decisions' },
      { label: 'Jobs Board', href: '/jobs', icon: '💼', desc: 'Hire & get hired' },
    ],
  },
  {
    label: 'Services',
    items: [
      { label: 'Yellow Pages', href: '/directory', icon: '🗂️', desc: 'Doctors, lawyers, shops' },
      { label: 'Marketplace', href: '/marketplace', icon: '🛒', desc: 'Buy, sell, exchange' },
      { label: 'Books', href: '/books', icon: '📚', desc: 'Second-hand book exchange' },
      { label: 'Donations', href: '/campaigns', icon: '🤲', desc: 'Community fundraising' },
    ],
  },
];

const HERO_SLIDES = [
  {
    badge: '🌟 Community Platform',
    title: 'Connecting Sindhis Worldwide',
    subtitle: 'One platform for education, culture, mentorship and community empowerment across the Sindhi diaspora.',
    cta1: { label: 'Join the Community', href: '/signup' },
    cta2: { label: 'Explore Platform', href: '/feed' },
    bg: 'from-blue-900 via-blue-800 to-indigo-900',
  },
  {
    badge: '🏆 Wall of Fame',
    title: 'Celebrating Sindhi Exam Achievers',
    subtitle: 'From UPSC toppers to NEET rankers — we spotlight every Sindhi who makes the community proud.',
    cta1: { label: 'View Achievers', href: '/wall-of-fame' },
    cta2: { label: 'Submit Achievement', href: '/achievements/submit' },
    bg: 'from-indigo-900 via-purple-900 to-blue-900',
  },
  {
    badge: '🏘️ Village Intelligence',
    title: 'Know Your Roots, Lead Your Village',
    subtitle: 'Track village-wise talent, see which villages are excelling, and put your panchayat on the map.',
    cta1: { label: 'Village Rankings', href: '/villages' },
    cta2: { label: 'Verify & Join', href: '/verify' },
    bg: 'from-blue-800 via-teal-800 to-indigo-900',
  },
];

const STATS = [
  { icon: '👥', label: 'Community Members', value: '2,400+', color: 'text-blue-400' },
  { icon: '🏘️', label: 'Villages Mapped', value: '180+', color: 'text-emerald-400' },
  { icon: '🏆', label: 'Exam Achievers', value: '340+', color: 'text-amber-400' },
  { icon: '🏛️', label: 'Institutions Listed', value: '90+', color: 'text-purple-400' },
  { icon: '🎓', label: 'Active Mentors', value: '60+', color: 'text-pink-400' },
  { icon: '📚', label: 'Books Listed', value: '220+', color: 'text-cyan-400' },
];

const FEATURES = [
  { icon: '🏆', title: 'Wall of Fame', desc: 'Celebrate Sindhi exam achievers — UPSC, NEET, JEE and more. A leaderboard that inspires every student.', href: '/wall-of-fame', color: 'from-amber-500 to-orange-600' },
  { icon: '🏘️', title: 'Village Rankings', desc: 'Village-wise intelligence. See which villages top the talent board and connect with your roots.', href: '/villages', color: 'from-emerald-500 to-teal-600' },
  { icon: '🏛️', title: 'Institution Directory', desc: 'Sindhi-run schools, hostels, coaching centres and colleges — all in one trusted directory.', href: '/institutions', color: 'from-blue-500 to-indigo-600' },
  { icon: '🎓', title: 'Mentor-Mentee', desc: 'Qualified Sindhis guide aspiring students. Exam prep, career advice, subject mentorship.', href: '/mentors', color: 'from-purple-500 to-violet-600' },
  { icon: '👥', title: 'Community Groups', desc: 'Join village groups, exam prep circles, city meets and profession clusters. Find your tribe.', href: '/groups', color: 'from-pink-500 to-rose-600' },
  { icon: '📅', title: 'Events', desc: 'Meetups, webinars, workshops and community gatherings. RSVP and connect with Sindhis near you.', href: '/events', color: 'from-violet-500 to-purple-600' },
  { icon: '💼', title: 'Jobs Board', desc: 'Community-driven job listings. Post openings, find opportunities, and hire within the Sindhi network.', href: '/jobs', color: 'from-indigo-500 to-blue-600' },
  { icon: '📢', title: 'News & Announcements', desc: 'Community news, important notices and achievements. Stay informed about everything Sindhi.', href: '/news', color: 'from-sky-500 to-blue-600' },
  { icon: '🗳️', title: 'Community Polls', desc: 'Vote on issues that matter. Your opinion shapes decisions for the Sindhi community.', href: '/polls', color: 'from-teal-500 to-cyan-600' },
  { icon: '🗂️', title: 'Yellow Pages', desc: 'Find Sindhi doctors, lawyers, restaurants, shops and professionals near you. All verified.', href: '/directory', color: 'from-orange-500 to-amber-600' },
  { icon: '🛒', title: 'Marketplace', desc: 'Buy, sell, exchange and give away items within the Sindhi community. Safe and trusted.', href: '/marketplace', color: 'from-rose-500 to-pink-600' },
  { icon: '📚', title: 'Books Marketplace', desc: 'Buy and sell second-hand books within the community. Help a student, save money.', href: '/books', color: 'from-cyan-500 to-blue-600' },
  { icon: '🤲', title: 'Campaigns & Donations', desc: 'Support community members in need. Transparent pledge-based fundraising with donor tracking.', href: '/campaigns', color: 'from-red-500 to-rose-600' },
  { icon: '✅', title: 'Village Verification', desc: 'Submit your village identity, get verified, and be counted in your village\'s talent board.', href: '/verify', color: 'from-slate-500 to-slate-700' },
];

const TESTIMONIALS = [
  { name: 'Ramesh Lal Advani', role: 'UPSC Aspirant, Larkana', quote: 'Sindhishohrat helped me find a mentor from IAS batch 2019. The guidance I got was life-changing. My village Larkana is now on the talent map!', avatar: '👨‍💼' },
  { name: 'Sunita Mirchandani', role: 'Teacher, Hyderabad', quote: 'I listed our school on the Institution Directory and within a week, 3 students from other cities reached out. This platform truly connects us.', avatar: '👩‍🏫' },
  { name: 'Deepak Sajnani', role: 'Software Engineer, Pune', quote: 'I sold my entire UPSC collection through the Books Marketplace at honest prices. Knowing the books went to a Sindhi student made it even better.', avatar: '👨‍💻' },
  { name: 'Priya Vaswani', role: 'NEET Ranker 2026, Mumbai', quote: 'When I saw my name on the Wall of Fame, my whole village celebrated. This platform gave us a reason to be proud together.', avatar: '👩‍🔬' },
  { name: 'Mohan Thakur', role: 'Village Sarpanch, Sindh Colony', quote: 'We used the Groups feature to organize our village annual meet online. 200 Sindhis from 8 cities joined. Incredible platform.', avatar: '👴' },
];

const EVENTS = [
  { date: '15 JAN', month: 'January 2027', title: 'Sindhi Youth Conclave 2027', location: 'Mumbai · In Person', type: 'Conference' },
  { date: '22 JAN', month: 'January 2027', title: 'UPSC Mentorship Orientation', location: 'Online · Google Meet', type: 'Education' },
  { date: '5 FEB', month: 'February 2027', title: 'Village Leaders Summit', location: 'Ahmedabad · Hybrid', type: 'Community' },
  { date: '18 FEB', month: 'February 2027', title: 'Books Donation Drive — Class 10 & 12', location: 'Pan India Campaign', type: 'Drive' },
];

const GALLERY = [
  { title: 'Sindhi Youth Meet 2026', photos: 24, emoji: '🎉' },
  { title: 'Village Verification Drive', photos: 18, emoji: '📋' },
  { title: 'Wall of Fame Ceremony', photos: 32, emoji: '🏆' },
  { title: 'Books Donation Camp', photos: 15, emoji: '📚' },
  { title: 'UPSC Mentorship Session', photos: 20, emoji: '🎓' },
  { title: 'Sindhi Institutions Fair', photos: 28, emoji: '🏛️' },
  { title: 'Community Village Meet', photos: 12, emoji: '🏘️' },
  { title: 'Larkana Chapter Launch', photos: 9, emoji: '✨' },
];

/* ─── Sub-components ─── */
function TopBar() {
  return (
    <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 hidden md:flex items-center justify-between">
      <div className="flex items-center gap-4">
        <span className="font-semibold text-white">🌐 Sindhishohrat Platform</span>
        <span className="text-slate-500">|</span>
        <span>Community · Education · Empowerment</span>
      </div>
      <div className="flex items-center gap-4">
        <span>Follow us:</span>
        <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
        <a href="#" className="hover:text-white transition-colors">Twitter</a>
        <a href="#" className="hover:text-white transition-colors">Facebook</a>
      </div>
    </div>
  );
}

function NavDropdown({ group, scrolled }: { group: NavGroup; scrolled: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);
  return (
    <div ref={ref} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        className={`text-sm font-semibold px-4 py-2 rounded-xl flex items-center gap-1 transition-colors ${scrolled ? 'text-slate-700 hover:text-blue-700 hover:bg-blue-50' : 'text-white/90 hover:text-white hover:bg-white/10'}`}
        onClick={() => setOpen(o => !o)}
      >
        {group.label}
        <svg className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" /></svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50">
          {group.items.map(item => (
            <Link
              key={item.href}
              to={item.href}
              onClick={() => setOpen(false)}
              className="flex items-start gap-3 px-4 py-2.5 hover:bg-blue-50 transition-colors group"
            >
              <span className="text-lg leading-none mt-0.5">{item.icon}</span>
              <div>
                <div className="text-sm font-semibold text-slate-800 group-hover:text-blue-700">{item.label}</div>
                <div className="text-xs text-slate-400 mt-0.5">{item.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);
  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-lg' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 gradient-brand rounded-xl flex items-center justify-center text-white font-black text-sm shadow">SS</div>
          <div className="hidden sm:block">
            <div className={`font-black text-sm leading-tight ${scrolled ? 'text-slate-900' : 'text-white'}`}>Sindhishohrat</div>
            <div className={`text-xs leading-tight ${scrolled ? 'text-slate-500' : 'text-blue-200'}`}>Community Platform</div>
          </div>
        </Link>
        <div className="hidden lg:flex items-center gap-1">
          {NAV_GROUPS.map(g => <NavDropdown key={g.label} group={g} scrolled={scrolled} />)}
        </div>
        <div className="flex items-center gap-2">
          <Link to="/login" className={`hidden sm:block text-sm font-semibold px-4 py-2 rounded-xl border transition-colors ${scrolled ? 'border-slate-300 text-slate-700 hover:border-blue-400 hover:text-blue-700' : 'border-white/30 text-white hover:border-white'}`}>Login</Link>
          <Link to="/signup" className="text-sm font-bold px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm">Join Free →</Link>
          <button onClick={() => setMenuOpen(!menuOpen)} className={`lg:hidden p-2 rounded-lg ${scrolled ? 'text-slate-700' : 'text-white'}`}>☰</button>
        </div>
      </div>
      {menuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-100 px-4 py-3 shadow-lg max-h-[80vh] overflow-y-auto">
          {NAV_GROUPS.map(g => (
            <div key={g.label}>
              <button
                onClick={() => setOpenGroup(openGroup === g.label ? null : g.label)}
                className="w-full flex items-center justify-between text-sm font-semibold text-slate-800 py-2.5 border-b border-slate-100"
              >
                {g.label}
                <svg className={`w-4 h-4 transition-transform ${openGroup === g.label ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
              {openGroup === g.label && (
                <div className="pl-3 py-1 space-y-0.5">
                  {g.items.map(item => (
                    <Link key={item.href} to={item.href} className="flex items-center gap-2 text-sm text-slate-600 py-2 hover:text-blue-700" onClick={() => setMenuOpen(false)}>
                      <span>{item.icon}</span> {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div className="pt-3 flex gap-2">
            <Link to="/login" className="flex-1 text-center btn-secondary text-sm py-2">Login</Link>
            <Link to="/signup" className="flex-1 text-center btn-primary text-sm py-2">Join Free</Link>
          </div>
        </div>
      )}
    </nav>
  );
}

function HeroSection() {
  const [slide, setSlide] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const reset = () => { if (timerRef.current) clearInterval(timerRef.current); timerRef.current = setInterval(() => setSlide(s => (s + 1) % HERO_SLIDES.length), 5500); };
  useEffect(() => { reset(); return () => { if (timerRef.current) clearInterval(timerRef.current); }; }, []);
  const s = HERO_SLIDES[slide];
  return (
    <section className={`relative min-h-[88vh] flex items-center bg-gradient-to-br ${s.bg} transition-all duration-1000`}>
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-28 w-full">
        <div className="max-w-3xl">
          <span className="inline-block text-sm font-bold text-blue-200 bg-white/10 backdrop-blur px-4 py-1.5 rounded-full mb-6">{s.badge}</span>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-[1.05] mb-6">{s.title}</h1>
          <p className="text-xl text-blue-100 leading-relaxed mb-10 max-w-xl">{s.subtitle}</p>
          <div className="flex flex-wrap gap-4">
            <Link to={s.cta1.href} className="bg-white text-blue-800 font-black text-base px-8 py-3.5 rounded-2xl hover:bg-blue-50 transition-all shadow-xl">{s.cta1.label}</Link>
            <Link to={s.cta2.href} className="border-2 border-white/40 text-white font-bold text-base px-8 py-3.5 rounded-2xl hover:bg-white/10 transition-all backdrop-blur">{s.cta2.label}</Link>
          </div>
        </div>
        {/* Slide dots */}
        <div className="absolute bottom-8 left-4 sm:left-6 flex gap-2">
          {HERO_SLIDES.map((_, i) => (
            <button key={i} onClick={() => { setSlide(i); reset(); }} className={`transition-all rounded-full ${slide === i ? 'w-8 h-2 bg-white' : 'w-2 h-2 bg-white/40 hover:bg-white/60'}`} />
          ))}
        </div>
        {/* Floating stats card */}
        <div className="absolute bottom-8 right-4 sm:right-6 hidden lg:block">
          <div className="bg-white/10 backdrop-blur border border-white/20 rounded-2xl px-6 py-4 text-white">
            <div className="text-xs font-semibold text-blue-200 mb-2">🔴 LIVE COMMUNITY</div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1">
              <div><span className="font-black text-lg">2,400+</span> <span className="text-xs text-blue-200">Members</span></div>
              <div><span className="font-black text-lg">180+</span> <span className="text-xs text-blue-200">Villages</span></div>
              <div><span className="font-black text-lg">340+</span> <span className="text-xs text-blue-200">Achievers</span></div>
              <div><span className="font-black text-lg">90+</span> <span className="text-xs text-blue-200">Institutions</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatsBar() {
  return (
    <section className="bg-slate-900 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {STATS.map(s => (
            <div key={s.label} className="text-center">
              <div className={`text-3xl font-black ${s.color}`}>{s.value}</div>
              <div className="text-xs text-slate-400 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">EXPLORE SINDHISHOHRAT</span>
          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mt-2 mb-3">Our Community<br />Features</h2>
          <div className="w-16 h-1 bg-amber-400 rounded-full mx-auto mb-4" />
          <p className="text-slate-500 max-w-xl mx-auto">Everything a Sindhi community member needs — in one place. From education to culture to connection.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(f => (
            <Link key={f.href} to={f.href} className="group rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 hover:-translate-y-1">
              <div className={`h-2 bg-gradient-to-r ${f.color}`} />
              <div className="p-5">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-black text-slate-900 text-base mb-2 group-hover:text-blue-700 transition-colors">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                <div className="mt-4 text-xs font-bold text-blue-600 group-hover:translate-x-1 transition-transform inline-block">Explore →</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function WallOfFamePreview() {
  const { data } = useQuery({ queryKey: ['landing-achievements'], queryFn: () => achievementsApi.list() });
  const realAchievers: AchievementItem[] = data?.achievements?.slice(0, 5) ?? [];
  const useDummy = realAchievers.length === 0;
  return (
    <section className="py-20 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
          <div>
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">HALL OF HONOUR</span>
            <h2 className="text-4xl font-black text-white mt-1">Wall of Fame</h2>
            <div className="w-12 h-1 bg-amber-400 rounded-full mt-3" />
          </div>
          <Link to="/wall-of-fame" className="text-sm font-bold text-amber-400 hover:text-amber-300 border border-amber-400/30 px-4 py-2 rounded-xl hover:bg-amber-400/10 transition-all">View All Achievers →</Link>
        </div>
        <div className="space-y-3">
          {useDummy ? DUMMY_ACHIEVERS.map((a, i) => (
            <div key={i} className="flex items-center gap-4 bg-white/5 backdrop-blur border border-white/10 rounded-2xl px-5 py-4 hover:bg-white/10 transition-colors">
              <div className="text-2xl w-10 text-center shrink-0">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`}</div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-sm shrink-0">{a.name[0]}</div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-white">{a.name}</div>
                <div className="text-xs text-blue-300">{a.exam} · {a.year}</div>
              </div>
              <div className="text-xs font-bold text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full shrink-0">Rank {a.rank}</div>
              <div className="text-xs text-slate-400 shrink-0 hidden sm:block">📍 {a.village}</div>
            </div>
          )) : realAchievers.map((a, i) => (
            <div key={a.id} className="flex items-center gap-4 bg-white/5 backdrop-blur border border-white/10 rounded-2xl px-5 py-4 hover:bg-white/10 transition-colors">
              <div className="text-2xl w-10 text-center shrink-0">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`}</div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-sm shrink-0">
                {a.user.firstName[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-white">{a.user.firstName} {a.user.lastName}</div>
                <div className="text-xs text-blue-300">{a.examName ?? a.examType} · {a.year}</div>
              </div>
              {a.rank && <div className="text-xs font-bold text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full shrink-0">Rank {a.rank}</div>}
              <div className="text-xs text-slate-400 shrink-0 hidden sm:block">📍 {a.user.villageOrigin ?? a.user.currentCity ?? 'India'}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function VillageSection() {
  const { data } = useQuery({ queryKey: ['landing-villages'], queryFn: () => villagesApi.leaderboard() });
  const realVillages: VillageItem[] = data?.slice(0, 6) ?? [];
  const useDummy = realVillages.length === 0;
  return (
    <section className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">VILLAGE INTELLIGENCE</span>
            <h2 className="text-4xl font-black text-slate-900 mt-2 mb-4">Know Your Village.<br />Lead the Rankings.</h2>
            <div className="w-12 h-1 bg-emerald-500 rounded-full mb-5" />
            <p className="text-slate-600 leading-relaxed mb-6">We track talent village by village. Verify your identity, link your panchayat, and see your village climb the leaderboard. The more achievers, the higher the rank.</p>
            <div className="flex gap-3 flex-wrap">
              <Link to="/villages" className="btn-primary px-6 py-2.5 text-sm font-bold">View All Villages →</Link>
              <Link to="/verify" className="btn-secondary px-6 py-2.5 text-sm font-bold">Verify My Village</Link>
            </div>
          </div>
          <div className="space-y-3">
            {useDummy ? DUMMY_VILLAGES.map((v, i) => (
              <div key={i} className="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${i === 0 ? 'bg-amber-500 text-white' : i === 1 ? 'bg-slate-400 text-white' : i === 2 ? 'bg-orange-500 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {i < 3 ? ['🥇','🥈','🥉'][i] : `#${i+1}`}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-900">{v.name}</div>
                  <div className="text-xs text-slate-500">{v.district}, {v.state}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-black text-slate-900">{v.achievementCount} <span className="text-xs font-normal text-slate-400">achievers</span></div>
                  <div className="text-xs text-slate-400">{v.residentCount} members</div>
                </div>
              </div>
            )) : realVillages.map((v, i) => (
              <div key={v.id} className="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${i === 0 ? 'bg-amber-500 text-white' : i === 1 ? 'bg-slate-400 text-white' : i === 2 ? 'bg-orange-500 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {i < 3 ? ['🥇','🥈','🥉'][i] : `#${i+1}`}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-900">{v.name}</div>
                  <div className="text-xs text-slate-500">{v.district}, {v.state}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-black text-slate-900">{v.residentCount} <span className="text-xs font-normal text-slate-400">members</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function EventsAndCampaigns() {
  const { data: campData } = useQuery({ queryKey: ['landing-campaigns'], queryFn: () => donationsApi.list() });
  const { data: evData } = useQuery({ queryKey: ['landing-events'], queryFn: () => eventsApi.list() });
  const realCampaigns: CampaignItem[] = campData?.campaigns?.slice(0, 3) ?? [];
  const realEvents: EventItem[] = evData?.events?.slice(0, 4) ?? [];
  const useDummyCamps = realCampaigns.length === 0;
  const useDummyEvents = realEvents.length === 0;

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-8">
        {/* Events */}
        <div className="bg-slate-900 rounded-3xl p-8">
          <div className="mb-6">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">WHAT'S HAPPENING</span>
            <h2 className="text-3xl font-black text-white mt-1">Upcoming Events</h2>
            <div className="w-10 h-1 bg-amber-400 rounded-full mt-3" />
          </div>
          <div className="space-y-3">
            {useDummyEvents ? EVENTS.map((e, i) => (
              <div key={i} className="flex gap-4 pb-3 border-b border-white/10 last:border-0 last:pb-0">
                <div className="flex flex-col items-center justify-center bg-white/10 rounded-xl px-3 py-2 shrink-0 min-w-[52px]">
                  <span className="text-xl font-black text-white leading-none">{e.date}</span>
                  <span className="text-xs text-slate-400 mt-0.5">{e.month.split(' ')[0]}</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full">{e.type}</span>
                  <div className="font-bold text-white mt-1 text-sm leading-snug">{e.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5">📍 {e.location}</div>
                </div>
              </div>
            )) : realEvents.map((e) => {
              const d = new Date(e.date);
              const day = d.getDate();
              const mon = d.toLocaleString('en-IN', { month: 'short' }).toUpperCase();
              return (
                <Link key={e.id} to={`/events/${e.id}`} className="flex gap-4 pb-3 border-b border-white/10 last:border-0 last:pb-0 group">
                  <div className="flex flex-col items-center justify-center bg-white/10 rounded-xl px-3 py-2 shrink-0 min-w-[52px]">
                    <span className="text-xl font-black text-white leading-none">{day}</span>
                    <span className="text-xs text-slate-400 mt-0.5">{mon}</span>
                  </div>
                  <div>
                    {e.category && <span className="text-xs font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full">{e.category}</span>}
                    <div className="font-bold text-white mt-1 text-sm leading-snug group-hover:text-amber-300 transition-colors line-clamp-1">{e.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">📍 {e.location} · {e.attendeeCount} going</div>
                  </div>
                </Link>
              );
            })}
          </div>
          <Link to="/events" className="mt-6 block text-center border border-white/20 text-white text-sm font-bold py-2.5 rounded-xl hover:bg-white/10 transition-colors">View All Events →</Link>
        </div>

        {/* Campaigns */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8">
          <div className="mb-6">
            <span className="text-xs font-bold text-blue-200 uppercase tracking-widest">COMMUNITY SUPPORT</span>
            <h2 className="text-3xl font-black text-white mt-1">Active Campaigns</h2>
            <div className="w-10 h-1 bg-white/40 rounded-full mt-3" />
          </div>
          {!useDummyCamps ? (
            <div className="space-y-4">
              {realCampaigns.map((c) => {
                const pct = c.goalAmount > 0 ? Math.min(100, Math.round((c.raisedAmount / c.goalAmount) * 100)) : null;
                return (
                  <Link key={c.id} to={`/campaigns/${c.id}`} className="block bg-white/10 backdrop-blur rounded-2xl p-4 hover:bg-white/20 transition-colors">
                    <div className="font-bold text-white mb-1 text-sm">{c.title}</div>
                    <div className="text-xs text-blue-200 mb-2">{c.description.slice(0, 80)}…</div>
                    <div className="flex items-center gap-2 text-xs text-blue-200">
                      <span>₹{c.raisedAmount.toLocaleString()} raised</span>
                      <span>·</span>
                      <span>{c.donorCount} donors</span>
                    </div>
                    {pct !== null && <div className="mt-2 h-1.5 bg-white/20 rounded-full"><div className="h-full bg-white rounded-full transition-all" style={{ width: `${pct}%` }} /></div>}
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {DUMMY_CAMPAIGNS.map((c, i) => (
                <div key={i} className="bg-white/10 rounded-2xl p-4">
                  <div className="font-bold text-white mb-1 text-sm">{c.title}</div>
                  <div className="text-xs text-blue-200 mb-2">{c.desc}</div>
                  <div className="flex items-center gap-2 text-xs text-blue-200 mb-2">
                    <span>₹{c.raised} raised</span><span>·</span><span>{c.donors} donors</span>
                  </div>
                  <div className="h-1.5 bg-white/20 rounded-full"><div className="h-full bg-white rounded-full" style={{ width: `${c.pct}%` }} /></div>
                </div>
              ))}
            </div>
          )}
          <Link to="/campaigns" className="mt-6 block text-center bg-white text-blue-700 text-sm font-black py-2.5 rounded-xl hover:bg-blue-50 transition-colors">Start or Support a Campaign →</Link>
        </div>
      </div>
    </section>
  );
}

function SuccessStories() {
  const [current, setCurrent] = useState(0);
  const t = TESTIMONIALS[current];
  return (
    <section className="py-20 bg-gradient-to-br from-indigo-900 to-blue-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">REAL STORIES</span>
          <h2 className="text-4xl font-black text-white mt-2">Success Stories</h2>
          <div className="w-12 h-1 bg-amber-400 rounded-full mt-3 mx-auto" />
        </div>
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/10 backdrop-blur border border-white/20 rounded-3xl overflow-hidden flex flex-col md:flex-row">
            <div className="md:w-1/3 bg-gradient-to-br from-blue-500/30 to-indigo-600/30 flex items-center justify-center p-10">
              <div className="text-center">
                <div className="text-7xl mb-4">{t.avatar}</div>
                <div className="font-black text-white">{t.name}</div>
                <div className="text-xs text-blue-200 mt-1">{t.role}</div>
              </div>
            </div>
            <div className="md:w-2/3 p-8 md:p-10 flex flex-col justify-center">
              <div className="text-5xl text-white/20 font-serif leading-none mb-4">"</div>
              <p className="text-lg text-white leading-relaxed mb-6 italic">{t.quote}</p>
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="text-sm font-bold text-amber-400">— {t.name}</div>
                <div className="flex gap-2">
                  {TESTIMONIALS.map((_, i) => (
                    <button key={i} onClick={() => setCurrent(i)} className={`rounded-full transition-all ${i === current ? 'w-6 h-2.5 bg-amber-400' : 'w-2.5 h-2.5 bg-white/30 hover:bg-white/50'}`} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-8">
          {TESTIMONIALS.filter((_, i) => i !== current).slice(0, 3).map((t, i) => (
            <button key={i} onClick={() => setCurrent(TESTIMONIALS.indexOf(t))} className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-4 text-left transition-colors">
              <div className="text-xl mb-2">{t.avatar}</div>
              <div className="text-sm font-bold text-white">{t.name}</div>
              <div className="text-xs text-blue-300">{t.role}</div>
              <div className="text-xs text-slate-400 mt-1 line-clamp-2 italic">"{t.quote}"</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function BooksPreview() {
  const { data } = useQuery({ queryKey: ['landing-books'], queryFn: () => booksApi.list() });
  const realBooks: BookItem[] = data?.books?.slice(0, 4) ?? [];
  const useDummy = realBooks.length === 0;
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
          <div>
            <span className="text-xs font-bold text-cyan-600 uppercase tracking-widest">BOOKS MARKETPLACE</span>
            <h2 className="text-4xl font-black text-slate-900 mt-1">Recent Listings</h2>
            <div className="w-12 h-1 bg-cyan-500 rounded-full mt-3" />
          </div>
          <Link to="/books" className="text-sm font-bold text-cyan-600 hover:text-cyan-700 border border-cyan-200 px-4 py-2 rounded-xl hover:bg-cyan-50 transition-all">Browse All Books →</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {useDummy ? DUMMY_BOOKS.map((b, i) => (
            <Link key={i} to="/books" className="card overflow-hidden hover:shadow-lg transition-shadow group">
              <div className="h-28 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                <span className="text-5xl opacity-30">📚</span>
              </div>
              <div className="p-4">
                <div className="text-xs font-bold text-cyan-600 bg-cyan-50 px-2 py-0.5 rounded-full inline-block mb-1.5">{b.subject}</div>
                <h4 className="font-bold text-slate-900 text-sm leading-tight line-clamp-2 group-hover:text-blue-700">{b.title}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{b.author}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className={`font-black text-sm ${b.price === 0 ? 'text-emerald-600' : 'text-slate-900'}`}>{b.price === 0 ? 'Free' : `₹${b.price}`}</span>
                  <span className="text-xs text-slate-400">{b.condition}</span>
                </div>
              </div>
            </Link>
          )) : realBooks.map((b) => (
            <Link key={b.id} to={`/books/${b.id}`} className="card overflow-hidden hover:shadow-lg transition-shadow group">
              <div className="h-28 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                <span className="text-5xl opacity-30">📚</span>
              </div>
              <div className="p-4">
                <div className="text-xs font-bold text-cyan-600 bg-cyan-50 px-2 py-0.5 rounded-full inline-block mb-1.5">{b.subject ?? 'General'}</div>
                <h4 className="font-bold text-slate-900 text-sm leading-tight line-clamp-2 group-hover:text-blue-700">{b.title}</h4>
                {b.author && <p className="text-xs text-slate-500 mt-0.5">{b.author}</p>}
                <div className="flex items-center justify-between mt-3">
                  <span className={`font-black text-sm ${b.price === 0 ? 'text-emerald-600' : 'text-slate-900'}`}>{b.price === 0 ? 'Free' : `₹${b.price}`}</span>
                  <span className="text-xs text-slate-400">{b.condition}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function GallerySection() {
  return (
    <section className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <span className="text-xs font-bold text-purple-600 uppercase tracking-widest">COMMUNITY MOMENTS</span>
          <h2 className="text-4xl font-black text-slate-900 mt-2">Media Gallery</h2>
          <div className="w-12 h-1 bg-purple-500 rounded-full mt-3 mx-auto" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {GALLERY.map((g, i) => (
            <div key={i} className={`relative rounded-2xl overflow-hidden cursor-pointer group ${i === 0 || i === 5 ? 'row-span-2' : ''}`}>
              <div className={`w-full bg-gradient-to-br ${['from-blue-100 to-blue-200','from-emerald-100 to-teal-200','from-amber-100 to-orange-200','from-purple-100 to-violet-200','from-pink-100 to-rose-200','from-cyan-100 to-blue-200','from-slate-100 to-slate-200','from-indigo-100 to-purple-200'][i % 8]} flex items-center justify-center ${i === 0 || i === 5 ? 'h-64 md:h-full min-h-40' : 'h-32 md:h-40'}`}>
                <div className="text-center">
                  <div className="text-4xl mb-1 group-hover:scale-110 transition-transform">{g.emoji}</div>
                  <div className="text-xs font-semibold text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">{g.photos} photos</div>
                </div>
              </div>
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-end">
                <div className="p-3 translate-y-full group-hover:translate-y-0 transition-transform">
                  <div className="text-white text-xs font-bold">{g.title}</div>
                  <div className="text-white/70 text-xs">{g.photos} photos</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function JoinCTA() {
  return (
    <section className="py-20 bg-gradient-to-br from-blue-600 to-indigo-700 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, white 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <div className="text-5xl mb-6">🌟</div>
        <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">Join Sindhishohrat Today</h2>
        <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">Be part of a growing movement. Verify your identity, map your village, connect with achievers, find mentors, and help build the community.</p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link to="/signup" className="bg-white text-blue-700 font-black text-lg px-10 py-4 rounded-2xl hover:bg-blue-50 transition-all shadow-xl">Create Free Account →</Link>
          <Link to="/wall-of-fame" className="border-2 border-white/40 text-white font-bold text-lg px-10 py-4 rounded-2xl hover:bg-white/10 transition-all">Explore Platform</Link>
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-6 text-sm text-blue-200">
          <span>✓ Free to join</span>
          <span>✓ Village verification</span>
          <span>✓ Mentor matching</span>
          <span>✓ Community groups</span>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const links = [
    { label: 'Wall of Fame', href: '/wall-of-fame' },
    { label: 'Village Rankings', href: '/villages' },
    { label: 'Institutions', href: '/institutions' },
    { label: 'Find a Mentor', href: '/mentors' },
    { label: 'Community Groups', href: '/groups' },
    { label: 'Books Marketplace', href: '/books' },
    { label: 'Donations', href: '/campaigns' },
    { label: 'Get Verified', href: '/verify' },
  ];
  return (
    <footer className="bg-slate-950 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 gradient-brand rounded-xl flex items-center justify-center text-white font-black text-sm">SS</div>
              <div>
                <div className="font-black text-white text-lg">Sindhishohrat</div>
                <div className="text-xs text-slate-500">Community Intelligence Platform</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed mb-5">Sindhishohrat is a platform for the global Sindhi community — connecting villages, celebrating achievers, empowering students, and building institutions that last.</p>
            <div className="flex gap-3">
              {['LinkedIn', 'Twitter', 'Facebook', 'Instagram'].map(s => (
                <a key={s} href="#" className="w-9 h-9 bg-slate-800 hover:bg-blue-600 rounded-lg flex items-center justify-center text-xs font-bold text-slate-400 hover:text-white transition-colors">{s[0]}</a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-4 uppercase tracking-wide">Platform</h4>
            <div className="space-y-2">
              {links.slice(0, 4).map(l => <Link key={l.href} to={l.href} className="block text-sm hover:text-white transition-colors">{l.label}</Link>)}
            </div>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-4 uppercase tracking-wide">Community</h4>
            <div className="space-y-2">
              {links.slice(4).map(l => <Link key={l.href} to={l.href} className="block text-sm hover:text-white transition-colors">{l.label}</Link>)}
            </div>
            <div className="mt-6">
              <h4 className="text-white font-bold text-sm mb-3 uppercase tracking-wide">Contact</h4>
              <div className="text-sm space-y-1.5">
                <div>📧 hello@sindhishohrat.org</div>
                <div>🕐 Mon–Sat 10AM–7PM IST</div>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-600">
          <div>© 2026 Sindhishohrat · All Rights Reserved</div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-400">Privacy Policy</a>
            <a href="#" className="hover:text-slate-400">Terms & Conditions</a>
            <a href="#" className="hover:text-slate-400">Refund Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ─── Dummy data fallbacks ─── */
const DUMMY_ACHIEVERS = [
  { name: 'Rahul Sindhi', exam: 'UPSC IAS', year: 2026, rank: 142, village: 'Larkana' },
  { name: 'Priya Vaswani', exam: 'NEET UG', year: 2026, rank: 89, village: 'Hyderabad' },
  { name: 'Deepak Sajnani', exam: 'JEE Advanced', year: 2026, rank: 215, village: 'Mumbai' },
  { name: 'Sunita Mirchandani', exam: 'SSC CGL', year: 2025, rank: 44, village: 'Pune' },
  { name: 'Mohan Thakur', exam: 'UPSC IPS', year: 2025, rank: 67, village: 'Delhi' },
];
const DUMMY_VILLAGES = [
  { name: 'Larkana', district: 'Larkana', state: 'Sindh Colony MH', residentCount: 342, achievementCount: 28 },
  { name: 'Sukkur', district: 'Sukkur', state: 'Maharashtra', residentCount: 289, achievementCount: 22 },
  { name: 'Shikarpur', district: 'Shikarpur', state: 'Gujarat', residentCount: 211, achievementCount: 18 },
  { name: 'Nawabshah', district: 'Nawabshah', state: 'Delhi', residentCount: 178, achievementCount: 15 },
  { name: 'Khairpur', district: 'Khairpur', state: 'Rajasthan', residentCount: 165, achievementCount: 12 },
  { name: 'Dadu', district: 'Dadu', state: 'UP', residentCount: 143, achievementCount: 9 },
];
const DUMMY_CAMPAIGNS = [
  { title: 'Medical help for Ramesh family', desc: 'Support a Sindhi family facing medical emergency in Pune.', raised: '45,000', donors: 23, pct: 60 },
  { title: 'Scholarships for 10 Sindhi students', desc: 'Help 10 bright students afford coaching for competitive exams.', raised: '82,000', donors: 41, pct: 82 },
];
const DUMMY_BOOKS = [
  { title: 'Indian Polity by M. Laxmikanth', author: 'M. Laxmikanth', subject: 'UPSC / IAS', condition: 'Like New', price: 350 },
  { title: 'NCERT Biology Class 12', author: 'NCERT', subject: 'NEET', condition: 'Good', price: 0 },
  { title: 'Arihant Mathematics for JEE', author: 'Arihant Experts', subject: 'JEE', condition: 'Good', price: 280 },
  { title: 'Class 10 Science CBSE', author: 'NCERT', subject: 'Class 10', condition: 'Fair', price: 120 },
];

/* ─── Main Component ─── */
export function LandingPage() {
  return (
    <div className="min-h-screen font-sans">
      <TopBar />
      <Navbar />
      <HeroSection />
      <StatsBar />
      <FeaturesSection />
      <WallOfFamePreview />
      <VillageSection />
      <EventsAndCampaigns />
      <SuccessStories />
      <BooksPreview />
      <GallerySection />
      <JoinCTA />
      <Footer />
    </div>
  );
}
