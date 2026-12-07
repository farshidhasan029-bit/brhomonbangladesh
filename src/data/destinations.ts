export type RegionId =
  | 'all'
  | 'hill-tracts'
  | 'sylhet-haor'
  | 'mangrove-delta'
  | 'coastal-islands'
  | 'heritage-plains';

export type TravelPace = 'all' | 'Slow & Scenic' | 'Active Trek' | 'Cultural Immersion';

export interface ItineraryDay {
  day: number;
  title: string;
  summary: string;
  stay: string;
}

export interface SeasonWindow {
  season: string;
  months: string;
  climate: string;
  status: 'Optimal' | 'Monsoon Lush' | 'Warm Coastal';
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  nameBn: string;
  division: 'Sylhet' | 'Chattogram' | 'Khulna' | 'Barishal' | 'Rajshahi' | 'Dhaka' | 'Rangpur' | 'Mymensingh';
  district: string;
  districtBn: string;
  upazila: string;
  upazilaBn: string;
  regionId: Exclude<RegionId, 'all'>;
  regionLabel: string;
  pace: Exclude<TravelPace, 'all'>;
  coordinates: string;
  latLng: { lat: number; lng: number };
  durationDays: number;
  durationNights: number;
  priceBdt: number;
  bestWindow: string;
  liveCondition: string;
  crowdMeter: 'Low' | 'Moderate' | 'Peak Season';
  permitRules: string[];
  leaveNoTrace: string;
  transitFromDhaka: string;
  maxGroupSize: number;
  image: string | null;
  imageAlt: string;
  kicker: string;
  summary: string;
  summaryBn: string;
  highlights: string[];
  included: string[];
  itinerary: ItineraryDay[];
  seasons: SeasonWindow[];
  mapPosition: { x: number; y: number };
}

export interface RegionalZone {
  id: Exclude<RegionId, 'all'>;
  name: string;
  signature: string;
  transitModes: string;
  avgTransitHours: string;
  bestMonths: string;
  pin: { x: number; y: number };
  latLng: { lat: number; lng: number };
}

export interface FieldNote {
  id: string;
  author: string;
  origin: string;
  expedition: string;
  date: string;
  beforeNote: string;
  outcomeNote: string;
}

export const REGIONAL_ZONES: RegionalZone[] = [
  {
    id: 'sylhet-haor',
    name: 'Sylhet & Haor Basin',
    signature: 'Tea terraces, swamp forests & monsoon houseboats',
    transitModes: 'Parabat Express Train · US-Bangla Air · Highway',
    avgTransitHours: '5.5 hrs rail / 45 min flight',
    bestMonths: 'Jun–Sep (Haor) · Oct–Mar (Tea)',
    pin: { x: 248, y: 112 },
    latLng: { lat: 24.7283, lng: 91.4071 },
  },
  {
    id: 'heritage-plains',
    name: 'Varendra Heritage Plains',
    signature: '8th-century terracotta monasteries & silk guilds',
    transitModes: 'Silkcity Express · Jamuna Bridge Coach',
    avgTransitHours: '6.0 hrs rail / road',
    bestMonths: 'Nov–Feb (Cool Dry)',
    pin: { x: 112, y: 120 },
    latLng: { lat: 25.0314, lng: 88.9767 },
  },
  {
    id: 'mangrove-delta',
    name: 'Sundarbans Delta',
    signature: 'Tidal mangrove creeks & wildlife sanctuaries',
    transitModes: 'Khulna Express · Private Timber Cruiser',
    avgTransitHours: '4.5 hrs Padma Bridge express',
    bestMonths: 'Nov–Mar (Calm Tides)',
    pin: { x: 124, y: 272 },
    latLng: { lat: 22.8456, lng: 89.5403 },
  },
  {
    id: 'hill-tracts',
    name: 'Chittagong Hill Tracts',
    signature: 'Cloud ridges, bamboo villages & lake crossings',
    transitModes: 'Dhaka–Khagrachari Coach · 4x4 Chander Gari',
    avgTransitHours: '8.5 hrs overnight + 4x4',
    bestMonths: 'Sep–Mar (Cloud Sea)',
    pin: { x: 266, y: 222 },
    latLng: { lat: 23.3818, lng: 92.2938 },
  },
  {
    id: 'coastal-islands',
    name: 'Bay of Bengal Coast',
    signature: '120 km sandy shoreline, coral reefs & sea cliffs',
    transitModes: 'Cox’s Bazar Express Rail · Domestic Flight',
    avgTransitHours: '8.0 hrs rail / 55 min flight',
    bestMonths: 'Nov–Mar (Clear Horizon)',
    pin: { x: 262, y: 292 },
    latLng: { lat: 21.4272, lng: 92.0058 },
  },
];

export const DESTINATIONS: Destination[] = [
  {
    id: 'sajek-valley',
    slug: 'sajek-valley',
    name: 'Sajek Valley & Konglak Ridge',
    nameBn: 'সাজেক ভ্যালি ও কংলাক পাহাড়',
    division: 'Chattogram',
    district: 'Rangamati',
    districtBn: 'রাঙ্গামাটি',
    upazila: 'Baghaichhari',
    upazilaBn: 'বাঘাইছড়ি',
    regionId: 'hill-tracts',
    regionLabel: 'Hill Tracts',
    pace: 'Active Trek',
    coordinates: '23.3818° N, 92.2938° E',
    latLng: { lat: 23.3818, lng: 92.2938 },
    durationDays: 3,
    durationNights: 2,
    priceBdt: 9800,
    bestWindow: 'Oct – Mar',
    liveCondition: 'Cloud Sea Active · Ridge Road Clear',
    crowdMeter: 'Moderate',
    permitRules: [
      'Baghaihat Army Checkpost mandatory convoy slots: 10:30 AM & 3:00 PM only.',
      'Original NID required for Bangladeshi citizens at Dighinala & Baghaihat.',
      'Foreign nationals require Ministry of Home Affairs / DC office clearance 14 days prior.',
    ],
    leaveNoTrace: 'Carry reusable water flasks; hilltop water is pumped from valley springs.',
    transitFromDhaka: '8.5h Sleeper Coach + 2h 4x4 Jeep',
    maxGroupSize: 12,
    image: '/src/assets/images/hero_sajek_mist_1796364882378.jpg',
    imageAlt: 'Sunrise above misty mountain ridges and timber cottages in Sajek Valley, Rangamati',
    kicker: '1,800 ft Cloud Plateau',
    summary:
      'Ascend the Kasalong mountain range in escorted 4x4 convoys to timber ridges suspended above drifting morning clouds, guided by indigenous Lusai and Chakma hosts.',
    summaryBn:
      'বাঘাইহাট আর্মি এসকর্ট কনভয়ে কাসালং পর্বতমালা পেরিয়ে রুইলুই ও কংলাক পাড়ার মেঘের রাজ্যে ভ্রমণ—স্থানীয় লুসাই ও চাকমা গাইডের তত্ত্বাবধানে।',
    highlights: [
      'Dawn summit walk to Konglak Para with bamboo-brewed coffee',
      'Private sunrise timber deck overlooking Mizoram foothills',
      'Alutila natural limestone cave and Risang waterfall stopover',
    ],
    included: [
      'AC sleeper return transport from Dhaka & Khagrachari 4x4 convoy',
      '2 nights in vetted ridge-view timber eco-cottages',
      '6 traditional hill-cuisine meals (bamboo chicken & organic rice)',
      'Forest checkpost permits & licensed regional escort',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Khagrachari Ascent & Ruilui Ridge',
        summary:
          'Morning arrival in Khagrachari, breakfast at local orchard café, and 10:30 AM escorted 4x4 ascent to Ruilui Para. Sunset walk along Helipad Ridge.',
        stay: 'Timber Eco-Cottage, Ruilui Para',
      },
      {
        day: 2,
        title: 'Konglak Peak Dawn & Cloud Valley Trail',
        summary:
          '5:30 AM ridge hike to Konglak Para at 1,800 ft as valley fog clears. Afternoon visit to Hazachara Waterfall and village weaving looms.',
        stay: 'Timber Eco-Cottage, Ruilui Para',
      },
      {
        day: 3,
        title: 'Alutila Limestone Cave & Return',
        summary:
          'Morning descent through Dighinala bamboo groves, guided exploration of Alutila Cave, and evening return toward Dhaka.',
        stay: 'Overnight Return Transit',
      },
    ],
    seasons: [
      { season: 'Autumn Mist', months: 'Sep – Nov', climate: '17°C – 26°C', status: 'Optimal' },
      { season: 'Winter Clear', months: 'Dec – Feb', climate: '10°C – 22°C', status: 'Optimal' },
      { season: 'Monsoon Clouds', months: 'Jun – Aug', climate: '21°C – 28°C', status: 'Monsoon Lush' },
    ],
    mapPosition: { x: 268, y: 215 },
  },
  {
    id: 'sundarbans-reserve',
    slug: 'sundarbans-reserve',
    name: 'Sundarbans Mangrove Expedition',
    nameBn: 'সুন্দরবন ম্যানগ্রোভ অভিযান',
    division: 'Khulna',
    district: 'Khulna',
    districtBn: 'খুলনা',
    upazila: 'Mongla',
    upazilaBn: 'মোংলা',
    regionId: 'mangrove-delta',
    regionLabel: 'Mangrove & Delta',
    pace: 'Slow & Scenic',
    coordinates: '21.9497° N, 89.1833° E',
    latLng: { lat: 21.9497, lng: 89.1833 },
    durationDays: 3,
    durationNights: 2,
    priceBdt: 14500,
    bestWindow: 'Nov – Mar',
    liveCondition: 'Tides Calm · High Wildlife Visibility',
    crowdMeter: 'Low',
    permitRules: [
      'Bangladesh Forest Department entry pass mandatory for every passenger & vessel.',
      'Two armed Forest Guards must accompany all overnight sanctuary vessels.',
      'Foreign passport holders carry a separate Forest Dept. foreign revenue permit.',
    ],
    leaveNoTrace: 'Zero plastic disposal in creeks; strictly no loud generators or flashlights after dusk.',
    transitFromDhaka: '4.5h Padma Bridge Express to Khulna',
    maxGroupSize: 16,
    image: '/src/assets/images/dest_sundarbans_1796364882812.jpg',
    imageAlt: 'Traditional wooden rowboat passing through sunlit mangrove creeks in the Sundarbans',
    kicker: 'UNESCO Tidal Sanctuary',
    summary:
      'Navigate quiet blackwater mangrove creeks aboard a low-wake wooden expedition vessel with Forest Department armed rangers and veteran Khulna river pilots.',
    summaryBn:
      'বন বিভাগের সশস্ত্র গার্ড ও অভিজ্ঞ মাঝিদের সাথে শান্ত সুন্দরবনের কটকা ও জামতলার খাঁড়িতে কাঠের বোট ও নৌকায় ভ্রমণ।',
    highlights: [
      'Silent wooden dinghy excursions at dawn through Kotka & Jamtola creeks',
      'Watchtower observation over spotted deer, estuarine crocodiles, and kingfishers',
      'Jamtola untouched sea beach walk where mangrove meets the Bay of Bengal',
    ],
    included: [
      'Dhaka–Khulna AC express coach via Padma Bridge',
      '2 nights private twin-berth cabin aboard certified expedition cruiser',
      'Fresh coastal seafood & riverine meals prepared onboard',
      'Forest Department entry permits, revenue fees & armed ranger escort',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Khulna Embarkation & Harbaria Trail',
        summary:
          'Board our wooden river vessel at Jailkhana Ghat, cross the Rupsha–Pasur confluence, and take a late-afternoon boardwalk loop at Harbaria Eco-Center.',
        stay: 'Private Cabin, Expedition Cruiser',
      },
      {
        day: 2,
        title: 'Kotka Creeks, Watchtower & Jamtola Beach',
        summary:
          'Before sunrise, paddle silently by wooden rowboat into narrow mangrove canals. Trek through Kotka grasslands to the isolated Jamtola shoreline.',
        stay: 'Private Cabin, Expedition Cruiser',
      },
      {
        day: 3,
        title: 'Karamjal Sanctuary & Bagerhat Stopover',
        summary:
          'Morning visit to Karamjal estuarine crocodile station, disembark at Mongla, and optional visit to the 15th-century Sixty Dome Mosque before Dhaka return.',
        stay: 'Return Arrival Evening',
      },
    ],
    seasons: [
      { season: 'Winter Calm', months: 'Nov – Feb', climate: '14°C – 25°C', status: 'Optimal' },
      { season: 'Spring Transition', months: 'Mar – Apr', climate: '22°C – 32°C', status: 'Warm Coastal' },
      { season: 'Tidal Monsoon', months: 'Jun – Sep', climate: '26°C – 31°C', status: 'Monsoon Lush' },
    ],
    mapPosition: { x: 122, y: 274 },
  },
  {
    id: 'coxs-bazar-marine',
    slug: 'coxs-bazar-marine',
    name: 'Cox’s Bazar & Teknaf Marine Drive',
    nameBn: 'কক্সবাজার ও টেকনাফ মেরিন ড্রাইভ',
    division: 'Chattogram',
    district: 'Cox’s Bazar',
    districtBn: 'কক্সবাজার',
    upazila: 'Ramu & Teknaf',
    upazilaBn: 'রামু ও টেকনাফ',
    regionId: 'coastal-islands',
    regionLabel: 'Coastal & Islands',
    pace: 'Slow & Scenic',
    coordinates: '21.4272° N, 92.0058° E',
    latLng: { lat: 21.4272, lng: 92.0058 },
    durationDays: 4,
    durationNights: 3,
    priceBdt: 12200,
    bestWindow: 'Nov – Mar',
    liveCondition: 'Clear Horizon · Gentle Surf',
    crowdMeter: 'Peak Season',
    permitRules: [
      'Carry NID copy for Teknaf / Shah Porir Dwip BGB roadside checkpoints.',
      'No open campfires or beach ATVs permitted along turtle nesting beaches south of Inani.',
    ],
    leaveNoTrace: 'Respect sea turtle nesting zones along Pechardwip and Inani after sunset.',
    transitFromDhaka: '8h Cox’s Bazar Express Rail or 55m Flight',
    maxGroupSize: 14,
    image: '/src/assets/images/dest_coxs_bazar_1796364883110.jpg',
    imageAlt: 'Marine Drive coastal road curving beside golden sands and Bay of Bengal surf at Coxs Bazar',
    kicker: '120 km Natural Shoreline',
    summary:
      'Skip the crowded city beachfront and trace the 80 km Marine Drive flanked by forested hills and basalt coves down to Inani, Teknaf, and Moheshkhali.',
    summaryBn:
      'ভিড় এড়িয়ে হিমছড়ি, ইনানী ও পাটুয়ারটেক হয়ে মেরিন ড্রাইভ ধরে টেকনাফ এবং সাম্পানে মহেশখালী দ্বীপ ভ্রমণ।',
    highlights: [
      'Private coastal drive along Marine Drive between Himchari cliffs and Teknaf',
      'Sampan crossing to Moheshkhali Island and Adinath Hilltop Temple',
      'Sunset tide-pool walk at Patuartek black rock shoreline',
    ],
    included: [
      'Return Dhaka–Cox’s Bazar AC Express Train seats',
      '3 nights in sea-facing boutique eco-retreat along Marine Drive',
      'Daily coastal breakfast & 2 beachside grilled snapper dinners',
      'Private microbus for Marine Drive & sampan charter to Moheshkhali',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival & Marine Drive Sunset',
        summary:
          'Check into quiet coastal cottages south of Kolatoli. Late afternoon cliff walk at Himchari overlooking the sweeping Bay of Bengal.',
        stay: 'Marine Drive Eco-Retreat',
      },
      {
        day: 2,
        title: 'Inani Coral Boulders & Patuartek Drive',
        summary:
          'Early tide walk across Inani limestone boulders, coastal drive down to Teknaf Game Reserve foothills, and fresh seafood lunch near Shah Porir Dwip.',
        stay: 'Marine Drive Eco-Retreat',
      },
      {
        day: 3,
        title: 'Moheshkhali Island & Rakhine Craft',
        summary:
          'Morning wooden speedboat across the channel to Moheshkhali Island to explore salt pans, betel orchards, and Rakhine handloom weaving.',
        stay: 'Marine Drive Eco-Retreat',
      },
      {
        day: 4,
        title: 'Ramu Monasteries & Return Rail',
        summary:
          'Visit historic wooden Buddhist temples in Ramu Valley before boarding the afternoon scenic train back to Dhaka.',
        stay: 'Evening Dhaka Arrival',
      },
    ],
    seasons: [
      { season: 'Coastal Dry', months: 'Nov – Mar', climate: '18°C – 28°C', status: 'Optimal' },
      { season: 'Breezy Shoulder', months: 'Apr – May', climate: '25°C – 33°C', status: 'Warm Coastal' },
      { season: 'Dramatic Surf', months: 'Jun – Sep', climate: '26°C – 31°C', status: 'Monsoon Lush' },
    ],
    mapPosition: { x: 262, y: 294 },
  },
  {
    id: 'sreemangal-tea',
    slug: 'sreemangal-tea',
    name: 'Sreemangal Tea Estates & Lawachara',
    nameBn: 'শ্রীমঙ্গল চা বাগান ও লাউয়াছড়া',
    division: 'Sylhet',
    district: 'Moulvibazar',
    districtBn: 'মৌলভীবাজার',
    upazila: 'Sreemangal',
    upazilaBn: 'শ্রীমঙ্গল',
    regionId: 'sylhet-haor',
    regionLabel: 'Sylhet & Haor',
    pace: 'Active Trek',
    coordinates: '24.3065° N, 91.7296° E',
    latLng: { lat: 24.3065, lng: 91.7296 },
    durationDays: 2,
    durationNights: 1,
    priceBdt: 6900,
    bestWindow: 'Year-Round',
    liveCondition: 'Trails Dry · Morning Mist Active',
    crowdMeter: 'Moderate',
    permitRules: [
      'Lawachara National Park entry gate closes at 4:30 PM; Forest Dept. ticket required.',
      'Maintain 30 m silence zone when tracking Western Hoolock Gibbons.',
    ],
    leaveNoTrace: 'Do not feed macaques or step off demarcated tea-bush plucking ridges.',
    transitFromDhaka: '5h Parabat Express Scenic Rail',
    maxGroupSize: 10,
    image: '/src/assets/images/dest_sreemangal_1796364883245.jpg',
    imageAlt: 'Misty terraced green tea gardens and narrow red-earth trails at dawn in Sreemangal, Sylhet',
    kicker: 'Rainforest & Tea Capital',
    summary:
      'Walk shaded red-earth estate paths through terraced tea hills and track endangered Western Hoolock Gibbons inside Lawachara National Rainforest.',
    summaryBn:
      'ভোরের কুয়াশায় শ্রীমঙ্গলের চা বাগান, বাইক্কা বিল ও লাউয়াছড়া জাতীয় উদ্যানে উল্লুক দেখার ট্রেইল।',
    highlights: [
      'Early dawn guided trek through Lawachara rainforest canopy trails',
      'Cycling route across Finlay & Madhabpur Lake tea gardens',
      'Private tea tasting at a heritage bungalow & Khasia betel-leaf village visit',
    ],
    included: [
      'Roundtrip AC Snigdha seats on Sylhet Express rail',
      '1 night in restored tea-garden resort cottage',
      'Bicycle rental, forest guide & Baikka Beel wetland boat',
      '4 curated local meals including Khasia spice platter',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Rail Arrival, Tea Cycling & Baikka Beel',
        summary:
          'Arrive at Sreemangal station mid-morning. Cycle past misted tea ridges to Madhabpur Lake, then glide by wooden boat through Baikka Beel bird sanctuary at dusk.',
        stay: 'Tea Estate Resort Cottage',
      },
      {
        day: 2,
        title: 'Lawachara Rainforest & Khasia Punji',
        summary:
          '6:30 AM wildlife walk inside Lawachara semi-evergreen forest followed by tea tasting and afternoon train return to Dhaka.',
        stay: 'Evening Dhaka Arrival',
      },
    ],
    seasons: [
      { season: 'Cool Mist', months: 'Nov – Feb', climate: '12°C – 24°C', status: 'Optimal' },
      { season: 'Monsoon Emerald', months: 'Jun – Sep', climate: '24°C – 30°C', status: 'Monsoon Lush' },
      { season: 'Spring Flush', months: 'Mar – May', climate: '21°C – 31°C', status: 'Warm Coastal' },
    ],
    mapPosition: { x: 254, y: 142 },
  },
  {
    id: 'tanguar-haor',
    slug: 'tanguar-haor',
    name: 'Tanguar Haor Boutique Houseboat',
    nameBn: 'টাঙ্গুয়ার হাওর হাউসবোট অভিযান',
    division: 'Sylhet',
    district: 'Sunamganj',
    districtBn: 'সুনামগঞ্জ',
    upazila: 'Tahirpur',
    upazilaBn: 'তাহিরপুর',
    regionId: 'sylhet-haor',
    regionLabel: 'Sylhet & Haor',
    pace: 'Slow & Scenic',
    coordinates: '25.1502° N, 91.0845° E',
    latLng: { lat: 25.1502, lng: 91.0845 },
    durationDays: 2,
    durationNights: 1,
    priceBdt: 8400,
    bestWindow: 'Jun – Oct',
    liveCondition: 'Dry Season · Shallow Boats Recommended',
    crowdMeter: 'Low',
    permitRules: [
      'Register passenger manifest at Tahirpur Ghat police/administration desk before sailing.',
      'No loudspeakers or plastic wrappers permitted inside Ramsar wetland core zone.',
    ],
    leaveNoTrace: 'Use onboard waste bins; never discharge soap or greywater into submerged swamp forests.',
    transitFromDhaka: '6.5h Overnight Coach to Sunamganj',
    maxGroupSize: 14,
    image: '/src/assets/images/dest_tanguar_haor_1796364884788.jpg',
    imageAlt: 'Wooden houseboat illuminated by warm lanterns on tranquil Tanguar Haor with blue Meghalaya hills behind',
    kicker: 'Ramsar Freshwater Sea',
    summary:
      'Drift across a mirror-still inland sea framed by the blue cliffs of Meghalaya aboard a handcrafted timber houseboat with solar cabins and open stargazing decks.',
    summaryBn:
      'মেঘালয় পাহাড়ের পাদদেশে টাঙ্গুয়ার হাওরের স্বচ্ছ জলরাশি, নীলাদ্রি লেক ও জাদুকাটা নদীতে সোলার হাউসবোটে রাত্রিযাপন।',
    highlights: [
      'Overnight anchorage beneath the Meghalaya escarpment at Tekerghat',
      'Kayaking & swimming through submerged koroch-tree swamp forests',
      'Jadukata River sandbar & Shimul Bagan orchard crossing',
    ],
    included: [
      'Dhaka–Sunamganj AC transport & Tekerghat pier transfers',
      '1 night in private fan/solar-cooled wooden houseboat cabin',
      'Fresh haor fish, duck curry & freshly brewed deck tea',
      'Lifejackets, onboard kayak & local boat crew',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Watchtower Cruise & Tekerghat Dusk',
        summary:
          'Embark from Tahirpur Ghat at 9:30 AM. Cruise past submerged hijal groves, kayak around the Watchtower wetland, and anchor beside Niladri Lake at sunset.',
        stay: 'Boutique Timber Houseboat',
      },
      {
        day: 2,
        title: 'Jadukata River & Barikka Tila',
        summary:
          'Wake to emerald mountain reflections, explore the turquoise Jadukata River bend and Barikka Tila cliffside before afternoon return to Sunamganj.',
        stay: 'Return Transit to Dhaka',
      },
    ],
    seasons: [
      { season: 'Full Water Sea', months: 'Jun – Sep', climate: '25°C – 31°C', status: 'Optimal' },
      { season: 'Clear Autumn', months: 'Oct – Nov', climate: '20°C – 28°C', status: 'Optimal' },
      { season: 'Migratory Winter', months: 'Dec – Feb', climate: '13°C – 23°C', status: 'Monsoon Lush' },
    ],
    mapPosition: { x: 222, y: 95 },
  },
  {
    id: 'paharpur-varendra',
    slug: 'paharpur-varendra',
    name: 'Paharpur & Varendra Heritage Trail',
    nameBn: 'পাহাড়পুর ও বরেন্দ্র ঐতিহ্য ভ্রমণ',
    division: 'Rajshahi',
    district: 'Naogaon',
    districtBn: 'নওগাঁ',
    upazila: 'Badalgachhi',
    upazilaBn: 'বদলগাছী',
    regionId: 'heritage-plains',
    regionLabel: 'Heritage Plains',
    pace: 'Cultural Immersion',
    coordinates: '25.0314° N, 88.9767° E',
    latLng: { lat: 25.0314, lng: 88.9767 },
    durationDays: 2,
    durationNights: 1,
    priceBdt: 7500,
    bestWindow: 'Nov – Feb',
    liveCondition: 'Cool Dry · All Monuments Open',
    crowdMeter: 'Low',
    permitRules: [
      'Department of Archaeology ticket required (৳30 local / ৳500 foreign visitors).',
      'Drones and tripods inside Somapura stupa courtyard require prior archaeological clearance.',
    ],
    leaveNoTrace: 'Never climb fragile 8th-century terracotta plaque walls at Somapura Mahavihara.',
    transitFromDhaka: '6h Silkcity Express Rail to Rajshahi',
    maxGroupSize: 12,
    image: '/src/assets/images/dest_paharpur_heritage_1796364884442.jpg',
    imageAlt: 'Ancient red-brick terracotta Somapura Mahavihara monastery ruins at Paharpur in late afternoon light',
    kicker: '8th-Century Pala Dynasty',
    summary:
      'Trace 1,200 years of Bengal architectural mastery from the UNESCO Somapura Mahavihara terracotta stupa to Puthia’s carved temple complex and Padma riverside silk looms.',
    summaryBn:
      'ইউনেস্কো বিশ্ব ঐতিহ্য সোমপুর মহাবিহার, পুঠিয়া রাজবাড়ি ও রাজশাহীর ঐতিহ্যবাহী রেশমপল্লী পরিদর্শন।',
    highlights: [
      'Private archaeologist-led walk across 177 monastic cells at Paharpur',
      'Puthia Rajbari terracotta temple square at golden hour',
      'Rajshahi silk weaving workshop & Padma River sunset boat',
    ],
    included: [
      'Return AC rail tickets via Jamuna Bridge to Rajshahi',
      '1 night in heritage courtyard guesthouse',
      'Dedicated archaeological docent & private AC transport',
      'All monument entry passes & regional Varendra cuisine',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Puthia Temple Square & Padma Silk Looms',
        summary:
          'Mid-day arrival in Rajshahi, visit the Gobinda & Shiva temples of Puthia Rajbari, and witness hand-spun mulberry silk weaving before dusk on the Padma.',
        stay: 'Rajshahi Courtyard Guesthouse',
      },
      {
        day: 2,
        title: 'Somapura Mahavihara & Kusumba Mosque',
        summary:
          'Morning exploration of Paharpur’s 8th-century cruciform stupa and terracotta plaques, followed by the black-basalt Kusumba Mosque before evening rail return.',
        stay: 'Evening Dhaka Arrival',
      },
    ],
    seasons: [
      { season: 'Cool Heritage', months: 'Nov – Feb', climate: '12°C – 24°C', status: 'Optimal' },
      { season: 'Mango Harvest', months: 'May – Jun', climate: '27°C – 35°C', status: 'Warm Coastal' },
      { season: 'Post-Monsoon', months: 'Sep – Oct', climate: '23°C – 31°C', status: 'Monsoon Lush' },
    ],
    mapPosition: { x: 108, y: 122 },
  },
  {
    id: 'nafakhum-remakri',
    slug: 'nafakhum-remakri',
    name: 'Nafakhum & Remakri River Expedition',
    nameBn: 'নাফাখুম ও রেমাক্রি জলপ্রপাত অভিযান',
    division: 'Chattogram',
    district: 'Bandarban',
    districtBn: 'বান্দরবান',
    upazila: 'Thanchi',
    upazilaBn: 'থানচি',
    regionId: 'hill-tracts',
    regionLabel: 'Hill Tracts',
    pace: 'Active Trek',
    coordinates: '21.7204° N, 92.5338° E',
    latLng: { lat: 21.7204, lng: 92.5338 },
    durationDays: 4,
    durationNights: 3,
    priceBdt: 11800,
    bestWindow: 'Sep – Jan',
    liveCondition: 'Water Flow Moderate · Trail Dry',
    crowdMeter: 'Low',
    permitRules: [
      'Mandatory registration at Thanchi BGB / Army Camp & Police Station with NID.',
      'Local registered Thanchi guide is compulsory for every group beyond Remakri.',
      'Foreign travelers require advance Bandarban DC & Home Ministry clearance.',
    ],
    leaveNoTrace: 'Zero soap/shampoo in Sangu & Remakri streams; pack out all snack wrappers.',
    transitFromDhaka: '8.5h Bus + 4h 4x4 Jeep + 2.5h Trawler',
    maxGroupSize: 10,
    image: '/src/assets/images/nafakhum_waterfall_1796371566266.jpg',
    imageAlt: 'Nafakhum waterfall rushing over river boulders in the lush green Sangu river canyon of Thanchi Bandarban',
    kicker: 'Sangu River Canyon · Thanchi',
    summary:
      'Ride a wooden engine trawler up the boulder-strewn Sangu River past Raja Pathor to Remakri, then trek through Marma hamlets to the thundering cascade of Nafakhum.',
    summaryBn:
      'থানচি থেকে ইঞ্জিন নৌকায় সাঙ্গু নদী ও রাজা পাথর পেরিয়ে রেমাক্রি, এবং হেঁটে বাংলার নায়াগ্রা নাফাখুমে অভিযান।',
    highlights: [
      'Sangu River engine trawler navigation past Boro Pathor & Tindu rapids',
      '2.5-hour river canyon trek from Remakri Para to Nafakhum cascade',
      'Authentic Marma homestay hospitality & Chimbuk–Nilgiri ridge crossing',
    ],
    included: [
      'Dhaka–Bandarban AC/Non-AC transport & Thanchi 4x4 Chander Gari',
      'Thanchi–Remakri roundtrip engine trawler & certified Marma guide',
      '2 nights in Remakri riverfront indigenous homestay + all local meals',
      'Thanchi BGB & Police checkpost permit coordination',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Bandarban to Thanchi Ridge & Sangu Trawler',
        summary:
          'Morning 4x4 drive across Chimbuk and Nilgiri ridges to Thanchi Bazar, complete BGB checkpost clearance, and cruise upriver to Remakri.',
        stay: 'Marma Homestay, Remakri Para',
      },
      {
        day: 2,
        title: 'Nafakhum Falls Trek & Canyon Swim',
        summary:
          'Early trek along the crystal Remakri stream to Nafakhum waterfall. Afternoon swim in natural rock pools and return to Remakri before dusk.',
        stay: 'Marma Homestay, Remakri Para',
      },
      {
        day: 3,
        title: 'Tindu Rapids Return & Bandarban',
        summary:
          'Morning boat descent past Tindu & Boro Pathor, afternoon Chander Gari return to Bandarban town for overnight coach to Dhaka.',
        stay: 'Overnight Return Transit',
      },
    ],
    seasons: [
      { season: 'Post-Monsoon Roar', months: 'Sep – Nov', climate: '18°C – 27°C', status: 'Optimal' },
      { season: 'Crystal Winter', months: 'Dec – Feb', climate: '11°C – 23°C', status: 'Optimal' },
      { season: 'Monsoon Flash Flood', months: 'Jun – Aug', climate: '24°C – 30°C', status: 'Monsoon Lush' },
    ],
    mapPosition: { x: 274, y: 248 },
  },
  {
    id: 'saint-martins',
    slug: 'saint-martins',
    name: 'Saint Martin’s Coral Island & Chera Dwip',
    nameBn: 'সেন্ট মার্টিন প্রবাল দ্বীপ ও ছেঁড়া দ্বীপ',
    division: 'Chattogram',
    district: 'Cox’s Bazar',
    districtBn: 'কক্সবাজার',
    upazila: 'Teknaf',
    upazilaBn: 'টেকনাফ',
    regionId: 'coastal-islands',
    regionLabel: 'Coastal & Islands',
    pace: 'Slow & Scenic',
    coordinates: '20.6237° N, 92.3234° E',
    latLng: { lat: 20.6237, lng: 92.3234 },
    durationDays: 3,
    durationNights: 2,
    priceBdt: 11400,
    bestWindow: 'Nov – Mar',
    liveCondition: 'Sea Calm · Polythene Ban Enforced',
    crowdMeter: 'Moderate',
    permitRules: [
      'Online Travel Pass registration & daily tourist cap enforced by Dept. of Environment.',
      'Strict ban on single-use polythene bags, plastic bottles, and loud beachfront music.',
      'Overnight stays prohibited inside Chera Dwip ecological critical zone.',
    ],
    leaveNoTrace: 'Zero coral collection or purchase; carry a cloth bag and stainless bottle.',
    transitFromDhaka: '10h Bus/Rail + 2.5h Bay Cruiser',
    maxGroupSize: 14,
    image: '/src/assets/images/saint_martins_coral_1796371566149.jpg',
    imageAlt: 'Saint Martin coral island beach with crystal turquoise Bay of Bengal water, white coral sand, and swaying green coconut palms',
    kicker: 'Only Coral Island of Bangladesh',
    summary:
      'Sail across the Naf River estuary to Bangladesh’s southernmost coral reef island for low-tide walks to Chera Dwip, starlit west-beach skies, and plastic-free cycling.',
    summaryBn:
      'টেকনাফ থেকে জাহাজে বাংলাদেশের একমাত্র প্রবাল দ্বীপ সেন্ট মার্টিন ও ছেঁড়া দ্বীপে পরিবেশবান্ধব ভ্রমণ।',
    highlights: [
      'Roundtrip Bay Cruiser crossing from Teknaf or Cox’s Bazar pier',
      'Low-tide coastal trail to Chera Dwip’s living coral tide pools',
      'West Beach sunset stargazing & fresh coconut grove cycling',
    ],
    included: [
      'Dhaka–Teknaf/Cox’s Bazar AC transport + roundtrip sea cruiser tickets',
      '2 nights in west-shoreline eco-cottage (solar + backup power)',
      'Dept. of Environment visitor pass registration & local island guide',
      'Coastal breakfasts & grilled coral fish dinners',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Cruiser Crossing & West Beach Sunset',
        summary:
          'Board the 9:30 AM sea vessel to Saint Martin’s jetty, check into quiet West Beach cottages, and watch twilight over the Bay of Bengal.',
        stay: 'West Beach Eco-Cottage',
      },
      {
        day: 2,
        title: 'Chera Dwip Tide Walk & Reef Conservation',
        summary:
          'Morning non-motorized walk or wooden boat to Chera Dwip during low tide, followed by island bicycle loop and sunset seafood grill.',
        stay: 'West Beach Eco-Cottage',
      },
      {
        day: 3,
        title: 'Dawn Shoreline & Return Crossing',
        summary:
          'Sunrise beach walk and afternoon cruiser back to Teknaf for evening coach to Dhaka.',
        stay: 'Overnight Return Transit',
      },
    ],
    seasons: [
      { season: 'Calm Blue Sea', months: 'Nov – Feb', climate: '19°C – 28°C', status: 'Optimal' },
      { season: 'Late Dry Window', months: 'Mar', climate: '23°C – 31°C', status: 'Warm Coastal' },
      { season: 'Closed Rough Sea', months: 'May – Oct', climate: '26°C – 32°C', status: 'Monsoon Lush' },
    ],
    mapPosition: { x: 268, y: 318 },
  },
  {
    id: 'kuakata-barishal',
    slug: 'kuakata-barishal',
    name: 'Kuakata Sea Beach & Fatrar Char Mangrove',
    nameBn: 'কুয়াকাটা সমুদ্র সৈকত ও ফাতরার চর ম্যানগ্রোভ',
    division: 'Barishal',
    district: 'Patuakhali',
    districtBn: 'পটুয়াখালী',
    upazila: 'Kalapara',
    upazilaBn: 'কলাপাড়া',
    regionId: 'coastal-islands',
    regionLabel: 'Coastal & Islands',
    pace: 'Slow & Scenic',
    coordinates: '21.8165° N, 90.1194° E',
    latLng: { lat: 21.8165, lng: 90.1194 },
    durationDays: 3,
    durationNights: 2,
    priceBdt: 7800,
    bestWindow: 'Nov – Mar',
    liveCondition: 'Padma Bridge Expressway Smooth · Fatrar Char Tides Normal',
    crowdMeter: 'Moderate',
    permitRules: [
      'Forest Department boat landing pass required at Fatrar Char mangrove reserve (৳50/guest).',
      'Register trawler manifest at Kuakata Zero Point coast guard desk before crossing to Sonar Char.',
      'Rakhaine Para cultural market visits respectful of local monastery quiet hours.',
    ],
    leaveNoTrace: 'Keep red crab habitats undisturbed along Gangamati shoreline; carry reusable cups.',
    transitFromDhaka: '6h Padma Bridge Coach · or Overnight Sadarghat Launch',
    maxGroupSize: 16,
    image: '/src/assets/images/kuakata_beach_1796371567371.jpg',
    imageAlt: 'Kuakata Sea Beach at sunset with glowing golden waves on wet sand and colorful fishing boats',
    kicker: 'Daughter of the Sea · Barishal Coastal Belt',
    summary:
      'Witness uninterrupted Bay of Bengal sunrise and sunset from one shoreline, cross to Fatrar Char’s western Sundarbans mangrove pocket by trawler, and visit Rakhaine weaving villages.',
    summaryBn:
      'একই সৈকত থেকে সূর্যোদয় ও সূর্যাস্ত, ফাতরার চর ম্যানগ্রোভ ও রাখাইন পল্লী ভ্রমণ।',
    highlights: [
      'Sunrise over Gangamati Reserve & sunset from Kuakata Zero Point',
      'Engine trawler crossing to Fatrar Char coastal mangrove forest',
      '200-year-old Misripara Buddhist temple & Rakhaine handloom crafts',
    ],
    included: [
      'Dhaka–Kuakata AC coach via Padma Bridge or Barishal overnight launch cabin',
      '2 nights in solar-backed Kuakata beachfront resort',
      'Fatrar Char Forest Dept. permit & chartered wooden trawler',
      'Coastal breakfasts, Barishal hilsa platter & Rakhaine cultural walk',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Padma Crossing & Sunset Shoreline',
        summary:
          'Arrive via Padma Bridge expressway or morning Barishal launch transfer, check in, and watch sunset along Zero Point.',
        stay: 'Kuakata Coastal Eco-Resort',
      },
      {
        day: 2,
        title: 'Gangamati Dawn & Fatrar Char Mangrove',
        summary:
          'Early coastal jeep ride to Gangamati crab beach, followed by morning trawler voyage into Fatrar Char mangrove creeks.',
        stay: 'Kuakata Coastal Eco-Resort',
      },
      {
        day: 3,
        title: 'Misripara & Rakhaine Market Return',
        summary:
          'Visit Misripara Seema Buddhist Vihara and Rakhaine weaving guild before afternoon departure for Dhaka.',
        stay: 'Afternoon Express Return',
      },
    ],
    seasons: [
      { season: 'Winter Calm Sea', months: 'Nov – Feb', climate: '15°C – 26°C', status: 'Optimal' },
      { season: 'Spring Breeze', months: 'Mar – Apr', climate: '22°C – 32°C', status: 'Warm Coastal' },
      { season: 'Monsoon Swell', months: 'Jun – Sep', climate: '26°C – 31°C', status: 'Monsoon Lush' },
    ],
    mapPosition: { x: 162, y: 288 },
  },
  {
    id: 'panam-nagar',
    slug: 'panam-nagar',
    name: 'Panam Nagar & Sonargaon Heritage',
    nameBn: 'পানাম নগর ও সোনারগাঁও ঐতিহ্য',
    division: 'Dhaka',
    district: 'Narayanganj',
    districtBn: 'নারায়ণগঞ্জ',
    upazila: 'Sonargaon',
    upazilaBn: 'সোনারগাঁও',
    regionId: 'heritage-plains',
    regionLabel: 'Central Heritage',
    pace: 'Cultural Immersion',
    coordinates: '23.6558° N, 90.6053° E',
    latLng: { lat: 23.6558, lng: 90.6053 },
    durationDays: 1,
    durationNights: 0,
    priceBdt: 2400,
    bestWindow: 'Year-round',
    liveCondition: 'Archaeological Walk Open · Muslin Guilds Active',
    crowdMeter: 'Moderate',
    permitRules: ['Department of Archaeology entry ticket required at Panam City gate.'],
    leaveNoTrace: 'Preserve antique brick surfaces; no graffiti or resting on 19th-century balconies.',
    transitFromDhaka: '1.5h Highway Express Coach from Gulistan',
    maxGroupSize: 15,
    image: '/src/assets/images/panam_nagar_heritage_1796659428132.jpg',
    imageAlt: 'Colonial merchant mansions and terracotta brick colonnades in historic Panam Nagar, Sonargaon',
    kicker: '15th-Century Golden Bengal Capital',
    summary:
      'Walk the historic brick merchant avenues of Panam City, explore the Zainul Abedin Folk Art Museum in Sonargaon, and witness traditional Jamdani muslin master weavers along the Meghna river.',
    summaryBn:
      'প্রাচীন বাংলার রাজধানী সোনারগাঁওয়ের পানাম নগরের লাল ইটের প্রাসাদ, লোক ও কারুশিল্প জাদুঘর এবং জামদানি পল্লী পরিদর্শন।',
    highlights: [
      'Preserved 19th-century colonial & neoclassical merchant mansions',
      'Sonargaon royal palace and wooden barge heritage collection',
      'Master Jamdani handloom weaving studio along the river',
    ],
    included: [
      'AC private transport from Dhaka hub',
      'Museum & archaeological monument entry passes',
      'Traditional Meghna river hilsa lunch and afternoon sweets',
      'Certified heritage architectural docent',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Panam City Walk & Jamdani Weavers',
        summary:
          'Morning departure from Dhaka, walking tour of Panam Nagar, traditional lunch, and afternoon visit to Sonargaon Folk Art Museum & Jamdani village.',
        stay: 'Evening Return to Dhaka',
      },
    ],
    seasons: [
      { season: 'Winter Clear', months: 'Nov – Feb', climate: '16°C – 26°C', status: 'Optimal' },
      { season: 'Spring Cultural', months: 'Mar – May', climate: '24°C – 34°C', status: 'Optimal' },
      { season: 'Monsoon Green', months: 'Jun – Aug', climate: '25°C – 32°C', status: 'Monsoon Lush' },
    ],
    mapPosition: { x: 195, y: 195 },
  },
  {
    id: 'kantajew-temple',
    slug: 'kantajew-temple',
    name: 'Kantajew Terracotta Temple & Ramsagar',
    nameBn: 'কান্তজীউ টেরাকোটা মন্দির ও রামসাগর',
    division: 'Rangpur',
    district: 'Dinajpur',
    districtBn: 'দিনাজপুর',
    upazila: 'Kaharole',
    upazilaBn: 'কাহারোল',
    regionId: 'heritage-plains',
    regionLabel: 'Northern Plains',
    pace: 'Cultural Immersion',
    coordinates: '25.7892° N, 88.6631° E',
    latLng: { lat: 25.7892, lng: 88.6631 },
    durationDays: 2,
    durationNights: 1,
    priceBdt: 6800,
    bestWindow: 'Oct – Mar',
    liveCondition: 'Restoration Complete · Clear Riverbanks',
    crowdMeter: 'Low',
    permitRules: ['Standard archaeological visitor token available at entrance.'],
    leaveNoTrace: 'Respect sacred temple grounds and pristine lakeside sanctuary birding rules.',
    transitFromDhaka: '7.5h Ekota Express Train to Dinajpur',
    maxGroupSize: 12,
    image: '/src/assets/images/kantajew_terracotta_temple_1796659427872.jpg',
    imageAlt: 'Ornate 18th-century terracotta relief panels of Kantajew Navaratna Temple in Dinajpur',
    kicker: '18th-Century Terracotta Masterpiece',
    summary:
      'Marvel at thousands of intricate terracotta plaques portraying ancient Bengal epics at Kantajew Temple, and cycle through the royal sal forests of Ramsagar National Park.',
    summaryBn:
      'অষ্টাদশ শতাব্দীর পোড়ামাটির অলংকরণে সমৃদ্ধ কান্তজীউ মন্দির এবং রামসাগর দিঘির শান্ত প্রাকৃতিক পরিবেশ অন্বেষণ।',
    highlights: [
      'Unbroken terracotta relief panels depicting Ramayana & Mahabharata folklore',
      'Sunset bicycle tour around the vast historical Ramsagar Lake',
      'Dinajpur aromatic Kataribhog rice & seasonal lychee orchards',
    ],
    included: [
      'Ekota Express AC train transit and regional transport',
      '1 night at heritage bungalow retreat',
      '4 traditional northern banquets with seasonal farm produce',
      'Archaeological specialist guide',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Kantajew Temple & Dheepa River',
        summary:
          'Morning arrival via train, guided walking exploration of the terracotta reliefs, and sunset tea beside the Dheepa river.',
        stay: 'Heritage Bungalow, Dinajpur',
      },
      {
        day: 2,
        title: 'Ramsagar National Lake & Return',
        summary:
          'Dawn birdwatching around Ramsagar lake, visiting local terracotta artisans, and evening return train to Dhaka.',
        stay: 'Overnight Return Transit',
      },
    ],
    seasons: [
      { season: 'Autumn Harvest', months: 'Sep – Nov', climate: '18°C – 28°C', status: 'Optimal' },
      { season: 'Winter Crisp', months: 'Dec – Feb', climate: '9°C – 22°C', status: 'Optimal' },
      { season: 'Monsoon Lotus', months: 'Jun – Aug', climate: '24°C – 31°C', status: 'Monsoon Lush' },
    ],
    mapPosition: { x: 125, y: 70 },
  },
  {
    id: 'birishiri-susang',
    slug: 'birishiri-susang',
    name: 'Birishiri Ceramic Lake & Garo Hills',
    nameBn: 'বিরিশিরি চিনামাটির হ্রদ ও গারো পাহাড়',
    division: 'Mymensingh',
    district: 'Netrokona',
    districtBn: 'নেত্রকোণা',
    upazila: 'Durgapur',
    upazilaBn: 'দুর্গাপুর',
    regionId: 'heritage-plains',
    regionLabel: 'Garo Foothills',
    pace: 'Active Trek',
    coordinates: '25.1234° N, 90.6872° E',
    latLng: { lat: 25.1234, lng: 90.6872 },
    durationDays: 2,
    durationNights: 1,
    priceBdt: 7500,
    bestWindow: 'Oct – Apr',
    liveCondition: 'Turquoise Ceramic Waters Clear · Trail Accessible',
    crowdMeter: 'Low',
    permitRules: ['Check-in at Durgapur Thana prior to crossing to border foothill trails.'],
    leaveNoTrace: 'Keep ceramic lake embankments pristine; zero plastic or glass in quarry lakes.',
    transitFromDhaka: '5.5h Coach + Local Tuk-Tuk / Boat',
    maxGroupSize: 14,
    image: '/src/assets/images/birishiri_ceramic_lake_1796659429068.jpg',
    imageAlt: 'Turquoise blue waters of the Birishiri ceramic clay lake surrounded by white clay cliffs in Durgapur',
    kicker: 'Turquoise Waters of the Shomeshwari',
    summary:
      'Cross the crystal-clear Shomeshwari river on wooden boats to witness the vivid turquoise waters of the Birishiri ceramic lake, surrounded by rolling hills of the indigenous Garo and Hajong communities.',
    summaryBn:
      'সোমেশ্বরী নদী পেরিয়ে বিরিশিরির নীল চিনামাটির হ্রদ ও গারো-হাজং সংস্কৃতির সমৃদ্ধ ইতিহাস অন্বেষণ।',
    highlights: [
      'Turquoise blue ceramic clay lake and white kaolin cliff panorama',
      'Wooden rowboat crossing on the transparent gravel bed of Shomeshwari river',
      'Birishiri Tribal Cultural Academy and indigenous weaving crafts',
    ],
    included: [
      'Express transport from Dhaka to Durgapur and local rickshaw vans',
      '1 night in eco-resort overlooking the Shomeshwari valley',
      'All authentic regional meals including bamboo shoots and hill herbs',
      'Local Garo community guide and river escort',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Shomeshwari River Crossing & Ceramic Cliffs',
        summary:
          'Morning boat crossing over Shomeshwari river, trek to the white clay cliffs and turquoise lake, and evening cultural story exchange.',
        stay: 'Eco-Resort, Susang Durgapur',
      },
      {
        day: 2,
        title: 'Ranikhong Mission & Garo Weaving Return',
        summary:
          'Hike to historic Ranikhong church on the Meghalaya hill border, visit Hajong weaving looms, and afternoon return to Dhaka.',
        stay: 'Evening Return to Dhaka',
      },
    ],
    seasons: [
      { season: 'Winter Crystal River', months: 'Nov – Feb', climate: '12°C – 24°C', status: 'Optimal' },
      { season: 'Autumn Breezes', months: 'Sep – Oct', climate: '19°C – 28°C', status: 'Optimal' },
      { season: 'Monsoon Torrent', months: 'Jun – Aug', climate: '23°C – 29°C', status: 'Monsoon Lush' },
    ],
    mapPosition: { x: 198, y: 98 },
  },
];

export const OPERATING_STANDARDS = [
  {
    index: '01.',
    title: 'Licensed Local Guides & River Captains',
    detail:
      'Every expedition pairs you with certified regional boatmen, hill guides, or heritage docents born in the district you are exploring—ensuring safe navigation and direct community income.',
  },
  {
    index: '02.',
    title: 'Transparent BDT Pricing Without Hidden Fees',
    detail:
      'Forest permits, 4x4 hill convoys, boat fuel, and eco-cottage stays are itemized upfront in Bangladeshi Taka. No surprise jetty tolls or mid-trip surcharges.',
  },
  {
    index: '03.',
    title: 'Small-Group Footprint & Community Stays',
    detail:
      'We cap departures at 10–16 guests to keep wooden creeks silent, ridge trails uncrowded, and local host kitchens thriving.',
  },
  {
    index: '04.',
    title: 'Real-Time Monsoon & Tide Contingency',
    detail:
      'Coastal, haor, and hill departures include dynamic weather routing—shifting between creek schedules or rail corridors if cyclone or flood advisories arise.',
  },
];

export const FIELD_NOTES: FieldNote[] = [
  {
    id: 'note-1',
    author: 'Tanvir Mahmud',
    origin: 'Dhaka · Software Architect',
    expedition: 'Sundarbans Mangrove Expedition',
    date: 'January 2026',
    beforeNote:
      'Previous group tours I joined packed 50 passengers onto loud diesel launches that scared off wildlife.',
    outcomeNote:
      'With BhromonBangladesh’s 14-guest timber boat, we paddled into Kotka Creek at 6:00 AM in total silence and spotted spotted deer and an estuarine crocodile within two hours.',
  },
  {
    id: 'note-2',
    author: 'Nusrat Jahan Chowdhury',
    origin: 'Chattogram · Urban Planner',
    expedition: 'Tanguar Haor Boutique Houseboat',
    date: 'August 2025',
    beforeNote:
      'Organizing safe houseboat sanitation and reliable Meghalaya-side anchorage used to take weeks of phone calls.',
    outcomeNote:
      'Everything from the Tekerghat pier pickup to solar cabin cooling and fresh haor meals ran on exact schedule—we didn’t touch our wallets once onboard.',
  },
  {
    id: 'note-3',
    author: 'Daniel & Clara Hofstetter',
    origin: 'Zurich · Documentary Photographers',
    expedition: 'Paharpur & Sreemangal Custom Route',
    date: 'December 2025',
    beforeNote:
      'Navigating cross-country rail tickets and archaeological permits as foreign visitors felt daunting.',
    outcomeNote:
      'BhromonBangladesh linked our Rajshahi heritage circuit straight into Sreemangal’s dawn tea trails with zero transit friction and an extraordinary local docent.',
  },
];
