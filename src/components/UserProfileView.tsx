import React, { useState } from 'react';
import { ChevronRight, MoreHorizontal, UserCheck } from 'lucide-react';
import { FriendItem } from '../data/robloxData';
import { FriendsRow } from './FriendsRow';
import { AvatarDetails, RobloxAvatarStage } from './RobloxAvatarStage';
import { OfficialAvatar3DData } from './RobloxOfficial3DViewer';
import { PremiumBadgeIcon, RobuxIcon } from './RobloxIcons';

export interface ProfileData {
  user: {
    id: number;
    name: string;
    displayName: string;
    description: string;
    created: string;
    hasVerifiedBadge: boolean;
    isBanned: boolean;
    avatarUrl: string | null;
    fullBodyAvatarUrl?: string | null;
    avatar3d?: OfficialAvatar3DData;
    friendsCount: number;
    followersCount: number;
    followingsCount: number;
  };
  avatarDetails?: AvatarDetails;
  wearing: Array<{
    id: number;
    name: string;
    type?: string;
    price: number | null;
    isOffSale?: boolean;
    thumbnail: string | null;
  }>;
  groups: Array<{
    id: number;
    name: string;
    memberCount: number;
    roleName: string;
    isOwner: boolean;
    icon: string | null;
  }>;
  friendsAccess: 'public' | 'restricted';
  friends: FriendItem[];
}

interface UserProfileViewProps {
  profile: ProfileData | null;
  loading: boolean;
  error: string | null;
  onUseOnHome: (profile: ProfileData) => void;
  onBackToPeople: () => void;
  onSelectFriend: (friend: FriendItem | 'add') => void;
}

const DEFAULT_AVATAR_DETAILS: AvatarDetails = {
  playerAvatarType: 'R15',
  scales: { height: 1, width: 1, head: 1, depth: 1, proportion: 0, bodyType: 0 },
  bodyColors: {
    headColorId: 226,
    torsoColorId: 23,
    rightArmColorId: 226,
    leftArmColorId: 226,
    rightLegColorId: 102,
    leftLegColorId: 102,
  },
  animations: [],
  equippedItems: [],
};

export function UserProfileView({
  profile,
  loading,
  error,
  onUseOnHome,
  onBackToPeople,
  onSelectFriend,
}: UserProfileViewProps) {
  const [expandedBio, setExpandedBio] = useState(false);

  if (loading) {
    return (
      <div className="max-w-[970px] mx-auto pt-4 pb-16 animate-pulse">
        <div className="w-full h-[230px] rounded-[12px] bg-[#ECEEEF]" />
        <div className="flex items-end gap-4 -mt-[56px] ml-4">
          <div className="w-[116px] h-[116px] rounded-full bg-[#D4D6DC] border-4 border-white" />
          <div className="pb-3 space-y-2">
            <div className="h-6 w-40 bg-[#ECEEEF] rounded" />
            <div className="h-4 w-28 bg-[#ECEEEF] rounded" />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-6 gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="aspect-square rounded-[10px] bg-[#ECEEEF]" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-[780px] mx-auto pt-8">
        <div className="p-5 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] text-[14px]">
          {error ?? 'No se pudo cargar el perfil del usuario.'}
        </div>
        <button
          type="button"
          onClick={onBackToPeople}
          className="mt-4 px-4 py-2 rounded-[8px] bg-[#ECEEEF] hover:bg-[#E1E4E8] text-[13.5px] font-semibold text-[#191B1D] cursor-pointer"
        >
          Volver a resultados
        </button>
      </div>
    );
  }

  const { user, wearing, groups, friends, friendsAccess } = profile;
  const avatarDetails = profile.avatarDetails ?? DEFAULT_AVATAR_DETAILS;

  return (
    <div className="max-w-[970px] mx-auto pt-3 pb-16">
      {/* Animated Skin Stage Banner */}
      <RobloxAvatarStage
        displayName={user.displayName}
        avatarHeadshotUrl={user.avatarUrl}
        fullBodyAvatarUrl={user.fullBodyAvatarUrl ?? null}
        avatar3d={user.avatar3d}
        avatarDetails={avatarDetails}
      />

      {/* Avatar + Name + Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-2">
        <div className="flex items-end gap-4">
          <div className="relative w-[116px] h-[116px] rounded-full border-4 border-white shadow-md -mt-[58px] bg-[#ECEEEF] shrink-0 z-20">
            <img
              src={user.avatarUrl ?? '/assets/roblox/user_avatar.png'}
              alt={user.displayName}
              referrerPolicy="no-referrer"
              className="w-full h-full rounded-full object-cover"
            />
            <span
              title="En línea"
              className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-[#0084FF] border-2 border-white"
            />
          </div>

          <div className="pb-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-[24px] font-extrabold text-[#191B1D] leading-tight truncate">
                {user.displayName}
              </h1>
              {user.hasVerifiedBadge && (
                <PremiumBadgeIcon className="w-[18px] h-[18px] shrink-0" />
              )}
            </div>
            <p className="text-[14px] text-[#606266]">@{user.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 pb-1 shrink-0">
          <button
            type="button"
            onClick={() => onUseOnHome(profile)}
            className="h-[34px] px-4 rounded-[8px] bg-[#ECEEEF] hover:bg-[#E1E4E8] text-[#191B1D] text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <UserCheck className="w-4 h-4" />
            <span>Usar en Inicio</span>
          </button>
          <button
            type="button"
            onClick={onBackToPeople}
            className="h-[34px] px-4 rounded-[8px] bg-[#ECEEEF] hover:bg-[#E1E4E8] text-[#191B1D] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Resultados
          </button>
          <button
            type="button"
            aria-label="Más opciones"
            onClick={() => onUseOnHome(profile)}
            className="h-[34px] w-[36px] rounded-[8px] bg-[#ECEEEF] hover:bg-[#E1E4E8] text-[#191B1D] flex items-center justify-center transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2 px-1">
        <span className="px-3 py-1 rounded-[8px] bg-[#F2F4F5] text-[13px] font-semibold text-[#191B1D] tabular-nums">
          {user.friendsCount} Amigos
        </span>
        <span className="px-3 py-1 rounded-[8px] bg-[#F2F4F5] text-[13px] font-semibold text-[#191B1D] tabular-nums">
          {user.followersCount} Seguidores
        </span>
        <span className="px-3 py-1 rounded-[8px] bg-[#F2F4F5] text-[13px] font-semibold text-[#191B1D] tabular-nums">
          {user.followingsCount} Siguiendo
        </span>
        <span className="text-[12.5px] text-[#606266] ml-1">
          Tipo {avatarDetails.playerAvatarType}
        </span>
      </div>

      {/* Bio / Description */}
      {user.description && (
        <div className="mt-3 px-1">
          <p
            className={`text-[13.5px] text-[#191B1D] whitespace-pre-line break-words ${
              expandedBio ? '' : 'line-clamp-2'
            }`}
          >
            {user.description}
          </p>
          {user.description.length > 85 && (
            <button
              type="button"
              onClick={() => setExpandedBio((prev) => !prev)}
              className="mt-0.5 text-[13px] font-semibold text-[#606266] hover:text-[#191B1D] cursor-pointer"
            >
              {expandedBio ? 'menos' : 'más'}
            </button>
          )}
        </div>
      )}

      {/* Account animations summary */}
      {avatarDetails.animations.length > 0 && (
        <div className="mt-4 px-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#606266]">
          <span className="font-semibold text-[#191B1D]">Animaciones equipadas:</span>
          {avatarDetails.animations.slice(0, 4).map((anim, idx) => (
            <span key={anim.id}>
              {idx > 0 && <span aria-hidden="true" className="mr-3">·</span>}
              {anim.type.replace('Animation', '')}: {anim.name}
            </span>
          ))}
        </div>
      )}

      {/* Ropa actual */}
      <section className="mt-6 px-1">
        <h2 className="text-[18px] font-bold text-[#191B1D] mb-3">Ropa actual</h2>
        {wearing.length === 0 ? (
          <p className="text-[13px] text-[#606266]">
            Este avatar no tiene artículos equipados visibles públicamente.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {wearing.map((item) => (
              <div key={item.id} className="flex flex-col">
                <div className="aspect-square w-full rounded-[10px] bg-[#F2F4F5] p-2.5 flex items-center justify-center overflow-hidden">
                  {item.thumbnail ? (
                    <img
                      src={item.thumbnail}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full rounded bg-[#E3E5E8]" />
                  )}
                </div>
                <p className="mt-1.5 text-[12.5px] font-semibold text-[#191B1D] leading-snug line-clamp-2">
                  {item.name}
                </p>
                <div className="mt-0.5 text-[12px] text-[#606266] flex items-center gap-1">
                  {typeof item.price === 'number' && item.price > 0 ? (
                    <>
                      <RobuxIcon className="w-3.5 h-3.5 text-[#393B3D]" />
                      <span className="font-semibold text-[#393B3D] tabular-nums">{item.price}</span>
                    </>
                  ) : item.price === 0 ? (
                    <span>Gratis</span>
                  ) : item.isOffSale ? (
                    <span>Fuera de oferta</span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Amigos */}
      <div className="mt-7 px-1">
        <div className="flex items-center gap-1 mb-2">
          <h2 className="text-[18px] font-bold text-[#191B1D] tabular-nums">
            Amigos ({user.friendsCount})
          </h2>
          <ChevronRight className="w-5 h-5 text-[#191B1D]" />
        </div>
        <FriendsRow
          friends={friends}
          friendsCount={user.friendsCount}
          friendsRestricted={friendsAccess === 'restricted'}
          onSelectFriend={onSelectFriend}
          onViewAll={() => {}}
          hideHeader
        />
      </div>

      {/* Comunidades */}
      <section className="mt-7 px-1">
        <h2 className="text-[18px] font-bold text-[#191B1D] mb-3">Comunidades</h2>
        {groups.length === 0 ? (
          <p className="text-[13px] text-[#606266]">
            Este usuario no pertenece a comunidades públicas.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
            {groups.map((group) => (
              <div key={group.id} className="flex flex-col">
                <div className="relative aspect-square w-full rounded-[10px] overflow-hidden bg-[#ECEEEF]">
                  {group.icon ? (
                    <img
                      src={group.icon}
                      alt={group.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#E3E5E8]" />
                  )}
                  {group.isOwner && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/75 text-white text-[11px] font-bold">
                      Propietario
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-[13.5px] font-bold text-[#191B1D] truncate">
                  {group.name}
                </p>
                <p className="text-[12px] text-[#606266] tabular-nums">
                  {group.memberCount.toLocaleString('es-ES')} Miembros
                </p>
                <p className="text-[12px] text-[#606266] truncate">{group.roleName}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
