export const seedUsers = [
  {
    uid: "sarah_jenkins_uid",
    displayName: "Sarah Jenkins",
    email: "sarah@hero.org",
    photoURL: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    role: "admin",
    points: 75,
    badges: ["clean_up_hero", "eagle_eye"]
  },
  {
    uid: "marcus_vance_uid",
    displayName: "Marcus Vance",
    email: "marcus@hero.org",
    photoURL: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    role: "citizen",
    points: 0,
    badges: []
  },
  {
    uid: "david_lee_uid",
    displayName: "David Lee",
    email: "david@hero.org",
    photoURL: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    role: "citizen",
    points: 0,
    badges: []
  },
  {
    uid: "chloe_baker_uid",
    displayName: "Chloe Baker",
    email: "chloe@hero.org",
    photoURL: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80",
    role: "citizen",
    points: 0,
    badges: []
  },
  {
    uid: "robert_taylor_uid",
    displayName: "Robert Taylor",
    email: "robert@hero.org",
    photoURL: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80",
    role: "citizen",
    points: 0,
    badges: []
  }
];

export const seedIssues = [
  {
    id: "issue_1",
    title: "Hazardous Pothole on Broadway St",
    description: "Deep pothole causing vehicle tire damage. Cars are swerving to avoid it, creating a severe road hazard.",
    category: "Potholes",
    priority: "High",
    severity: "Severe",
    department: "Road Maintenance",
    location: "1550 Broadway, San Francisco, CA",
    latitude: 37.7963,
    longitude: -122.4221,
    status: "Reported",
    image: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80",
    reporter: { uid: "marcus_vance_uid", displayName: "Marcus Vance" },
    votes: ["david_lee_uid"],
    verificationCount: 1,
    verifications: [{ uid: "david_lee_uid", displayName: "David Lee", type: "verify" }],
    commentsCount: 1,
    commentsList: [{ id: "c1", author: { displayName: "David Lee" }, content: "Passed by it this morning. Extemely deep!", createdAt: new Date().toISOString() }],
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: "issue_2",
    title: "Overflowing Dumpster in Alleyway",
    description: "Large amount of garbage and boxes piled next to the dumpster. Attracting rodents and blocking pedestrian access.",
    category: "Garbage",
    priority: "Medium",
    severity: "Moderate",
    department: "Sanitation",
    location: "450 Post St, San Francisco, CA",
    latitude: 37.7884,
    longitude: -122.4098,
    status: "Assigned",
    image: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=600&q=80",
    reporter: { uid: "sarah_jenkins_uid", displayName: "Sarah Jenkins" },
    votes: ["marcus_vance_uid"],
    verificationCount: 3,
    verifications: [
      { uid: "marcus_vance_uid", displayName: "Marcus Vance", type: "verify" },
      { uid: "david_lee_uid", displayName: "David Lee", type: "verify" },
      { uid: "chloe_baker_uid", displayName: "Chloe Baker", type: "verify" }
    ],
    commentsCount: 0,
    commentsList: [],
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
  },
  {
    id: "issue_3",
    title: "Broken Streetlight on Valencia St",
    description: "Entire streetlight pole is dark, making the sidewalk extremely unsafe at night. Needs a lamp replacement.",
    category: "Broken Streetlights",
    priority: "Medium",
    severity: "Moderate",
    department: "Electricity Department",
    location: "850 Valencia St, San Francisco, CA",
    latitude: 37.7599,
    longitude: -122.4215,
    status: "Resolved",
    image: "https://images.unsplash.com/photo-1506546379555-524e93fccffb?auto=format&fit=crop&w=600&q=80",
    reporter: { uid: "david_lee_uid", displayName: "David Lee" },
    votes: [],
    verificationCount: 0,
    verifications: [],
    commentsCount: 0,
    commentsList: [],
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
  }
];
