/**
 * Constants for landing page components
 */

export const COLORS = {
  github: '#0f172a',
  githubHover: '#1e293b',
  deploy: '#0891b2',
  deployHover: '#0e7490',
  deployment: '#0e7490',
  cloud: '#0284c7',
  ai: '#155e75',
  database: '#0f766e',
  payment: '#b45309',
  security: '#b91c1c',
  email: '#334155',
  admin: '#475569',
  monitoring: '#15803d',
} as const;

export const URLS = {
  githubRepo: 'https://github.com/pnamak/sea-notes-saas-starter-kit',
  deployment: '/login',
  appPlatform: 'https://www.starlink.com',
  spaces: 'https://www.starlink.com',
  databases: 'https://www.starlink.com',
  gradient: 'https://www.starlink.com',
  functions: 'https://www.starlink.com',
  support: 'mailto:support@pacificnetworks.example',
  twitter: 'https://www.starlink.com',
  community: 'https://www.starlink.com',
  status: '/system-status',
  documentation: 'https://starlink.readme.io/docs/getting-started',
} as const;

export const DIMENSIONS = {
  iconSize: {
    small: 16,
    large: 40,
  },
  iconContainer: {
    width: 80,
    height: 80,
  },
  terminalDot: {
    width: 12,
    height: 12,
  },
  spacing: {
    section: 8,
    card: 6,
    container: 4,
    stack: 3,
    small: 2,
    tiny: 1.5,
  },
  layout: {
    terminalWidth: 500,
    sidebarWidth: 240,
    minHeight: 400,
    maxContentWidth: 600,
  },
} as const;

export const TERMINAL = {
  commands: [
    '$ starlink terminals list --account ACC-PACIFIC-NETWORKS',
    '$ starlink terminals control UT01000001-DEMO --reboot',
    '$ starlink terminals control UT01000003-DEMO --unstow',
    '$ portal sync --from starlink-api-v2',
  ].join('\n'),
} as const;

export const FEATURES = [
  {
    title: 'Terminal monitoring',
    description: 'See online, offline, and stowed status for every assigned Starlink terminal.',
    color: COLORS.deployment,
  },
  {
    title: 'Remote control',
    description: 'Reboot, stow, and unstow terminals through the Pacific Networks reseller account.',
    color: COLORS.cloud,
  },
  {
    title: 'Reseller inventory sync',
    description: 'Admins sync live inventory from Starlink Public API V2 into the customer portal.',
    color: COLORS.ai,
  },
  {
    title: 'Customer assignment',
    description: 'Map terminals from the reseller account to enterprise customer logins.',
    color: COLORS.database,
  },
  {
    title: 'Secure customer login',
    description: 'NextAuth-backed access with role separation for customers and Pacific Networks admins.',
    color: COLORS.security,
  },
  {
    title: 'Subscription billing',
    description: 'Optional Stripe plans for portal seating and managed service tiers.',
    color: COLORS.payment,
  },
  {
    title: 'Operational alerts email',
    description: 'Resend-powered transactional email for access, resets, and service notices.',
    color: COLORS.email,
  },
  {
    title: 'Admin operations',
    description: 'User management plus terminal inventory tools for the reseller operations team.',
    color: COLORS.admin,
  },
  {
    title: 'System health',
    description: 'Monitor database, auth, billing, storage, and Starlink API connectivity.',
    color: COLORS.monitoring,
  },
] as const;
