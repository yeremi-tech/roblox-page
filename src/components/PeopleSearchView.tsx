import React, { useState } from 'react';
import { Globe, Search } from 'lucide-react';
import { PremiumBadgeIcon } from './RobloxIcons';
import { SearchUserHit } from './UserLookupModal';

interface PeopleSearchViewProps {
  query: string;
  results: SearchUserHit[];
  loading: boolean;
  error: string | null;
  activeUserId?: number | null;
  onSearchSubmit: (newQuery: string) => void;
  onSelectUser: (user: SearchUserHit) => void;
}

const FOOTER_LINKS = [
  'Quiénes somos',
  'Empleo',
  'Sala de prensa',
  'Padres',
  'Comprar tarjetas regalo',
  'Ayuda',
  'Términos',
  'Accesibilidad',
  'Privacidad',
];

export function PeopleSearchView({
  query,
  results,
  loading,
  error,
  activeUserId,
  onSearchSubmit,
  onSelectUser,
}: PeopleSearchViewProps) {
  const [localInput, setLocalInput] = useState(query);

  React.useEffect(() => {
    setLocalInput(query);
  }, [query]);

  return (
    <div className="max-w-[780px] mx-auto pt-4 pb-12 flex flex-col min-h-[calc(100vh-110px)] justify-between">
      <div>
        <h1 className="text-[15px] text-[#191B1D] mb-3">
          <span>Resultados de personas para </span>
          <span className="font-bold">{query}</span>
        </h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (localInput.trim()) {
              onSearchSubmit(localInput.trim());
            }
          }}
          className="relative flex items-center h-[38px] w-full rounded-[8px] border border-[#C6C9CE] bg-white px-3 focus-within:border-[#191B1D] transition-colors"
        >
          <Search className="w-[17px] h-[17px] text-[#606266] shrink-0" strokeWidth={2} />
          <input
            type="text"
            value={localInput}
            onChange={(e) => setLocalInput(e.target.value)}
            placeholder="Buscar personas en Roblox"
            aria-label="Buscar personas"
            className="w-full h-full bg-transparent pl-2.5 pr-2 text-[14px] text-[#191B1D] placeholder:text-[#606266] focus:outline-none"
          />
        </form>

        {error && (
          <div className="mt-4 p-3.5 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] text-[13.5px]">
            {error}
          </div>
        )}

        {loading && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="rounded-[10px] border border-[#E3E5E8] bg-white p-3.5 animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="w-[82px] h-[82px] rounded-full bg-[#ECEEEF] shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-[#ECEEEF] rounded w-3/4" />
                    <div className="h-3 bg-[#ECEEEF] rounded w-1/2" />
                    <div className="h-3 bg-[#ECEEEF] rounded w-2/3" />
                  </div>
                </div>
                <div className="mt-3 h-[34px] rounded-[8px] bg-[#ECEEEF]" />
              </div>
            ))}
          </div>
        )}

        {!loading && !error && results.length === 0 && (
          <div className="mt-6 py-12 px-6 rounded-[10px] border border-[#E3E5E8] bg-[#FAFAFB] text-center">
            <p className="text-[15px] font-semibold text-[#191B1D]">
              No se encontraron personas para &ldquo;{query}&rdquo;
            </p>
            <p className="mt-1 text-[13px] text-[#606266]">
              Prueba escribiendo otro nombre de usuario de Roblox.
            </p>
          </div>
        )}

        {!loading && !error && results.length > 0 && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {results.map((person) => {
              const isSelf = activeUserId === person.id;
              return (
                <div
                  key={person.id}
                  onClick={() => onSelectUser(person)}
                  className="rounded-[10px] border border-[#E3E5E8] bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-[0_3px_10px_rgba(0,0,0,0.08)] transition-shadow cursor-pointer flex flex-col justify-between"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={person.avatarUrl ?? '/assets/roblox/user_avatar.png'}
                      alt={person.displayName}
                      referrerPolicy="no-referrer"
                      className="w-[82px] h-[82px] rounded-full object-cover bg-[#ECEEEF] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="text-[14.5px] font-bold text-[#191B1D] truncate">
                          {person.displayName}
                        </span>
                        {person.hasVerifiedBadge && (
                          <PremiumBadgeIcon className="w-[13px] h-[13px] shrink-0" />
                        )}
                      </div>
                      <p className="text-[12.5px] text-[#606266] truncate">@{person.name}</p>
                      <p className="mt-0.5 text-[11.5px] text-[#606266] truncate tabular-nums">
                        {isSelf ? 'Este eres tú' : `ID ${person.id}`}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectUser(person);
                    }}
                    className="mt-3 w-full h-[34px] rounded-[8px] bg-[#ECEEEF] hover:bg-[#E1E4E8] text-[#191B1D] text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    {isSelf ? 'Este eres tú' : 'Ver perfil'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Classic Roblox Search Footer */}
      <footer className="mt-16 pt-6 border-t border-[#E6E8EB]/60 text-center">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13.5px] font-semibold text-[#606266]">
          {FOOTER_LINKS.map((label) => (
            <span key={label} className="hover:text-[#191B1D] cursor-default">
              {label}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
          <div className="inline-flex items-center justify-between gap-4 h-[38px] px-3.5 rounded-[8px] border border-[#C6C9CE] bg-white text-[13.5px] text-[#191B1D] min-w-[205px]">
            <span className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#606266]" />
              <span>Español (España)</span>
            </span>
            <span className="text-[#606266] text-[11px]">▾</span>
          </div>

          <p className="text-[11px] text-[#606266] leading-relaxed max-w-[500px]">
            ©2026 Roblox Corporation. Roblox, el logotipo de Roblox y Powering Imagination son algunas de nuestras marcas registradas y no registradas en los Estados Unidos y otros países.
          </p>
        </div>
      </footer>
    </div>
  );
}
