import type { Branch, Member, Sermon, BankInfo, Testimony, Announcement, AttendanceRecord } from './types';

export const INITIAL_BRANCHES: Branch[] = [
  {
    id: 'br-1',
    name: 'City Cathedral (HQ)',
    location: '102 Metro Parkway, Downtown',
    code: 'GLT-HQ',
    manager: 'Pastor David Adebayo',
    email: 'hq@gltchurch.org',
    phone: '+1 (555) 019-2834',
    membersCount: 1420,
    status: 'online'
  },
  {
    id: 'br-2',
    name: 'Grace Valley Campus',
    location: '450 Scenic Heights, West Valley',
    code: 'GLT-VALLEY',
    manager: 'Pastor Sarah Jenkins',
    email: 'valley@gltchurch.org',
    phone: '+1 (555) 014-9921',
    membersCount: 680,
    status: 'online'
  },
  {
    id: 'br-3',
    name: 'Northside Tabernacle',
    location: '789 Boulevard of Oaks, Northside',
    code: 'GLT-NORTH',
    manager: 'Pastor Michael Chang',
    email: 'northside@gltchurch.org',
    phone: '+1 (555) 018-4490',
    membersCount: 510,
    status: 'online'
  },
  {
    id: 'br-4',
    name: 'Southshore Chapel',
    location: '12 Marina Drive, Southshore',
    code: 'GLT-SOUTH',
    manager: 'Pastor Emmanuel Koffi',
    email: 'southshore@gltchurch.org',
    phone: '+1 (555) 012-3321',
    membersCount: 390,
    status: 'offline'
  }
];

export const INITIAL_BANK_INFO: BankInfo[] = [
  {
    branchId: 'br-1',
    titheAccount: '1020304050',
    titheBank: 'First Church Trust Bank',
    titheCode: '*789*1*10#',
    offeringAccount: '1020304061',
    offeringBank: 'First Church Trust Bank',
    offeringCode: '*789*1*20#',
    projectAccount: '1020304072',
    projectBank: 'First Church Trust Bank',
    projectCode: '*789*1*30#'
  },
  {
    branchId: 'br-2',
    titheAccount: '2030405060',
    titheBank: 'Valley National Bank',
    titheCode: '*789*2*10#',
    offeringAccount: '2030405071',
    offeringBank: 'Valley National Bank',
    offeringCode: '*789*2*20#',
    projectAccount: '2030405082',
    projectBank: 'Valley National Bank',
    projectCode: '*789*2*30#'
  },
  {
    branchId: 'br-3',
    titheAccount: '3040506070',
    titheBank: 'Metropolis Bank',
    titheCode: '*789*3*10#',
    offeringAccount: '3040506081',
    offeringBank: 'Metropolis Bank',
    offeringCode: '*789*3*20#',
    projectAccount: '3040506092',
    projectBank: 'Metropolis Bank',
    projectCode: '*789*3*30#'
  },
  {
    branchId: 'br-4',
    titheAccount: '4050607080',
    titheBank: 'Oceanic & Maritime Union',
    titheCode: '*789*4*10#',
    offeringAccount: '4050607091',
    offeringBank: 'Oceanic & Maritime Union',
    offeringCode: '*789*4*20#',
    projectAccount: '4050608002',
    projectBank: 'Oceanic & Maritime Union',
    projectCode: '*789*4*30#'
  }
];

export const INITIAL_SERMONS: Sermon[] = [
  {
    id: 'serm-1',
    title: 'The Power of Unbroken Focus',
    preacher: 'Pastor David Adebayo',
    scripture: 'Hebrews 12:1-3',
    date: '2026-06-21',
    duration: '42:15',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    branchId: 'br-1',
    plays: 382,
    description: 'Discover how maintaining spiritual alignment and laser-like focus on the word of God unlocks breakthrough in seasons of uncertainty.'
  },
  {
    id: 'serm-2',
    title: 'Walking in Uncommon Favor',
    preacher: 'Pastor David Adebayo',
    scripture: 'Psalm 102:13',
    date: '2026-06-14',
    duration: '38:40',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    branchId: 'br-1',
    plays: 512,
    description: 'Favour is not accidental; it is a spiritual response to alignment with God. Learn the parameters that activate God\'s favor.'
  },
  {
    id: 'serm-3',
    title: 'Grace That Subdues Mountains',
    preacher: 'Pastor Sarah Jenkins',
    scripture: 'Zechariah 4:6-7',
    date: '2026-06-21',
    duration: '35:10',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    branchId: 'br-2',
    plays: 145,
    description: 'An inspiring message on how grace accomplishes what human intelligence, connections, and power cannot achieve.'
  },
  {
    id: 'serm-4',
    title: 'Cultivating the Culture of Honor',
    preacher: 'Pastor Michael Chang',
    scripture: 'Romans 12:10',
    date: '2026-06-14',
    duration: '45:00',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    branchId: 'br-3',
    plays: 98,
    description: 'Honor is the currency of the Kingdom. This message shows how honoring authority, family, and peers releases divine blessings.'
  },
  {
    id: 'serm-5',
    title: 'Stewardship of Divine Opportunities',
    preacher: 'Pastor Emmanuel Koffi',
    scripture: 'Colossians 4:5',
    date: '2026-06-07',
    duration: '39:55',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    branchId: 'br-4',
    plays: 67,
    description: 'Time is the container of destiny. Understand how to recognize, capture, and optimize divine moments of opportunity.'
  }
];

export const INITIAL_TESTIMONIES: Testimony[] = [
  {
    id: 'test-1',
    author: 'Brother Jonathan Vance',
    content: 'For 18 months, I searched for a software engineering position. After joining the Valley Campus virtual prayer network and receiving the prophecy on "sudden breakthroughs", I received 3 job offers in a single week! One offer included a relocation package. God is indeed faithful!',
    date: '2026-06-22',
    branchId: 'br-2',
    status: 'pending',
    likes: 0
  },
  {
    id: 'test-2',
    author: 'Sister Deborah Cole',
    content: 'I was diagnosed with a chronic spinal condition that limited my walking. During the Breakthrough Night service at HQ, the Pastor prayed for physical restoration. I felt a warm sensation in my back, stood up, and walked without support! The doctors confirmed the healing yesterday!',
    date: '2026-06-20',
    branchId: 'br-1',
    status: 'featured',
    likes: 124
  },
  {
    id: 'test-3',
    author: 'Deaconess Brenda Wright',
    content: 'My daughter was in an accident that totaled her car. Miraculously, she walked away without a single scratch or bruise. The safety officers said it was mathematically impossible. I thank the God of GLT for protecting my household.',
    date: '2026-06-19',
    branchId: 'br-1',
    status: 'approved',
    likes: 45
  },
  {
    id: 'test-4',
    author: 'Brother Isaac Kalu',
    content: 'I submitted my testimony of business expansion. We secured the state-level supply license for our agriculture equipment, opening doors to 15 new branch supplies. What God cannot do does not exist!',
    date: '2026-06-18',
    branchId: 'br-3',
    status: 'approved',
    likes: 32
  },
  {
    id: 'test-5',
    author: 'Sister Michelle Dumont',
    content: 'I was trapped in a cycles of anxiety and depression. Since I started attending Southshore Chapel and listening to the audio sermons on the mobile app, my mind has been completely at peace. God restored my joy!',
    date: '2026-06-15',
    branchId: 'br-4',
    status: 'pending',
    likes: 0
  }
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: 'Global Breakthrough Night (All Branches)',
    content: 'Join us this Friday at 7 PM for our Global Breakthrough Night. All campuses will gather online and at HQ for a night of deep worship, prophetic prayers, and supernatural encounters. Come expecting!',
    date: '2026-06-23',
    scope: 'global',
    category: 'event'
  },
  {
    id: 'ann-2',
    title: 'Midweek Believers Academy Resumes',
    content: 'Our Believers Academy curriculum resumes this Wednesday. We will be studying the topic "Understanding Faith Foundations." Check with your local campus administrator for class hours.',
    date: '2026-06-22',
    scope: 'global',
    category: 'general'
  },
  {
    id: 'ann-3',
    title: 'Valley Campus Community Food Drive',
    content: 'Grace Valley Campus will host its bi-annual Community Food Outreach this Saturday. We need volunteers to help package and distribute materials. Sign up at the information desk.',
    date: '2026-06-22',
    scope: 'branch',
    targetBranchId: 'br-2',
    category: 'event'
  },
  {
    id: 'ann-4',
    title: 'HQ Leadership Retraining Session',
    content: 'Urgent: All cell leaders and department heads at the City Cathedral are required to attend the strategy alignment session tomorrow at 6 PM in the main auditorium.',
    date: '2026-06-23',
    scope: 'branch',
    targetBranchId: 'br-1',
    category: 'alert'
  }
];

export const INITIAL_MEMBERS: Member[] = [
  {
    id: 'mem-1',
    name: 'Kingsley Ugo',
    email: 'kingsley.ugo@gmail.com',
    phone: '+1 (555) 019-3388',
    branchId: 'br-1',
    dateJoined: '2026-01-12',
    status: 'active',
    deviceType: 'iOS',
    role: 'steward',
    stewardStatus: 'approved'
  },
  {
    id: 'mem-2',
    name: 'Emily Watson',
    email: 'emily.watson@yahoo.com',
    phone: '+1 (555) 019-8822',
    branchId: 'br-1',
    dateJoined: '2026-02-28',
    status: 'active',
    deviceType: 'Android',
    role: 'member',
    stewardStatus: 'none'
  },
  {
    id: 'mem-3',
    name: 'Robert Vance',
    email: 'robert.vance@vancecf.com',
    phone: '+1 (555) 014-9911',
    branchId: 'br-2',
    dateJoined: '2025-11-05',
    status: 'active',
    deviceType: 'iOS',
    role: 'member',
    stewardStatus: 'pending',
    stewardCertificate: 'steward_cert_robert.pdf'
  },
  {
    id: 'mem-4',
    name: 'Ashley Jenkins',
    email: 'ashley.j@gmail.com',
    phone: '+1 (555) 014-5544',
    branchId: 'br-2',
    dateJoined: '2026-04-10',
    status: 'active',
    deviceType: 'Android',
    role: 'steward',
    stewardStatus: 'approved'
  },
  {
    id: 'mem-5',
    name: 'Li Wei Chang',
    email: 'liwei.c@northsidemail.org',
    phone: '+1 (555) 018-1122',
    branchId: 'br-3',
    dateJoined: '2026-03-15',
    status: 'active',
    deviceType: 'Android',
    role: 'member',
    stewardStatus: 'none'
  },
  {
    id: 'mem-6',
    name: 'Ebenezer Koffi',
    email: 'ebenezer.k@gmail.com',
    phone: '+1 (555) 012-7788',
    branchId: 'br-4',
    dateJoined: '2026-05-01',
    status: 'inactive',
    deviceType: 'iOS',
    role: 'member',
    stewardStatus: 'pending',
    fbsCertificate: 'fbs_cert_ebenezer.pdf'
  }
];

export const MOCK_ATTENDANCE: AttendanceRecord[] = [
  // HQ Attendance
  { date: 'May 17', branchId: 'br-1', attendance: 1250 },
  { date: 'May 24', branchId: 'br-1', attendance: 1290 },
  { date: 'May 31', branchId: 'br-1', attendance: 1310 },
  { date: 'Jun 07', branchId: 'br-1', attendance: 1350 },
  { date: 'Jun 14', branchId: 'br-1', attendance: 1380 },
  { date: 'Jun 21', branchId: 'br-1', attendance: 1420 },

  // Grace Valley
  { date: 'May 17', branchId: 'br-2', attendance: 580 },
  { date: 'May 24', branchId: 'br-2', attendance: 610 },
  { date: 'May 31', branchId: 'br-2', attendance: 605 },
  { date: 'Jun 07', branchId: 'br-2', attendance: 640 },
  { date: 'Jun 14', branchId: 'br-2', attendance: 660 },
  { date: 'Jun 21', branchId: 'br-2', attendance: 680 },

  // Northside
  { date: 'May 17', branchId: 'br-3', attendance: 450 },
  { date: 'May 24', branchId: 'br-3', attendance: 470 },
  { date: 'May 31', branchId: 'br-3', attendance: 485 },
  { date: 'Jun 07', branchId: 'br-3', attendance: 490 },
  { date: 'Jun 14', branchId: 'br-3', attendance: 505 },
  { date: 'Jun 21', branchId: 'br-3', attendance: 510 },

  // Southshore
  { date: 'May 17', branchId: 'br-4', attendance: 320 },
  { date: 'May 24', branchId: 'br-4', attendance: 340 },
  { date: 'May 31', branchId: 'br-4', attendance: 365 },
  { date: 'Jun 07', branchId: 'br-4', attendance: 370 },
  { date: 'Jun 14', branchId: 'br-4', attendance: 385 },
  { date: 'Jun 21', branchId: 'br-4', attendance: 390 }
];
