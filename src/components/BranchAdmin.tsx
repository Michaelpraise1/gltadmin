import React, { useState, useRef, useEffect } from 'react';
import type {
  Branch, Sermon, BankInfo, Testimony, Announcement, Member,
} from '../types';
import { getAttendanceRecords } from '../api';
import type { AttendanceRecord } from '../api';

interface BranchAdminProps {
  branch: Branch;
  sermons: Sermon[];
  bankInfo: BankInfo;
  testimonies: Testimony[];
  announcements: Announcement[];
  members: Member[];
  onAddSermon: (sermon: Omit<Sermon, 'id' | 'plays'>) => void;
  onUpdateBankInfo: (info: BankInfo) => void;
  onAddAnnouncement: (ann: Omit<Announcement, 'id' | 'date'>) => void;
  onModerateTestimony: (id: string, status: 'approved' | 'featured' | 'pending') => void;
  onDeleteSermon: (id: string) => void;
  onDeleteAnnouncement: (id: string) => void;
  onUpdateMember: (id: string, updates: Partial<Member>) => void;
}

const TABS = ['overview', 'sermons', 'giving', 'announcements', 'attendance', 'testimonies', 'members'] as const;
type Tab = typeof TABS[number];

const tabLabels: Record<Tab, string> = {
  overview: 'Overview',
  sermons: 'Sermons',
  giving: 'Giving & Banking',
  announcements: 'Announcements',
  attendance: 'Attendance',
  testimonies: 'Testimonies',
  members: 'Members',
};

const tabIcons: Record<Tab, React.ReactNode> = {
  overview: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
    </svg>
  ),
  sermons: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
    </svg>
  ),
  giving: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
  ),
  announcements: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
    </svg>
  ),
  attendance: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  ),
  testimonies: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  ),
  members: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
};

export const BranchAdmin: React.FC<BranchAdminProps> = ({
  branch,
  sermons,
  bankInfo,
  testimonies,
  announcements,
  members,
  onAddSermon,
  onUpdateBankInfo,
  onAddAnnouncement,
  onModerateTestimony,
  onDeleteSermon,
  onDeleteAnnouncement,
  onUpdateMember,
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [membersSubTab, setMembersSubTab] = useState<'all' | 'pending'>('all');
  const [selectedCertMember, setSelectedCertMember] = useState<Member | null>(null);

  // Attendance state
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);

  // Sermon form
  const [sermonTitle, setSermonTitle] = useState('');
  const [sermonPreacher, setSermonPreacher] = useState(branch.manager);
  const [sermonScripture, setSermonScripture] = useState('');
  const [sermonDescription, setSermonDescription] = useState('');
  const [sermonAudioUrl, setSermonAudioUrl] = useState('');
  const [sermonDuration, setSermonDuration] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Bank form (initialized from prop)
  const [bank, setBank] = useState<BankInfo>({ ...bankInfo });
  const [bankSaved, setBankSaved] = useState(false);

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCategory, setAnnCategory] = useState<'general' | 'event' | 'alert'>('general');
  const [annImageUrl, setAnnImageUrl] = useState('');

  // Member search
  const [memberSearch, setMemberSearch] = useState('');

  const pendingVerifications = members.filter((m) => m.stewardStatus === 'pending');

  const filteredMembers = members.filter(
    (m) =>
      m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.email.toLowerCase().includes(memberSearch.toLowerCase()),
  );

  const filteredPending = pendingVerifications.filter(
    (m) =>
      m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.email.toLowerCase().includes(memberSearch.toLowerCase()),
  );

  const branchSermons = sermons.filter((s) => s.branchId === branch.id);
  const branchTestimonies = testimonies.filter((t) => t.branchId === branch.id);
  const branchAnnouncements = announcements.filter(
    (a) => a.scope === 'global' || a.targetBranchId === branch.id,
  );
  const pendingTestimonies = branchTestimonies.filter((t) => t.status === 'pending');

  const simulateUpload = () => {
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev === null || prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const handleSermonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sermonTitle || !sermonPreacher) return;
    simulateUpload();
    setTimeout(() => {
      onAddSermon({
        title: sermonTitle,
        preacher: sermonPreacher,
        scripture: sermonScripture,
        description: sermonDescription,
        audioUrl: sermonAudioUrl || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        duration: sermonDuration || '35:00',
        date: new Date().toISOString().split('T')[0],
        branchId: branch.id,
      });
      setSermonTitle('');
      setSermonScripture('');
      setSermonDescription('');
      setSermonAudioUrl('');
      setSermonDuration('');
      setUploadProgress(null);
    }, 2200);
  };

  const handleBankSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateBankInfo(bank);
    setBankSaved(true);
    setTimeout(() => setBankSaved(false), 3000);
  };

  const handleAnnouncementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) return;
    onAddAnnouncement({
      title: annTitle,
      content: annContent,
      category: annCategory,
      scope: 'branch',
      targetBranchId: branch.id,
      imageUrl: annImageUrl || undefined,
    });
    setAnnTitle('');
    setAnnContent('');
    setAnnCategory('general');
    setAnnImageUrl('');
  };

  // Fetch attendance records when attendance tab is active
  useEffect(() => {
    if (activeTab === 'attendance') {
      setAttendanceLoading(true);
      getAttendanceRecords(branch.id)
        .then((records) => setAttendanceRecords(records))
        .finally(() => setAttendanceLoading(false));
    }
  }, [activeTab, branch.id]);

  const formatTime = (isoString?: string) => {
    if (!isoString) return '—';
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDuration = (minutes?: number) => {
    if (minutes === undefined || minutes === null) return '—';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Branch header banner */}
      <div className="mx-6 mt-6 mb-0 bg-gradient-to-r from-indigo-900/40 to-purple-900/40 p-5 rounded-2xl border border-indigo-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`w-2.5 h-2.5 rounded-full ${branch.status === 'online' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`}
            />
            <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest">
              {branch.code}
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-white">{branch.name}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{branch.location}</p>
        </div>
        <div className="flex gap-4 text-center self-start sm:self-auto">
          {[
            { label: 'Members', val: members.length },
            { label: 'Sermons', val: branchSermons.length },
            { label: 'Pending', val: pendingTestimonies.length },
          ].map((stat) => (
            <div key={stat.label} className="bg-slate-950/30 rounded-xl px-4 py-2 border border-slate-800">
              <div className="text-xl font-extrabold text-white">{stat.val}</div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tab bar */}
      <div className="mx-6 mt-5 flex gap-1 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${activeTab === tab
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-950/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
          >
            {tabIcons[tab]}
            {tabLabels[tab]}
            {tab === 'testimonies' && pendingTestimonies.length > 0 && (
              <span className="bg-amber-500 text-slate-950 text-[9px] font-extrabold rounded-full w-4 h-4 flex items-center justify-center ml-0.5 animate-pulse">
                {pendingTestimonies.length}
              </span>
            )}
            {tab === 'members' && pendingVerifications.length > 0 && (
              <span className="bg-rose-500 text-white text-[9px] font-extrabold rounded-full w-4 h-4 flex items-center justify-center ml-0.5 animate-pulse">
                {pendingVerifications.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* ── OVERVIEW ── */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Registered Members', value: members.length, color: 'indigo', icon: '👥' },
                { label: 'Total Sermon Plays', value: branchSermons.reduce((a, s) => a + s.plays, 0), color: 'purple', icon: '🎧' },
                { label: 'Testimonies Received', value: branchTestimonies.length, color: 'emerald', icon: '🙌' },
                { label: 'Announcements Sent', value: branchAnnouncements.filter(a => a.targetBranchId === branch.id).length, color: 'pink', icon: '📢' },
              ].map((s) => (
                <div key={s.label} className="glass-panel p-5 rounded-2xl">
                  <div className="text-2xl mb-1">{s.icon}</div>
                  <div className="text-2xl font-extrabold text-white">{s.value}</div>
                  <div className="text-xs text-slate-400 mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Bar chart — attendance per week */}
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-md font-bold text-white mb-1">Sunday Attendance Trend</h3>
              <p className="text-xs text-slate-400 mb-5">Last 6 weeks — {branch.name}</p>
              <div className="flex items-end gap-3 h-40">
                {[
                  { week: 'May 17', val: Math.round(branch.membersCount * 0.85) },
                  { week: 'May 24', val: Math.round(branch.membersCount * 0.88) },
                  { week: 'May 31', val: Math.round(branch.membersCount * 0.9) },
                  { week: 'Jun 07', val: Math.round(branch.membersCount * 0.92) },
                  { week: 'Jun 14', val: Math.round(branch.membersCount * 0.95) },
                  { week: 'Jun 21', val: branch.membersCount },
                ].map((d, i) => {
                  const pct = Math.round((d.val / branch.membersCount) * 100);
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-[9px] text-slate-400 font-semibold">{d.val}</span>
                      <div
                        className="w-full rounded-t-lg bg-gradient-to-t from-indigo-600 to-purple-500 transition-all duration-700"
                        style={{ height: `${pct}%` }}
                      />
                      <span className="text-[9px] text-slate-500 text-center leading-tight">{d.week}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent sermons */}
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-md font-bold text-white mb-4">Recent Sermons</h3>
              {branchSermons.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-8">No sermons uploaded yet.</p>
              ) : (
                <div className="space-y-3">
                  {branchSermons.slice(0, 3).map((s) => (
                    <div key={s.id} className="flex items-center gap-4 p-3 bg-slate-950/30 rounded-xl border border-slate-800">
                      <div className="w-10 h-10 bg-indigo-600/20 rounded-lg flex items-center justify-center flex-shrink-0 text-indigo-400">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{s.title}</div>
                        <div className="text-xs text-slate-400">{s.preacher} · {s.scripture} · {s.date}</div>
                      </div>
                      <div className="text-xs text-indigo-400 font-bold flex-shrink-0">{s.plays} plays</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── SERMONS ── */}
        {activeTab === 'sermons' && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Upload form */}
            <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-md font-bold text-white">Upload New Sermon</h3>
              <form onSubmit={handleSermonSubmit} className="space-y-4">
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1">Sermon Title*</label>
                  <input
                    required
                    value={sermonTitle}
                    onChange={(e) => setSermonTitle(e.target.value)}
                    placeholder="e.g. Walking in Divine Alignment"
                    className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1">Preacher*</label>
                  <input
                    required
                    value={sermonPreacher}
                    onChange={(e) => setSermonPreacher(e.target.value)}
                    placeholder="Pastor's name"
                    className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 text-xs font-semibold mb-1">Scripture Ref</label>
                    <input
                      value={sermonScripture}
                      onChange={(e) => setSermonScripture(e.target.value)}
                      placeholder="e.g. John 3:16"
                      className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-xs font-semibold mb-1">Duration</label>
                    <input
                      value={sermonDuration}
                      onChange={(e) => setSermonDuration(e.target.value)}
                      placeholder="e.g. 42:30"
                      className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-sm text-white outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={sermonDescription}
                    onChange={(e) => setSermonDescription(e.target.value)}
                    placeholder="Brief description of the sermon..."
                    className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-sm text-white outline-none resize-none"
                  />
                </div>

                {/* File drop zone */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-indigo-500/30 hover:border-indigo-500/60 bg-indigo-500/5 rounded-xl p-5 text-center cursor-pointer transition group"
                >
                  <svg className="w-8 h-8 mx-auto text-indigo-500/60 group-hover:text-indigo-400 mb-2 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="text-xs text-slate-400">
                    <span className="text-indigo-400 font-semibold">Click to select</span> or drag audio file here
                  </p>
                  <p className="text-[10px] text-slate-500 mt-1">MP3, M4A, WAV supported</p>
                  <input ref={fileInputRef} type="file" accept="audio/*" className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setSermonAudioUrl(URL.createObjectURL(file));
                    }}
                  />
                </div>

                {/* Upload progress bar */}
                {uploadProgress !== null && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>{uploadProgress < 100 ? 'Uploading...' : '✅ Uploaded!'}</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={uploadProgress !== null && uploadProgress < 100}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-bold py-2.5 rounded-xl transition shadow-lg shadow-indigo-950/50"
                >
                  Upload Sermon to Mobile App
                </button>
              </form>
            </div>

            {/* Sermon Library */}
            <div className="lg:col-span-3 glass-panel p-6 rounded-2xl flex flex-col">
              <h3 className="text-md font-bold text-white mb-4">Sermon Library ({branchSermons.length})</h3>
              {branchSermons.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">
                  No sermons yet. Upload your first sermon.
                </div>
              ) : (
                <div className="space-y-3 overflow-y-auto">
                  {branchSermons.map((s) => (
                    <div key={s.id} className="p-4 bg-slate-950/30 border border-slate-800 rounded-xl flex gap-4 hover:border-indigo-500/30 transition group">
                      <div className="flex-shrink-0 flex flex-col items-center justify-center w-12 h-12 bg-gradient-to-br from-indigo-600/30 to-purple-600/30 rounded-xl border border-indigo-500/20">
                        <svg className="w-5 h-5 text-indigo-400" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm text-white truncate">{s.title}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{s.preacher}</div>
                        <div className="flex gap-3 mt-1.5 text-[10px] text-slate-500">
                          <span>📖 {s.scripture}</span>
                          <span>⏱ {s.duration}</span>
                          <span>🗓 {s.date}</span>
                        </div>
                      </div>
                      <div className="flex-shrink-0 flex flex-col items-end gap-2">
                        <div className="text-right">
                          <div className="text-sm font-bold text-indigo-400">{s.plays}</div>
                          <div className="text-[10px] text-slate-500">plays</div>
                        </div>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete "${s.title}"? This cannot be undone.`)) {
                              onDeleteSermon(s.id);
                            }
                          }}
                          title="Delete sermon"
                          className="opacity-0 group-hover:opacity-100 transition p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── GIVING & BANKING ── */}
        {activeTab === 'giving' && (
          <div className="max-w-3xl space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white">Giving & Bank Configuration</h3>
              <p className="text-xs text-slate-400 mt-1">These details are displayed to mobile app users when they tap Giving.</p>
            </div>

            {bankSaved && (
              <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-semibold px-4 py-3 rounded-xl">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Bank information saved and synced to the mobile app!
              </div>
            )}

            <form onSubmit={handleBankSave} className="space-y-5">
              {[
                { label: 'Tithe Account', bankKey: 'titheBank', accKey: 'titheAccount', codeKey: 'titheCode', emoji: '🙏', color: 'purple' },
                { label: 'Offering Account', bankKey: 'offeringBank', accKey: 'offeringAccount', codeKey: 'offeringCode', emoji: '💛', color: 'amber' },
                { label: 'Church Project Fund', bankKey: 'projectBank', accKey: 'projectAccount', codeKey: 'projectCode', emoji: '🏗️', color: 'emerald' },
              ].map(({ label, bankKey, accKey, codeKey, emoji }) => (
                <div key={label} className="glass-panel p-5 rounded-2xl space-y-3">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>{emoji}</span> {label}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-400 text-xs font-semibold mb-1">Bank Name</label>
                      <input
                        value={(bank as any)[bankKey]}
                        onChange={(e) => setBank({ ...bank, [bankKey]: e.target.value })}
                        placeholder="Bank Name"
                        className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-sm text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 text-xs font-semibold mb-1">Account Number</label>
                      <input
                        value={(bank as any)[accKey]}
                        onChange={(e) => setBank({ ...bank, [accKey]: e.target.value })}
                        placeholder="0000000000"
                        className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-sm text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 text-xs font-semibold mb-1">USSD / Reference Code</label>
                      <input
                        value={(bank as any)[codeKey]}
                        onChange={(e) => setBank({ ...bank, [codeKey]: e.target.value })}
                        placeholder="e.g. *789*1*10#"
                        className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-sm text-white outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold py-2.5 px-6 rounded-xl transition shadow-lg shadow-indigo-950/50"
              >
                Save & Sync to Mobile App
              </button>
            </form>
          </div>
        )}

        {/* ── ANNOUNCEMENTS ── */}
        {activeTab === 'announcements' && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Compose form */}
            <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-md font-bold text-white">New Announcement</h3>
              <form onSubmit={handleAnnouncementSubmit} className="space-y-4">
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1">Category</label>
                  <select
                    value={annCategory}
                    onChange={(e) => setAnnCategory(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-sm text-slate-200 outline-none"
                  >
                    <option value="general">General Update</option>
                    <option value="event">Upcoming Event</option>
                    <option value="alert">Alert / Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1">Title*</label>
                  <input
                    required
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="Announcement headline"
                    className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1">Content*</label>
                  <textarea
                    required
                    rows={5}
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    placeholder="Write the full message your members will see in the mobile app..."
                    className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-sm text-white outline-none resize-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1">Announcement Image (URL or Upload)</label>
                  <div className="flex flex-col gap-2">
                    <input
                      value={annImageUrl}
                      onChange={(e) => setAnnImageUrl(e.target.value)}
                      placeholder="Paste image URL (https://...)"
                      className="flex-1 bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2 text-sm text-white outline-none"
                    />
                    <label className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold px-3 py-2 rounded-xl border border-slate-700 flex items-center justify-center cursor-pointer transition select-none flex-shrink-0">
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const url = URL.createObjectURL(file);
                            setAnnImageUrl(url);
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {/* Preset suggestions */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <span className="text-[10px] text-slate-500 flex items-center mr-1">Presets:</span>
                    {[
                      { label: '🔥 Worship', url: 'https://images.unsplash.com/photo-1544427928-c49cd1bd4416?auto=format&fit=crop&q=80' },
                      { label: '📖 Study', url: 'https://images.unsplash.com/photo-1501139083538-0139583c060f?auto=format&fit=crop&q=80' },
                      { label: '👥 Youth', url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80' },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setAnnImageUrl(preset.url)}
                        className="text-[9px] bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 px-2 py-0.5 rounded transition"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  {annImageUrl && (
                    <div className="relative w-full h-24 rounded-xl overflow-hidden mt-3 border border-slate-800">
                      <img src={annImageUrl} className="w-full h-full object-cover" alt="Preview" />
                      <button
                        type="button"
                        onClick={() => setAnnImageUrl('')}
                        className="absolute top-2 right-2 bg-slate-950/80 text-rose-400 hover:text-rose-300 p-1.5 rounded-full border border-slate-800 shadow transition"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold py-2.5 rounded-xl transition shadow-lg shadow-indigo-950/50"
                >
                  Post to {branch.name} App Users
                </button>
              </form>
            </div>

            {/* Announcement list */}
            <div className="lg:col-span-3 glass-panel p-6 rounded-2xl flex flex-col">
              <h3 className="text-md font-bold text-white mb-4">Active Posts ({branchAnnouncements.length})</h3>
              <div className="space-y-3 overflow-y-auto flex-1">
                {branchAnnouncements.length === 0 ? (
                  <p className="text-slate-500 text-sm text-center py-10">No announcements posted yet.</p>
                ) : (
                  branchAnnouncements.slice().reverse().map((ann) => (
                    <div key={ann.id} className="p-4 bg-slate-950/30 border border-slate-800 rounded-xl hover:border-rose-500/20 transition group">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${ann.category === 'alert' ? 'bg-rose-500/10 text-rose-400' :
                            ann.category === 'event' ? 'bg-amber-500/10 text-amber-400' :
                              'bg-indigo-500/10 text-indigo-400'
                          }`}>
                          {ann.scope === 'global' ? '🌐 Global' : '📌 Branch'} · {ann.category}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-500">{ann.date}</span>
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete "${ann.title}"? This cannot be undone.`)) {
                                onDeleteAnnouncement(ann.id);
                              }
                            }}
                            title="Delete announcement"
                            className="opacity-0 group-hover:opacity-100 transition p-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      <h5 className="text-sm font-bold text-slate-200">{ann.title}</h5>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-3">{ann.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── ATTENDANCE ── */}
        {activeTab === 'attendance' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Attendance & Duration</h3>
                <p className="text-xs text-slate-400 mt-1">Geofence-based check-in records — time members spent at {branch.name}</p>
              </div>
              <button
                onClick={() => {
                  setAttendanceLoading(true);
                  getAttendanceRecords(branch.id)
                    .then((r) => setAttendanceRecords(r))
                    .finally(() => setAttendanceLoading(false));
                }}
                className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-xl transition"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
            </div>

            {attendanceLoading ? (
              <div className="glass-panel p-12 rounded-2xl flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-slate-400 text-sm">Loading attendance records...</p>
              </div>
            ) : attendanceRecords.length === 0 ? (
              <div className="glass-panel p-12 rounded-2xl flex flex-col items-center gap-3">
                <div className="text-4xl">📋</div>
                <p className="text-slate-400 text-sm font-semibold">No attendance records found for this branch.</p>
                <p className="text-slate-500 text-xs">Records appear after members check in via geofence.</p>
              </div>
            ) : (
              <>
                {/* Summary Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      label: 'Total Check-ins',
                      value: attendanceRecords.length,
                      icon: '✅',
                      color: 'emerald',
                    },
                    {
                      label: 'Currently In Church',
                      value: attendanceRecords.filter((r) => !r.checkOutTime).length,
                      icon: '📍',
                      color: 'indigo',
                    },
                    {
                      label: 'Avg Duration',
                      value: (() => {
                        const withDur = attendanceRecords.filter((r) => r.durationMinutes !== undefined);
                        if (withDur.length === 0) return '—';
                        const avg = withDur.reduce((s, r) => s + (r.durationMinutes ?? 0), 0) / withDur.length;
                        return formatDuration(Math.round(avg));
                      })(),
                      icon: '⏱',
                      color: 'purple',
                    },
                    {
                      label: 'Max Duration',
                      value: (() => {
                        const withDur = attendanceRecords.filter((r) => r.durationMinutes !== undefined);
                        if (withDur.length === 0) return '—';
                        return formatDuration(Math.max(...withDur.map((r) => r.durationMinutes ?? 0)));
                      })(),
                      icon: '🏆',
                      color: 'amber',
                    },
                  ].map((stat) => (
                    <div key={stat.label} className="glass-panel p-5 rounded-2xl">
                      <div className="text-2xl mb-1">{stat.icon}</div>
                      <div className="text-2xl font-extrabold text-white">{stat.value}</div>
                      <div className="text-xs text-slate-400 mt-1">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Duration Bar Chart */}
                {attendanceRecords.some((r) => r.durationMinutes !== undefined) && (
                  <div className="glass-panel p-6 rounded-2xl">
                    <h4 className="text-sm font-bold text-white mb-1">Duration per Member (minutes)</h4>
                    <p className="text-xs text-slate-400 mb-5">Top 10 by time spent — {branch.name}</p>
                    <div className="space-y-3">
                      {attendanceRecords
                        .filter((r) => r.durationMinutes !== undefined)
                        .sort((a, b) => (b.durationMinutes ?? 0) - (a.durationMinutes ?? 0))
                        .slice(0, 10)
                        .map((r) => {
                          const max = Math.max(...attendanceRecords.filter((x) => x.durationMinutes !== undefined).map((x) => x.durationMinutes ?? 0));
                          const pct = max > 0 ? Math.round(((r.durationMinutes ?? 0) / max) * 100) : 0;
                          return (
                            <div key={r.id} className="flex items-center gap-3">
                              <div className="w-28 text-xs text-slate-300 font-semibold truncate flex-shrink-0">{r.userName}</div>
                              <div className="flex-1 h-6 bg-slate-900 rounded-lg overflow-hidden relative">
                                <div
                                  className="h-full bg-gradient-to-r from-indigo-600 to-purple-500 rounded-lg transition-all duration-700"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <div className="w-12 text-right text-xs font-bold text-indigo-400 flex-shrink-0">{formatDuration(r.durationMinutes)}</div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* Attendance Records Table */}
                <div className="glass-panel rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                    <h4 className="text-sm font-bold text-white">All Records ({attendanceRecords.length})</h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-wider text-[10px]">
                          <th className="text-left px-6 py-3 font-semibold">Member</th>
                          <th className="text-left px-4 py-3 font-semibold">Role</th>
                          <th className="text-left px-4 py-3 font-semibold">Service</th>
                          <th className="text-left px-4 py-3 font-semibold">Check In</th>
                          <th className="text-left px-4 py-3 font-semibold">Check Out</th>
                          <th className="text-left px-4 py-3 font-semibold">Duration</th>
                          <th className="text-left px-4 py-3 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendanceRecords.map((r) => (
                          <tr key={r.id} className="border-b border-slate-800/60 hover:bg-slate-800/20 transition">
                            <td className="px-6 py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-600/40 to-purple-600/40 border border-indigo-500/20 flex items-center justify-center text-indigo-300 text-[10px] font-bold flex-shrink-0">
                                  {r.userName.charAt(0).toUpperCase()}
                                </div>
                                <span className="text-slate-200 font-semibold">{r.userName}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${r.userRole === 'steward' ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-700/50 text-slate-400'}`}>
                                {r.userRole}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-400">{r.serviceType}</td>
                            <td className="px-4 py-3 text-slate-300 font-mono">{formatTime(r.checkInTime)}</td>
                            <td className="px-4 py-3 text-slate-300 font-mono">{formatTime(r.checkOutTime)}</td>
                            <td className="px-4 py-3">
                              <span className={`font-bold ${r.durationMinutes !== undefined ? 'text-emerald-400' : 'text-slate-500'}`}>
                                {formatDuration(r.durationMinutes)}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                r.status === 'present' ? 'bg-emerald-500/10 text-emerald-400' :
                                r.status === 'checked-in' ? 'bg-indigo-500/10 text-indigo-400' :
                                'bg-slate-700/50 text-slate-500'
                              }`}>
                                {r.status === 'checked-in' ? 'In Church' : r.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── TESTIMONIES ── */}
        {activeTab === 'testimonies' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white">Testimony Inbox</h3>
              <p className="text-xs text-slate-400 mt-1">
                Testimonies submitted by {branch.name} mobile app users. Approve to publish.
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Pending */}
              <div className="glass-panel p-6 rounded-2xl space-y-4">
                <h4 className="text-sm font-bold text-amber-400 uppercase tracking-wider border-b border-slate-800 pb-2">
                  Pending ({pendingTestimonies.length})
                </h4>
                {pendingTestimonies.length === 0 ? (
                  <p className="text-slate-500 text-sm text-center py-8">All clear! No pending testimonies.</p>
                ) : (
                  pendingTestimonies.map((t) => (
                    <div key={t.id} className="p-4 bg-slate-950/30 border border-amber-500/10 rounded-xl space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-sm font-bold text-slate-200">{t.author}</div>
                          <div className="text-[10px] text-slate-500">{t.date}</div>
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400">Pending</span>
                      </div>
                      <p className="text-xs text-slate-400 italic">"{t.content}"</p>
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => onModerateTestimony(t.id, 'approved')}
                          className="flex-1 text-xs font-bold text-emerald-400 border border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20 py-2 rounded-lg transition"
                        >
                          ✓ Approve
                        </button>
                        <button
                          onClick={() => onModerateTestimony(t.id, 'featured')}
                          className="flex-1 text-xs font-bold text-purple-400 border border-purple-500/20 bg-purple-500/10 hover:bg-purple-500/20 py-2 rounded-lg transition"
                        >
                          ⭐ Feature
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {/* Published */}
              <div className="glass-panel p-6 rounded-2xl space-y-4">
                <h4 className="text-sm font-bold text-emerald-400 uppercase tracking-wider border-b border-slate-800 pb-2">
                  Published ({branchTestimonies.filter((t) => t.status !== 'pending').length})
                </h4>
                {branchTestimonies.filter((t) => t.status !== 'pending').map((t) => (
                  <div key={t.id} className="p-4 bg-slate-950/20 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex justify-between items-start">
                      <div className="text-sm font-bold text-slate-200">{t.author}</div>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${t.status === 'featured' ? 'bg-purple-500/20 text-purple-400' : 'bg-emerald-500/10 text-emerald-400'
                        }`}>
                        {t.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 italic line-clamp-3">"{t.content}"</p>
                    <div className="flex justify-between items-center pt-1">
                      <span className="text-[10px] text-slate-500">❤️ {t.likes} likes</span>
                      <button
                        onClick={() => onModerateTestimony(t.id, 'pending')}
                        className="text-[11px] text-rose-400 hover:text-rose-300 transition font-semibold"
                      >
                        Retract
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── MEMBERS ── */}
        {activeTab === 'members' && (
          <div className="space-y-5">
            {/* Header + Subnavigation */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Mobile App Members</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Manage registered mobile users who selected {branch.name} as their home campus.
                </p>
              </div>

              {/* Sub tabs */}
              <div className="flex bg-slate-950/60 p-1 rounded-xl border border-slate-800 self-start md:self-auto">
                <button
                  onClick={() => setMembersSubTab('all')}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                    membersSubTab === 'all'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Active Members ({members.length})
                </button>
                <button
                  onClick={() => setMembersSubTab('pending')}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                    membersSubTab === 'pending'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>Verification Requests</span>
                  {pendingVerifications.length > 0 && (
                    <span className="bg-rose-500 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full animate-pulse">
                      {pendingVerifications.length}
                    </span>
                  )}
                </button>
              </div>

              {/* Search */}
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search members..."
                  className="bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-9 pr-4 py-2 text-sm text-white outline-none w-64"
                />
              </div>
            </div>

            {/* Sub-tab view: Active Members */}
            {membersSubTab === 'all' && (
              <div className="glass-panel rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/40">
                      <th className="text-left px-5 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Name</th>
                      <th className="text-left px-5 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider hidden md:table-cell">Email</th>
                      <th className="text-left px-5 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider hidden sm:table-cell">Joined</th>
                      <th className="text-left px-5 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Role</th>
                      <th className="text-left px-5 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Device</th>
                      <th className="text-left px-5 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMembers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center text-slate-500 py-10 text-sm">
                          No members match your search.
                        </td>
                      </tr>
                    ) : (
                      filteredMembers.map((m, idx) => (
                        <tr
                          key={m.id}
                          className={`border-b border-slate-800/50 hover:bg-slate-800/20 transition ${
                            idx % 2 === 0 ? '' : 'bg-slate-950/20'
                          }`}
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                                {m.name.charAt(0)}
                              </div>
                              <div>
                                <div className="font-semibold text-slate-200 text-sm">{m.name}</div>
                                <div className="text-xs text-slate-500 md:hidden">{m.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-slate-400 text-xs hidden md:table-cell">{m.email}</td>
                          <td className="px-5 py-4 text-slate-400 text-xs hidden sm:table-cell">{m.dateJoined}</td>
                          <td className="px-5 py-4">
                            {m.role === 'steward' ? (
                              <span className="flex items-center gap-1 w-fit bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider">
                                👑 Steward
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 w-fit bg-slate-700/40 text-slate-400 border border-slate-700/20 px-2.5 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider">
                                👤 Member
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${m.deviceType === 'iOS'
                                ? 'bg-slate-700 text-slate-300'
                                : 'bg-emerald-500/10 text-emerald-400'
                              }`}>
                              {m.deviceType}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`flex items-center gap-1.5 text-xs font-semibold ${m.status === 'active' ? 'text-emerald-400' : 'text-rose-400'
                              }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${m.status === 'active' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                              {m.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Sub-tab view: Pending Verifications */}
            {membersSubTab === 'pending' && (
              <div className="space-y-4">
                {filteredPending.length === 0 ? (
                  <div className="glass-panel p-10 rounded-2xl text-center space-y-3">
                    <div className="text-3xl">🎉</div>
                    <h4 className="text-md font-bold text-white">All Clear!</h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      There are no pending steward verification requests for {branch.name}.
                    </p>
                  </div>
                ) : (
                  <div className="glass-panel rounded-2xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-800 bg-slate-950/40">
                          <th className="text-left px-5 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Member</th>
                          <th className="text-left px-5 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Verification Type</th>
                          <th className="text-left px-5 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Certificate File</th>
                          <th className="text-center px-5 py-3.5 text-xs font-bold text-slate-400 tracking-wider uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPending.map((m, idx) => (
                          <tr
                            key={m.id}
                            className={`border-b border-slate-800/50 hover:bg-slate-800/20 transition ${
                              idx % 2 === 0 ? '' : 'bg-slate-950/20'
                            }`}
                          >
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center text-xs font-bold text-amber-400 border border-amber-500/20 flex-shrink-0">
                                  {m.name.charAt(0)}
                                </div>
                                <div>
                                  <div className="font-semibold text-slate-200 text-sm">{m.name}</div>
                                  <div className="text-xs text-slate-400">{m.email} · {m.phone || 'No phone'}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              {m.fbsCertificate ? (
                                <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                                  FBS Registration
                                </span>
                              ) : (
                                <span className="bg-purple-500/10 text-purple-400 border border-purple-500/25 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                                  Steward Class Graduate
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-4 text-xs text-slate-300 font-mono">
                              {m.fbsCertificate && (m.fbsCertificate.startsWith('http') || m.fbsCertificate.startsWith('/')) ? (
                                <a 
                                  href={m.fbsCertificate} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-indigo-400 hover:text-indigo-300 hover:underline flex items-center gap-1"
                                >
                                  📄 View Uploaded File
                                </a>
                              ) : (
                                <>📄 {m.fbsCertificate || m.stewardCertificate || 'certificate.pdf'}</>
                              )}
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => setSelectedCertMember(m)}
                                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-lg transition"
                                >
                                  🔍 View Certificate
                                </button>
                                <button
                                  onClick={() => onUpdateMember(m.id, { role: 'steward', stewardStatus: 'approved' })}
                                  className="text-xs font-bold text-emerald-400 border border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 rounded-lg transition"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => {
                                    if (window.confirm(`Decline steward application for ${m.name}?`)) {
                                      onUpdateMember(m.id, { stewardStatus: 'rejected' });
                                    }
                                  }}
                                  className="text-xs font-bold text-rose-400 border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1.5 rounded-lg transition"
                                >
                                  Decline
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── CERTIFICATE VIEW MODAL ── */}
      {selectedCertMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-805 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/40">
              <div>
                <h4 className="text-md font-bold text-white">Steward Verification Document</h4>
                <p className="text-[11px] text-slate-400 mt-0.5 font-sans">Uploaded by {selectedCertMember.name}</p>
              </div>
              <button
                onClick={() => setSelectedCertMember(null)}
                className="text-slate-500 hover:text-slate-300 p-1.5 rounded-full hover:bg-slate-800/50 transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body: Certificate Mockup */}
            <div className="flex-1 p-8 bg-slate-950/60 overflow-y-auto flex items-center justify-center">
              <div className="w-full bg-slate-900 border-8 border-double border-amber-600/40 rounded-2xl p-6 relative overflow-hidden shadow-inner flex flex-col items-center text-center select-none font-serif">
                {/* Certificate Background watermark */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.03]">
                  <span className="text-9xl">🛡️</span>
                </div>
                
                {/* Certificate Title */}
                <div className="text-amber-500 text-xs font-bold font-sans tracking-[0.2em] uppercase mb-4">
                  Grace & Light Co-Laborers
                </div>
                
                <h2 className="text-xl font-extrabold text-white tracking-wide uppercase mb-1 font-sans">
                  Certificate of Achievement
                </h2>
                
                <div className="text-[10px] text-slate-500 italic mb-6">
                  This document serves as proof of completion of leadership studies
                </div>

                <div className="text-xs text-slate-400 font-sans mb-1 uppercase tracking-wider">
                  This is proudly presented to
                </div>
                
                <div className="text-xl font-extrabold text-amber-300 font-sans border-b border-slate-800/80 px-8 pb-1.5 mb-5 min-w-[200px]">
                  {selectedCertMember.name}
                </div>

                <div className="text-xs text-slate-400 leading-relaxed max-w-md mx-auto mb-8 font-sans">
                  who has completed the required course of studies for the 
                  <span className="text-slate-200 font-bold block mt-1 uppercase tracking-wider">
                    {selectedCertMember.fbsCertificate 
                      ? 'Foundation School (FBS) Curriculum' 
                      : 'Stewardship Development and Orientation Class'}
                  </span>
                  and is hereby verified as a qualified Steward in active ministry.
                </div>

                {/* Certificate Footer: Signatures and Seals */}
                <div className="w-full flex justify-between items-end mt-4 px-6 font-sans">
                  {/* Left Signature */}
                  <div className="flex flex-col items-center">
                    <div className="text-xs text-amber-500/85 italic mb-1" style={{ fontFamily: 'Georgia, serif' }}>
                      Pastor David Adebayo
                    </div>
                    <div className="w-24 border-t border-slate-800 my-1" />
                    <div className="text-[9px] text-slate-500 font-semibold uppercase">Global Lead Pastor</div>
                  </div>

                  {/* Center Seal */}
                  <div className="w-12 h-12 rounded-full border-2 border-dashed border-amber-600/50 bg-amber-600/5 flex items-center justify-center relative flex-shrink-0">
                    <span className="text-sm">🌟</span>
                  </div>

                  {/* Right Signature */}
                  <div className="flex flex-col items-center">
                    <div className="text-xs text-amber-500/85 italic mb-1" style={{ fontFamily: 'Georgia, serif' }}>
                      {branch.manager}
                    </div>
                    <div className="w-24 border-t border-slate-800 my-1" />
                    <div className="text-[9px] text-slate-500 font-semibold uppercase">Branch Admin</div>
                  </div>
                </div>

                {/* Document verification file tag */}
                <div className="absolute bottom-2 left-3 text-[9px] text-slate-650 font-sans font-mono">
                  VERIFICATION ID: GLT-{selectedCertMember.id.toUpperCase()}-FBS
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/40 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-mono">
                File: {selectedCertMember.fbsCertificate || selectedCertMember.stewardCertificate}
              </span>
              <div className="flex gap-2">
                {selectedCertMember.fbsCertificate && (selectedCertMember.fbsCertificate.startsWith('http') || selectedCertMember.fbsCertificate.startsWith('/')) && (
                  <a
                    href={selectedCertMember.fbsCertificate}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 text-xs font-bold py-2 px-4 rounded-xl border border-indigo-500/20 transition flex items-center gap-1.5"
                  >
                    📥 Open Document
                  </a>
                )}
                <button
                  onClick={() => setSelectedCertMember(null)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-350 text-xs font-bold py-2 px-4 rounded-xl transition"
                >
                  Close Preview
                </button>
                <button
                  onClick={() => {
                    onUpdateMember(selectedCertMember.id, { role: 'steward', stewardStatus: 'approved' });
                    setSelectedCertMember(null);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 px-4 rounded-xl transition shadow-lg shadow-emerald-950/30"
                >
                  Approve & Promote
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
