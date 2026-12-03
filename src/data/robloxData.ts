export interface FriendItem {
  id: string;
  name: string;
  avatar: string;
  activity?: string;
  hasPremiumBadge?: boolean;
  status?: 'in-game' | 'online' | 'offline';
}

export interface GameItem {
  id: string;
  title: string;
  thumbnail: string;
  rating: number;
  isAd?: boolean;
  players?: string;
  creator?: string;
}

export interface SidebarNavItem {
  id: string;
  label: string;
  badge?: number;
}

export const SIDEBAR_NAV_ITEMS: SidebarNavItem[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'perfil', label: 'Perfil' },
  { id: 'roblox-plus', label: 'Roblox Plus' },
  { id: 'mensajes', label: 'Mensajes' },
  { id: 'amigos', label: 'Amigos', badge: 6 },
  { id: 'avatar', label: 'Avatar' },
  { id: 'inventario', label: 'Inventario' },
  { id: 'intercambiar', label: 'Intercambiar' },
  { id: 'comunidades', label: 'Comunidades' },
  { id: 'sala-prensa', label: 'Sala de prensa' },
  { id: 'tienda-oficial', label: 'Tienda oficial' },
  { id: 'tarjetas-regalo', label: 'Comprar tarjetas regalo' },
];

export const TOP_NAV_LINKS = [
  { id: 'destacadas', label: 'Destacadas' },
  { id: 'mercado', label: 'Mercado' },
  { id: 'crear', label: 'Crear' },
  { id: 'robux', label: 'Robux' },
];

export const FRIENDS_LIST: FriendItem[] = [
  {
    id: 'dihego',
    name: 'Dihego7397',
    avatar: '/assets/roblox/friend_dihego.png',
    activity: 'Patea un bloqu...',
    hasPremiumBadge: true,
    status: 'in-game',
  },
  {
    id: 'stich',
    name: 'STICH',
    avatar: '/assets/roblox/friend_stich.png',
    activity: 'Fútbol Prohibid...',
    status: 'in-game',
  },
  {
    id: 'clownybox',
    name: 'Clownybox',
    avatar: '/assets/roblox/friend_clownybox.png',
    status: 'online',
  },
  {
    id: 'richrr',
    name: 'RICHRR',
    avatar: '/assets/roblox/friend_richrr.png',
    status: 'offline',
  },
  {
    id: 'jheremy',
    name: 'jheremy',
    avatar: '/assets/roblox/friend_jheremy.png',
    status: 'offline',
  },
  {
    id: 'monoox40',
    name: 'Monoox40',
    avatar: '/assets/roblox/friend_monoox40.png',
    status: 'offline',
  },
  {
    id: 'togachan',
    name: 'Togachan',
    avatar: '/assets/roblox/friend_togachan.png',
    status: 'offline',
  },
  {
    id: 'seeeeh',
    name: 'Seeeeh',
    avatar: '/assets/roblox/friend_seeeeh.png',
    status: 'offline',
  },
  {
    id: 'lakey',
    name: 'Lakey',
    avatar: '/assets/roblox/friend_lakey.png',
    status: 'offline',
  },
  {
    id: 'ward1578',
    name: 'Ward1578',
    avatar: '/assets/roblox/friend_ward1578.png',
    status: 'offline',
  },
  {
    id: 'lancelod',
    name: 'Lancelod',
    avatar: '/assets/roblox/friend_lancelod.png',
    status: 'offline',
  },
];

export const RECOMMENDED_GAMES: GameItem[] = [
  {
    id: 'game-1',
    title: 'Lanza un huevo al espacio',
    thumbnail: '/assets/roblox/game_1.png',
    rating: 92,
    players: '14.2K',
    creator: 'Egg Studios',
  },
  {
    id: 'game-2',
    title: '[🤑TRABAJA] POR FAVOR ESPER...',
    thumbnail: '/assets/roblox/game_2.png',
    rating: 91,
    players: '8.7K',
    creator: 'Donate Crew',
  },
  {
    id: 'game-3',
    title: 'Disparo para animales',
    thumbnail: '/assets/roblox/game_3.png',
    rating: 96,
    players: '21.5K',
    creator: 'Wild Hunt Games',
  },
  {
    id: 'game-4',
    title: 'Batallas de gatos 🐾',
    thumbnail: '/assets/roblox/game_4.png',
    rating: 73,
    players: '4.1K',
    creator: 'Neko Arena',
  },
  {
    id: 'game-5',
    title: 'Destruye el suelo! 🕳️',
    thumbnail: '/assets/roblox/game_5.png',
    rating: 100,
    isAd: true,
    players: '11.9K',
    creator: 'Smash World',
  },
  {
    id: 'game-6',
    title: '[W10🌍]+1 Evolución de cazador ...',
    thumbnail: '/assets/roblox/game_6.png',
    rating: 90,
    players: '19.4K',
    creator: 'Hunter Forge',
  },
  {
    id: 'game-7',
    title: '[💈] Imperio de barbería',
    thumbnail: '/assets/roblox/game_7.png',
    rating: 73,
    players: '3.2K',
    creator: 'Fade Studio',
  },
  {
    id: 'game-8',
    title: '[🎁] SAB RNG',
    thumbnail: '/assets/roblox/game_8.png',
    rating: 86,
    players: '6.8K',
    creator: 'Lucky Rollers',
  },
  {
    id: 'game-9',
    title: '[🚀NUEVO] Rebotar una bola ...',
    thumbnail: '/assets/roblox/game_9.png',
    rating: 66,
    isAd: true,
    players: '5.5K',
    creator: 'Bounce Lab',
  },
  {
    id: 'game-10',
    title: '[🏹] ¡Dispara flechas y atrapa an...',
    thumbnail: '/assets/roblox/game_10.png',
    rating: 98,
    players: '16.3K',
    creator: 'Bow Masters',
  },
];
