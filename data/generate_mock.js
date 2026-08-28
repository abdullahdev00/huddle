const fs = require('fs');
const path = require('path');

const CITIES = [
  { name: 'Karachi', lat: 24.8607, lng: 67.0011, venues: ['NIC Karachi', 'Pearl Continental Karachi', 'Expo Centre Karachi', 'Habib University', 'FAST NUCES Karachi', 'IBA City Campus', 'Clifton Beach Pavilion'] },
  { name: 'Lahore', lat: 31.5204, lng: 74.3587, venues: ['NIC Lahore', 'LUMS Campus', 'Avari Hotel Lahore', 'Expo Centre Lahore', 'Arfa Software Technology Park', 'Lahore Fort Lawns', 'Gulberg Executive Club'] },
  { name: 'Islamabad', lat: 33.6844, lng: 73.0479, venues: ['NIC Islamabad', 'NUST H-12 Campus', 'Marriott Islamabad', 'Pak-China Friendship Centre', 'F-7 Markaz Community Hub', 'Centaurus Convention Hall'] },
  { name: 'Rawalpindi', lat: 33.5651, lng: 73.0169, venues: ['Rawalpindi Arts Council', 'Ayub Park Auditorium', 'Saddar Chamber Hall', 'Foundation University'] },
  { name: 'Peshawar', lat: 34.0151, lng: 71.5249, venues: ['NIC Peshawar', 'University of Peshawar Campus', 'PC Peshawar', 'KP IT Board Auditorium'] },
  { name: 'Faisalabad', lat: 31.4504, lng: 73.1350, venues: ['NIC Faisalabad', 'UAF Senate Hall', 'Serena Hotel Faisalabad', 'FCCI Auditorium'] },
  { name: 'Multan', lat: 30.1575, lng: 71.5249, venues: ['BZU Multan Hall', 'Ramada Multan', 'NIC Multan Hub'] },
  { name: 'Quetta', lat: 30.1798, lng: 66.9750, venues: ['BUITEMS Quetta', 'Serena Quetta', 'NIC Quetta Center'] },
  { name: 'Sialkot', lat: 32.4945, lng: 74.5229, venues: ['Sialkot Chamber of Commerce', 'University of Sialkot'] },
  { name: 'Hyderabad', lat: 25.3960, lng: 68.3578, venues: ['Mehran University Auditorium', 'Sindh Museum Hall'] },
];

const CATEGORIES = ['hackathon', 'events', 'gathering', 'meetup', 'workshop', 'tech_talk'];
const MODES = ['in_person', 'online', 'hybrid'];

const ORGANIZERS = [
  { id: 'org-1', name: 'Code for Pakistan', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', verified: true },
  { id: 'org-2', name: 'AI Pakistan Collective', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', verified: true },
  { id: 'org-3', name: 'Lahore Dev Community', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', verified: true },
  { id: 'org-4', name: 'PakTech Angels', avatar: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=150', verified: true },
  { id: 'org-5', name: 'WomenInTech PK', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', verified: true },
  { id: 'org-6', name: 'Flutter Pakistan', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', verified: true },
  { id: 'org-7', name: 'PyData Karachi', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', verified: true },
  { id: 'org-8', name: 'Cloud Native Islamabad', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150', verified: true },
  { id: 'org-9', name: 'CyberSec Shield PK', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150', verified: true },
  { id: 'org-10', name: 'UI/UX Guild Lahore', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', verified: true },
];

const IMAGES = [
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800',
  'https://images.unsplash.com/photo-1485827404703-89b55fcc596e?w=800',
  'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800',
  'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800',
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800',
  'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800',
  'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=800',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800',
  'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=800',
];

const TITLES = [
  'AI & Generative LLM Developers Summit',
  'FullStack React Native & Expo Workshop',
  'CyberSecurity Defensive Coding BootCamp',
  'Cloud Native & Kubernetes Masterclass',
  'Open Source Hackathon 2026',
  'Startup Pitch Night & Investor Meetup',
  'Data Science & ML Engineering Conference',
  'UI/UX Design Systems & Figma Pro Lab',
  'DevOps Continuous Pipeline Hands-on Lab',
  'Web3 & Decentralized App Builder Meetup',
  'Women in Tech Leadership Forum',
  'Mobile Game Development Workshop with Unity',
  'FinTech Innovation & Digital Banking Summit',
  'Python Data Analytics Bootcamp',
  'Agile Product Management Intensive',
];

// Generate 50 unique user IDs for attendees
const ATTENDEES = Array.from({ length: 50 }, (_, i) => `usr-${i + 1}`);

const events = [];

for (let i = 1; i <= 120; i++) {
  const cityObj = CITIES[(i - 1) % CITIES.length];
  const venue = cityObj.venues[(i - 1) % cityObj.venues.length];
  const category = CATEGORIES[(i - 1) % CATEGORIES.length];
  const mode = MODES[(i - 1) % MODES.length];
  const org = ORGANIZERS[(i - 1) % ORGANIZERS.length];
  const titleBase = TITLES[(i - 1) % TITLES.length];
  const image = IMAGES[(i - 1) % IMAGES.length];

  // Slight offset for unique coordinates inside city
  const latOffset = (Math.sin(i * 99) * 0.04);
  const lngOffset = (Math.cos(i * 99) * 0.04);

  // Generate random attendees array
  const attendeeCount = Math.floor(Math.random() * 35) + 5;
  const shuffledAttendees = [...ATTENDEES].sort(() => 0.5 - Math.random());
  const selectedAttendees = shuffledAttendees.slice(0, attendeeCount);

  const isFree = i % 3 !== 0;
  const price = isFree ? 0 : (Math.floor(Math.random() * 50) + 10) * 100; // PKR 1000 to 5000

  // Start date in future (Sep 2026 - Nov 2026)
  const dayOffset = (i % 60) + 1;
  const startDate = new Date(Date.now() + dayOffset * 24 * 60 * 60 * 1000);
  const endDate = new Date(startDate.getTime() + 4 * 60 * 60 * 1000);

  events.push({
    id: `evt-${i}`,
    title: `${titleBase} ${cityObj.name}`,
    tagline: `Premier ${category.replace('_', ' ')} for engineers & creators in ${cityObj.name}`,
    description: `Join us for ${titleBase} hosted by ${org.name}. Experience hands-on technical sessions, live coding, network with industry experts, and gain actionable software engineering insights.`,
    category,
    eventMode: mode,
    location: {
      address: `${venue}, Main Sector, ${cityObj.name}`,
      city: cityObj.name,
      lat: +(cityObj.lat + latOffset).toFixed(4),
      lng: +(cityObj.lng + lngOffset).toFixed(4),
      venueName: venue,
    },
    startTime: startDate.toISOString(),
    endTime: endDate.toISOString(),
    organizerId: org.id,
    organizerName: org.name,
    organizerAvatar: org.avatar,
    organizerVerified: org.verified,
    status: 'approved',
    imageUrl: image,
    rsvpCount: selectedAttendees.length,
    isFeatured: i <= 15,
    attendeeIds: selectedAttendees,
    requirements: [
      'Laptop with Node.js & Git installed',
      'Basic familiarity with JavaScript / Python',
      'Valid CNIC or Student ID for venue security entry',
    ],
    isFree,
    price,
    currency: 'PKR',
    capacity: Math.floor(Math.random() * 150) + 50,
    isLimitedCapacity: true,
    registrationUrl: `https://huddle.pk/events/evt-${i}`,
    contactEmail: `contact@${org.name.toLowerCase().replace(/\s+/g, '')}.org`,
    createdAt: new Date().toISOString(),
  });
}

const outputPath = path.join(__dirname, 'mockEvents.json');
fs.writeFileSync(outputPath, JSON.stringify(events, null, 2));
console.log(`Successfully generated ${events.length} mock events in ${outputPath}`);
