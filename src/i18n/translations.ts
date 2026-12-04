export type Lang = 'en' | 'bn';

export interface TranslationBundle {
  nav: {
    travelerDash: string;
    guideDash: string;
    adminDash: string;
    planTrip: string;
  };
  toolbar: {
    portalLabel: string;
    roles: {
      traveler: string;
      guide: string;
      admin: string;
    };
    offlineVault: string;
    installApp: string;
    offlineBadge: string;
  };
  hero: {
    kicker: string;
    headline: string;
    subhead: string;
    primaryCta: string;
    secondaryCta: string;
  };
  discovery: {
    kicker: string;
    title: string;
    divisionLabel: string;
    districtLabel: string;
    upazilaLabel: string;
    allDivisions: string;
    allDistricts: string;
    allUpazilas: string;
    permitsTitle: string;
    conditionLabel: string;
    crowdLabel: string;
    lntLabel: string;
  };
  transit: {
    kicker: string;
    title: string;
    subtitle: string;
    originLabel: string;
    destLabel: string;
    officialLinks: string;
  };
  stays: {
    kicker: string;
    title: string;
    filters: {
      generator: string;
      hotWater: string;
      coupleFamily: string;
      localKitchen: string;
    };
    bookAdvance: string;
  };
  guides: {
    kicker: string;
    title: string;
    guideOnly: string;
    guideWithTransport: string;
    chatBook: string;
  };
  safety: {
    kicker: string;
    title: string;
    sosTitle: string;
    weatherTitle: string;
    qaTitle: string;
    postPlaceholder: string;
    postButton: string;
  };
}

export const TRANSLATIONS: Record<Lang, TranslationBundle> = {
  en: {
    nav: {
      travelerDash: 'Traveler Dashboard',
      guideDash: 'Tour Guide Dashboard',
      adminDash: 'Admin Operations',
      planTrip: 'Offline Pass',
    },
    toolbar: {
      portalLabel: 'Active Workspace:',
      roles: {
        traveler: 'Traveler',
        guide: 'Tour Guide',
        admin: 'Admin',
      },
      offlineVault: 'Offline Vault',
      installApp: 'Install App',
      offlineBadge: 'Offline Mode — Cached Pass Ready',
    },
    hero: {
      kicker: 'Bangladesh Curated Travel · Verified Permits, Transit & Stays',
      headline:
        'Navigate Bangladesh from misty hill checkpoints to quiet mangrove creeks.',
      subhead:
        'Division-to-upazila route discovery, multi-modal bus/rail/trawler schedules, vetted cottages & houseboats with bKash/Nagad booking, verified local guides, and offline SOS passes.',
      primaryCta: 'Explore Destinations',
      secondaryCta: 'Multi-Modal Transit',
    },
    discovery: {
      kicker: 'Context-Aware Discovery · Division → District → Upazila',
      title: 'Verified spots with live trail conditions, permits & crowd levels',
      divisionLabel: 'Division',
      districtLabel: 'District',
      upazilaLabel: 'Upazila',
      allDivisions: 'All Divisions',
      allDistricts: 'All Districts',
      allUpazilas: 'All Upazilas',
      permitsTitle: 'Permits & Checkpoint Rules',
      conditionLabel: 'Live Status',
      crowdLabel: 'Crowd Meter',
      lntLabel: 'Eco & Leave No Trace',
    },
    transit: {
      kicker: 'Multi-Modal Route & Transit Planner',
      title: 'Step-by-step bus, rail, launch, Chander Gari & trawler breakdown',
      subtitle:
        'Standardized local fare cards and official booking corridors so you never get overcharged between hubs.',
      originLabel: 'Departure Hub',
      destLabel: 'Target Spot',
      officialLinks: 'Official Schedule & Ticket Portals',
    },
    stays: {
      kicker: 'Curated Stays, Homestays & Houseboats',
      title: 'Filter by 24-hr generator backup, hot water, family policy & local kitchen',
      filters: {
        generator: '24h Generator / Solar',
        hotWater: 'Hot Water / Geyser',
        coupleFamily: 'Couple & Family Safe',
        localKitchen: 'Indigenous / Local Meals',
      },
      bookAdvance: 'Confirm with bKash / Nagad',
    },
    guides: {
      kicker: 'Verified Tour Guide Marketplace',
      title: 'NID & Tourist Police cleared local and indigenous trail guides',
      guideOnly: 'Guide Only / Day',
      guideWithTransport: 'Guide + 4x4 / Boat',
      chatBook: 'Message & Book',
    },
    safety: {
      kicker: 'Community Intelligence & Emergency Safety (SOS)',
      title: 'Live road conditions, BMD weather alerts & one-tap emergency helplines',
      sosTitle: 'One-Tap Emergency & Local Authority Directory',
      weatherTitle: 'BMD Weather & Regional Hazard Advisories',
      qaTitle: 'Real-Time Local & Traveler Q&A Feed',
      postPlaceholder:
        'Ask locals about road openings, boat availability, or waterfall flow (e.g., Is Thanchi–Alikadam open today?)...',
      postButton: 'Post Question',
    },
  },
  bn: {
    nav: {
      travelerDash: 'ভ্রমণকারী ড্যাশবোর্ড',
      guideDash: 'গাইড ড্যাশবোর্ড',
      adminDash: 'অ্যাডমিন প্যানেল',
      planTrip: 'অফলাইন পাস',
    },
    toolbar: {
      portalLabel: 'সক্রিয় ড্যাশবোর্ড:',
      roles: {
        traveler: 'ভ্রমণকারী',
        guide: 'ট্যুর গাইড',
        admin: 'অ্যাডমিন',
      },
      offlineVault: 'অফলাইন পাস',
      installApp: 'অ্যাপ ইনস্টল',
      offlineBadge: 'অফলাইন মোড — সংরক্ষিত তথ্য সচল',
    },
    hero: {
      kicker: 'ভ্রমণবিডি · যাচাইকৃত রুট, অনুমতি ও ইকো-রিসোর্ট',
      headline:
        'পাহাড়ি চেকপোস্ট থেকে সুন্দরবনের খাঁড়ি—নির্ভরযোগ্য তথ্যে ঘুরুন বাংলাদেশ।',
      subhead:
        'বিভাগ থেকে উপজেলাভিত্তিক গন্তব্য, বাস-ট্রেন-লঞ্চ-চান্দের গাড়ি-ট্রলারের ধাপভিত্তিক ভাড়া, বিকাশ/নগদ বুকিংয়ে রিসোর্ট ও হাউসবোট, যাচাইকৃত গাইড এবং অফলাইন এসওএস পাস।',
      primaryCta: 'গন্তব্য দেখুন',
      secondaryCta: 'মাল্টি-মোডাল রুট',
    },
    discovery: {
      kicker: 'বিভাগ → জেলা → উপজেলা ভিত্তিক যাচাইকৃত তথ্য',
      title: 'লাইভ রাস্তা ও পানির অবস্থা, অনুমতি ও ভিড়ের তথ্যসহ গন্তব্য',
      divisionLabel: 'বিভাগ',
      districtLabel: 'জেলা',
      upazilaLabel: 'উপজেলা',
      allDivisions: 'সকল বিভাগ',
      allDistricts: 'সকল জেলা',
      allUpazilas: 'সকল উপজেলা',
      permitsTitle: 'অনুমতি ও চেকপোস্ট নিয়মাবলী',
      conditionLabel: 'বর্তমান অবস্থা',
      crowdLabel: 'ভিড়ের মাত্রা',
      lntLabel: 'পরিবেশ ও প্লাস্টিক নির্দেশিকা',
    },
    transit: {
      kicker: 'মাল্টি-মোডাল রুট ও ভাড়া পরিকল্পক',
      title: 'বাস, ট্রেন, লঞ্চ, চান্দের গাড়ি ও ট্রলারের ধাপভিত্তিক নির্দেশিকা',
      subtitle:
        'অতিরিক্ত ভাড়া এড়াতে প্রতিটি ধাপের নির্ধারিত সরকারি/স্ট্যান্ডার্ড ভাড়া এবং অফিশিয়াল টিকিট লিংক।',
      originLabel: 'যাত্রা শুরু',
      destLabel: 'গন্তব্যস্থল',
      officialLinks: 'অফিশিয়াল সময়সূচি ও টিকিট পোর্টাল',
    },
    stays: {
      kicker: 'ইকো-কটেজ, হোমস্টে ও হাউসবোট বুকিং',
      title: 'জেনারেটর ব্যাকআপ, গিজার, কাপল-ফ্রেন্ডলি ও স্থানীয় খাবারের সুবিধা অনুযায়ী খুঁজুন',
      filters: {
        generator: '২৪ ঘণ্টা জেনারেটর/সোলার',
        hotWater: 'গরম পানি / গিজার',
        coupleFamily: 'ফ্যামিলি ও কাপল বান্ধব',
        localKitchen: 'স্থানীয় ও আদিবাসী খাবার',
      },
      bookAdvance: 'বিকাশ / নগদে বুকিং',
    },
    guides: {
      kicker: 'যাচাইকৃত ট্যুর গাইড মার্কেটপ্লেস',
      title: 'এনআইডি ও ট্যুরিস্ট পুলিশ যাচাইকৃত স্থানীয় ও আদিবাসী গাইড',
      guideOnly: 'শুধু গাইড / দিন',
      guideWithTransport: 'গাইড + গাড়ি/নৌকা',
      chatBook: 'মেসেজ ও বুকিং',
    },
    safety: {
      kicker: 'কমিউনিটি সহায়তা ও জরুরি নিরাপত্তা (SOS)',
      title: 'রাস্তার লাইভ আপডেট, আবহাওয়া সতর্কতা ও ওয়ান-ট্যাপ জরুরি কল',
      sosTitle: 'জরুরি হেল্পলাইন ও স্থানীয় প্রশাসন ডিরেক্টরি',
      weatherTitle: 'আবহাওয়া অধিদপ্তরের সতর্কতা ও প্রাকৃতিক বার্তা',
      qaTitle: 'লোকাল ও ভ্রমণকারীদের লাইভ প্রশ্নোত্তর',
      postPlaceholder:
        'রাস্তা খোলা কি না বা হাউসবোট পাওয়া যাচ্ছে কি না তা স্থানীয়দের জিজ্ঞাসা করুন...',
      postButton: 'প্রশ্ন পোস্ট করুন',
    },
  },
};
