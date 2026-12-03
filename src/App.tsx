import React, { useMemo, useState } from 'react';
import { Play, X } from 'lucide-react';
import { ChatDock } from './components/ChatDock';
import { FriendsRow } from './components/FriendsRow';
import { PeopleSearchView } from './components/PeopleSearchView';
import { ProfileDrawer } from './components/ProfileDrawer';
import { RecommendedGrid } from './components/RecommendedGrid';
import { Sidebar } from './components/Sidebar';
import { SearchScope, TopBar } from './components/TopBar';
import { LookupResponse, SearchUserHit, UserLookupModal } from './components/UserLookupModal';
import { ProfileData, UserProfileView } from './components/UserProfileView';
import { FRIENDS_LIST, FriendItem, GameItem, RECOMMENDED_GAMES } from './data/robloxData';
import { ThumbsUpSmallIcon } from './components/RobloxIcons';

type ViewMode = 'home' | 'people-search' | 'profile';

type ModalState =
  | { type: 'game'; game: GameItem }
  | { type: 'add-friend' }
  | { type: 'info'; title: string; message: string }
  | null;

const DEFAULT_PROFILE_USER_ID = 11705913160; // Viicoo2007 (VicoBrra)

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('home');
  const [activeSidebarNav, setActiveSidebarNav] = useState('inicio');
  const [activeTopNav, setActiveTopNav] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [modal, setModal] = useState<ModalState>(null);
  const [isUserLookupOpen, setIsUserLookupOpen] = useState(false);
  const [activeLookup, setActiveLookup] = useState<LookupResponse | null>(null);

  // People search state (Screenshot 2)
  const [peopleQuery, setPeopleQuery] = useState('');
  const [peopleResults, setPeopleResults] = useState<SearchUserHit[]>([]);
  const [peopleLoading, setPeopleLoading] = useState(false);
  const [peopleError, setPeopleError] = useState<string | null>(null);

  // Full profile state (Screenshots 3 & 4)
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Right-side Profile Drawer state (Screenshot 5)
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerFriend, setDrawerFriend] = useState<FriendItem | null>(null);
  const [drawerProfile, setDrawerProfile] = useState<ProfileData | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [drawerError, setDrawerError] = useState<string | null>(null);

  const currentUserName = activeLookup?.user.displayName ?? 'VicoBrra';
  const currentUserAvatar = activeLookup?.user.avatarUrl ?? '/assets/roblox/user_avatar.png';
  const currentUserId = activeLookup?.user.id ?? DEFAULT_PROFILE_USER_ID;
  const currentFriends = activeLookup ? activeLookup.friends : FRIENDS_LIST;
  const currentFriendsCount = activeLookup ? activeLookup.user.friendsCount : 20;
  const currentFriendsRestricted = activeLookup?.friendsAccess === 'restricted';

  const baseGames =
    activeLookup && activeLookup.games.length > 0 ? activeLookup.games : RECOMMENDED_GAMES;

  const filteredGames = useMemo(() => {
    if (viewMode !== 'home') return baseGames;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return baseGames;
    return baseGames.filter((game) => game.title.toLowerCase().includes(q));
  }, [baseGames, searchQuery, viewMode]);

  async function runPeopleSearch(keyword: string) {
    const clean = keyword.trim();
    if (!clean) return;
    setPeopleQuery(clean);
    setViewMode('people-search');
    setActiveSidebarNav('amigos');
    setPeopleLoading(true);
    setPeopleError(null);
    try {
      const res = await fetch(`/api/roblox/search-users?keyword=${encodeURIComponent(clean)}`);
      const json = (await res.json()) as { users?: SearchUserHit[]; error?: string };
      if (!res.ok) {
        setPeopleError(json.error ?? 'Error al buscar usuarios en Roblox.');
        setPeopleResults([]);
      } else {
        setPeopleResults(json.users ?? []);
      }
    } catch {
      setPeopleError('Error de conexión con el servidor.');
      setPeopleResults([]);
    } finally {
      setPeopleLoading(false);
    }
  }

  async function openUserProfile(userIdOrName: number | string) {
    setViewMode('profile');
    setActiveSidebarNav('perfil');
    setProfileLoading(true);
    setProfileError(null);
    try {
      const res = await fetch(`/api/roblox/profile/${encodeURIComponent(String(userIdOrName))}`);
      const json = (await res.json()) as ProfileData & { error?: string };
      if (!res.ok) {
        setProfileError(json.error ?? 'No se pudo cargar el perfil.');
        setProfileData(null);
      } else {
        setProfileData(json);
      }
    } catch {
      setProfileError('Error de conexión con el servidor.');
      setProfileData(null);
    } finally {
      setProfileLoading(false);
    }
  }

  async function handleSelectFriend(friend: FriendItem | 'add') {
    if (friend === 'add') {
      setModal({ type: 'add-friend' });
      return;
    }
    setDrawerFriend(friend);
    setDrawerOpen(true);
    setDrawerLoading(true);
    setDrawerError(null);
    setDrawerProfile(null);

    const lookupTarget = /^\d+$/.test(friend.id) ? friend.id : friend.name;
    try {
      const res = await fetch(`/api/roblox/profile/${encodeURIComponent(lookupTarget)}`);
      const json = (await res.json()) as ProfileData & { error?: string };
      if (!res.ok) {
        setDrawerError(json.error ?? 'No se pudo cargar este perfil desde Roblox.');
      } else {
        setDrawerProfile(json);
      }
    } catch {
      setDrawerError('Error de conexión con el servidor.');
    } finally {
      setDrawerLoading(false);
    }
  }

  function handleSearchScopeSubmit(query: string, scope: SearchScope) {
    if (scope === 'people') {
      void runPeopleSearch(query);
      return;
    }
    if (scope === 'games') {
      setViewMode('home');
      setActiveSidebarNav('inicio');
      setSearchQuery(query);
      return;
    }
    if (scope === 'communities') {
      setModal({
        type: 'info',
        title: `Comunidades: ${query}`,
        message: `Usa "${query} en Gente" para explorar usuarios y ver sus comunidades reales.`,
      });
      return;
    }
    setModal({
      type: 'info',
      title: `Búsqueda: ${query}`,
      message: `La búsqueda de usuarios reales está disponible seleccionando "${query} en Gente".`,
    });
  }

  async function handleApplyProfileToHome(profile: ProfileData) {
    setViewMode('home');
    setActiveSidebarNav('inicio');
    setSearchQuery('');
    setDrawerOpen(false);
    try {
      const res = await fetch(`/api/roblox/user/lookup?query=${encodeURIComponent(String(profile.user.id))}`);
      if (res.ok) {
        const lookupData = (await res.json()) as LookupResponse;
        setActiveLookup(lookupData);
        return;
      }
    } catch {
      // Fallback with profile fields
    }
    setActiveLookup({
      user: profile.user,
      friendsAccess: profile.friendsAccess,
      friends: profile.friends,
      games: [],
    });
  }

  return (
    <div className="h-screen w-full flex flex-col bg-white text-[#191B1D] overflow-hidden">
      <TopBar
        activeTopNav={activeTopNav}
        onSelectTopNav={(id) => {
          if (id === 'inicio') {
            setActiveTopNav('');
            setActiveSidebarNav('inicio');
            setViewMode('home');
            return;
          }
          setActiveTopNav(id);
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchScopeSubmit={handleSearchScopeSubmit}
        onOpenUserLookup={() => setIsUserLookupOpen(true)}
        userName={currentUserName}
        userAvatar={currentUserAvatar}
        onOpenNotifications={() =>
          setModal({
            type: 'info',
            title: 'Notificaciones',
            message: 'Tienes 2 solicitudes de amistad nuevas y 6 mensajes sin leer.',
          })
        }
        onOpenRobux={() =>
          setModal({
            type: 'info',
            title: 'Saldo de Robux',
            message: 'Saldo actual disponible: 30,000 Robux.',
          })
        }
        onOpenSettings={() =>
          setModal({
            type: 'info',
            title: 'Configuración',
            message: `Cuenta activa: ${currentUserName}. Haz clic en cualquier amigo o busca un nombre arriba eligiendo "en Gente".`,
          })
        }
      />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar
          activeNav={activeSidebarNav}
          onSelectNav={(id) => {
            setActiveSidebarNav(id);
            setActiveTopNav('');
            if (id === 'inicio') {
              setViewMode('home');
            } else if (id === 'perfil') {
              void openUserProfile(currentUserId);
            } else if (id === 'amigos') {
              void runPeopleSearch(peopleQuery || 'Vico');
            }
          }}
          onOpenPromo={() =>
            setModal({
              type: 'info',
              title: 'Roblox Plus',
              message: 'Comparte Plus con tus amigos y obtén 100 Robux de recompensa.',
            })
          }
          onOpenUserLookup={() => setIsUserLookupOpen(true)}
          userName={currentUserName}
          userAvatar={currentUserAvatar}
        />

        <main className="flex-1 bg-white overflow-y-auto rbx-scroll px-6 lg:px-9 pt-4 pb-16">
          {viewMode === 'home' && (
            <div className="max-w-[1276px]">
              <h1 className="text-[28px] font-extrabold text-[#191B1D] tracking-[-0.02em] leading-tight">
                Inicio
              </h1>

              <FriendsRow
                friends={currentFriends}
                friendsCount={currentFriendsCount}
                friendsRestricted={currentFriendsRestricted}
                onSelectFriend={(friend) => void handleSelectFriend(friend)}
                onViewAll={() => setIsUserLookupOpen(true)}
              />

              <RecommendedGrid
                games={filteredGames}
                onSelectGame={(game) => setModal({ type: 'game', game })}
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
              />
            </div>
          )}

          {viewMode === 'people-search' && (
            <PeopleSearchView
              query={peopleQuery}
              results={peopleResults}
              loading={peopleLoading}
              error={peopleError}
              activeUserId={currentUserId}
              onSearchSubmit={(q) => void runPeopleSearch(q)}
              onSelectUser={(u) => void openUserProfile(u.id)}
            />
          )}

          {viewMode === 'profile' && (
            <UserProfileView
              profile={profileData}
              loading={profileLoading}
              error={profileError}
              onUseOnHome={(prof) => void handleApplyProfileToHome(prof)}
              onBackToPeople={() => {
                if (peopleQuery) {
                  setViewMode('people-search');
                  setActiveSidebarNav('amigos');
                } else {
                  void runPeopleSearch(profileData?.user.name ?? 'Roblox');
                }
              }}
              onSelectFriend={(friend) => void handleSelectFriend(friend)}
            />
          )}
        </main>
      </div>

      <ChatDock />

      {/* Right-side Profile Drawer matching Screenshot 5 */}
      <ProfileDrawer
        isOpen={drawerOpen}
        loading={drawerLoading}
        error={drawerError}
        profile={drawerProfile}
        friendContext={drawerFriend}
        onClose={() => setDrawerOpen(false)}
        onOpenFullProfile={(prof) => {
          setDrawerOpen(false);
          setProfileData(prof);
          setProfileLoading(false);
          setProfileError(null);
          setViewMode('profile');
          setActiveSidebarNav('perfil');
        }}
        onUseOnHome={(prof) => void handleApplyProfileToHome(prof)}
      />

      <UserLookupModal
        isOpen={isUserLookupOpen}
        onClose={() => setIsUserLookupOpen(false)}
        activeCustomUser={activeLookup?.user ?? null}
        onApplyUser={(data) => {
          setActiveLookup(data);
          setViewMode('home');
          setActiveSidebarNav('inicio');
        }}
        onResetDefault={() => {
          setActiveLookup(null);
          setViewMode('home');
          setActiveSidebarNav('inicio');
        }}
      />

      {/* Lightweight preview modal for games & info */}
      {modal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setModal(null)}
        >
          <div
            className="bg-white rounded-[12px] w-full max-w-[420px] overflow-hidden shadow-xl border border-[#D4D6DC]"
            onClick={(e) => e.stopPropagation()}
          >
            {modal.type === 'game' && (
              <>
                <div className="relative aspect-[16/9] w-full bg-[#ECEEEF]">
                  <img
                    src={modal.game.thumbnail}
                    alt={modal.game.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    aria-label="Cerrar"
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="text-[18px] font-bold text-[#191B1D]">{modal.game.title}</h3>
                  <div className="mt-1 flex items-center gap-2 text-[13px] text-[#606266]">
                    <span>Por {modal.game.creator}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <ThumbsUpSmallIcon className="w-3.5 h-3.5" />
                      {modal.game.rating}%
                    </span>
                    {modal.game.players && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{modal.game.players}</span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="mt-4 w-full h-[42px] rounded-[8px] bg-[#00B06F] hover:bg-[#009E63] text-white font-bold text-[15px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    <span>Jugar</span>
                  </button>
                </div>
              </>
            )}

            {modal.type === 'add-friend' && (
              <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[17px] font-bold text-[#191B1D]">Añadir amigos</h3>
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    aria-label="Cerrar"
                    className="p-1 text-[#606266] hover:text-[#191B1D] rounded cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[14px] text-[#606266]">
                  Tienes 2 solicitudes de amistad pendientes para revisar.
                </p>
              </div>
            )}

            {modal.type === 'info' && (
              <div className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[17px] font-bold text-[#191B1D]">{modal.title}</h3>
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    aria-label="Cerrar"
                    className="p-1 text-[#606266] hover:text-[#191B1D] rounded cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[14px] text-[#606266]">{modal.message}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
