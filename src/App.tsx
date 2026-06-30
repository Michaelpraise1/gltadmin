import { useState, useCallback, useEffect } from 'react';
import './index.css';
import './App.css';
import Navbar from './components/Navbar';
import { SuperAdmin } from './components/SuperAdmin';
import { BranchAdmin } from './components/BranchAdmin';
import { MobileSimulator } from './components/MobileSimulator';
import {
  INITIAL_BRANCHES,
  INITIAL_BANK_INFO,
  INITIAL_SERMONS,
  INITIAL_TESTIMONIES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_MEMBERS,
} from './mockData';
import type { Branch, Sermon, BankInfo, Testimony, Announcement, Member } from './types';
import { getBranches, getBranchBankInfo, addBranchAccount, getPendingVerifications, approveVerification, rejectVerification } from './api';
import Login from './components/Login';

type PortalMode = 'super' | 'branch';

function App() {
  /* ── Global State ── */
  const [branches, setBranches] = useState<Branch[]>(INITIAL_BRANCHES);
  const [sermons, setSermons] = useState<Sermon[]>(INITIAL_SERMONS);
  const [bankInfoList, setBankInfoList] = useState<BankInfo[]>(INITIAL_BANK_INFO);
  const [testimonies, setTestimonies] = useState<Testimony[]>(INITIAL_TESTIMONIES);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);

  /* ── Authentication State ── */
  const [token, setToken] = useState<string | null>(localStorage.getItem('glt_admin_token'));
  const [adminUser, setAdminUser] = useState<{ id: string; fullName: string; role: string; branch: string; email?: string } | null>(
    localStorage.getItem('glt_admin_user') ? JSON.parse(localStorage.getItem('glt_admin_user')!) : null
  );

  /* ── UI State ── */
  const [portalMode, setPortalMode] = useState<PortalMode>('super');
  const [selectedBranchId, setSelectedBranchId] = useState<string>(INITIAL_BRANCHES[0].id);
  const [showSimulator, setShowSimulator] = useState(true);

  const handleLoginSuccess = useCallback((newToken: string, user: any) => {
    localStorage.setItem('glt_admin_token', newToken);
    localStorage.setItem('glt_admin_user', JSON.stringify(user));
    setToken(newToken);
    setAdminUser(user);
    if (user.branch) {
      setSelectedBranchId(user.branch);
      setPortalMode('branch');
    }
  }, []);

  const handleSignOut = useCallback(() => {
    localStorage.removeItem('glt_admin_token');
    localStorage.removeItem('glt_admin_user');
    setToken(null);
    setAdminUser(null);
  }, []);

  /* ── Fetch Branches on Mount ── */
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const liveBranches = await getBranches();
        if (liveBranches && liveBranches.length > 0) {
          setBranches(liveBranches);
          setSelectedBranchId(liveBranches[0].id);

          // Map mock IDs to the live database IDs dynamically
          const idMap: Record<string, string> = {};
          const mockIds = ['br-1', 'br-2', 'br-3', 'br-4'];
          mockIds.forEach((mockId, idx) => {
            if (liveBranches[idx]) {
              idMap[mockId] = liveBranches[idx].id;
            }
          });

          // Update related mock lists to use live branch IDs
          setSermons((prev) =>
            prev.map((s) => ({
              ...s,
              branchId: idMap[s.branchId] || s.branchId,
            }))
          );

          setBankInfoList((prev) =>
            prev.map((b) => ({
              ...b,
              branchId: idMap[b.branchId] || b.branchId,
            }))
          );

          setTestimonies((prev) =>
            prev.map((t) => ({
              ...t,
              branchId: idMap[t.branchId] || t.branchId,
            }))
          );

          setAnnouncements((prev) =>
            prev.map((a) => ({
              ...a,
              targetBranchId: a.targetBranchId ? (idMap[a.targetBranchId] || a.targetBranchId) : undefined,
            }))
          );

          setMembers((prev) =>
            prev.map((m) => ({
              ...m,
              branchId: idMap[m.branchId] || m.branchId,
            }))
          );
        }
      } catch (error) {
        console.error('Failed to fetch branches:', error);
      }
    };
    fetchBranches();
  }, []);

  /* ── Fetch Pending Verifications ── */
  useEffect(() => {
    if (!token) return;
    const fetchPending = async () => {
      try {
        const livePending = await getPendingVerifications();
        const livePendingMembers = livePending.map((v) => ({
          id: v.id,
          name: v.userName,
          email: v.userEmail,
          phone: '',
          branchId: v.branchId,
          dateJoined: new Date().toISOString().split('T')[0],
          status: 'active' as const,
          deviceType: 'Android' as const,
          role: v.userRole as 'member' | 'steward',
          stewardStatus: 'pending' as const,
          fbsCertificate: v.documentUrl,
        }));
        
        // Merge with existing members (removing any old pending verifications from mock data to avoid duplication)
        setMembers((prev) => {
          const nonPendingMock = prev.filter((m) => m.stewardStatus !== 'pending');
          return [...nonPendingMock, ...livePendingMembers];
        });
      } catch (error) {
        console.error('Failed to fetch pending verifications:', error);
      }
    };
    fetchPending();
  }, [token]);

  /* ── Fetch Bank Info when Branch changes ── */
  useEffect(() => {
    if (!selectedBranchId) return;
    const fetchBankInfo = async () => {
      try {
        const liveBankInfo = await getBranchBankInfo(selectedBranchId);
        if (liveBankInfo) {
          setBankInfoList((prev) => {
            const exists = prev.some((b) => b.branchId === selectedBranchId);
            if (exists) {
              return prev.map((b) => (b.branchId === selectedBranchId ? liveBankInfo : b));
            }
            return [...prev, liveBankInfo];
          });
        }
      } catch (error) {
        console.error('Failed to fetch bank info:', error);
      }
    };
    fetchBankInfo();
  }, [selectedBranchId]);

  /* ── Derived ── */
  const isSuperAdmin = !adminUser || !adminUser.branch || adminUser.branch === '6a3ab6e72fa92b73e195c6ce' || adminUser.email === 'admin@glt.com';
  const effectivePortalMode = isSuperAdmin ? portalMode : 'branch';
  const effectiveSelectedBranchId = isSuperAdmin ? selectedBranchId : (adminUser?.branch || selectedBranchId);

  const selectedBranch = branches.find((b) => b.id === effectiveSelectedBranchId) || branches[0];
  const selectedBankInfo =
    bankInfoList.find((b) => b.branchId === effectiveSelectedBranchId) || bankInfoList[0];
  const branchMembers = members.filter((m) => m.branchId === effectiveSelectedBranchId);
  const branchTestimonies = testimonies.filter((t) => t.branchId === effectiveSelectedBranchId);
  const branchAnnouncements = announcements.filter(
    (a) => a.scope === 'global' || a.targetBranchId === effectiveSelectedBranchId,
  );

  /* ── Handlers — Super Admin ── */
  const handleAddBranch = useCallback(
    (branch: Omit<Branch, 'id' | 'membersCount' | 'status'>) => {
      const newBranch: Branch = {
        ...branch,
        id: `br-${Date.now()}`,
        membersCount: 0,
        status: 'online',
      };
      setBranches((prev) => [...prev, newBranch]);
      setBankInfoList((prev) => [
        ...prev,
        {
          branchId: newBranch.id,
          titheAccount: '',
          titheBank: '',
          titheCode: '',
          offeringAccount: '',
          offeringBank: '',
          offeringCode: '',
          projectAccount: '',
          projectBank: '',
          projectCode: '',
        },
      ]);
    },
    [],
  );

  const handleToggleBranchStatus = useCallback((id: string) => {
    setBranches((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, status: b.status === 'online' ? 'offline' : 'online' } : b,
      ),
    );
  }, []);

  const handleBroadcastAnnouncement = useCallback(
    (ann: Omit<Announcement, 'id' | 'date'>) => {
      const newAnn: Announcement = {
        ...ann,
        id: `ann-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
      };
      setAnnouncements((prev) => [...prev, newAnn]);
    },
    [],
  );

  const handleModerateTestimony = useCallback(
    (id: string, status: 'approved' | 'featured' | 'pending') => {
      setTestimonies((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t)),
      );
    },
    [],
  );

  /* ── Handlers — Branch Admin ── */
  const handleAddSermon = useCallback((sermon: Omit<Sermon, 'id' | 'plays'>) => {
    const newSermon: Sermon = { ...sermon, id: `serm-${Date.now()}`, plays: 0 };
    setSermons((prev) => [...prev, newSermon]);
  }, []);

  const handleUpdateBankInfo = useCallback(async (info: BankInfo) => {
    setBankInfoList((prev) =>
      prev.map((b) => (b.branchId === info.branchId ? info : b)),
    );

    try {
      const accountsToPost = [
        {
          bankName: info.titheBank,
          accountNumber: info.titheAccount,
          accountName: info.titheCode || 'Tithe Account',
          branch: info.branchId,
          type: 'Tithe' as const,
        },
        {
          bankName: info.offeringBank,
          accountNumber: info.offeringAccount,
          accountName: info.offeringCode || 'Offering Account',
          branch: info.branchId,
          type: 'Offering' as const,
        },
        {
          bankName: info.projectBank,
          accountNumber: info.projectAccount,
          accountName: info.projectCode || 'Project Account',
          branch: info.branchId,
          type: 'Project' as const,
        },
      ];

      for (const account of accountsToPost) {
        if (account.bankName && account.accountNumber) {
          await addBranchAccount(account);
        }
      }
    } catch (error: any) {
      console.warn('Backend database save failed (likely due to authorization middleware bug):', error.message);
    }
  }, []);

  const handleAddAnnouncement = useCallback((ann: Omit<Announcement, 'id' | 'date'>) => {
    const newAnn: Announcement = {
      ...ann,
      id: `ann-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
    };
    setAnnouncements((prev) => [...prev, newAnn]);
  }, []);

  const handleDeleteSermon = useCallback((id: string) => {
    setSermons((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const handleDeleteAnnouncement = useCallback((id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  }, []);

  /* ── Handlers — Mobile Simulator ── */
  const handleSubmitTestimony = useCallback(
    (testimony: Omit<Testimony, 'id' | 'date' | 'likes' | 'status'>) => {
      const newTestimony: Testimony = {
        ...testimony,
        id: `test-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        likes: 0,
        status: 'pending',
      };
      setTestimonies((prev) => [...prev, newTestimony]);
    },
    [],
  );

  const handleRegisterMember = useCallback((member: Omit<Member, 'id' | 'dateJoined'>) => {
    const newMember: Member = {
      ...member,
      id: `mem-${Date.now()}`,
      dateJoined: new Date().toISOString().split('T')[0],
    };
    setMembers((prev) => [...prev, newMember]);
    // Also increment branch member count
    setBranches((prev) =>
      prev.map((b) =>
        b.id === member.branchId ? { ...b, membersCount: b.membersCount + 1 } : b,
      ),
    );
  }, []);

  const handleUpdateMember = useCallback(async (id: string, updates: Partial<Member>) => {
    // 1. Optimistic UI update locally
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updates } : m))
    );

    // 2. Persist to real backend DB
    try {
      if (updates.stewardStatus === 'approved') {
        await approveVerification(id);
      } else if (updates.stewardStatus === 'rejected') {
        await rejectVerification(id);
      }
    } catch (error: any) {
      console.error('Failed to update verification status on backend:', error);
      alert('Verification update failed: ' + error.message);
    }
  }, []);

  if (!token) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex flex-col h-screen bg-[#090d16] overflow-hidden">
      {/* Background gradient blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-200px] left-[-100px] w-[600px] h-[600px] bg-purple-900/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-200px] right-[-100px] w-[500px] h-[500px] bg-indigo-900/20 rounded-full blur-[120px]" />
      </div>

      {/* Navbar */}
      <Navbar
        portalMode={effectivePortalMode}
        selectedBranchId={effectiveSelectedBranchId}
        branches={branches}
        showSimulator={showSimulator}
        onSetPortalMode={setPortalMode}
        onSetBranch={setSelectedBranchId}
        onToggleSimulator={() => setShowSimulator((v) => !v)}
        onSignOut={handleSignOut}
        adminUser={adminUser}
      />

      {/* Main layout: sidebar (optional) + content + simulator */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left sidebar - Branch quick-switch (Branch mode only, Super Admin only) */}
        {effectivePortalMode === 'branch' && isSuperAdmin && (
          <aside className="hidden lg:flex flex-col w-52 flex-shrink-0 bg-slate-950/50 border-r border-slate-800/80 py-4 px-2 gap-1 overflow-y-auto">
            <div className="px-3 mb-2 text-[9px] font-bold text-slate-500 uppercase tracking-widest">
              Your Branches
            </div>
            {branches.map((b) => (
              <button
                key={b.id}
                id={`sidebar-branch-${b.id}`}
                onClick={() => setSelectedBranchId(b.id)}
                className={`flex flex-col items-start px-3 py-2.5 rounded-xl text-left transition ${
                  effectiveSelectedBranchId === b.id
                    ? 'bg-indigo-600/15 border border-indigo-500/30 text-indigo-300'
                    : 'hover:bg-slate-800/40 text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 w-full">
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${b.status === 'online' ? 'bg-emerald-400' : 'bg-rose-500'}`} />
                  <span className="text-xs font-semibold truncate">{b.name}</span>
                </div>
                <span className="text-[9px] text-slate-500 mt-0.5 pl-3.5">{b.code}</span>
              </button>
            ))}
          </aside>
        )}

        {/* Main content */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {effectivePortalMode === 'super' ? (
            <SuperAdmin
              branches={branches}
              members={members}
              testimonies={testimonies}
              announcements={announcements}
              sermons={sermons}
              onAddBranch={handleAddBranch}
              onBroadcastAnnouncement={handleBroadcastAnnouncement}
              onModerateTestimony={handleModerateTestimony}
              onToggleBranchStatus={handleToggleBranchStatus}
              onDeleteSermon={handleDeleteSermon}
              onDeleteAnnouncement={handleDeleteAnnouncement}
            />
          ) : (
            <BranchAdmin
              branch={selectedBranch}
              sermons={sermons.filter((s) => s.branchId === effectiveSelectedBranchId)}
              bankInfo={selectedBankInfo}
              testimonies={branchTestimonies}
              announcements={branchAnnouncements}
              members={branchMembers}
              onAddSermon={handleAddSermon}
              onUpdateBankInfo={handleUpdateBankInfo}
              onAddAnnouncement={handleAddAnnouncement}
              onModerateTestimony={handleModerateTestimony}
              onDeleteSermon={handleDeleteSermon}
              onDeleteAnnouncement={handleDeleteAnnouncement}
              onUpdateMember={handleUpdateMember}
            />
          )}
        </main>

        {/* Right panel - Mobile Simulator */}
        {showSimulator && (
          <aside className="flex-shrink-0 w-[340px] border-l border-slate-800/80 bg-slate-950/50 overflow-y-auto">
            <div className="px-4 py-3 border-b border-slate-800/80 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Mobile App Preview
                </div>
                <div className="text-[9px] text-slate-500 mt-0.5">Live sync with admin changes</div>
              </div>
              <button
                onClick={() => setShowSimulator(false)}
                className="text-slate-600 hover:text-slate-400 transition"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <MobileSimulator
              branches={branches}
              sermons={sermons}
              bankInfoList={bankInfoList}
              testimonies={testimonies}
              announcements={announcements}
              members={members}
              onSubmitTestimony={handleSubmitTestimony}
              onRegisterMember={handleRegisterMember}
              onUpdateMember={handleUpdateMember}
              activeBranchId={effectiveSelectedBranchId}
              isBranchLocked={!isSuperAdmin}
            />
          </aside>
        )}
      </div>
    </div>
  );
}

export default App;
