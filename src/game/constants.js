export const CATEGORIES = {
  Projects: { color: 0x38bdf8, hex: '#38bdf8', glow: '#7dd3fc' },
  Research: { color: 0x818cf8, hex: '#818cf8', glow: '#a5b4fc' },
  Ideas: { color: 0x34d399, hex: '#34d399', glow: '#6ee7b7' },
  Conversations: { color: 0xe879f9, hex: '#e879f9', glow: '#f0abfc' },
  Reflections: { color: 0xfbbf24, hex: '#fbbf24', glow: '#fde68a' },
  'Knowledge Base': { color: 0xfb7185, hex: '#fb7185', glow: '#fda4af' }
};

export const INITIAL_ORBS = [
  {
    id: 'orb-1',
    title: 'Floating Island World Engine',
    category: 'Projects',
    excerpt: 'Core 3D floating island terrain, glass study architecture, and waterfall shaders.',
    orbitRadius: 15,
    angle: 0.2,
    height: 2.2,
    speed: 0.16,
    links: ['orb-2', 'orb-7']
  },
  {
    id: 'orb-2',
    title: 'Video Transcript · AI Cluster',
    category: 'Projects',
    excerpt: 'Synced media transcript exploring frontier cluster architecture and spatial UI.',
    orbitRadius: 18,
    angle: 1.1,
    height: 4.5,
    speed: 0.13,
    links: ['orb-1', 'orb-4']
  },
  {
    id: 'orb-3',
    title: 'Interactive Desk Terminal',
    category: 'Projects',
    excerpt: 'In-room workstation linking physical study props directly to orbital nodes.',
    orbitRadius: 13.5,
    angle: 2.4,
    height: 1.4,
    speed: 0.18,
    links: ['orb-1', 'orb-16']
  },
  {
    id: 'orb-4',
    title: 'Energy Grid Briefing',
    category: 'Research',
    excerpt: 'Field notes on clean compute scaling, thermal loops, and distributed nodes.',
    orbitRadius: 21,
    angle: 0.7,
    height: 6.2,
    speed: 0.11,
    links: ['orb-2', 'orb-5']
  },
  {
    id: 'orb-5',
    title: 'Spatial Graph Topology',
    category: 'Research',
    excerpt: 'Force-directed orbital layouts that keep knowledge readable in 3D space.',
    orbitRadius: 23,
    angle: 3.1,
    height: 3.8,
    speed: 0.12,
    links: ['orb-4', 'orb-6']
  },
  {
    id: 'orb-6',
    title: 'Aether Flight Physics',
    category: 'Research',
    excerpt: 'Low-gravity glide arcs, upward thermal drafts, and void recovery thresholds.',
    orbitRadius: 19.5,
    angle: 4.8,
    height: 5.5,
    speed: 0.14,
    links: ['orb-5', 'orb-9']
  },
  {
    id: 'orb-7',
    title: 'Mossy Skybridge Concept',
    category: 'Ideas',
    excerpt: 'Stepping-stone islets suspended by glowing crystal anchors.',
    orbitRadius: 16,
    angle: 3.8,
    height: 1.8,
    speed: 0.15,
    links: ['orb-1', 'orb-8']
  },
  {
    id: 'orb-8',
    title: 'Bioluminescent Mushrooms',
    category: 'Ideas',
    excerpt: 'Pink and violet forest caps acting as natural night-light beacons.',
    orbitRadius: 14,
    angle: 5.3,
    height: 2.7,
    speed: 0.17,
    links: ['orb-7', 'orb-9']
  },
  {
    id: 'orb-9',
    title: 'Synapse Combo Bridges',
    category: 'Ideas',
    excerpt: 'Chaining matching memory orbs unlocks radiant aurora constellations.',
    orbitRadius: 24,
    angle: 1.9,
    height: 7.4,
    speed: 0.1,
    links: ['orb-6', 'orb-8']
  },
  {
    id: 'orb-10',
    title: 'Meeting Transcript · Otter',
    category: 'Conversations',
    excerpt: 'Late-night brainstorm on turning personal notes into a playable universe.',
    orbitRadius: 17.5,
    angle: 2.0,
    height: 3.6,
    speed: 0.14,
    links: ['orb-11', 'orb-12']
  },
  {
    id: 'orb-11',
    title: 'Voice Memo · Granola Sync',
    category: 'Conversations',
    excerpt: 'Quick audio thoughts captured while sketching the island study.',
    orbitRadius: 20.5,
    angle: 4.1,
    height: 4.9,
    speed: 0.12,
    links: ['orb-10', 'orb-13']
  },
  {
    id: 'orb-12',
    title: 'Design Critique · Co-op',
    category: 'Conversations',
    excerpt: 'Feedback on making the glass room feel warm against the dark cosmos.',
    orbitRadius: 22,
    angle: 5.7,
    height: 2.4,
    speed: 0.11,
    links: ['orb-10', 'orb-14']
  },
  {
    id: 'orb-13',
    title: 'Quiet Focus Morning',
    category: 'Reflections',
    excerpt: 'Vinyl spinning in the study while rain mists off the island edge.',
    orbitRadius: 15.5,
    angle: 4.4,
    height: 6.0,
    speed: 0.15,
    links: ['orb-11', 'orb-14']
  },
  {
    id: 'orb-14',
    title: 'Creative Flow State',
    category: 'Reflections',
    excerpt: 'Seeing every scattered idea connect in one living sky sanctuary.',
    orbitRadius: 25,
    angle: 0.4,
    height: 8.2,
    speed: 0.09,
    links: ['orb-12', 'orb-13', 'orb-15']
  },
  {
    id: 'orb-15',
    title: 'Night Sky Journal',
    category: 'Reflections',
    excerpt: 'Reflections on patience, curiosity, and building worlds from scratch.',
    orbitRadius: 18.5,
    angle: 5.1,
    height: 7.0,
    speed: 0.13,
    links: ['orb-14', 'orb-18']
  },
  {
    id: 'orb-16',
    title: 'Knowledge Base · Fellowship',
    category: 'Knowledge Base',
    excerpt: 'Curated library volumes lining the towering wooden study bookshelf.',
    orbitRadius: 14.5,
    angle: 1.5,
    height: 2.8,
    speed: 0.16,
    links: ['orb-3', 'orb-17']
  },
  {
    id: 'orb-17',
    title: 'Shader & Lighting Archive',
    category: 'Knowledge Base',
    excerpt: 'Reference recipes for glowing waterfalls, fog falloff, and rim highlights.',
    orbitRadius: 21.5,
    angle: 2.8,
    height: 6.4,
    speed: 0.11,
    links: ['orb-16', 'orb-18']
  },
  {
    id: 'orb-18',
    title: 'World Lore Compendium',
    category: 'Knowledge Base',
    excerpt: 'Mythology of the floating island and the Aether Pulse that protects it.',
    orbitRadius: 26,
    angle: 3.6,
    height: 8.6,
    speed: 0.09,
    links: ['orb-15', 'orb-17']
  }
];

export const UPGRADES = [
  {
    id: 'jetpack-boost',
    name: 'Aether Thrusters',
    desc: '+40% flight speed and faster Aether recharge in mid-air.',
    cost: 350
  },
  {
    id: 'magnet-tether',
    name: 'Synapse Magnet',
    desc: 'Doubles orb collection & tether attraction range.',
    cost: 450
  },
  {
    id: 'pulse-nova',
    name: 'Radiant Pulse',
    desc: 'Wider Shift-Pulse shockwave that banishes Void Wisps for +150 pts.',
    cost: 550
  },
  {
    id: 'aurora-beacon',
    name: 'Sanctuary Aurora',
    desc: 'Activates permanent golden-cyan sky bridges & +25% score bonus.',
    cost: 750
  }
];
