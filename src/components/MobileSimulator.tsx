import React, { useState, useRef, useEffect } from 'react';
import type { Branch, Sermon, BankInfo, Testimony, Announcement, Member } from '../types';

interface MobileSimulatorProps {
  branches: Branch[];
  sermons: Sermon[];
  bankInfoList: BankInfo[];
  testimonies: Testimony[];
  announcements: Announcement[];
  members: Member[];
  onSubmitTestimony: (testimony: Omit<Testimony, 'id' | 'date' | 'likes' | 'status'>) => void;
  onRegisterMember: (member: Omit<Member, 'id' | 'dateJoined'>) => void;
  onUpdateMember: (id: string, updates: Partial<Member>) => void;
  activeBranchId?: string;
  isBranchLocked?: boolean;
}

type AppScreen = 'home' | 'sermons' | 'giving' | 'testimonies' | 'profile';

const navItems: { screen: AppScreen; label: string; icon: React.ReactNode }[] = [
  {
    screen: 'home',
    label: 'Home',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    screen: 'sermons',
    label: 'Sermons',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
      </svg>
    ),
  },
  {
    screen: 'giving',
    label: 'Giving',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
  },
  {
    screen: 'testimonies',
    label: 'Testimony',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
  },
  {
    screen: 'profile',
    label: 'Profile',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
];

export const MobileSimulator: React.FC<MobileSimulatorProps> = ({
  branches,
  sermons,
  bankInfoList,
  testimonies,
  announcements,
  members,
  onSubmitTestimony,
  onRegisterMember,
  onUpdateMember,
  activeBranchId,
  isBranchLocked = false,
}) => {
  const [selectedBranchId, setSelectedBranchId] = useState(activeBranchId || branches[0]?.id || '');
  
  useEffect(() => {
    if (activeBranchId && branches.some((b) => b.id === activeBranchId)) {
      setSelectedBranchId(activeBranchId);
    }
  }, [activeBranchId, branches]);

  const [screen, setScreen] = useState<AppScreen>('home');
  const [playingSermonId, setPlayingSermonId] = useState<string | null>(null);
  const [playProgress, setPlayProgress] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const playIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Testimony form
  const [testContent, setTestContent] = useState('');
  const [testAuthor, setTestAuthor] = useState('');
  const [testSubmitted, setTestSubmitted] = useState(false);

  // Profile/register
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileDevice, setProfileDevice] = useState<'iOS' | 'Android'>('Android');
  const [isRegistered, setIsRegistered] = useState(false);
  const [currentMemberId, setCurrentMemberId] = useState<string | null>(null);

  // Steward flow states
  const [regRole, setRegRole] = useState<'member' | 'steward'>('member');
  const [fbsCertName, setFbsCertName] = useState('');
  const [fbsUploadProgress, setFbsUploadProgress] = useState<number | null>(null);

  // Become steward sub-screen state
  const [showStewardFlow, setShowStewardFlow] = useState(false);
  const [stewardCertName, setStewardCertName] = useState('');
  const [stewardUploadProgress, setStewardUploadProgress] = useState<number | null>(null);

  const selectedBranch = branches.find((b) => b.id === selectedBranchId) || branches[0];
  const branchSermons = sermons.filter((s) => s.branchId === selectedBranchId);
  const branchBank = bankInfoList.find((b) => b.branchId === selectedBranchId);
  const branchAnnouncements = announcements.filter(
    (a) => a.scope === 'global' || a.targetBranchId === selectedBranchId,
  );
  const branchTestimonies = testimonies.filter(
    (t) => t.branchId === selectedBranchId && t.status !== 'pending',
  );

  const playingSermon = branchSermons.find((s) => s.id === playingSermonId);

  const activeMember = members.find(
    (m) =>
      m.id === currentMemberId ||
      (profileEmail && m.email.toLowerCase() === profileEmail.toLowerCase())
  );

  const handlePlay = (id: string) => {
    if (playingSermonId === id) {
      // Pause
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
      setPlayingSermonId(null);
      return;
    }
    setPlayingSermonId(id);
    setPlayProgress(0);
    if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    playIntervalRef.current = setInterval(() => {
      setPlayProgress((p) => {
        if (p >= 100) {
          clearInterval(playIntervalRef.current!);
          setPlayingSermonId(null);
          return 0;
        }
        return p + 0.5;
      });
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    };
  }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleTestimonySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testContent || !testAuthor) return;
    onSubmitTestimony({ author: testAuthor, content: testContent, branchId: selectedBranchId });
    setTestSubmitted(true);
    setTestContent('');
    setTestAuthor('');
    setTimeout(() => setTestSubmitted(false), 4000);
  };

  const handleFbsCertSelect = () => {
    if (!profileName) {
      alert('Please enter your full name first before uploading your certificate.');
      return;
    }
    const filename = `fbs_cert_${profileName.toLowerCase().replace(/[^a-z0-9]/g, '_')}.pdf`;
    setFbsCertName(filename);
    setFbsUploadProgress(0);
    let prog = 0;
    const interval = setInterval(() => {
      prog += 20;
      setFbsUploadProgress(prog);
      if (prog >= 100) {
        clearInterval(interval);
      }
    }, 150);
  };

  const handleStewardCertSelect = () => {
    if (!activeMember) return;
    const filename = `steward_cert_${activeMember.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}.pdf`;
    setStewardCertName(filename);
    setStewardUploadProgress(0);
    let prog = 0;
    const interval = setInterval(() => {
      prog += 20;
      setStewardUploadProgress(prog);
      if (prog >= 100) {
        clearInterval(interval);
      }
    }, 150);
  };

  const handleBecomeStewardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMember || !stewardCertName || stewardUploadProgress !== 100) return;
    onUpdateMember(activeMember.id, {
      stewardStatus: 'pending',
      stewardCertificate: stewardCertName
    });
    setShowStewardFlow(false);
    setStewardCertName('');
    setStewardUploadProgress(null);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName || !profileEmail) return;
    
    const isSteward = regRole === 'steward';
    onRegisterMember({
      name: profileName,
      email: profileEmail,
      phone: profilePhone,
      branchId: selectedBranchId,
      status: 'active',
      deviceType: profileDevice,
      role: isSteward ? 'member' : 'member', // They are member until manually verified!
      stewardStatus: isSteward ? 'pending' : 'none',
      fbsCertificate: isSteward ? (fbsCertName || 'fbs_certificate_default.pdf') : undefined
    });
    setIsRegistered(true);
  };

  const categoryBadge = (cat: string) => {
    const map: Record<string, string> = {
      alert: 'bg-rose-500/20 text-rose-300',
      event: 'bg-amber-500/20 text-amber-300',
      general: 'bg-indigo-500/20 text-indigo-300',
    };
    return map[cat] || map['general'];
  };

  return (
    <div className="flex flex-col items-center gap-4 py-4 px-2">
      {/* Branch selector above phone */}
      <div className="w-full max-w-[300px]">
        <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1.5 text-center flex items-center justify-center gap-1">
          {isBranchLocked ? (
            <>
              <span>🔒</span>
              <span>Assigned Campus (Locked)</span>
            </>
          ) : (
            <>
              <span>📍</span>
              <span>Selected Campus</span>
            </>
          )}
        </label>
        <select
          value={selectedBranchId}
          disabled={isBranchLocked}
          onChange={(e) => {
            setSelectedBranchId(e.target.value);
            setScreen('home');
            setPlayingSermonId(null);
          }}
          className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl px-3 py-2.5 outline-none focus:border-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      {/* Phone frame */}
      <div
        className="relative bg-slate-950 rounded-[3rem] shadow-2xl shadow-indigo-950/60 overflow-hidden flex flex-col"
        style={{ width: 300, height: 620, border: '6px solid #1e293b' }}
      >
        {/* Status bar */}
        <div className="flex justify-between items-center px-6 pt-3 pb-1 flex-shrink-0">
          <span className="text-[10px] text-slate-300 font-semibold">9:41</span>
          <div className="w-20 h-6 bg-slate-950 rounded-full border border-slate-800 flex items-center justify-center">
            <div className="w-2 h-2 bg-slate-700 rounded-full mr-1" />
            <div className="w-10 h-1.5 bg-slate-700 rounded-full" />
          </div>
          <div className="flex gap-1 items-center">
            <svg className="w-3.5 h-3.5 text-slate-300" fill="currentColor" viewBox="0 0 24 24">
              <path d="M1.5 8.5a13 13 0 0121 0M5.5 12.5a8 8 0 0113 0M9.5 16.5a4 4 0 015 0M12 20.5h.01" stroke="currentColor" strokeWidth={2} strokeLinecap="round" fill="none" />
            </svg>
            <svg className="w-4 h-2.5 text-slate-300" fill="currentColor" viewBox="0 0 24 10">
              <rect x="0" y="0" width="20" height="10" rx="2" fill="#334155" />
              <rect x="1" y="1" width="15" height="8" rx="1.5" fill="#6366f1" />
              <rect x="21" y="3" width="3" height="4" rx="1" fill="#334155" />
            </svg>
          </div>
        </div>

        {/* App content area */}
        <div className="flex-1 overflow-hidden flex flex-col min-h-0">
          {/* ── HOME ── */}
          {screen === 'home' && (
            <div className="flex-1 overflow-y-auto">
              {/* Hero */}
              <div className="bg-gradient-to-b from-indigo-900/80 to-slate-950 px-5 pt-4 pb-6">
                <div className="text-[10px] text-indigo-300 font-semibold uppercase tracking-widest mb-0.5">Welcome to</div>
                <h3 className="text-base font-extrabold text-white leading-tight">{selectedBranch?.name}</h3>
                <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                  <span>📍</span> {selectedBranch?.location}
                </p>
                <div className="mt-3 flex gap-2">
                  <div className={`flex items-center gap-1 text-[9px] font-bold px-2 py-1 rounded-lg ${selectedBranch?.status === 'online' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${selectedBranch?.status === 'online' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
                    {selectedBranch?.status === 'online' ? 'Live' : 'Offline'}
                  </div>
                  <div className="text-[9px] font-bold px-2 py-1 rounded-lg bg-slate-800 text-slate-300">
                    {members.filter(m => m.branchId === selectedBranchId).length} Members
                  </div>
                </div>
              </div>

              {/* Announcements feed */}
              <div className="px-4 py-4 space-y-3">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">📢 Announcements</div>
                {branchAnnouncements.length === 0 ? (
                  <p className="text-[11px] text-slate-600 text-center py-4">No announcements yet.</p>
                ) : (
                  branchAnnouncements.slice(0, 3).map((ann) => (
                    <div key={ann.id} className="bg-slate-900 rounded-2xl p-3.5 border border-slate-800">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${categoryBadge(ann.category)}`}>
                          {ann.category}
                        </span>
                        <span className="text-[9px] text-slate-600">{ann.date}</span>
                      </div>
                      <p className="text-[11px] font-bold text-slate-200">{ann.title}</p>
                      {ann.imageUrl && (
                        <div className="w-full h-20 rounded-xl overflow-hidden my-2 border border-slate-800">
                          <img src={ann.imageUrl} className="w-full h-full object-cover" alt={ann.title} />
                        </div>
                      )}
                      <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">{ann.content}</p>
                    </div>
                  ))
                )}

                {/* Quick access buttons */}
                <div className="grid grid-cols-2 gap-2 pt-2">
                  {[
                    { label: 'Listen Now', screen: 'sermons' as AppScreen, bg: 'from-indigo-600 to-purple-600', emoji: '🎧' },
                    { label: 'Give Online', screen: 'giving' as AppScreen, bg: 'from-emerald-600 to-teal-600', emoji: '💛' },
                    { label: 'Testimonies', screen: 'testimonies' as AppScreen, bg: 'from-pink-600 to-rose-600', emoji: '🙌' },
                    { label: 'My Profile', screen: 'profile' as AppScreen, bg: 'from-amber-600 to-orange-600', emoji: '👤' },
                  ].map((item) => (
                    <button
                      key={item.screen}
                      onClick={() => setScreen(item.screen)}
                      className={`flex flex-col items-center justify-center gap-1 p-3 rounded-2xl bg-gradient-to-br ${item.bg} text-white`}
                    >
                      <span className="text-lg">{item.emoji}</span>
                      <span className="text-[10px] font-bold">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── SERMONS ── */}
          {screen === 'sermons' && (
            <div className="flex-1 overflow-y-auto">
              <div className="px-4 pt-4 pb-2">
                <h3 className="text-sm font-extrabold text-white">🎧 Sermon Library</h3>
                <p className="text-[10px] text-slate-400">{selectedBranch?.name}</p>
              </div>

              {/* Mini player (if playing) */}
              {playingSermon && (
                <div className="mx-4 mb-3 bg-gradient-to-r from-indigo-700/50 to-purple-700/50 border border-indigo-500/30 rounded-2xl p-3">
                  <div className="text-[10px] font-bold text-indigo-300 mb-0.5">NOW PLAYING</div>
                  <div className="text-[11px] font-bold text-white truncate">{playingSermon.title}</div>
                  <div className="text-[9px] text-slate-400 mb-2">{playingSermon.preacher}</div>
                  {/* Sound wave bars */}
                  <div className="flex items-center gap-1 h-6 mb-2">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                      <div
                        key={i}
                        className={`w-1.5 rounded-full bg-indigo-400 bar-${(i % 5) + 1}`}
                        style={{ height: `${Math.random() * 14 + 4}px` }}
                      />
                    ))}
                    <div className="flex-1 ml-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-400 transition-all"
                        style={{ width: `${playProgress}%` }}
                      />
                    </div>
                    <span className="text-[9px] text-slate-400 ml-1">{Math.round(playProgress)}%</span>
                  </div>
                </div>
              )}

              {/* Sermon list */}
              <div className="px-4 space-y-2 pb-4">
                {branchSermons.length === 0 ? (
                  <p className="text-[11px] text-slate-600 text-center py-8">No sermons available for this branch.</p>
                ) : (
                  branchSermons.map((s) => (
                    <div
                      key={s.id}
                      className={`bg-slate-900 border rounded-2xl p-3 transition ${
                        playingSermonId === s.id
                          ? 'border-indigo-500/50 bg-indigo-950/30'
                          : 'border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handlePlay(s.id)}
                          className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-white transition ${
                            playingSermonId === s.id
                              ? 'bg-indigo-500'
                              : 'bg-slate-700 hover:bg-indigo-600'
                          }`}
                        >
                          {playingSermonId === s.id ? (
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                            </svg>
                          ) : (
                            <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="text-[11px] font-bold text-white truncate">{s.title}</div>
                          <div className="text-[9px] text-slate-400">{s.preacher} · {s.duration}</div>
                          <div className="text-[9px] text-indigo-400">{s.scripture} · {s.plays} plays</div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ── GIVING ── */}
          {screen === 'giving' && (
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              <h3 className="text-sm font-extrabold text-white">💛 Giving</h3>
              <p className="text-[10px] text-slate-400">{selectedBranch?.name} — bank details below</p>

              {!branchBank ? (
                <p className="text-[11px] text-slate-600 text-center py-8">Bank details not configured yet.</p>
              ) : (
                [
                  { label: 'Tithes', emoji: '🙏', bank: branchBank.titheBank, acc: branchBank.titheAccount, code: branchBank.titheCode, color: 'purple' },
                  { label: 'Offering', emoji: '💛', bank: branchBank.offeringBank, acc: branchBank.offeringAccount, code: branchBank.offeringCode, color: 'amber' },
                  { label: 'Church Project', emoji: '🏗️', bank: branchBank.projectBank, acc: branchBank.projectAccount, code: branchBank.projectCode, color: 'emerald' },
                ].map(({ label, emoji, bank, acc, code }) => (
                  <div key={label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
                    <div className="text-[10px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1">
                      <span>{emoji}</span> {label}
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-500 uppercase font-semibold">Bank</div>
                      <div className="text-xs text-slate-200 font-semibold">{bank}</div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[9px] text-slate-500 uppercase font-semibold">Account No.</div>
                        <div className="text-xs font-bold text-white tracking-widest">{acc}</div>
                      </div>
                      <button
                        onClick={() => handleCopy(acc, `${label}-acc`)}
                        className="text-[9px] font-bold px-2 py-1 rounded-lg bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30 transition"
                      >
                        {copied === `${label}-acc` ? '✅ Copied' : 'Copy'}
                      </button>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                      <div>
                        <div className="text-[9px] text-slate-500 uppercase font-semibold">USSD Code</div>
                        <div className="text-xs font-bold text-indigo-300 tracking-wider">{code}</div>
                      </div>
                      <button
                        onClick={() => handleCopy(code, `${label}-code`)}
                        className="text-[9px] font-bold px-2 py-1 rounded-lg bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30 transition"
                      >
                        {copied === `${label}-code` ? '✅ Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ── TESTIMONIES ── */}
          {screen === 'testimonies' && (
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              <h3 className="text-sm font-extrabold text-white">🙌 Testimonies</h3>

              {/* Submit form */}
              {testSubmitted ? (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 text-center">
                  <div className="text-2xl mb-2">🎉</div>
                  <div className="text-sm font-bold text-emerald-400">Testimony Submitted!</div>
                  <div className="text-[10px] text-slate-400 mt-1">Pending admin review. Thank you!</div>
                </div>
              ) : (
                <form onSubmit={handleTestimonySubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Share Your Testimony</div>
                  <input
                    required
                    value={testAuthor}
                    onChange={(e) => setTestAuthor(e.target.value)}
                    placeholder="Your name"
                    className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                  <textarea
                    required
                    rows={3}
                    value={testContent}
                    onChange={(e) => setTestContent(e.target.value)}
                    placeholder="Write what God has done for you..."
                    className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white outline-none resize-none"
                  />
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold py-2.5 rounded-xl transition hover:opacity-90"
                  >
                    Submit Testimony
                  </button>
                </form>
              )}

              {/* Approved testimonies list */}
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">From the Community</div>
              {branchTestimonies.length === 0 ? (
                <p className="text-[11px] text-slate-600 text-center py-4">No published testimonies yet.</p>
              ) : (
                branchTestimonies.map((t) => (
                  <div key={t.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-1.5">
                    <div className="flex justify-between items-start">
                      <div className="text-[11px] font-bold text-slate-200">{t.author}</div>
                      {t.status === 'featured' && (
                        <span className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400">
                          ⭐ Featured
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 italic leading-relaxed">"{t.content}"</p>
                    <div className="text-[9px] text-rose-400">❤️ {t.likes} likes · {t.date}</div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ── PROFILE ── */}
          {screen === 'profile' && (
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              <h3 className="text-sm font-extrabold text-white">👤 My Profile</h3>

              {isRegistered || !!activeMember ? (
                showStewardFlow ? (
                  /* ── BECOME STEWARD FLOW SCREEN ── */
                  <form onSubmit={handleBecomeStewardSubmit} className="space-y-4">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setShowStewardFlow(false);
                          setStewardCertName('');
                          setStewardUploadProgress(null);
                        }}
                        className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5"
                      >
                        ← Back
                      </button>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                      <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">Become a Steward</div>
                      <p className="text-[10px] text-slate-400 leading-relaxed font-sans">
                        To serve as a steward in active ministry, you must complete the leadership training classes. Get in touch with our campus administrator to start:
                      </p>

                      <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 space-y-1.5 text-[10px] font-sans">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Contact Person:</span>
                          <span className="text-slate-300 font-semibold">{selectedBranch?.manager || 'Campus Pastor'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Phone/WhatsApp:</span>
                          <span className="text-slate-300 font-mono">{selectedBranch?.phone || '+1 (555) 000-0000'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Email:</span>
                          <span className="text-slate-300">{selectedBranch?.email || 'admin@glt.org'}</span>
                        </div>
                      </div>

                      {/* WhatsApp Button */}
                      <a
                        href={`https://wa.me/${(selectedBranch?.phone || '').replace(/[^0-9]/g, '') || '15550192834'}?text=Hello%20Pastor,%20I%20want%20to%20register%20for%20the%20steward%20class%20at%20${encodeURIComponent(selectedBranch?.name || '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition text-center shadow-lg shadow-emerald-950/20"
                      >
                        💬 Chat on WhatsApp
                      </a>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                      <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">Upload Steward Certificate</div>
                      <p className="text-[9px] text-slate-500 leading-tight font-sans">
                        Once you finish your classes and receive your certificate, select it below to apply for verification.
                      </p>

                      {/* Mock uploader */}
                      <div
                        onClick={handleStewardCertSelect}
                        className="border border-dashed border-indigo-500/30 hover:border-indigo-500/60 bg-indigo-500/5 rounded-xl p-4 text-center cursor-pointer transition select-none"
                      >
                        <span className="text-[10px] text-indigo-400 font-semibold font-sans">
                          {stewardCertName ? '✓ Change Certificate' : '📁 Choose File'}
                        </span>
                        {stewardCertName && (
                          <div className="text-[9px] text-slate-400 font-mono mt-1 truncate">{stewardCertName}</div>
                        )}
                      </div>

                      {/* Progress bar */}
                      {stewardUploadProgress !== null && (
                        <div className="space-y-1 font-sans">
                          <div className="flex justify-between text-[9px] text-slate-400">
                            <span>{stewardUploadProgress < 100 ? 'Uploading...' : '✅ Uploaded!'}</span>
                            <span>{stewardUploadProgress}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-200"
                              style={{ width: `${stewardUploadProgress}%` }}
                            />
                          </div>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={!stewardCertName || stewardUploadProgress !== 100}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600 text-white text-xs font-bold py-2.5 rounded-xl transition"
                      >
                        Submit Application
                      </button>
                    </div>
                  </form>
                ) : (
                  /* ── MAIN LOGGED-IN PROFILE SCREEN ── */
                  <div className="space-y-4">
                    {/* Profile Header card */}
                    <div className="bg-gradient-to-br from-indigo-900/40 to-slate-950 border border-indigo-500/20 rounded-2xl p-4 text-center relative overflow-hidden">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xl font-extrabold text-white mx-auto mb-2 shadow-lg">
                        {(activeMember?.name || profileName).charAt(0).toUpperCase()}
                      </div>
                      <div className="text-xs font-bold text-white leading-tight">{activeMember?.name || profileName}</div>
                      <div className="text-[9px] text-slate-400 mt-0.5">{activeMember?.email || profileEmail}</div>
                      <div className="text-[9px] text-indigo-400 mt-1 font-semibold">{selectedBranch?.name}</div>

                      {/* Role verification badge */}
                      <div className="mt-3 flex justify-center">
                        {activeMember?.role === 'steward' ? (
                          <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-sm">
                            👑 Verified Steward
                          </span>
                        ) : activeMember?.stewardStatus === 'pending' || (regRole === 'steward' && !activeMember) ? (
                          <span className="bg-indigo-500/15 text-indigo-300 border border-indigo-500/25 text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-sm animate-pulse">
                            ⏳ Verification Pending
                          </span>
                        ) : activeMember?.stewardStatus === 'rejected' ? (
                          <span className="bg-rose-500/10 text-rose-400 border border-rose-500/25 text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-sm">
                            ❌ Steward Request Declined
                          </span>
                        ) : (
                          <span className="bg-slate-800 text-slate-350 border border-slate-700/60 text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-sm">
                            👤 App Member
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Profile Fields list */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2">
                      {[
                        { label: 'Phone', val: activeMember?.phone || profilePhone || 'Not provided' },
                        { label: 'Device', val: activeMember?.deviceType || profileDevice },
                        { label: 'Status', val: (activeMember?.status || 'active') === 'active' ? '✅ Active Member' : '❌ Inactive' },
                        { label: 'Campus', val: selectedBranch?.name || '' },
                        { label: 'Role', val: (activeMember?.role || 'member').toUpperCase() },
                      ].map(({ label, val }) => (
                        <div key={label} className="flex justify-between items-center py-1.5 border-b border-slate-800/80 last:border-0 text-[10px]">
                          <span className="text-slate-500 font-bold uppercase">{label}</span>
                          <span className="text-slate-300 font-medium">{val}</span>
                        </div>
                      ))}
                    </div>

                    {/* Become Steward CTA for standard members */}
                    {(activeMember?.role === 'member' || !activeMember) && activeMember?.stewardStatus !== 'pending' && regRole !== 'steward' && (
                      <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-2xl p-4 space-y-2.5">
                        <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">Become a Steward</div>
                        <p className="text-[9px] text-slate-400 leading-relaxed font-sans">
                          Want to serve in active ministry and leadership? Take our Steward class and upload your certificate to verify.
                        </p>
                        <button
                          onClick={() => {
                            setShowStewardFlow(true);
                            setStewardCertName('');
                            setStewardUploadProgress(null);
                          }}
                          className="w-full bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-bold py-2 rounded-xl transition shadow-lg shadow-amber-950/20"
                        >
                          Become a Steward →
                        </button>
                      </div>
                    )}

                    {/* Sign out button */}
                    <button
                      onClick={() => {
                        setIsRegistered(false);
                        setCurrentMemberId(null);
                        setProfileName('');
                        setProfileEmail('');
                        setProfilePhone('');
                        setRegRole('member');
                        setFbsCertName('');
                        setFbsUploadProgress(null);
                      }}
                      className="w-full text-[10px] text-rose-400 border border-rose-500/20 hover:bg-rose-500/10 py-2.5 rounded-xl font-bold transition"
                    >
                      Sign Out / Switch User
                    </button>
                  </div>
                )
              ) : (
                /* ── REGISTRATION FORM SCREEN ── */
                <form onSubmit={handleRegister} className="space-y-3">
                  {/* Simulate existing user shortcut */}
                  <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 space-y-1">
                    <label className="block text-[8px] text-indigo-400 font-bold uppercase tracking-wider">
                      Simulate Existing User:
                    </label>
                    <select
                      value={currentMemberId || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val) {
                          const m = members.find(x => x.id === val);
                          if (m) {
                            setCurrentMemberId(m.id);
                            setProfileName(m.name);
                            setProfileEmail(m.email);
                            setProfilePhone(m.phone);
                            setProfileDevice(m.deviceType);
                            setIsRegistered(true);
                          }
                        } else {
                          setCurrentMemberId(null);
                        }
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-[10px] text-slate-300 outline-none focus:border-indigo-500 font-medium"
                    >
                      <option value="">-- Choose profile to load --</option>
                      {members.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.role.toUpperCase()}{m.stewardStatus === 'pending' ? ' - PENDING' : ''})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="text-[10px] text-slate-500 text-center mb-1">
                    Or register a new account:
                  </div>

                  <input
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                  <input
                    required
                    type="email"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                  <input
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    placeholder="Phone Number (optional)"
                    className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />

                  {/* Device and Campus */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[8px] text-slate-500 font-semibold mb-1 uppercase">Device</label>
                      <select
                        value={profileDevice}
                        onChange={(e) => setProfileDevice(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-2 py-2 text-[10px] text-slate-200 outline-none"
                      >
                        <option value="Android">🤖 Android</option>
                        <option value="iOS">🍎 iOS</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[8px] text-slate-500 font-semibold mb-1 uppercase">Home Campus</label>
                      <select
                        value={selectedBranchId}
                        onChange={(e) => setSelectedBranchId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-2 py-2 text-[10px] text-slate-200 outline-none"
                      >
                        {branches.map((b) => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Role selection: member vs steward */}
                  <div className="bg-slate-900/50 p-2.5 rounded-xl border border-slate-800 space-y-2">
                    <label className="block text-[8px] text-slate-500 font-bold uppercase tracking-wider">Account Role</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setRegRole('member')}
                        className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold border transition ${
                          regRole === 'member'
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        Member
                      </button>
                      <button
                        type="button"
                        onClick={() => setRegRole('steward')}
                        className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold border transition ${
                          regRole === 'steward'
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        Steward
                      </button>
                    </div>

                    {/* If registering as steward, ask for FBS certificate */}
                    {regRole === 'steward' && (
                      <div className="space-y-2 pt-1.5 border-t border-slate-800/80">
                        <label className="block text-[8px] text-amber-500 font-bold uppercase tracking-wider">Upload FBS Certificate</label>
                        <p className="text-[8px] text-slate-500 leading-tight">FBS completion is required to register as a steward.</p>
                        
                        <div
                          onClick={handleFbsCertSelect}
                          className="border border-dashed border-indigo-500/30 hover:border-indigo-500/60 bg-indigo-500/5 rounded-xl p-3.5 text-center cursor-pointer transition select-none"
                        >
                          <span className="text-[9px] text-indigo-400 font-semibold font-sans">
                            {fbsCertName ? '✓ Change Certificate' : '📁 Choose File'}
                          </span>
                          {fbsCertName && (
                            <div className="text-[8px] text-slate-400 font-mono mt-1 truncate">{fbsCertName}</div>
                          )}
                        </div>

                        {fbsUploadProgress !== null && (
                          <div className="space-y-1 font-sans">
                            <div className="flex justify-between text-[8px] text-slate-400">
                              <span>{fbsUploadProgress < 100 ? 'Uploading...' : '✅ Uploaded!'}</span>
                              <span>{fbsUploadProgress}%</span>
                            </div>
                            <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-200"
                                style={{ width: `${fbsUploadProgress}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={regRole === 'steward' && (!fbsCertName || fbsUploadProgress !== 100)}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 disabled:opacity-50 text-white text-xs font-bold py-2.5 rounded-xl transition hover:opacity-90 mt-2"
                  >
                    Join {selectedBranch?.name}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Bottom nav bar */}
        <div
          className="flex-shrink-0 flex bg-slate-950 border-t border-slate-800/80"
          style={{ paddingBottom: 6 }}
        >
          {navItems.map((item) => (
            <button
              key={item.screen}
              onClick={() => setScreen(item.screen)}
              className={`flex-1 flex flex-col items-center justify-center py-2 transition ${
                screen === item.screen ? 'text-indigo-400' : 'text-slate-600 hover:text-slate-400'
              }`}
            >
              {item.icon}
              <span className="text-[8px] font-semibold mt-0.5">{item.label}</span>
              {screen === item.screen && (
                <span className="w-1 h-1 rounded-full bg-indigo-400 mt-0.5" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
