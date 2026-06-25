import React, { useState } from 'react';
import type { Branch, Announcement, Testimony, Member, Sermon } from '../types';

interface SuperAdminProps {
  branches: Branch[];
  members: Member[];
  testimonies: Testimony[];
  announcements: Announcement[];
  sermons: Sermon[];
  onAddBranch: (branch: Omit<Branch, 'id' | 'membersCount' | 'status'>) => void;
  onBroadcastAnnouncement: (announcement: Omit<Announcement, 'id' | 'date'>) => void;
  onModerateTestimony: (id: string, status: 'approved' | 'featured' | 'pending') => void;
  onToggleBranchStatus: (id: string) => void;
  onDeleteSermon: (id: string) => void;
  onDeleteAnnouncement: (id: string) => void;
}

export const SuperAdmin: React.FC<SuperAdminProps> = ({
  branches,
  members,
  testimonies,
  announcements,
  sermons,
  onAddBranch,
  onBroadcastAnnouncement,
  onModerateTestimony,
  onToggleBranchStatus,
  onDeleteAnnouncement,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'branches' | 'broadcast' | 'testimonies'>('overview');
  
  // Form States
  const [branchName, setBranchName] = useState('');
  const [branchManager, setBranchManager] = useState('');
  const [branchCode, setBranchCode] = useState('');
  const [branchLocation, setBranchLocation] = useState('');
  const [branchEmail, setBranchEmail] = useState('');
  const [branchPhone, setBranchPhone] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCategory, setAnnCategory] = useState<'general' | 'event' | 'alert'>('general');
  const [annTarget, setAnnTarget] = useState<string>('global'); // 'global' or branchId
  const [annImageUrl, setAnnImageUrl] = useState('');

  // Calculations
  const totalMobileUsers = members.length;
  const totalSermons = sermons.length;
  const onlineBranchesCount = branches.filter(b => b.status === 'online').length;
  
  const handleAddBranchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchName || !branchManager || !branchCode || !branchLocation) return;
    onAddBranch({
      name: branchName,
      manager: branchManager,
      code: branchCode,
      location: branchLocation,
      email: branchEmail || `${branchCode.toLowerCase()}@gltchurch.org`,
      phone: branchPhone || '+1 (555) 000-0000',
    });
    // Reset
    setBranchName('');
    setBranchManager('');
    setBranchCode('');
    setBranchLocation('');
    setBranchEmail('');
    setBranchPhone('');
    setShowAddForm(false);
  };

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) return;
    onBroadcastAnnouncement({
      title: annTitle,
      content: annContent,
      category: annCategory,
      scope: annTarget === 'global' ? 'global' : 'branch',
      targetBranchId: annTarget === 'global' ? undefined : annTarget,
      imageUrl: annImageUrl || undefined,
    });
    // Reset
    setAnnTitle('');
    setAnnContent('');
    setAnnCategory('general');
    setAnnImageUrl('');
    alert('Announcement broadcasted successfully to the mobile network!');
  };

  return (
    <div className="flex-1 flex flex-col p-6 overflow-y-auto space-y-6">
      {/* Top Welcome Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-purple-900/40 to-indigo-900/40 p-6 rounded-2xl border border-purple-500/20 backdrop-blur-md">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide">Super Admin Command Center</h2>
          <p className="text-purple-200/80 text-sm mt-1">Manage global operations, branch portals, and broadcast updates to your mobile application users.</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-950/40 border border-purple-500/30 rounded-xl px-4 py-2 self-start md:self-auto">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
          <span className="text-xs font-semibold text-purple-200 uppercase tracking-wider">Sync Active: 4 Branches</span>
        </div>
      </div>

      {/* Primary Sub Navigation */}
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-5 py-3 text-sm font-medium border-b-2 transition-all ${
            activeTab === 'overview'
              ? 'border-purple-500 text-purple-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Overview & Analytics
        </button>
        <button
          onClick={() => setActiveTab('branches')}
          className={`px-5 py-3 text-sm font-medium border-b-2 transition-all ${
            activeTab === 'branches'
              ? 'border-purple-500 text-purple-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Branch Directory ({branches.length})
        </button>
        <button
          onClick={() => setActiveTab('broadcast')}
          className={`px-5 py-3 text-sm font-medium border-b-2 transition-all ${
            activeTab === 'broadcast'
              ? 'border-purple-500 text-purple-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Global Broadcast
        </button>
        <button
          onClick={() => setActiveTab('testimonies')}
          className={`px-5 py-3 text-sm font-medium border-b-2 transition-all ${
            activeTab === 'testimonies'
              ? 'border-purple-500 text-purple-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Moderation Queue ({testimonies.filter(t => t.status === 'pending').length} Pending)
        </button>
      </div>

      {/* Main Panel Content */}
      <div className="flex-1">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="glass-panel p-5 rounded-2xl hover:border-purple-500/40 transition duration-300">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Campus Branches</p>
                    <h3 className="text-3xl font-extrabold text-white mt-2">{branches.length}</h3>
                  </div>
                  <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-slate-400">
                  <span className="text-emerald-500 font-semibold flex items-center mr-1">
                    ● {onlineBranchesCount}
                  </span>
                  <span>Campuses Online</span>
                </div>
              </div>

              <div className="glass-panel p-5 rounded-2xl hover:border-indigo-500/40 transition duration-300">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Mobile App Users</p>
                    <h3 className="text-3xl font-extrabold text-white mt-2">{totalMobileUsers}</h3>
                  </div>
                  <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-indigo-300">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  <span>Active Live Sync</span>
                </div>
              </div>

              <div className="glass-panel p-5 rounded-2xl hover:border-pink-500/40 transition duration-300">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Audio Sermons Library</p>
                    <h3 className="text-3xl font-extrabold text-white mt-2">{totalSermons}</h3>
                  </div>
                  <div className="p-3 bg-pink-500/10 rounded-xl text-pink-400">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                    </svg>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-slate-400">
                  <span>Across {branches.length} channels</span>
                </div>
              </div>

              <div className="glass-panel p-5 rounded-2xl hover:border-blue-500/40 transition duration-300">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Pending Testimonies</p>
                    <h3 className="text-3xl font-extrabold text-white mt-2">
                      {testimonies.filter(t => t.status === 'pending').length}
                    </h3>
                  </div>
                  <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-amber-400 font-medium">
                  <span>Awaiting super/branch moderation</span>
                </div>
              </div>
            </div>

            {/* Attendance Analytics (SVG Line Chart) */}
            <div className="glass-panel p-6 rounded-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Aggregated Multi-Branch Attendance</h3>
                  <p className="text-xs text-slate-400">Weekly Sunday service attendance comparisons (Past 6 Weeks)</p>
                </div>
                <div className="flex flex-wrap gap-4 text-xs font-medium">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-purple-500"></span>
                    <span>{branches[0]?.name || 'City HQ'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-indigo-500"></span>
                    <span>{branches[1]?.name || 'Grace Valley'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                    <span>{branches[2]?.name || 'Northside'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-pink-500"></span>
                    <span>{branches[3]?.name || 'Southshore'}</span>
                  </div>
                </div>
              </div>

              {/* Responsive SVG Chart */}
              <div className="h-64 sm:h-80 w-full relative">
                <svg className="w-full h-full" viewBox="0 0 600 240" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="40" y1="20" x2="580" y2="20" stroke="#1e293b" strokeWidth="1" strokeDasharray="4" />
                  <line x1="40" y1="70" x2="580" y2="70" stroke="#1e293b" strokeWidth="1" strokeDasharray="4" />
                  <line x1="40" y1="120" x2="580" y2="120" stroke="#1e293b" strokeWidth="1" strokeDasharray="4" />
                  <line x1="40" y1="170" x2="580" y2="170" stroke="#1e293b" strokeWidth="1" strokeDasharray="4" />
                  <line x1="40" y1="220" x2="580" y2="220" stroke="#334155" strokeWidth="1" />

                  {/* Y Axis Labels */}
                  <text x="10" y="25" fill="#64748b" fontSize="10" fontFamily="sans-serif">1500</text>
                  <text x="10" y="75" fill="#64748b" fontSize="10" fontFamily="sans-serif">1000</text>
                  <text x="10" y="125" fill="#64748b" fontSize="10" fontFamily="sans-serif">500</text>
                  <text x="10" y="175" fill="#64748b" fontSize="10" fontFamily="sans-serif">250</text>
                  <text x="15" y="225" fill="#64748b" fontSize="10" fontFamily="sans-serif">0</text>

                  {/* X Axis Labels */}
                  <text x="50" y="238" fill="#64748b" fontSize="10" textAnchor="middle">May 17</text>
                  <text x="150" y="238" fill="#64748b" fontSize="10" textAnchor="middle">May 24</text>
                  <text x="250" y="238" fill="#64748b" fontSize="10" textAnchor="middle">May 31</text>
                  <text x="350" y="238" fill="#64748b" fontSize="10" textAnchor="middle">Jun 07</text>
                  <text x="450" y="238" fill="#64748b" fontSize="10" textAnchor="middle">Jun 14</text>
                  <text x="550" y="238" fill="#64748b" fontSize="10" textAnchor="middle">Jun 21</text>

                  {/* HQ Line (br-1) Purple (values: 1250, 1290, 1310, 1350, 1380, 1420)
                      Calculation: y_val = 220 - (val / 1500) * 200 */}
                  <path
                    d="M 50 53.3 L 150 48 L 250 45.3 L 350 40 L 450 36 L 550 30.6"
                    fill="none"
                    stroke="#a855f7"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {/* HQ Data Points */}
                  <circle cx="50" cy="53.3" r="4.5" fill="#a855f7" stroke="#090d16" strokeWidth="2" />
                  <circle cx="150" cy="48" r="4.5" fill="#a855f7" stroke="#090d16" strokeWidth="2" />
                  <circle cx="250" cy="45.3" r="4.5" fill="#a855f7" stroke="#090d16" strokeWidth="2" />
                  <circle cx="350" cy="40" r="4.5" fill="#a855f7" stroke="#090d16" strokeWidth="2" />
                  <circle cx="450" cy="36" r="4.5" fill="#a855f7" stroke="#090d16" strokeWidth="2" />
                  <circle cx="550" cy="30.6" r="4.5" fill="#a855f7" stroke="#090d16" strokeWidth="2" />

                  {/* Grace Valley (br-2) Indigo (values: 580, 610, 605, 640, 660, 680) */}
                  <path
                    d="M 50 142.6 L 150 138.6 L 250 139.3 L 350 134.6 L 450 132 L 550 129.3"
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="50" cy="142.6" r="4" fill="#6366f1" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="150" cy="138.6" r="4" fill="#6366f1" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="250" cy="139.3" r="4" fill="#6366f1" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="350" cy="134.6" r="4" fill="#6366f1" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="450" cy="132" r="4" fill="#6366f1" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="550" cy="129.3" r="4" fill="#6366f1" stroke="#090d16" strokeWidth="1.5" />

                  {/* Northside (br-3) Emerald (values: 450, 470, 485, 490, 505, 510) */}
                  <path
                    d="M 50 160 L 150 157.3 L 250 155.3 L 350 154.6 L 450 152.6 L 550 152"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="50" cy="160" r="4" fill="#10b981" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="150" cy="157.3" r="4" fill="#10b981" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="250" cy="155.3" r="4" fill="#10b981" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="350" cy="154.6" r="4" fill="#10b981" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="450" cy="152.6" r="4" fill="#10b981" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="550" cy="152" r="4" fill="#10b981" stroke="#090d16" strokeWidth="1.5" />

                  {/* Southshore (br-4) Pink (values: 320, 340, 365, 370, 385, 390) */}
                  <path
                    d="M 50 177.3 L 150 174.6 L 250 171.3 L 350 170.6 L 450 168.6 L 550 168"
                    fill="none"
                    stroke="#ec4899"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="50" cy="177.3" r="3.5" fill="#ec4899" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="150" cy="174.6" r="3.5" fill="#ec4899" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="250" cy="171.3" r="3.5" fill="#ec4899" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="350" cy="170.6" r="3.5" fill="#ec4899" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="450" cy="168.6" r="3.5" fill="#ec4899" stroke="#090d16" strokeWidth="1.5" />
                  <circle cx="550" cy="168" r="3.5" fill="#ec4899" stroke="#090d16" strokeWidth="1.5" />
                </svg>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'branches' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-white">Branch Directory</h3>
                <p className="text-xs text-slate-400">Add, monitor status, and manage specific branch administrators.</p>
              </div>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold py-2 px-4 rounded-xl transition flex items-center gap-2 shadow-lg shadow-purple-950/40"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                {showAddForm ? 'Cancel' : 'Register New Branch'}
              </button>
            </div>

            {showAddForm && (
              <form onSubmit={handleAddBranchSubmit} className="glass-panel p-6 rounded-2xl border border-purple-500/20 space-y-4 max-w-2xl">
                <h4 className="text-sm font-bold text-purple-300 uppercase tracking-wider">Add New Branch Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 text-xs font-semibold mb-1">Branch Name*</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Westside Sanctuary"
                      value={branchName}
                      onChange={(e) => setBranchName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl px-4 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-xs font-semibold mb-1">Unique Branch Code*</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. GLT-WEST"
                      value={branchCode}
                      onChange={(e) => setBranchCode(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl px-4 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-xs font-semibold mb-1">Lead pastor / Manager*</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Pastor John Doe"
                      value={branchManager}
                      onChange={(e) => setBranchManager(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl px-4 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-xs font-semibold mb-1">Physical Location*</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 56 Ocean Ave, Westside"
                      value={branchLocation}
                      onChange={(e) => setBranchLocation(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl px-4 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-xs font-semibold mb-1">Branch Email (Optional)</label>
                    <input
                      type="email"
                      placeholder="e.g. west@gltchurch.org"
                      value={branchEmail}
                      onChange={(e) => setBranchEmail(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl px-4 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-xs font-semibold mb-1">Branch Phone (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. +1 (555) 012-4455"
                      value={branchPhone}
                      onChange={(e) => setBranchPhone(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl px-4 py-2 text-sm text-white"
                    />
                  </div>
                </div>
                <div className="flex gap-3 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium py-2 px-4 rounded-xl transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold py-2 px-4 rounded-xl transition"
                  >
                    Create Branch Portal
                  </button>
                </div>
              </form>
            )}

            {/* Branches Card List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {branches.map((branch) => {
                const branchMembers = members.filter(m => m.branchId === branch.id).length;
                return (
                  <div key={branch.id} className="glass-panel p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="text-lg font-bold text-white">{branch.name}</h4>
                        <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                          branch.status === 'online' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {branch.code}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 flex items-center mb-4">
                        <svg className="w-3.5 h-3.5 mr-1 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {branch.location}
                      </p>
                      
                      <div className="border-t border-slate-800/80 pt-4 space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Administrator:</span>
                          <span className="text-slate-200 font-semibold">{branch.manager}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Email:</span>
                          <span className="text-slate-200">{branch.email}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Mobile Members:</span>
                          <span className="text-purple-400 font-bold">{branchMembers} registered</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 border-t border-slate-800/60 pt-4 flex justify-between items-center gap-2">
                      <div className="flex items-center gap-1">
                        <span className={`w-2.5 h-2.5 rounded-full ${branch.status === 'online' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                        <span className="text-[11px] text-slate-400 font-semibold uppercase">{branch.status === 'online' ? 'Connected' : 'Disconnected'}</span>
                      </div>
                      <button
                        onClick={() => onToggleBranchStatus(branch.id)}
                        className={`text-xs font-semibold py-1.5 px-3 rounded-lg border transition ${
                          branch.status === 'online'
                            ? 'border-rose-500/30 text-rose-400 hover:bg-rose-500/10'
                            : 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'
                        }`}
                      >
                        {branch.status === 'online' ? 'Disconnect Branch' : 'Activate Portal'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'broadcast' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Broadcast Creation Form */}
            <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
              <div>
                <h3 className="text-lg font-bold text-white">Global Announcement Broadcast</h3>
                <p className="text-xs text-slate-400">Compose announcements to post directly to target mobile application users.</p>
              </div>

              <form onSubmit={handleBroadcastSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 text-xs font-semibold mb-1">Target Audience</label>
                    <select
                      value={annTarget}
                      onChange={(e) => setAnnTarget(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl px-4 py-2 text-sm text-slate-200"
                    >
                      <option value="global">All Campuses (Global Broadcast)</option>
                      {branches.map(b => (
                        <option key={b.id} value={b.id}>Only: {b.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 text-xs font-semibold mb-1">Announcement Category</label>
                    <select
                      value={annCategory}
                      onChange={(e) => setAnnCategory(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl px-4 py-2 text-sm text-slate-200"
                    >
                      <option value="general">General Updates</option>
                      <option value="event">Upcoming Event</option>
                      <option value="alert">Alert / Emergency Note</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1">Announcement Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Breakthrough Night Gathering details"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl px-4 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1">Detailed Content</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Type the message body that mobile application users will read..."
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl px-4 py-2 text-sm text-white resize-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1">Announcement Image (URL or Upload)</label>
                  <div className="flex gap-2">
                    <input
                      value={annImageUrl}
                      onChange={(e) => setAnnImageUrl(e.target.value)}
                      placeholder="Paste image URL (https://...)"
                      className="flex-1 bg-slate-900 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl px-4 py-2 text-sm text-white outline-none"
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

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold py-2 px-6 rounded-xl transition shadow-lg shadow-purple-950/40"
                  >
                    Broadcast Announcement
                  </button>
                </div>
              </form>
            </div>

            {/* Recent Broadcast Log */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col h-full max-h-[500px]">
              <div className="mb-4">
                <h3 className="text-md font-bold text-white">Broadcast History</h3>
                <p className="text-[11px] text-slate-400">Recently broadcasted global and campus messages</p>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {announcements.slice().reverse().map((ann) => (
                  <div key={ann.id} className="p-3 bg-slate-950/40 rounded-xl border border-slate-800 hover:border-rose-500/20 transition group">
                    <div className="flex justify-between items-start gap-1">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                        ann.category === 'alert' ? 'bg-rose-500/10 text-rose-400' :
                        ann.category === 'event' ? 'bg-indigo-500/10 text-indigo-400' :
                        'bg-purple-500/10 text-purple-400'
                      }`}>
                        {ann.category}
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
                    <h5 className="text-xs font-bold text-slate-200 mt-1">{ann.title}</h5>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{ann.content}</p>
                    <div className="mt-2 flex items-center text-[10px] font-medium text-purple-400 uppercase tracking-wider">
                      <span>Recipient: {ann.scope === 'global' ? 'All Branches' : branches.find(b => b.id === ann.targetBranchId)?.name || 'Campus'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'testimonies' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white">Testimonies Moderation Queue</h3>
              <p className="text-xs text-slate-400">Approve submissions to make them visible to local branch members or "Feature" them globally across all mobile apps.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Pending Queue */}
              <div className="glass-panel p-6 rounded-2xl flex flex-col space-y-4">
                <h4 className="text-sm font-bold text-purple-300 uppercase tracking-wider border-b border-slate-800 pb-2">Pending Review</h4>
                
                <div className="space-y-4 overflow-y-auto max-h-[500px] pr-1">
                  {testimonies.filter(t => t.status === 'pending').length === 0 ? (
                    <p className="text-slate-500 text-sm text-center py-10">No pending testimonies. All caught up!</p>
                  ) : (
                    testimonies.filter(t => t.status === 'pending').map((test) => {
                      const originBranch = branches.find(b => b.id === test.branchId);
                      return (
                        <div key={test.id} className="p-4 bg-slate-950/30 border border-slate-800/80 rounded-xl space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h5 className="text-sm font-bold text-slate-200">{test.author}</h5>
                              <span className="text-[10px] text-purple-400 font-semibold uppercase">{originBranch?.name || 'Local Campus'}</span>
                            </div>
                            <span className="text-[10px] text-slate-500">{test.date}</span>
                          </div>
                          <p className="text-xs text-slate-400 italic font-serif">"{test.content}"</p>
                          <div className="flex gap-2 justify-end pt-2">
                            <button
                              onClick={() => onModerateTestimony(test.id, 'approved')}
                              className="text-xs font-bold text-emerald-400 border border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 rounded-lg transition"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => onModerateTestimony(test.id, 'featured')}
                              className="text-xs font-bold text-purple-400 border border-purple-500/20 bg-purple-500/10 hover:bg-purple-500/20 px-3 py-1.5 rounded-lg transition"
                            >
                              Feature Globally
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Approved/Featured List */}
              <div className="glass-panel p-6 rounded-2xl flex flex-col space-y-4">
                <h4 className="text-sm font-bold text-purple-300 uppercase tracking-wider border-b border-slate-800 pb-2">Active & Highlighted</h4>
                
                <div className="space-y-4 overflow-y-auto max-h-[500px] pr-1">
                  {testimonies.filter(t => t.status !== 'pending').length === 0 ? (
                    <p className="text-slate-500 text-sm text-center py-10">No active testimonies yet.</p>
                  ) : (
                    testimonies.filter(t => t.status !== 'pending').map((test) => {
                      const originBranch = branches.find(b => b.id === test.branchId);
                      return (
                        <div key={test.id} className="p-4 bg-slate-950/15 border border-slate-850 rounded-xl space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h5 className="text-sm font-bold text-slate-200">{test.author}</h5>
                              <span className="text-[10px] text-purple-400 font-semibold uppercase">{originBranch?.name || 'Local Campus'}</span>
                            </div>
                            <div className="flex flex-col items-end">
                              <span className="text-[10px] text-slate-500">{test.date}</span>
                              <span className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded mt-1 ${
                                test.status === 'featured' ? 'bg-purple-500/20 text-purple-400' : 'bg-slate-700 text-slate-300'
                              }`}>
                                {test.status}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-slate-400 italic font-serif">"{test.content}"</p>
                          <div className="flex gap-2 justify-end pt-2">
                            {test.status === 'approved' && (
                              <button
                                onClick={() => onModerateTestimony(test.id, 'featured')}
                                className="text-[11px] font-semibold text-purple-400 hover:text-purple-300 transition"
                              >
                                Upgrade to Featured
                              </button>
                            )}
                            <button
                              onClick={() => onModerateTestimony(test.id, 'pending')}
                              className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 transition"
                            >
                              Move to Drafts
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
