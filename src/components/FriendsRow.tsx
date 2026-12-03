import React from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { FRIENDS_LIST, FriendItem } from '../data/robloxData';
import { PremiumBadgeIcon } from './RobloxIcons';

interface FriendsRowProps {
  friends?: FriendItem[];
  friendsCount?: number;
  friendsRestricted?: boolean;
  hideHeader?: boolean;
  onSelectFriend: (friend: FriendItem | 'add') => void;
  onViewAll: () => void;
}

export function FriendsRow({
  friends = FRIENDS_LIST,
  friendsCount = 20,
  friendsRestricted = false,
  hideHeader = false,
  onSelectFriend,
  onViewAll,
}: FriendsRowProps) {
  return (
    <section aria-labelledby="friends-heading" className={hideHeader ? 'mt-1' : 'mt-3'}>
      {!hideHeader && (
        <div className="flex items-center justify-between mb-3">
          <h2 id="friends-heading" className="text-[18px] font-bold text-[#191B1D] tracking-[-0.01em] tabular-nums">
            Amigos ({friendsCount})
          </h2>
          <button
            type="button"
            onClick={onViewAll}
            className="flex items-center gap-1 text-[13.5px] font-semibold text-[#191B1D] hover:underline cursor-pointer whitespace-nowrap"
          >
            <span>Ver todo</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      )}

      {friendsRestricted && friends.length === 0 ? (
        <div className="py-3 px-4 rounded-[10px] border border-[#E6E8EB] bg-[#F7F7F8] text-[13px] text-[#606266]">
          Este usuario tiene {friendsCount} amigos, pero Roblox requiere sesión autenticada para listar la lista de amigos de cuentas externas.
        </div>
      ) : (
        <div className="flex items-start gap-[24px] overflow-x-auto pb-2 rbx-scroll">
          {/* Añadir amigos */}
          <button
            type="button"
            onClick={() => onSelectFriend('add')}
            className="group flex flex-col items-center w-[84px] shrink-0 cursor-pointer"
          >
            <div className="relative w-[80px] h-[80px] rounded-full bg-[#ECEEEF] group-hover:bg-[#E1E4E8] transition-colors flex items-center justify-center">
              <Plus className="w-[32px] h-[32px] text-[#232527]" strokeWidth={2} />
              <span className="absolute -top-0.5 right-0 w-[23px] h-[23px] rounded-full bg-[#0066FF] text-white text-[12px] font-bold flex items-center justify-center border-2 border-white tabular-nums">
                2
              </span>
            </div>
            <span className="mt-1.5 text-[12.5px] font-semibold text-[#191B1D] leading-tight text-center truncate w-full">
              Añadir amigos
            </span>
          </button>

          {/* Friends */}
          {friends.map((friend) => (
            <button
              key={friend.id}
              type="button"
              onClick={() => onSelectFriend(friend)}
              className="group flex flex-col items-center w-[84px] shrink-0 cursor-pointer"
            >
              <div className="relative w-[80px] h-[80px] rounded-full overflow-hidden bg-[#ECEEEF] group-hover:ring-2 group-hover:ring-[#D4D6DC] transition-all">
                <img
                  src={friend.avatar}
                  alt={friend.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="mt-1.5 flex items-center justify-center gap-0.5 max-w-full">
                <span className="text-[12.5px] font-semibold text-[#191B1D] leading-tight truncate">
                  {friend.name}
                </span>
                {friend.hasPremiumBadge && (
                  <PremiumBadgeIcon className="w-[11px] h-[11px] shrink-0" />
                )}
              </div>

              {friend.activity && (
                <span className="text-[11px] text-[#606266] leading-tight truncate w-full text-center mt-0.5">
                  {friend.activity}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
