import { getIssues, createIssue, createOrUpdateUser } from './db.js';

const SAMPLE_ISSUES = [
  {
    title: 'Huge Pothole on Market Street',
    description: 'A deep pothole in the middle lane of Market St near 4th St. It is causing cars to swerve dangerously. Needs urgent repair before it damages tires.',
    category: 'Potholes',
    priority: 'High',
    severity: 'Severe',
    department: 'Road Maintenance',
    status: 'Assigned',
    image: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=800&q=80',
    location: '742 Market St, San Francisco, CA',
    latitude: 37.7879,
    longitude: -122.4042,
    reporter: { uid: 'user_seed_1', displayName: 'Marcus Vance' },
    votes: ['user_seed_2', 'user_seed_3', 'user_seed_4'],
    commentsCount: 2,
    verificationCount: 3
  },
  {
    title: 'Overflowing Trash Bins at Union Square',
    description: 'Public garbage cans are completely overflowing. Trash is blowing onto the plaza and attracting birds and rodents. Needs a sanitation team to empty and clean.',
    category: 'Garbage',
    priority: 'Medium',
    severity: 'Moderate',
    department: 'Sanitation',
    status: 'In Progress',
    image: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=800&q=80',
    location: '333 Post St, San Francisco, CA',
    latitude: 37.7876,
    longitude: -122.4075,
    reporter: { uid: 'user_seed_2', displayName: 'Sarah Jenkins' },
    votes: ['user_seed_1', 'user_seed_5'],
    commentsCount: 1,
    verificationCount: 2
  },
  {
    title: 'Water Main Leakage on Mission Street',
    description: 'Water is bubbling up through the cracks in the asphalt on Mission St. It has been flowing for at least 12 hours, wasting thousands of gallons of clean water.',
    category: 'Water Leakage',
    priority: 'High',
    severity: 'Severe',
    department: 'Water Department',
    status: 'Verified',
    image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
    location: '1200 Mission St, San Francisco, CA',
    latitude: 37.7772,
    longitude: -122.4168,
    reporter: { uid: 'user_seed_3', displayName: 'David Lee' },
    votes: ['user_seed_1', 'user_seed_2', 'user_seed_6', 'user_seed_7'],
    commentsCount: 3,
    verificationCount: 4
  },
  {
    title: 'Broken Streetlight at Castro & 18th',
    description: 'The streetlamp on the corner of Castro and 18th has been out for a week. The intersection is very dark at night, making it unsafe for pedestrians crossing the street.',
    category: 'Broken Streetlights',
    priority: 'Medium',
    severity: 'Moderate',
    department: 'Electricity Department',
    status: 'Reported',
    image: 'https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&w=800&q=80',
    location: 'Castro St & 18th St, San Francisco, CA',
    latitude: 37.7609,
    longitude: -122.4350,
    reporter: { uid: 'user_seed_4', displayName: 'Chloe Baker' },
    votes: ['user_seed_8'],
    commentsCount: 0,
    verificationCount: 1
  },
  {
    title: 'Cracked Sidewalk causing Tripping Hazard',
    description: 'The concrete slabs on Geary Blvd are uplifted by about 3 inches due to tree roots. Several elderly residents have tripped here. Needs grinding or replacement.',
    category: 'Road Damage',
    priority: 'Medium',
    severity: 'Moderate',
    department: 'Road Maintenance',
    status: 'Resolved',
    image: 'https://images.unsplash.com/photo-1598263185324-4b77c06563c3?auto=format&fit=crop&w=800&q=80',
    location: '1850 Geary Blvd, San Francisco, CA',
    latitude: 37.7844,
    longitude: -122.4347,
    reporter: { uid: 'user_seed_5', displayName: 'Robert Taylor' },
    votes: ['user_seed_2', 'user_seed_9'],
    commentsCount: 2,
    verificationCount: 5
  },
  {
    title: 'Illegal Dumping of Construction Materials',
    description: 'Someone dumped drywall, metal scraps, and wooden beams in the alleyway overnight. It blocks pedestrian access and is an eyesore.',
    category: 'Illegal Dumping',
    priority: 'High',
    severity: 'Moderate',
    department: 'Sanitation',
    status: 'Reported',
    image: 'https://images.unsplash.com/photo-1605600611280-1a6b5a19ba0f?auto=format&fit=crop&w=800&q=80',
    location: 'Minna St & 8th St, San Francisco, CA',
    latitude: 37.7788,
    longitude: -122.4115,
    reporter: { uid: 'user_seed_6', displayName: 'Elena Rostova' },
    votes: ['user_seed_3'],
    commentsCount: 0,
    verificationCount: 1
  },
  {
    title: 'Severely Clogged Drainage on Embarcadero',
    description: 'The stormwater drain is completely clogged with leaves and plastic debris. Following yesterday\'s light rain, there is a massive pool of standing water blocking the bike lane.',
    category: 'Drainage Problems',
    priority: 'Medium',
    severity: 'Moderate',
    department: 'Water Department',
    status: 'In Progress',
    image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80',
    location: 'The Embarcadero & Green St, San Francisco, CA',
    latitude: 37.8005,
    longitude: -122.4001,
    reporter: { uid: 'user_seed_7', displayName: 'James Carter' },
    votes: ['user_seed_1', 'user_seed_10'],
    commentsCount: 1,
    verificationCount: 3
  },
  {
    title: 'Broken Traffic Signal at 4th & King',
    description: 'The pedestrian signal light is permanently stuck on "Don\'t Walk", while the main traffic light operates normally. Confuses walkers near the Caltrain station.',
    category: 'Traffic Signals',
    priority: 'High',
    severity: 'Severe',
    department: 'Electricity Department',
    status: 'Verified',
    image: 'https://images.unsplash.com/photo-1510935567341-a67b4ff44ee7?auto=format&fit=crop&w=800&q=80',
    location: '4th St & King St, San Francisco, CA',
    latitude: 37.7768,
    longitude: -122.3944,
    reporter: { uid: 'user_seed_8', displayName: 'Lisa Wong' },
    votes: ['user_seed_1', 'user_seed_2', 'user_seed_3', 'user_seed_4'],
    commentsCount: 2,
    verificationCount: 4
  },
  {
    title: 'Fallen Tree Branch Blocking Lane',
    description: 'A large eucalyptus branch has snapped and fallen across the westbound lane of John F Kennedy Dr. Cars have to merge into oncoming traffic to get around it.',
    category: 'Fallen Trees',
    priority: 'High',
    severity: 'Severe',
    department: 'Road Maintenance',
    status: 'Resolved',
    image: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80',
    location: 'JFK Dr, Golden Gate Park, San Francisco, CA',
    latitude: 37.7725,
    longitude: -122.4650,
    reporter: { uid: 'user_seed_9', displayName: 'Arthur Pendelton' },
    votes: ['user_seed_11', 'user_seed_12'],
    commentsCount: 1,
    verificationCount: 3
  },
  {
    title: 'Damaged Public Playground Gate',
    description: 'The safety latch on the children\'s playground gate is broken, leaving it open to the street. Toddlers can easily run out onto the road. Needs immediate repair.',
    category: 'Public Infrastructure Issues',
    priority: 'High',
    severity: 'Severe',
    department: 'Municipal Corporation',
    status: 'Assigned',
    image: 'https://images.unsplash.com/photo-1596436889106-be35e843f974?auto=format&fit=crop&w=800&q=80',
    location: 'Dolores Park Playground, San Francisco, CA',
    latitude: 37.7598,
    longitude: -122.4271,
    reporter: { uid: 'user_seed_10', displayName: 'Emily Watson' },
    votes: ['user_seed_4', 'user_seed_13'],
    commentsCount: 4,
    verificationCount: 5
  },
  {
    title: 'Cracked Road Surface on Valencia Street',
    description: 'A series of deep cracks have appeared in the asphalt near the bike lane. Bikers are tripping and losing control. Asphalt resurfacing needed.',
    category: 'Road Damage',
    priority: 'Medium',
    severity: 'Moderate',
    department: 'Road Maintenance',
    status: 'Reported',
    image: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=800&q=80',
    location: '850 Valencia St, San Francisco, CA',
    latitude: 37.7592,
    longitude: -122.4215,
    reporter: { uid: 'user_seed_11', displayName: 'Thomas Miller' },
    votes: [],
    commentsCount: 0,
    verificationCount: 0
  },
  {
    title: 'Illegal Dumping of Old Furniture',
    description: 'A large sofa, mattress, and dining chairs have been abandoned on the sidewalk, forcing pedestrians to walk on the busy street.',
    category: 'Illegal Dumping',
    priority: 'Medium',
    severity: 'Moderate',
    department: 'Sanitation',
    status: 'Verified',
    image: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=800&q=80',
    location: '1450 Pine St, San Francisco, CA',
    latitude: 37.7895,
    longitude: -122.4219,
    reporter: { uid: 'user_seed_12', displayName: 'Sophia Martinez' },
    votes: ['user_seed_1', 'user_seed_13'],
    commentsCount: 1,
    verificationCount: 2
  },
  {
    title: 'Flooded Street Corner in Marina District',
    description: 'The entire corner of Beach St and Fillmore St is flooded with ankle-deep water due to a backed-up drainage pipe. Walkers cannot access the crosswalk.',
    category: 'Drainage Problems',
    priority: 'High',
    severity: 'Moderate',
    department: 'Water Department',
    status: 'In Progress',
    image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80',
    location: 'Beach St & Fillmore St, San Francisco, CA',
    latitude: 37.8048,
    longitude: -122.4363,
    reporter: { uid: 'user_seed_13', displayName: 'Jack Thompson' },
    votes: ['user_seed_10', 'user_seed_14'],
    commentsCount: 0,
    verificationCount: 3
  },
  {
    title: 'Flickering Streetlight Near Oracle Park',
    description: 'Streetlight is repeatedly flashing on and off like a strobe. Extremely distracting for drivers on King St and needs its bulb or ballast replaced.',
    category: 'Broken Streetlights',
    priority: 'Low',
    severity: 'Minor',
    department: 'Electricity Department',
    status: 'Reported',
    image: 'https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&w=800&q=80',
    location: '24 King St, San Francisco, CA',
    latitude: 37.7785,
    longitude: -122.3892,
    reporter: { uid: 'user_seed_14', displayName: 'Daniel Craig' },
    votes: [],
    commentsCount: 0,
    verificationCount: 0
  },
  {
    title: 'Broken Park Benches at Washington Square',
    description: 'Two wooden benches are split and have exposed nails. One is collapsed entirely. Children play nearby, posing a safety risk.',
    category: 'Public Infrastructure Issues',
    priority: 'Medium',
    severity: 'Moderate',
    department: 'Municipal Corporation',
    status: 'Assigned',
    image: 'https://images.unsplash.com/photo-1596436889106-be35e843f974?auto=format&fit=crop&w=800&q=80',
    location: 'Filbert St & Stockton St, San Francisco, CA',
    latitude: 37.8008,
    longitude: -122.4101,
    reporter: { uid: 'user_seed_15', displayName: 'Alice Johnson' },
    votes: ['user_seed_1', 'user_seed_5'],
    commentsCount: 3,
    verificationCount: 2
  },
  {
    title: 'Traffic Lights Blackout at 16th & Mission',
    description: 'All four lights at this busy intersection are completely dark. Traffic is in total chaos. Police or emergency signals needed immediately.',
    category: 'Traffic Signals',
    priority: 'High',
    severity: 'Severe',
    department: 'Electricity Department',
    status: 'In Progress',
    image: 'https://images.unsplash.com/photo-1510935567341-a67b4ff44ee7?auto=format&fit=crop&w=800&q=80',
    location: '16th St & Mission St, San Francisco, CA',
    latitude: 37.7650,
    longitude: -122.4196,
    reporter: { uid: 'user_seed_16', displayName: 'Gary Newman' },
    votes: ['user_seed_2', 'user_seed_3', 'user_seed_10', 'user_seed_11', 'user_seed_12'],
    commentsCount: 5,
    verificationCount: 6
  },
  {
    title: 'Fallen Pine Tree Branch on Sunset Blvd',
    description: 'A heavy pine limb broke off and fell onto the sidewalk/shoulder of Sunset Blvd near 36th Ave. Pedestrians must walk in the bushes.',
    category: 'Fallen Trees',
    priority: 'Low',
    severity: 'Minor',
    department: 'Road Maintenance',
    status: 'Closed',
    image: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80',
    location: 'Sunset Blvd & 36th Ave, San Francisco, CA',
    latitude: 37.7505,
    longitude: -122.4950,
    reporter: { uid: 'user_seed_17', displayName: 'Ryan Reynolds' },
    votes: ['user_seed_18'],
    commentsCount: 1,
    verificationCount: 2
  },
  {
    title: 'Burst Pipe Flooding Presidio Trail',
    description: 'Water is gushing out of an irrigation pipe along the Lovers Lane trail in the Presidio, washing away topsoil and creating deep mud.',
    category: 'Water Leakage',
    priority: 'Medium',
    severity: 'Moderate',
    department: 'Water Department',
    status: 'Resolved',
    image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
    location: 'Lovers Ln, Presidio, San Francisco, CA',
    latitude: 37.7912,
    longitude: -122.4582,
    reporter: { uid: 'user_seed_18', displayName: 'Gail Porter' },
    votes: ['user_seed_9'],
    commentsCount: 1,
    verificationCount: 3
  },
  {
    title: 'Broken Traffic Light at Haight-Ashbury',
    description: 'The light is stuck on solid green in one direction and flashing red in the other. Traffic is bottlenecked.',
    category: 'Traffic Signals',
    priority: 'High',
    severity: 'Severe',
    department: 'Electricity Department',
    status: 'Verified',
    image: 'https://images.unsplash.com/photo-1510935567341-a67b4ff44ee7?auto=format&fit=crop&w=800&q=80',
    location: 'Haight St & Ashbury St, San Francisco, CA',
    latitude: 37.7699,
    longitude: -122.4468,
    reporter: { uid: 'user_seed_19', displayName: 'Zack Snyder' },
    votes: ['user_seed_4', 'user_seed_20'],
    commentsCount: 2,
    verificationCount: 3
  },
  {
    title: 'Garbage Bags Piled up in Alleyway',
    description: 'Over 20 black plastic bags filled with restaurant waste have been left in the alley. Smells terrible and is attracting rats.',
    category: 'Garbage',
    priority: 'Medium',
    severity: 'Moderate',
    department: 'Sanitation',
    status: 'Reported',
    image: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=800&q=80',
    location: 'Jefferson St & Taylor St, San Francisco, CA',
    latitude: 37.8080,
    longitude: -122.4150,
    reporter: { uid: 'user_seed_20', displayName: 'Oliver Twist' },
    votes: [],
    commentsCount: 0,
    verificationCount: 1
  }
];

const SEED_USERS = [
  { uid: 'user_seed_1', displayName: 'Marcus Vance', email: 'marcus@hero.org', points: 150, badges: ['clean_up_hero', 'eagle_eye'] },
  { uid: 'user_seed_2', displayName: 'Sarah Jenkins', email: 'sarah@hero.org', points: 280, badges: ['clean_up_hero', 'eagle_eye', 'top_verifier'] },
  { uid: 'user_seed_3', displayName: 'David Lee', email: 'david@hero.org', points: 90, badges: ['eagle_eye'] },
  { uid: 'user_seed_4', displayName: 'Chloe Baker', email: 'chloe@hero.org', points: 120, badges: ['top_verifier'] },
  { uid: 'user_seed_5', displayName: 'Robert Taylor', email: 'robert@hero.org', points: 210, badges: ['clean_up_hero', 'top_verifier'] }
];

export const seedDatabase = async () => {
  try {
    const existing = await getIssues();
    if (existing && existing.length > 0) {
      console.log(`Database already contains ${existing.length} issues. Skipping seed.`);
      return;
    }

    console.log('Seeding database with sample users and issues...');

    // Seed Users first
    for (const u of SEED_USERS) {
      await createOrUpdateUser(u);
    }

    // Seed Issues
    for (let i = 0; i < SAMPLE_ISSUES.length; i++) {
      const issue = SAMPLE_ISSUES[i];
      // Generate unique dates in the past few weeks
      const date = new Date();
      date.setDate(date.getDate() - (i % 7) - 1);
      
      const seedIssue = {
        ...issue,
        createdAt: date.toISOString(),
        updatedAt: date.toISOString()
      };
      
      await createIssue(seedIssue);
    }

    console.log('Database seeded successfully with 20 issues and 5 users.');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};
