import React from 'react';
import {
  ArrowLeftRight,
  Backpack,
  Gift,
  Home,
  Megaphone,
  MessageSquare,
  Store,
  User,
  UserRound,
  Users,
  UsersRound,
} from 'lucide-react';
import { SIDEBAR_NAV_ITEMS } from '../data/robloxData';
import { PremiumBadgeIcon, RobloxPlusHexIcon } from './RobloxIcons';

interface SidebarProps {
  activeNav: string;
  onSelectNav: (id: string) => void;
  onOpenPromo: () => void;
  onOpenUserLookup: () => void;
  userName?: string;
  userAvatar?: string;
}

function getSidebarIcon(id: string, isActive: boolean) {
  const strokeWidth = isActive ? 2.2 : 1.75;
  const cls = 'w-[19px] h-[19px] shrink-0 text-[#191B1D]';
  switch (id) {
    case 'inicio':
      return <Home className={cls} strokeWidth={strokeWidth} fill={isActive ? '#191B1D' : 'none'} />;
    case 'perfil':
      return <UserRound className={cls} strokeWidth={strokeWidth} />;
    case 'roblox-plus':
      return <RobloxPlusHexIcon className={cls} />;
    case 'mensajes':
      return <MessageSquare className={cls} strokeWidth={strokeWidth} />;
    case 'amigos':
      return <Users className={cls} strokeWidth={strokeWidth} />;
    case 'avatar':
      return <User className={cls} strokeWidth={strokeWidth} />;
    case 'inventario':
      return <Backpack className={cls} strokeWidth={strokeWidth} />;
    case 'intercambiar':
      return <ArrowLeftRight className={cls} strokeWidth={strokeWidth} />;
    case 'comunidades':
      return <UsersRound className={cls} strokeWidth={strokeWidth} />;
    case 'sala-prensa':
      return <Megaphone className={cls} strokeWidth={strokeWidth} />;
    case 'tienda-oficial':
      return <Store className={cls} strokeWidth={strokeWidth} />;
    case 'tarjetas-regalo':
      return <Gift className={cls} strokeWidth={strokeWidth} />;
    default:
      return <Home className={cls} strokeWidth={strokeWidth} />;
  }
}

export function Sidebar({
  activeNav,
  onSelectNav,
  onOpenPromo,
  onOpenUserLookup,
  userName = 'VicoBrra',
  userAvatar = '/assets/roblox/user_avatar.png',
}: SidebarProps) {
  return (
    <aside className="hidden lg:flex flex-col w-[228px] shrink-0 bg-white border-r border-[#E6E8EB] h-full overflow-y-auto rbx-scroll select-none">
      <div className="px-2.5 pt-2.5 pb-2 flex flex-col gap-2">
        {/* User row */}
        <button
          type="button"
          onClick={onOpenUserLookup}
          title="Buscar o cambiar usuario real de Roblox"
          className="flex items-center gap-2 px-1.5 py-1 rounded-[8px] hover:bg-[#F2F4F5] transition-colors cursor-pointer text-left"
        >
          <img
            src={userAvatar}
            alt={userName}
            referrerPolicy="no-referrer"
            className="w-[22px] h-[22px] rounded-full object-cover border border-[#D4D6DC] shrink-0"
          />
          <span className="text-[14px] font-bold text-[#191B1D] truncate">{userName}</span>
          <PremiumBadgeIcon className="w-[13px] h-[13px] shrink-0" />
        </button>

        {/* Share Plus promo box */}
        <button
          type="button"
          onClick={onOpenPromo}
          className="w-full rounded-[10px] border border-[#D4D6DC] bg-white hover:bg-[#F7F7F8] transition-colors px-2.5 py-2 flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <RobloxPlusHexIcon className="w-[20px] h-[20px] text-[#191B1D] shrink-0" />
            <span className="text-[11px] leading-[1.25] font-medium text-[#191B1D]">
              Comparte Plus y
              <br />
              obtén 100 Robux
            </span>
          </div>
          <span className="bg-[#232527] text-white text-[10.5px] font-semibold px-2 py-[2px] rounded-full shrink-0">
            Nuevo
          </span>
        </button>

        {/* Nav Links */}
        <nav className="flex flex-col gap-[2px] mt-0.5" aria-label="Menú lateral">
          {SIDEBAR_NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                className={`w-full flex items-center justify-between px-2.5 h-[36px] rounded-[8px] text-[14px] transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#EAECEF] font-bold text-[#191B1D]'
                    : 'font-semibold text-[#191B1D] hover:bg-[#F4F5F7]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  {getSidebarIcon(item.id, isActive)}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="bg-[#0066FF] text-white text-[11px] font-bold min-w-[20px] h-[18px] px-1.5 rounded-full flex items-center justify-center tabular-nums shrink-0">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Promo Event Image Peek */}
      <div className="mt-auto px-2.5 pt-3">
        <button
          type="button"
          onClick={onOpenPromo}
          className="block w-full rounded-t-[8px] overflow-hidden cursor-pointer hover:opacity-95 transition-opacity"
          aria-label="Evento destacado"
        >
          <img
            src="/assets/roblox/promo_banner.png"
            alt="Evento destacado"
            referrerPolicy="no-referrer"
            className="w-full h-[92px] object-cover object-top"
          />
        </button>
      </div>
    </aside>
  );
}
