import type { Branch, BankInfo, Testimony } from './types';

const API_BASE = 'https://gltbackend.onrender.com/api';

// Helper to construct headers with stored tokens
const getHeaders = (customToken?: string) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const token = customToken || localStorage.getItem('glt_admin_token') || localStorage.getItem('glt_member_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    headers['x-auth-token'] = token;
  }
  return headers;
};

/* ── BRANCHES ── */
export const getBranches = async (): Promise<Branch[]> => {
  const response = await fetch(`${API_BASE}/branches`);
  if (!response.ok) {
    throw new Error('Failed to fetch branches');
  }
  const data = await response.json();
  
  return data.map((b: any) => {
    let cleanName = b.name.replace(/^GLT\s+/i, '').replace(/\s+Branch$/i, '');
    let code = cleanName.split(' ').map((word: string) => word[0]).join('').toUpperCase();
    if (!code || code.length < 2) {
      code = cleanName.substring(0, 3).toUpperCase();
    }
    code = `GLT-${code}`;

    return {
      id: b._id,
      name: b.name,
      location: b.address || 'No location details',
      code: code,
      manager: b.contactPerson || 'Pastor',
      email: `${cleanName.toLowerCase().replace(/\s+/g, '')}@gltchurch.org`,
      phone: b.contact || '+234 800 000 0000',
      membersCount: Math.floor(Math.random() * 200) + 150, 
      status: 'online',
    };
  });
};

/* ── AUTHENTICATION ── */
export interface LoginResponse {
  token: string;
  user: {
    id: string;
    fullName: string;
    role: 'member' | 'steward' | 'admin';
    branch: string;
  };
}

export const loginUser = async (email: string, password: string): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ msg: 'Login failed' }));
    throw new Error(err.msg || 'Login failed');
  }
  return response.json();
};

export const registerUser = async (payload: {
  fullName: string;
  email: string;
  password: string;
  role: 'member' | 'steward' | 'admin';
  branch: string;
}): Promise<{ token: string }> => {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ msg: 'Registration failed' }));
    throw new Error(err.msg || 'Registration failed');
  }
  return response.json();
};

/* ── BANKING / ACCOUNTS ── */
export const getBranchBankInfo = async (branchId: string): Promise<BankInfo | null> => {
  try {
    const response = await fetch(`${API_BASE}/content/accounts/${branchId}`);
    if (!response.ok) return null;
    const accounts = await response.json();
    if (!accounts || accounts.length === 0) return null;

    const tithe = accounts.find((a: any) => a.type === 'Tithe');
    const offering = accounts.find((a: any) => a.type === 'Offering');
    const project = accounts.find((a: any) => a.type === 'Project');

    return {
      branchId,
      titheAccount: tithe ? tithe.accountNumber : '',
      titheBank: tithe ? tithe.bankName : '',
      titheCode: tithe ? tithe.accountName : '', 
      offeringAccount: offering ? offering.accountNumber : '',
      offeringBank: offering ? offering.bankName : '',
      offeringCode: offering ? offering.accountName : '',
      projectAccount: project ? project.accountNumber : '',
      projectBank: project ? project.bankName : '',
      projectCode: project ? project.accountName : '',
    };
  } catch (error) {
    console.error('Error fetching bank info:', error);
    return null;
  }
};

export const addBranchAccount = async (account: {
  bankName: string;
  accountNumber: string;
  accountName: string;
  branch: string;
  type: 'Tithe' | 'Offering' | 'Project';
}) => {
  const response = await fetch(`${API_BASE}/content/accounts`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(account),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ msg: 'Failed to add account' }));
    throw new Error(err.msg || 'Failed to add account');
  }
  return response.json();
};

/* ── TESTIMONIES ── */
export const getLiveTestimonies = async (branchId: string): Promise<Testimony[]> => {
  try {
    const response = await fetch(`${API_BASE}/content/testimonies/${branchId}`);
    if (!response.ok) return [];
    const data = await response.json();
    return data.map((t: any) => ({
      id: t._id,
      author: t.user?.fullName || 'Anonymous Member',
      content: t.content,
      date: t.date?.split('T')[0] || new Date().toISOString().split('T')[0],
      branchId: t.branch,
      status: t.isApproved ? 'approved' : 'pending',
      likes: Math.floor(Math.random() * 20) + 5,
    }));
  } catch (error) {
    console.error('Error fetching testimonies:', error);
    return [];
  }
};

export const submitLiveTestimony = async (
  title: string,
  content: string,
  branchId: string,
  token?: string
): Promise<any> => {
  const response = await fetch(`${API_BASE}/content/testimony`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify({ title, content, branch: branchId }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ msg: 'Failed to submit testimony' }));
    throw new Error(err.msg || 'Failed to submit testimony');
  }
  return response.json();
};

/* ── ATTENDANCE ── */
export interface AttendanceResponse {
  _id: string;
  user: string;
  branch: string;
  status: 'checked-in' | 'present' | 'absent';
  checkInTime: string;
  checkOutTime?: string;
  serviceType: string;
  duration?: number;
}

export const checkInMobile = async (
  branchId: string,
  serviceType: string,
  token?: string
): Promise<AttendanceResponse> => {
  const response = await fetch(`${API_BASE}/attendance/check-in`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify({ branchId, serviceType }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ msg: 'Check-in failed' }));
    throw new Error(err.msg || 'Check-in failed');
  }
  return response.json();
};

export const checkOutMobile = async (branchId: string, token?: string): Promise<AttendanceResponse> => {
  const response = await fetch(`${API_BASE}/attendance/check-out`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify({ branchId }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ msg: 'Check-out failed' }));
    throw new Error(err.msg || 'Check-out failed');
  }
  return response.json();
};

/* ── ATTENDANCE RECORDS ── */
export interface AttendanceRecord {
  id: string;
  userName: string;
  userRole: string;
  branchId: string;
  checkInTime: string;
  checkOutTime?: string;
  durationMinutes?: number;
  serviceType: string;
  status: string;
}

export const getAttendanceRecords = async (branchId: string): Promise<AttendanceRecord[]> => {
  try {
    const response = await fetch(`${API_BASE}/attendance/${branchId}`, {
      headers: getHeaders(),
    });
    if (!response.ok) return [];
    const data = await response.json();
    return data.map((r: any) => {
      // Calculate duration if check-in and check-out exist
      let durationMinutes: number | undefined;
      if (r.checkInTime && r.checkOutTime) {
        const diff = new Date(r.checkOutTime).getTime() - new Date(r.checkInTime).getTime();
        durationMinutes = Math.round(diff / 60000);
      } else if (r.duration) {
        durationMinutes = r.duration;
      }
      return {
        id: r._id,
        userName: r.user?.fullName || r.userId || 'Unknown',
        userRole: r.user?.role || 'member',
        branchId: r.branch || branchId,
        checkInTime: r.checkInTime,
        checkOutTime: r.checkOutTime,
        durationMinutes,
        serviceType: r.serviceType || 'Sunday Service',
        status: r.status || 'present',
      };
    });
  } catch (error) {
    console.error('Error fetching attendance records:', error);
    return [];
  }
};

/* ── VERIFICATIONS ── */
export interface VerificationRequest {
  id: string;
  userName: string;
  userEmail: string;
  userRole: string;
  branchId: string;
  documentUrl: string;
  status: 'pending' | 'approved' | 'rejected';
}

export const getPendingVerifications = async (): Promise<VerificationRequest[]> => {
  const response = await fetch(`${API_BASE}/verification/pending`, {
    headers: getHeaders(),
  });
  if (!response.ok) {
    throw new Error('Failed to fetch pending verifications');
  }
  const data = await response.json();
  return data.map((v: any) => ({
    id: v._id,
    userName: v.user?.fullName || 'Unknown',
    userEmail: v.user?.email || '',
    userRole: v.user?.role || 'member',
    branchId: v.user?.branch || '',
    documentUrl: v.document || '',
    status: v.status || 'pending',
  }));
};

export const approveVerification = async (id: string): Promise<void> => {
  const response = await fetch(`${API_BASE}/verification/${id}/approve`, {
    method: 'POST',
    headers: getHeaders(),
  });
  if (!response.ok) {
    throw new Error('Failed to approve verification');
  }
};

export const rejectVerification = async (id: string): Promise<void> => {
  const response = await fetch(`${API_BASE}/verification/${id}/reject`, {
    method: 'POST',
    headers: getHeaders(),
  });
  if (!response.ok) {
    throw new Error('Failed to reject verification');
  }
};
