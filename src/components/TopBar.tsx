import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CirclePlay,
  Search,
  Settings,
  ShoppingBag,
  Store,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react';
import { TOP_NAV_LINKS } from '../data/robloxData';
import { PremiumBadgeIcon, RobloxWordmark, RobuxIcon } from './RobloxIcons';

export type SearchScope = 'games' | 'people' | 'marketplace' | 'communities' | 'creator-store';

interface TopBarProps {
  activeTopNav: string;
  onSelectTopNav: (id: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchScopeSubmit: (query: string, scope: SearchScope) => void;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  onOpenRobux: () => void;
  onOpenUserLookup: () => void;
  userName?: string;
  userAvatar?: string;
}

const SEARCH_SCOPES: Array<{
  id: SearchScope;
  suffix: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'games', suffix: 'en Juegos', icon: CirclePlay },
  { id: 'people', suffix: 'en Gente', icon: UserRound },
  { id: 'marketplace', suffix: 'en Mercado', icon: ShoppingBag },
  { id: 'communities', suffix: 'en Comunidades', icon: UsersRound },
  { id: 'creator-store', suffix: 'en Tienda de creadores', icon: Store },
];

export function TopBar({
  activeTopNav,
  onSelectTopNav,
  searchQuery,
  onSearchChange,
  onSearchScopeSubmit,
  onOpenNotifications,
  onOpenSettings,
  onOpenRobux,
  onOpenUserLookup,
  userName = 'VicoBrra',
  userAvatar = '/assets/roblox/user_avatar.png',
}: TopBarProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const trimmedQuery = searchQuery.trim();
  const showDropdown = isDropdownOpen && trimmedQuery.length > 0;

  function triggerScope(scope: SearchScope) {
    if (!trimmedQuery) return;
    setIsDropdownOpen(false);
    onSearchScopeSubmit(trimmedQuery, scope);
  }

  return (
    <header className="h-[42px] w-full bg-[#F7F7F8] border-b border-[#DCDFE4] px-4 flex items-center justify-between shrink-0 z-40">
      {/* Left: Logo + Nav Links */}
      <div className="flex items-center gap-7 min-w-0">
        <button
          type="button"
          onClick={() => onSelectTopNav('inicio')}
          className="flex items-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#191B1D] rounded"
          aria-label="Inicio de Roblox"
        >
          <RobloxWordmark className="h-[18px] w-auto" />
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Navegación principal">
          {TOP_NAV_LINKS.map((item) => {
            const isActive = activeTopNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTopNav(item.id)}
                className={`text-[14.5px] whitespace-nowrap shrink-0 cursor-pointer transition-colors pb-0.5 ${
                  isActive
                    ? 'font-bold text-[#191B1D] border-b-2 border-[#191B1D]'
                    : 'font-semibold text-[#191B1D] hover:text-[#4B4E52]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Center: Search Input + Roblox Scope Dropdown */}
      <div ref={searchContainerRef} className="relative flex-1 max-w-[398px] mx-4">
        <div
          className={`relative flex items-center h-[28px] w-full rounded-[6px] border transition-colors ${
            showDropdown
              ? 'bg-white border-[#8C9096]'
              : 'bg-[#E8EAED]/80 border-[#D4D6DC] focus-within:border-[#8C9096] focus-within:bg-white'
          }`}
        >
          <Search className="w-[15px] h-[15px] text-[#606266] ml-2.5 shrink-0" strokeWidth={2} />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setIsDropdownOpen(true)}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setIsDropdownOpen(true);
              setHighlightedIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setIsDropdownOpen(true);
                setHighlightedIdx((prev) => (prev + 1) % SEARCH_SCOPES.length);
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setIsDropdownOpen(true);
                setHighlightedIdx((prev) => (prev - 1 + SEARCH_SCOPES.length) % SEARCH_SCOPES.length);
              } else if (e.key === 'Escape') {
                setIsDropdownOpen(false);
              } else if (e.key === 'Enter' && trimmedQuery) {
                e.preventDefault();
                triggerScope(SEARCH_SCOPES[highlightedIdx]?.id ?? 'people');
              }
            }}
            placeholder="Buscar"
            aria-label="Buscar experiencias o usuarios"
            className="w-full h-full bg-transparent pl-2 pr-7 text-[13.5px] text-[#191B1D] placeholder:text-[#606266] focus:outline-none"
          />

          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setIsDropdownOpen(false);
              }}
              aria-label="Limpiar búsqueda"
              className="absolute right-1.5 w-[16px] h-[16px] rounded-full bg-[#606266] hover:bg-[#393B3D] text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-[11px] h-[11px]" strokeWidth={2.5} />
            </button>
          )}
        </div>

        {/* Exact Roblox Search Autocomplete Dropdown */}
        {showDropdown && (
          <div
            role="listbox"
            className="absolute left-[-16px] right-[-16px] top-[35px] bg-white border border-[#D4D6DC] rounded-[8px] shadow-[0_8px_24px_rgba(0,0,0,0.14)] overflow-hidden z-50 py-1"
          >
            {SEARCH_SCOPES.map((scope, index) => {
              const Icon = scope.icon;
              const isHighlighted = index === highlightedIdx;
              return (
                <button
                  key={scope.id}
                  type="button"
                  role="option"
                  aria-selected={isHighlighted}
                  onMouseEnter={() => setHighlightedIdx(index)}
                  onClick={() => triggerScope(scope.id)}
                  className={`w-full px-3.5 py-2.5 flex items-center gap-3 text-left text-[13.5px] transition-colors cursor-pointer ${
                    isHighlighted ? 'bg-[#ECEEEF]' : 'bg-white hover:bg-[#F4F5F7]'
                  }`}
                >
                  <Icon className="w-[16px] h-[16px] text-[#606266] shrink-0" strokeWidth={1.8} />
                  <span className="truncate">
                    <span className="font-semibold text-[#191B1D]">{trimmedQuery}</span>{' '}
                    <span className="text-[#606266] font-normal">{scope.suffix}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: User + Bell + Robux + Settings */}
      <div className="flex items-center gap-3.5 shrink-0">
        <button
          type="button"
          onClick={onOpenUserLookup}
          title="Cambiar o buscar usuario real de Roblox"
          className="hidden sm:flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition-opacity rounded px-1 py-0.5"
        >
          <img
            src={userAvatar}
            alt={userName}
            referrerPolicy="no-referrer"
            className="w-[24px] h-[24px] rounded-full object-cover border border-[#D4D6DC]"
          />
          <span className="text-[13px] font-medium text-[#191B1D] whitespace-nowrap max-w-[110px] truncate">
            {userName}
          </span>
          <PremiumBadgeIcon className="w-[13px] h-[13px]" />
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label="Notificaciones"
          className="p-1 text-[#191B1D] hover:bg-[#E8EAED] rounded-md transition-colors cursor-pointer"
        >
          <Bell className="w-[19px] h-[19px]" strokeWidth={1.8} />
        </button>

        <button
          type="button"
          onClick={onOpenRobux}
          aria-label="Saldo de Robux: 30K"
          className="flex items-center gap-1 px-1.5 py-0.5 text-[#191B1D] hover:bg-[#E8EAED] rounded-md transition-colors cursor-pointer"
        >
          <RobuxIcon className="w-[19px] h-[19px]" />
          <span className="text-[14px] font-semibold tabular-nums">30K</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Configuración"
          className="p-1 text-[#191B1D] hover:bg-[#E8EAED] rounded-md transition-colors cursor-pointer"
        >
          <Settings className="w-[19px] h-[19px]" strokeWidth={1.8} />
        </button>
      </div>
    </header>
  );
}
