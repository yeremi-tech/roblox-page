import React from 'react';
import { Check, Loader2, Search, UserCheck, X } from 'lucide-react';
import { GameItem } from '../data/robloxData';
import { PremiumBadgeIcon, ThumbsUpSmallIcon } from './RobloxIcons';

export interface LookedUpUser {
  id: number;
  name: string;
  displayName: string;
  description: string;
  created: string;
  hasVerifiedBadge: boolean;
  isBanned: boolean;
  avatarUrl: string | null;
  friendsCount: number;
}

export interface LookupResponse {
  user: LookedUpUser;
  friendsAccess: 'public' | 'restricted';
  friends: Array<{
    id: string;
    name: string;
    avatar: string;
    hasPremiumBadge?: boolean;
    status?: 'in-game' | 'online' | 'offline';
  }>;
  games: GameItem[];
}

export interface SearchUserHit {
  id: number;
  name: string;
  displayName: string;
  hasVerifiedBadge: boolean;
  avatarUrl: string | null;
}

interface UserLookupModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeCustomUser: LookedUpUser | null;
  onApplyUser: (data: LookupResponse) => void;
  onResetDefault: () => void;
}

const EXAMPLE_USERS = ['Roblox', 'Shedletsky', 'Builderman', '156'];

export function UserLookupModal({
  isOpen,
  onClose,
  activeCustomUser,
  onApplyUser,
  onResetDefault,
}: UserLookupModalProps) {
  const [query, setQuery] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<LookupResponse | null>(null);
  const [searchHits, setSearchHits] = React.useState<SearchUserHit[]>([]);

  if (!isOpen) return null;

  async function runLookup(target: string) {
    const clean = target.trim();
    if (!clean) return;
    setLoading(true);
    setError(null);
    setSearchHits([]);
    try {
      const res = await fetch(`/api/roblox/user/lookup?query=${encodeURIComponent(clean)}`);
      const json = (await res.json()) as LookupResponse & { error?: string };
      if (!res.ok) {
        // Try keyword user search if exact match wasn't found
        if (res.status === 404 && !/^\d+$/.test(clean)) {
          const searchRes = await fetch(`/api/roblox/search-users?keyword=${encodeURIComponent(clean)}`);
          const searchJson = (await searchRes.json()) as { users?: SearchUserHit[] };
          if (searchRes.ok && (searchJson.users?.length ?? 0) > 0) {
            setSearchHits(searchJson.users ?? []);
            setResult(null);
            setLoading(false);
            return;
          }
        }
        setError(json.error ?? 'No se pudo encontrar el usuario.');
        setResult(null);
      } else {
        setResult(json);
      }
    } catch {
      setError('Error de red al consultar el servidor.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-[12px] w-full max-w-[500px] overflow-hidden shadow-xl border border-[#D4D6DC]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-[#E6E8EB] flex items-center justify-between bg-[#F7F7F8]">
          <div>
            <h3 className="text-[16px] font-bold text-[#191B1D]">
              API de Usuarios de Roblox
            </h3>
            <p className="text-[12px] text-[#606266]">
              Consulta perfiles públicos reales por nombre de usuario o ID
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-1 text-[#606266] hover:text-[#191B1D] rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runLookup(query);
            }}
            className="flex items-center gap-2"
          >
            <div className="relative flex-1 flex items-center h-[38px] rounded-[8px] bg-[#F2F4F5] border border-[#D4D6DC] focus-within:border-[#191B1D] focus-within:bg-white">
              <Search className="w-4 h-4 text-[#606266] ml-3 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ej: Roblox, Shedletsky o 261"
                className="w-full h-full bg-transparent px-2.5 text-[14px] text-[#191B1D] placeholder:text-[#606266] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="h-[38px] px-4 rounded-[8px] bg-[#191B1D] hover:bg-[#393B3D] disabled:opacity-50 text-white text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Buscar'}
            </button>
          </form>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[12px] text-[#606266]">
            <span>Probar:</span>
            {EXAMPLE_USERS.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setQuery(ex);
                  void runLookup(ex);
                }}
                className="px-2 py-0.5 rounded bg-[#F2F4F5] hover:bg-[#E6E8EB] text-[#191B1D] font-medium transition-colors cursor-pointer"
              >
                {ex}
              </button>
            ))}
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-[8px] bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px]">
              {error}
            </div>
          )}

          {searchHits.length > 0 && (
            <div className="mt-4 border border-[#E6E8EB] rounded-[10px] divide-y divide-[#F2F4F5] max-h-[220px] overflow-y-auto rbx-scroll">
              {searchHits.map((hit) => (
                <button
                  key={hit.id}
                  type="button"
                  onClick={() => {
                    setQuery(String(hit.id));
                    void runLookup(String(hit.id));
                  }}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-[#F7F7F8] transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={hit.avatarUrl ?? '/assets/roblox/user_avatar.png'}
                      alt={hit.name}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover bg-[#ECEEEF]"
                    />
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-bold text-[#191B1D] truncate">
                        {hit.displayName}
                      </p>
                      <p className="text-[12px] text-[#606266] truncate">
                        @{hit.name} · ID {hit.id}
                      </p>
                    </div>
                  </div>
                  <span className="text-[12px] font-semibold text-[#0066FF] shrink-0">
                    Ver perfil
                  </span>
                </button>
              ))}
            </div>
          )}

          {result && (
            <div className="mt-4 border border-[#E6E8EB] rounded-[10px] p-4 bg-[#FAFAFB]">
              <div className="flex items-start gap-3.5">
                <img
                  src={result.user.avatarUrl ?? '/assets/roblox/user_avatar.png'}
                  alt={result.user.displayName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover bg-[#ECEEEF] border border-[#D4D6DC] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-[16px] font-bold text-[#191B1D] truncate">
                      {result.user.displayName}
                    </h4>
                    {result.user.hasVerifiedBadge && (
                      <PremiumBadgeIcon className="w-3.5 h-3.5 shrink-0" />
                    )}
                  </div>
                  <p className="text-[12.5px] text-[#606266] tabular-nums">
                    @{result.user.name} · ID {result.user.id} · {result.user.friendsCount} amigos
                  </p>
                  {result.user.description && (
                    <p className="mt-1.5 text-[12.5px] text-[#393B3D] line-clamp-2">
                      {result.user.description}
                    </p>
                  )}
                </div>
              </div>

              {result.games.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[#E6E8EB]">
                  <p className="text-[12px] font-semibold text-[#606266] mb-2">
                    Experiencias encontradas ({result.games.length})
                  </p>
                  <div className="flex gap-2 overflow-x-auto pb-1 rbx-scroll">
                    {result.games.slice(0, 4).map((g) => (
                      <div key={g.id} className="w-[104px] shrink-0">
                        <img
                          src={g.thumbnail}
                          alt={g.title}
                          referrerPolicy="no-referrer"
                          className="w-full aspect-[16/9] rounded-[6px] object-cover bg-[#ECEEEF]"
                        />
                        <p className="mt-1 text-[11px] font-semibold text-[#191B1D] truncate">
                          {g.title}
                        </p>
                        <p className="text-[10.5px] text-[#606266] flex items-center gap-1 tabular-nums">
                          <ThumbsUpSmallIcon className="w-2.5 h-2.5" />
                          {g.rating}%
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onApplyUser(result);
                    onClose();
                  }}
                  className="flex-1 h-[38px] rounded-[8px] bg-[#0066FF] hover:bg-[#0052CC] text-white text-[13.5px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Usar en Inicio</span>
                </button>
              </div>
            </div>
          )}

          {activeCustomUser && (
            <div className="mt-4 pt-3 border-t border-[#E6E8EB] flex items-center justify-between text-[12.5px]">
              <span className="flex items-center gap-1.5 text-[#191B1D] font-medium">
                <Check className="w-4 h-4 text-[#00B06F]" />
                Activo: @{activeCustomUser.name}
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetDefault();
                  onClose();
                }}
                className="text-[#0066FF] font-semibold hover:underline cursor-pointer"
              >
                Volver a VicoBrra
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
