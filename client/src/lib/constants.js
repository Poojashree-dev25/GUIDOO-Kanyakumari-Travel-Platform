export const BRAND = {
  name: 'GUIDOO',
  tagline: 'Travel Smarter. Explore Deeper. Stay Safer.',
  district: 'Kanyakumari District',
  region: 'Tamil Nadu, India',
  colors: {
    forest: '#0E4D3B',
    ivory: '#F8F3E6',
    terracotta: '#C65A3A',
    gold: '#D4AF37',
    charcoal: '#1F2925',
  },
};

export const CATEGORIES = [
  { slug: 'all', name: 'All Places', icon: 'Compass' },
  { slug: 'beaches', name: 'Beaches', icon: 'Waves' },
  { slug: 'nature', name: 'Nature', icon: 'Trees' },
  { slug: 'heritage', name: 'Heritage', icon: 'Landmark' },
  { slug: 'temples', name: 'Temples', icon: 'Sparkles' },
  { slug: 'waterfalls', name: 'Waterfalls', icon: 'Droplets' },
  { slug: 'adventure', name: 'Adventure', icon: 'Mountain' },
  { slug: 'culture', name: 'Culture', icon: 'Feather' },
];

export const BUDGET_PRESETS = {
  budget: {
    label: 'Budget Explorer',
    description: 'Local buses, homestays/lodges, regional eateries',
    transportPerDay: 350,
    foodPerPersonDay: 450,
    stayPerRoomNight: 900,
    activitiesPerPersonDay: 200,
    otherPerPersonDay: 150,
  },
  moderate: {
    label: 'Smart Balanced',
    description: 'Mix of autos/cabs, boutique stays, coastal dining',
    transportPerDay: 700,
    foodPerPersonDay: 850,
    stayPerRoomNight: 2000,
    activitiesPerPersonDay: 350,
    otherPerPersonDay: 300,
  },
  comfort: {
    label: 'Comfort Escape',
    description: 'Dedicated cab, comfort hotels, guided stops',
    transportPerDay: 1200,
    foodPerPersonDay: 1400,
    stayPerRoomNight: 3800,
    activitiesPerPersonDay: 550,
    otherPerPersonDay: 500,
  },
  luxury: {
    label: 'Signature Retreat',
    description: 'Private chauffeur, premium coastal resorts, curated experiences',
    transportPerDay: 2200,
    foodPerPersonDay: 2400,
    stayPerRoomNight: 7200,
    activitiesPerPersonDay: 900,
    otherPerPersonDay: 900,
  },
};

export const EXPERIENCE_CATEGORIES = [
  { slug: 'all', label: 'All Experiences' },
  { slug: 'coastal', label: 'Coastal Experiences' },
  { slug: 'local-food', label: 'Local Food' },
  { slug: 'heritage', label: 'Heritage Exploration' },
  { slug: 'cultural', label: 'Cultural Activities' },
  { slug: 'nature-waterfalls', label: 'Nature & Waterfalls' },
];

export const KANYAKUMARI_CENTER = [8.1833, 77.4119];

export function formatINR(amount = 0) {
  return `₹${Math.round(Number(amount) || 0).toLocaleString('en-IN')}`;
}
