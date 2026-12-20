export const NOTION_LINKS = {
  participantPortal: 'https://app.notion.com/p/43cb0120c3c981aa89eaed28be2248c0',
  startHere: 'https://app.notion.com/p/43cb0120c3c98161a96fecb6ad9eff51',
  registration: 'https://app.notion.com/p/43cb0120c3c9816c8ff1c20ac81dd5ef',
  groupDirectory: 'https://app.notion.com/p/43cb0120c3c9818d853cf159d82802b2',
  announcements: 'https://app.notion.com/p/43cb0120c3c9816b8fcdf4eb6c3a993b',
  weekOne: 'https://app.notion.com/p/43cb0120c3c98117bceed76f80fa91c6',
  coordinatorSignUps: 'https://app.notion.com/p/43cb0120c3c98173882ed182f1592159',
  cookingSignUps: 'https://app.notion.com/p/43cb0120c3c981868adbf02ab2eed5e9'
};

export const TRIP_CONFIG = {
  name: 'Colorado Cabin Trip 2027',
  location: 'Breckenridge, Colorado',
  activeWeek: 'Week One',
  deadline: 'December 27, 2026',
  tagline: 'One Trip. One Easy Place to Stay in the Loop.',
  heroImage: 'linear-gradient(125deg, rgba(7,23,18,0.25), rgba(7,23,18,0.92)), radial-gradient(ellipse at 72% 32%, #6f8f87 0 10%, #385f53 28%, #18372e 58%, #0c1c18 100%)',
  cardImages: {
    registration: 'linear-gradient(135deg, #b98851, #425f52 52%, #18372e)',
    coordinator: 'linear-gradient(135deg, #6e8c86, #274b40 55%, #10251f)',
    cooking: 'linear-gradient(135deg, #d0a15e, #6e563c 48%, #2a3f35)'
  }
};

export const WEEK_ONE_CARDS = [
  {
    id: 'registration',
    eyebrow: 'Start here',
    title: 'Registration',
    description: 'Register for the Colorado cabin trip and share the details the planning team needs.',
    action: 'Register now',
    href: NOTION_LINKS.registration,
    imagePosition: 'registration'
  },
  {
    id: 'coordinator',
    eyebrow: 'Volunteer',
    title: 'Coordinator sign-ups',
    description: 'Help organize the trip by volunteering for a planning role that fits your strengths.',
    action: 'Sign up now',
    href: NOTION_LINKS.coordinatorSignUps,
    deadline: TRIP_CONFIG.deadline,
    imagePosition: 'coordinator'
  },
  {
    id: 'cooking',
    eyebrow: 'Volunteer',
    title: 'Cooking sign-ups',
    description: 'Volunteer to help prepare one or more meals during the trip, from breakfast to dinner.',
    action: 'Sign up now',
    href: NOTION_LINKS.cookingSignUps,
    imagePosition: 'cooking'
  }
];

export const NAV_GROUPS = [
  {
    label: 'Home',
    items: [{ label: 'Home', path: '/', icon: 'home' }]
  },
  {
    label: 'Community',
    items: [
      { label: 'Group directory', path: '/directory', icon: 'users', external: NOTION_LINKS.groupDirectory },
      { label: 'Announcements', path: '/announcements', icon: 'megaphone', external: NOTION_LINKS.announcements }
    ]
  },
  {
    label: 'Week One',
    items: [
      { label: 'Register for the cabin', path: '/register', icon: 'check', external: NOTION_LINKS.registration },
      { label: 'Coordinator sign-ups', path: '/coordinators', icon: 'users', meta: 'Deadline Dec 27', external: NOTION_LINKS.coordinatorSignUps },
      { label: 'Cooking sign-ups', path: '/cooking', icon: 'utensils', external: NOTION_LINKS.cookingSignUps }
    ]
  },
  {
    label: 'Trip information',
    items: [{ label: 'Trip itinerary', path: '/itinerary', icon: 'calendar', muted: true, badge: 'Coming soon' }]
  },
  {
    label: 'Week navigation',
    items: [{ label: 'See all weeks', path: '/weeks', icon: 'calendar' }]
  }
];
