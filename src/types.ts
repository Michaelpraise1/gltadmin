export interface Branch {
  id: string;
  name: string;
  location: string;
  code: string;
  manager: string;
  email: string;
  phone: string;
  membersCount: number;
  status: 'online' | 'offline';
}

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  branchId: string;
  dateJoined: string;
  status: 'active' | 'inactive';
  deviceType: 'iOS' | 'Android';
  role: 'member' | 'steward';
  stewardStatus?: 'none' | 'pending' | 'approved' | 'rejected';
  fbsCertificate?: string;
  stewardCertificate?: string;
}

export interface Sermon {
  id: string;
  title: string;
  preacher: string;
  scripture: string;
  date: string;
  duration: string;
  audioUrl: string; // Will mock playback
  branchId: string;
  plays: number;
  description: string;
}

export interface BankInfo {
  branchId: string;
  titheAccount: string;
  titheBank: string;
  titheCode: string; // e.g. USSD or reference code
  offeringAccount: string;
  offeringBank: string;
  offeringCode: string;
  projectAccount: string;
  projectBank: string;
  projectCode: string;
}

export interface Testimony {
  id: string;
  author: string;
  content: string;
  date: string;
  branchId: string;
  status: 'pending' | 'approved' | 'featured';
  likes: number;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  scope: 'global' | 'branch';
  targetBranchId?: string; // If scope is branch, which branch
  category: 'general' | 'event' | 'alert';
  imageUrl?: string;
}

export interface AttendanceRecord {
  date: string;
  branchId: string; // 'all' or branchId
  attendance: number;
}
