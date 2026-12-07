export interface TransitLeg {
  step: number;
  mode: string;
  operators: string;
  from: string;
  to: string;
  duration: string;
  fairFareBdt: string;
  notes: string;
}

export interface MultiModalRoute {
  destinationId: string;
  destinationName: string;
  originHub: 'Dhaka' | 'Chattogram' | 'Sylhet';
  totalDuration: string;
  estimatedOneWayBdt: string;
  legs: TransitLeg[];
}

export interface StayListing {
  id: string;
  name: string;
  nameBn: string;
  category: 'Resort & Hotel' | 'Eco-Cottage' | 'Indigenous Homestay' | 'Houseboat';
  destinationId: string;
  locationLabel: string;
  pricePerNightBdt: number;
  advancePercent: number;
  generatorBackup: boolean;
  hotWaterGeyser: boolean;
  coupleFamilyFriendly: boolean;
  indigenousMealPackage: boolean;
  mealHighlight: string;
  roomsAvailable: number;
  hostName: string;
  acceptedMethods: ('bKash' | 'Nagad' | 'Rocket' | 'SSLCommerz' | 'AamarPay')[];
  approved: boolean;
}

export interface TourGuide {
  id: string;
  name: string;
  nameBn: string;
  district: string;
  destinationId: string;
  specialty: string;
  languages: string[];
  nidVerified: boolean;
  nidNumber: string;
  touristPoliceCleared: boolean;
  policeClearanceId: string;
  indigenousResidentBadge: string | null;
  communityCert: string | null;
  dailyRateBdt: number;
  packageRateBdt: number;
  packageLabel: string;
  rating: number;
  tripsCompleted: number;
  phone: string;
  availableThisWeek: boolean;
  blockedDates?: string[];
  maxGroupSize?: number;
  status: 'Active' | 'Pending Review' | 'Suspended';
}

export interface OpenTravelerRequest {
  id: string;
  userId?: string;
  travelerAlias: string;
  district: string;
  destinationName: string;
  preferredDate: string;
  durationDays: number;
  groupSize: number;
  budgetDailyBdt: number;
  packagePreference: 'Guide Only' | 'Guide + Transport';
  meetupPoint: string;
  notes: string;
  status: 'Open' | 'Matched' | 'Closed';
}

export interface GuideWithdrawal {
  id: string;
  guideId: string;
  method: 'bKash' | 'Nagad';
  accountNumber: string;
  amountBdt: number;
  timestamp: string;
  status: 'Settled Instant';
}

export interface TripQuoteRequest {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  departureHub: string;
  preferredMonth: string;
  travelers: number;
  comfortTier: string;
  destinations: string[];
  totalBdt: number;
  notes: string;
  status: 'Pending Dispatch' | 'Itinerary Sent' | 'Confirmed';
  createdAt: string;
}

export interface AdminAuditEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface EmergencyContact {
  id: string;
  region: string;
  agency: string;
  type: 'National SOS' | 'Tourist Police' | 'Health Complex' | 'Checkpoint / Camp';
  phone: string;
  locationNote: string;
}

export interface WeatherAlert {
  id: string;
  region: string;
  severity: 'Advisory' | 'Watch' | 'Clear';
  title: string;
  issuedBy: string;
  detail: string;
  updatedAt: string;
  isUrgentBroadcast?: boolean;
}

export interface CommunityPost {
  id: string;
  author: string;
  badge: string;
  region: string;
  question: string;
  timestamp: string;
  replies: {
    id: string;
    author: string;
    role: string;
    text: string;
    timestamp: string;
  }[];
  flagged?: boolean;
}

export const OFFICIAL_TRANSIT_LINKS = [
  {
    name: 'Bangladesh Railway e-Ticket (Rail Sheba)',
    url: 'https://eticket.railway.gov.bd/',
    note: 'Shovon Chair, Snigdha, AC Seat & AC Berth booking',
  },
  {
    name: 'Shohoz Bus & Launch Ticketing',
    url: 'https://www.shohoz.com/',
    note: 'Intercity AC/Non-AC coaches & river launch cabins',
  },
  {
    name: 'BIWTA Sadarghat Launch Terminal Info',
    url: 'https://biwta.gov.bd/',
    note: 'Dhaka–Barishal, Bhola, Sandwip & Hatiya ferry schedules',
  },
];

export const MULTI_MODAL_ROUTES: MultiModalRoute[] = [
  {
    destinationId: 'nafakhum-remakri',
    destinationName: 'Nafakhum Waterfall (Thanchi, Bandarban)',
    originHub: 'Dhaka',
    totalDuration: '14 – 16 hours (incl. overnight transit)',
    estimatedOneWayBdt: '৳2,350 – ৳4,400 / person',
    legs: [
      {
        step: 1,
        mode: 'Intercity Bus / Rail',
        operators: 'Hanif / Shyamoli / Saintmartin Hyundai (Direct) or Suborno Rail to Ctg',
        from: 'Dhaka (Fakirapool / Kamalapur)',
        to: 'Bandarban Bus Terminal',
        duration: '8.5 hrs',
        fairFareBdt: '৳850 Non-AC · ৳1,600 AC · Rail+Bus ৳1,050',
        notes: 'Overnight 10:30 PM coaches arrive Bandarban before 7:00 AM.',
      },
      {
        step: 2,
        mode: 'Local Bus / Chander Gari (4x4)',
        operators: 'Thanchi Line Bus or Reserved Chander Gari',
        from: 'Bandarban Town',
        to: 'Thanchi Bazar (via Chimbuk & Nilgiri)',
        duration: '4.0 hrs',
        fairFareBdt: '৳220 Bus · ৳6,500 full 4x4 Jeep (10 seats)',
        notes: 'Must sign in at BGB / Army Checkpost in Thanchi with NID/Passport.',
      },
      {
        step: 3,
        mode: 'Engine Boat (Trawler)',
        operators: 'Thanchi Boatmen Association',
        from: 'Thanchi Sangu Ghat',
        to: 'Remakri Bazar',
        duration: '2.5 hrs',
        fairFareBdt: '৳4,500 – ৳5,500 roundtrip boat (max 6 guests)',
        notes: 'Official union rate card posted at Thanchi Police Station.',
      },
      {
        step: 4,
        mode: 'Guided River Trek',
        operators: 'Mandatory Registered Local Guide',
        from: 'Remakri Para',
        to: 'Nafakhum Falls',
        duration: '2.5 hrs walk',
        fairFareBdt: '৳1,500 / day per guide group',
        notes: 'Slippery boulders along Remakri canal; wear gripped trekking sandals.',
      },
    ],
  },
  {
    destinationId: 'sajek-valley',
    destinationName: 'Sajek Valley (Baghaichhari, Rangamati)',
    originHub: 'Dhaka',
    totalDuration: '10.5 – 11.5 hours',
    estimatedOneWayBdt: '৳1,450 – ৳2,600 / person',
    legs: [
      {
        step: 1,
        mode: 'Intercity AC / Non-AC Coach',
        operators: 'Shohagh, Shyamoli, Shanti Paribahan, Saintmartin',
        from: 'Dhaka (Arambagh / Gabtoli)',
        to: 'Khagrachhari Shapla Chattar',
        duration: '7.5 – 8.5 hrs',
        fairFareBdt: '৳750 Non-AC · ৳1,500 – ৳1,800 AC',
        notes: 'Direct morning & night departures available.',
      },
      {
        step: 2,
        mode: 'Chander Gari (4x4) / CNG',
        operators: 'Khagrachhari Jeep Samity',
        from: 'Khagrachhari / Dighinala',
        to: 'Baghaihat Army Checkpost',
        duration: '1.5 hrs',
        fairFareBdt: '৳150 shared CNG · or bundled in 4x4 Jeep',
        notes: 'Must reach Baghaihat before 10:15 AM or 2:45 PM convoy cutoff.',
      },
      {
        step: 3,
        mode: 'Escorted Military Convoy (4x4)',
        operators: 'Licensed Chander Gari in Army Escort',
        from: 'Baghaihat Checkpost',
        to: 'Ruilui Para, Sajek Valley',
        duration: '1.5 hrs steep ascent',
        fairFareBdt: '৳7,700 – ৳9,700 roundtrip 4x4 (up to 12 guests)',
        notes: 'Entry toll: ৳50/adult, ৳100/jeep at Ruilui gate.',
      },
    ],
  },
  {
    destinationId: 'tanguar-haor',
    destinationName: 'Tanguar Haor (Tahirpur, Sunamganj)',
    originHub: 'Dhaka',
    totalDuration: '8.5 – 9.5 hours',
    estimatedOneWayBdt: '৳1,100 – ৳2,100 / person',
    legs: [
      {
        step: 1,
        mode: 'Intercity Bus / Sylhet Rail + Coach',
        operators: 'Ena, Mamun, Shyamoli or Parabat Express to Sylhet',
        from: 'Dhaka (Mohakhali / Sayedabad)',
        to: 'Sunamganj Abdur Zahur Bridge',
        duration: '6.5 – 7.0 hrs',
        fairFareBdt: '৳750 Non-AC · ৳1,300 AC',
        notes: 'Overnight buses drop right before morning haor embarkation.',
      },
      {
        step: 2,
        mode: 'CNG Auto-Rickshaw / Lagunas / Bike',
        operators: 'Sunamganj – Tahirpur Stand',
        from: 'Sunamganj Town',
        to: 'Tahirpur Ghat / Anwar-pur',
        duration: '1.2 hrs',
        fairFareBdt: '৳120/seat shared CNG · ৳600 reserved CNG',
        notes: 'During dry winter months, motorcycles reach Tekerghat directly.',
      },
      {
        step: 3,
        mode: 'Sleeper Houseboat / Engine Trawler',
        operators: 'Verified Tahirpur Boat Guild',
        from: 'Tahirpur Ghat',
        to: 'Watchtower · Tekerghat · Jadukata',
        duration: '2 Days / 1 Night Cruise',
        fairFareBdt: '৳2,800 – ৳5,500 / guest (all-inclusive cabin)',
        notes: 'Confirm generator hours and lifejackets before boarding.',
      },
    ],
  },
  {
    destinationId: 'sundarbans-reserve',
    destinationName: 'Sundarbans Mangrove Reserve (Khulna / Mongla)',
    originHub: 'Dhaka',
    totalDuration: '5.5 – 6.5 hours to Cruise Pier',
    estimatedOneWayBdt: '৳850 – ৳1,500 / person (transit only)',
    legs: [
      {
        step: 1,
        mode: 'Express Coach / Padma Bridge Rail',
        operators: 'Green Line, Tungipara Express, Sohagh or Sundarban Express Rail',
        from: 'Dhaka (Kamalapur / Sayedabad)',
        to: 'Khulna Jailkhana Ghat / Mongla',
        duration: '4.5 – 5.5 hrs via Padma Bridge',
        fairFareBdt: '৳650 – ৳1,300 Bus · ৳505 – ৳1,200 Rail (Shovon/Snigdha)',
        notes: 'Padma Bridge cut road travel time from Dhaka to Khulna in half.',
      },
      {
        step: 2,
        mode: 'Authorized Timber Expedition Cruiser',
        operators: 'Forest Dept. Registered Tour Vessels',
        from: 'Khulna / Mongla Pier',
        to: 'Harbaria · Kotka · Kachikhali',
        duration: '3 Days / 2 Nights',
        fairFareBdt: 'Included in ৳14,500 expedition package (with permits)',
        notes: 'Foreign national Forest Dept. permit surcharge: ৳5,200 extra.',
      },
    ],
  },
  {
    destinationId: 'saint-martins',
    destinationName: 'Saint Martin’s Island (Teknaf, Cox’s Bazar)',
    originHub: 'Dhaka',
    totalDuration: '12 – 14 hours (seasonal Nov – Mar)',
    estimatedOneWayBdt: '৳2,100 – ৳4,200 / person',
    legs: [
      {
        step: 1,
        mode: 'Cox’s Bazar Express Rail / Coach / Air',
        operators: 'Bangladesh Railway, Green Line, US-Bangla Air',
        from: 'Dhaka',
        to: 'Cox’s Bazar / Teknaf Damdamiya Ghat',
        duration: '8.0h Rail · 10h Direct Teknaf Bus · 55m Air',
        fairFareBdt: '৳695 Shovon Chair · ৳1,325 Snigdha · ৳2,200 AC Bus',
        notes: 'Direct Dhaka–Teknaf buses arrive near the jetty by 7:30 AM.',
      },
      {
        step: 2,
        mode: 'Bay Cruiser / Sea Ship',
        operators: 'Keari Sindbad, Bay One, Karnaphuli Express',
        from: 'Cox’s Bazar BIWTA / Teknaf Ghat',
        to: 'Saint Martin’s Jetty',
        duration: '2.5 hrs (Teknaf) · 5.5 hrs (Ctg/Cox)',
        fairFareBdt: '৳800 – ৳2,200 roundtrip vessel ticket',
        notes: 'Strict polythene ban & daily visitor registration pass enforced.',
      },
      {
        step: 3,
        mode: 'TomTom (Electric Easy Bike)',
        operators: 'Island Local Union',
        from: 'Jetty Bazar',
        to: 'West Beach / Chera Dwip Trailhead',
        duration: '15 – 25 mins',
        fairFareBdt: '৳150 – ৳300 per trip',
        notes: 'Chera Dwip coral zone requires walking only; motorized carts barred.',
      },
    ],
  },
];

export const STAYS: StayListing[] = [
  {
    id: 'stay-ruilui-timber',
    name: 'Meghpunji Timber Ridge Cottages',
    nameBn: 'মেঘপুঞ্জি টিম্বার রিজ কটেজ',
    category: 'Eco-Cottage',
    destinationId: 'sajek-valley',
    locationLabel: 'Ruilui Para, Sajek · Rangamati',
    pricePerNightBdt: 4500,
    advancePercent: 40,
    generatorBackup: true,
    hotWaterGeyser: true,
    coupleFamilyFriendly: true,
    indigenousMealPackage: true,
    mealHighlight: 'Lusai bamboo chicken, hill pumpkin & organic red rice',
    roomsAvailable: 4,
    hostName: 'Lalengmawia Lusai',
    acceptedMethods: ['bKash', 'Nagad', 'SSLCommerz'],
    approved: true,
  },
  {
    id: 'stay-thanchi-homestay',
    name: 'Sangu Riverfront Marma Homestay',
    nameBn: 'সাঙ্গু রিভারফ্রন্ট মারমা হোমস্টে',
    category: 'Indigenous Homestay',
    destinationId: 'nafakhum-remakri',
    locationLabel: 'Remakri Bazar, Thanchi · Bandarban',
    pricePerNightBdt: 1600,
    advancePercent: 30,
    generatorBackup: true,
    hotWaterGeyser: false,
    coupleFamilyFriendly: true,
    indigenousMealPackage: true,
    mealHighlight: 'Nappi-spiced river fish, bamboo shoot curry & wild honey',
    roomsAvailable: 6,
    hostName: 'Mongching Marma',
    acceptedMethods: ['bKash', 'Nagad'],
    approved: true,
  },
  {
    id: 'stay-boga-lake-homestay',
    name: 'Bawm Lakefront Indigenous Homestay',
    nameBn: 'বম লেকফ্রন্ট আদিবাসী হোমস্টে (বগালেক)',
    category: 'Indigenous Homestay',
    destinationId: 'nafakhum-remakri',
    locationLabel: 'Boga Lake Ridge, Ruma · Bandarban',
    pricePerNightBdt: 1850,
    advancePercent: 30,
    generatorBackup: true,
    hotWaterGeyser: true,
    coupleFamilyFriendly: true,
    indigenousMealPackage: true,
    mealHighlight: 'Jum rice, hill chicken bamboo stew & fresh papaya salad',
    roomsAvailable: 5,
    hostName: 'Lian Bawm',
    acceptedMethods: ['bKash', 'Nagad'],
    approved: true,
  },
  {
    id: 'stay-haor-houseboat',
    name: 'Bhashani Solar Sleeper Houseboat',
    nameBn: 'ভাসানী সোলার স্লিপার হাউসবোট',
    category: 'Houseboat',
    destinationId: 'tanguar-haor',
    locationLabel: 'Tahirpur – Tekerghat · Sunamganj',
    pricePerNightBdt: 6200,
    advancePercent: 50,
    generatorBackup: true,
    hotWaterGeyser: false,
    coupleFamilyFriendly: true,
    indigenousMealPackage: true,
    mealHighlight: 'Fresh Boal & Pabda haor curry, smoked duck & deck tea',
    roomsAvailable: 5,
    hostName: 'Kamrul Islam',
    acceptedMethods: ['bKash', 'Nagad', 'Rocket', 'AamarPay'],
    approved: true,
  },
  {
    id: 'stay-sreemangal-resort',
    name: 'Balishira Tea Garden Bungalow',
    nameBn: 'বালিশিরা টি গার্ডেন বাংলো',
    category: 'Resort & Hotel',
    destinationId: 'sreemangal-tea',
    locationLabel: 'Radhanagar, Sreemangal · Moulvibazar',
    pricePerNightBdt: 5400,
    advancePercent: 30,
    generatorBackup: true,
    hotWaterGeyser: true,
    coupleFamilyFriendly: true,
    indigenousMealPackage: true,
    mealHighlight: 'Khasia black-pepper chicken, seven-layer tea & lemon rice',
    roomsAvailable: 7,
    hostName: 'Shafiqul Alam',
    acceptedMethods: ['bKash', 'Nagad', 'SSLCommerz', 'AamarPay'],
    approved: true,
  },
  {
    id: 'stay-coxs-marine',
    name: 'Pechardwip Coastal Eco-Retreat',
    nameBn: 'পেঁচারদ্বীপ কোস্টাল ইকো-রিট্রিট',
    category: 'Resort & Hotel',
    destinationId: 'coxs-bazar-marine',
    locationLabel: 'Marine Drive, Ramu · Cox’s Bazar',
    pricePerNightBdt: 6800,
    advancePercent: 35,
    generatorBackup: true,
    hotWaterGeyser: true,
    coupleFamilyFriendly: true,
    indigenousMealPackage: false,
    mealHighlight: 'Charcoal-grilled Bay red snapper & coconut prawn curry',
    roomsAvailable: 5,
    hostName: 'Nadia Karim',
    acceptedMethods: ['bKash', 'Nagad', 'SSLCommerz'],
    approved: true,
  },
  {
    id: 'stay-sundarbans-vessel',
    name: 'MV Sundari Timber Cruiser Cabin',
    nameBn: 'এমভি সুন্দরী টিম্বার ক্রুজার কেবিন',
    category: 'Houseboat',
    destinationId: 'sundarbans-reserve',
    locationLabel: 'Khulna – Kotka Route · Khulna',
    pricePerNightBdt: 5900,
    advancePercent: 50,
    generatorBackup: true,
    hotWaterGeyser: true,
    coupleFamilyFriendly: true,
    indigenousMealPackage: false,
    mealHighlight: 'Sundarbans mangrove honey dessert & Hilsa mustard curry',
    roomsAvailable: 8,
    hostName: 'Capt. Belal Hossain',
    acceptedMethods: ['bKash', 'Nagad', 'Rocket', 'SSLCommerz'],
    approved: true,
  },
];

export const GUIDES: TourGuide[] = [
  {
    id: 'guide-kyaw',
    name: 'Kyaw Shwe Marma',
    nameBn: 'ক্য শ্বে মারমা',
    district: 'Bandarban (Thanchi & Keokradong)',
    destinationId: 'nafakhum-remakri',
    specialty: 'High-Altitude Trekking (Keokradong, Nafakhum, Amiakhum)',
    languages: ['Bangla', 'Marma', 'English'],
    nidVerified: true,
    nidNumber: 'NID-1991-0317-44920',
    touristPoliceCleared: true,
    policeClearanceId: 'TPC-BND-2026-108',
    indigenousResidentBadge: 'Thanchi Indigenous Resident',
    communityCert: 'Marma Headman Circle #14, Thanchi',
    dailyRateBdt: 1500,
    packageRateBdt: 8200,
    packageLabel: 'Guide + 4x4 Chander Gari + Remakri Boat',
    rating: 4.95,
    tripsCompleted: 214,
    phone: '+880 1819-442108',
    availableThisWeek: true,
    status: 'Active',
  },
  {
    id: 'guide-rofik',
    name: 'Rofiqul Islam',
    nameBn: 'রফিকুল ইসলাম',
    district: 'Khulna & Sundarbans',
    destinationId: 'sundarbans-reserve',
    specialty: 'Deep Mangrove Creeks, Wildlife Tracking & Forest Permits',
    languages: ['Bangla', 'English'],
    nidVerified: true,
    nidNumber: 'NID-1987-4729-11804',
    touristPoliceCleared: true,
    policeClearanceId: 'TPC-KHL-2026-042',
    indigenousResidentBadge: null,
    communityCert: 'Forest Dept. Sundarbans Licensed Escort #FD-77',
    dailyRateBdt: 2200,
    packageRateBdt: 11500,
    packageLabel: 'Guide + Quiet Creek Dinghy + Forest Ranger Liaison',
    rating: 4.92,
    tripsCompleted: 186,
    phone: '+880 1712-883410',
    availableThisWeek: true,
    status: 'Active',
  },
  {
    id: 'guide-liana',
    name: 'Liana Chakma',
    nameBn: 'লিয়ানা চাকমা',
    district: 'Rangamati & Sajek Valley',
    destinationId: 'sajek-valley',
    specialty: 'Sajek Convoy Logistics, Village Weaving & Hill Cuisine',
    languages: ['Bangla', 'Chakma', 'English'],
    nidVerified: true,
    nidNumber: 'NID-1994-8402-77315',
    touristPoliceCleared: true,
    policeClearanceId: 'TPC-RNG-2026-219',
    indigenousResidentBadge: 'Rangamati Indigenous Resident',
    communityCert: 'Chakma Circle Cultural Guild #RC-09',
    dailyRateBdt: 1600,
    packageRateBdt: 8900,
    packageLabel: 'Guide + Escorted 4x4 Jeep Convoy Slot',
    rating: 4.89,
    tripsCompleted: 149,
    phone: '+880 1556-771920',
    availableThisWeek: true,
    status: 'Active',
  },
  {
    id: 'guide-shuvo',
    name: 'Taposh Debnath',
    nameBn: 'তাপস দেবনাথ',
    district: 'Moulvibazar (Sreemangal)',
    destinationId: 'sreemangal-tea',
    specialty: 'Lawachara Gibbon Tracking, Birdwatching & Tea Estates',
    languages: ['Bangla', 'English', 'Sylheti'],
    nidVerified: true,
    nidNumber: 'NID-1990-5812-30491',
    touristPoliceCleared: true,
    policeClearanceId: 'TPC-SYL-2026-311',
    indigenousResidentBadge: 'Sreemangal Local Naturalist',
    communityCert: 'Lawachara Co-Management Eco-Guide #CM-21',
    dailyRateBdt: 1400,
    packageRateBdt: 4200,
    packageLabel: 'Guide + Reserve CNG + Baikka Beel Boat',
    rating: 4.94,
    tripsCompleted: 263,
    phone: '+880 1718-334901',
    availableThisWeek: true,
    status: 'Active',
  },
  {
    id: 'guide-rashedul',
    name: 'Rashedul Karim',
    nameBn: 'রাশেদুল করিম',
    district: 'Cox’s Bazar & Saint Martin’s',
    destinationId: 'saint-martins',
    specialty: 'Marine Protected Zone Eco-Walks & Ship Boarding Logistics',
    languages: ['Bangla', 'English', 'Chittagonian'],
    nidVerified: true,
    nidNumber: 'NID-1996-2291-60142',
    touristPoliceCleared: false,
    policeClearanceId: 'PENDING-CXB-2026',
    indigenousResidentBadge: 'Teknaf Coastal Resident',
    communityCert: 'Marine Conservation Volunteer #MC-05',
    dailyRateBdt: 1500,
    packageRateBdt: 5200,
    packageLabel: 'Guide + Jetty Transfer + Eco Briefing',
    rating: 4.84,
    tripsCompleted: 41,
    phone: '+880 1814-662019',
    availableThisWeek: false,
    status: 'Pending Review',
  },
];

export const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: 'sos-999',
    region: 'Nationwide Bangladesh',
    agency: 'National Emergency Service (Police · Fire · Ambulance)',
    type: 'National SOS',
    phone: '999',
    locationNote: '24/7 toll-free dispatch across all 64 districts',
  },
  {
    id: 'sos-tp-1',
    region: 'Nationwide Tourist Zones',
    agency: 'Bangladesh Tourist Police Hotline',
    type: 'Tourist Police',
    phone: '01320-163599',
    locationNote: 'Cox’s Bazar, Sylhet, Bandarban, Rangamati & Sundarbans units',
  },
  {
    id: 'sos-tp-2',
    region: 'Cox’s Bazar & Hill Tracts',
    agency: 'Tourist Police Control Room (24h)',
    type: 'Tourist Police',
    phone: '01880-199993',
    locationNote: 'Rapid coastal & hill-tract tourist assistance',
  },
  {
    id: 'sos-thanchi',
    region: 'Bandarban · Thanchi',
    agency: 'Thanchi Upazila Health Complex & Police Station',
    type: 'Health Complex',
    phone: '01711-569422',
    locationNote: 'BGB Camp checkpost registration point near Sangu bridge',
  },
  {
    id: 'sos-sajek',
    region: 'Rangamati · Baghaichhari',
    agency: 'Baghaihat Army Camp & Sajek Police Outpost',
    type: 'Checkpoint / Camp',
    phone: '01769-302410',
    locationNote: 'Controls 10:30 AM & 3:00 PM military escort convoy slots',
  },
  {
    id: 'sos-tahirpur',
    region: 'Sunamganj · Tahirpur',
    agency: 'Tahirpur Police Station & Upazila Health Complex',
    type: 'Health Complex',
    phone: '01713-374415',
    locationNote: 'Harbor patrol desk at Tahirpur & Tekerghat boat piers',
  },
];

export const WEATHER_ALERTS: WeatherAlert[] = [
  {
    id: 'bmd-1',
    region: 'Chittagong Hill Tracts (Bandarban & Rangamati)',
    severity: 'Clear',
    title: 'Dry Winter Trails & Crisp Morning Cloud Sea',
    issuedBy: 'BMD Regional Forecast',
    detail:
      'No heavy rainfall or landslide warnings active. Morning mist in Sajek and dry boulders on Remakri–Nafakhum trail.',
    updatedAt: 'Dec 2026 · Active',
  },
  {
    id: 'bmd-2',
    region: 'Sylhet & Sunamganj Haor Basin',
    severity: 'Advisory',
    title: 'Shallow Dry-Season Haor Channels',
    issuedBy: 'BMD & BIWTA Hydrological Desk',
    detail:
      'Water depth at Tanguar Haor watchtower is seasonally low; small engine trawlers advised over deep-draft barges.',
    updatedAt: 'Dec 2026 · Active',
  },
  {
    id: 'bmd-3',
    region: 'Bay of Bengal Coast & Saint Martin’s',
    severity: 'Clear',
    title: 'Calm Sea State · Signal No. 1 (Normal)',
    issuedBy: 'BMD Storm Warning Center',
    detail:
      'Bay of Bengal sea crossings to Saint Martin’s and Moheshkhali operating on normal morning schedules.',
    updatedAt: 'Dec 2026 · Active',
  },
];

export const INITIAL_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'qa-1',
    author: 'Mehedi Hasan',
    badge: 'Recent Traveler',
    region: 'Bandarban · Thanchi',
    question: 'Is the Thanchi–Alikadam road open today for Chander Gari transit?',
    timestamp: '2 hours ago',
    replies: [
      {
        id: 'rep-1',
        author: 'Kyaw Shwe Marma',
        role: 'Verified Guide · Thanchi',
        text: 'Yes, road is dry and open both ways. Carry original NID at the Dim Pahar army checkpoint before 4:00 PM.',
        timestamp: '1 hour ago',
      },
    ],
  },
  {
    id: 'qa-2',
    author: 'Samira Tasnim',
    badge: 'Traveler',
    region: 'Sunamganj · Tahirpur',
    question: 'Are houseboats available on spot at Tahirpur Ghat this Friday without advance booking?',
    timestamp: '5 hours ago',
    replies: [
      {
        id: 'rep-2',
        author: 'Kamrul Islam',
        role: 'Verified Host · Sunamganj',
        text: 'Friday weekend boats fill up by Thursday evening. In December only shallow-draft boats reach Watchtower, so reserve at least 48h ahead.',
        timestamp: '3 hours ago',
      },
    ],
  },
];

export const INITIAL_TRIP_QUOTES: TripQuoteRequest[] = [
  {
    id: 'BRH-482190',
    fullName: 'Nusrat Jahan',
    email: 'nusrat.j@dhakamedia.bd',
    phone: '+880 1711-842091',
    departureHub: 'Dhaka',
    preferredMonth: 'December 2026',
    travelers: 4,
    comfortTier: 'Boutique Heritage',
    destinations: ['Sajek Valley', 'Tanguar Haor'],
    totalBdt: 109480,
    notes: 'Prefer morning convoy slot at Baghaihat and vegetarian meals on boat.',
    status: 'Pending Dispatch',
    createdAt: 'Today · 10:15 AM',
  },
  {
    id: 'BRH-319844',
    fullName: 'Arif Chowdhury',
    email: 'arif.chowdhury@techbd.com',
    phone: '+880 1819-330214',
    departureHub: 'Chattogram',
    preferredMonth: 'January 2027',
    travelers: 6,
    comfortTier: 'Private Charter',
    destinations: ['Nafakhum & Remakri'],
    totalBdt: 112000,
    notes: 'Need registered Marma trail guide and 4x4 Chander Gari from Bandarban.',
    status: 'Itinerary Sent',
    createdAt: 'Yesterday · 4:40 PM',
  },
];

export const INITIAL_OPEN_TRAVELER_REQUESTS: OpenTravelerRequest[] = [
  {
    id: 'REQ-88412',
    userId: 'demo-traveler-sajid',
    travelerAlias: 'Sajid Mahmood (Dhaka)',
    district: 'Bandarban (Thanchi & Keokradong)',
    destinationName: 'Nafakhum & Amiakhum River Trek',
    preferredDate: '2026-12-26',
    durationDays: 3,
    groupSize: 6,
    budgetDailyBdt: 7800,
    packagePreference: 'Guide + Transport',
    meetupPoint: 'Thanchi BGB Checkpost Gate',
    notes: 'Group of 6 experienced trekkers carrying NIDs. Need a Remakri engine boat, reserved Chander Gari from Bandarban, and local Marma guide.',
    status: 'Open',
  },
  {
    id: 'REQ-88390',
    userId: 'demo-traveler-tasnim',
    travelerAlias: 'Tasnim Akter (Chattogram)',
    district: 'Rangamati & Sajek Valley',
    destinationName: 'Sajek Valley & Konglak Para Ridge',
    preferredDate: '2026-12-24',
    durationDays: 2,
    groupSize: 8,
    budgetDailyBdt: 8500,
    packagePreference: 'Guide + Transport',
    meetupPoint: 'Baghaihat Army Escort Convoy Gate',
    notes: 'Family group aiming for the 10:30 AM morning convoy. Need a licensed 4x4 Jeep slot + Lusai cottage coordination.',
    status: 'Open',
  },
  {
    id: 'REQ-88341',
    userId: 'demo-traveler-rafi',
    travelerAlias: 'Rafiul Islam (Sylhet)',
    district: 'Sunamganj & Tanguar Haor',
    destinationName: 'Tanguar Haor Watchtower & Tekerghat',
    preferredDate: '2026-12-28',
    durationDays: 2,
    groupSize: 5,
    budgetDailyBdt: 3200,
    packagePreference: 'Guide Only',
    meetupPoint: 'Tahirpur Main Boat Ghat',
    notes: 'Houseboat is already reserved; need an experienced haor guide who knows quiet birding channels and Jadukata sunrise spots.',
    status: 'Open',
  },
  {
    id: 'REQ-88295',
    userId: 'demo-traveler-nabila',
    travelerAlias: 'Nabila Chowdhury (Dhaka)',
    district: 'Khulna & Sundarbans',
    destinationName: 'Sundarbans Kotka & Harbaria Sanctuary',
    preferredDate: '2027-01-04',
    durationDays: 3,
    groupSize: 4,
    budgetDailyBdt: 10500,
    packagePreference: 'Guide + Transport',
    meetupPoint: 'Mongla Forest Checkpost Pier',
    notes: 'Need Forest Department permit liaison, quiet row-dinghy creek excursion at dawn, and wildlife naturalist guide.',
    status: 'Open',
  },
];
