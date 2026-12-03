import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MoreHorizontal, X } from 'lucide-react';
import { FriendItem } from '../data/robloxData';
import { RobloxOfficial3DViewer } from './RobloxOfficial3DViewer';
import { PremiumBadgeIcon, RobuxIcon } from './RobloxIcons';
import { ProfileData } from './UserProfileView';

interface ProfileDrawerProps {
  isOpen: boolean;
  loading: boolean;
  error: string | null;
  profile: ProfileData | null;
  friendContext?: FriendItem | null;
  onClose: () => void;
  onOpenFullProfile: (profile: ProfileData) => void;
  onUseOnHome: (profile: ProfileData) => void;
}

export function ProfileDrawer({
  isOpen,
  loading,
  error,
  profile,
  friendContext,
  onClose,
  onOpenFullProfile,
  onUseOnHome,
}: ProfileDrawerProps) {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [rotateY, setRotateY] = useState(0);

  if (!isOpen) return null;

  const user = profile?.user;
  const wearing = profile?.wearing ?? [];
  const displayName = user?.displayName ?? friendContext?.name ?? 'Usuario';
  const username = user?.name ?? friendContext?.name ?? '';
  const avatarThumb = user?.avatarUrl ?? friendContext?.avatar ?? '/assets/roblox/user_avatar.png';
  const fullSkinUrl = user?.fullBodyAvatarUrl ?? null;
  const avatar3d = user?.avatar3d;
  const hasOfficial3D = Boolean(avatar3d?.available && avatar3d.objUrl && avatar3d.mtlUrl);
  const showOfficial3D = hasOfficial3D && viewMode === '3d';
  const officialSkinImg = fullSkinUrl ?? avatarThumb;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex justify-end"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-[435px] bg-white h-full overflow-y-auto rbx-scroll shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
        aria-label={`Perfil de ${displayName}`}
      >
        {/* Top Sunset/Scenic Hero Banner with Default Waving Avatar */}
        <div
          className="relative h-[285px] w-full shrink-0 overflow-hidden bg-gradient-to-b from-[#d97742] via-[#f0a868] to-[#b68973] select-none"
          onMouseMove={(e) => {
            if (showOfficial3D) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const norm = (e.clientX - rect.left) / rect.width - 0.5;
            setRotateY(norm * 24);
          }}
          onMouseLeave={() => setRotateY(0)}
        >
          {/* Sunset glow + water horizon */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 26% 62%, rgba(255, 232, 165, 0.95) 0%, rgba(247, 165, 86, 0.55) 28%, rgba(164, 114, 98, 0.35) 65%, rgba(84, 72, 86, 0.5) 100%)',
            }}
          />
          <div className="absolute inset-x-0 bottom-0 h-[82px] bg-gradient-to-t from-[#6b5c62]/85 via-[#9b7a72]/55 to-transparent pointer-events-none" />
          <svg
            viewBox="0 0 435 285"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
            preserveAspectRatio="none"
          >
            <path d="M320 285 L360 175 L435 155 L435 285 Z" fill="#3a3339" />
            <path d="M165 78 Q170 72 176 77 Q181 72 187 78" stroke="#443330" strokeWidth="1.8" fill="none" />
            <path d="M202 86 Q206 81 211 85 Q215 81 220 86" stroke="#443330" strokeWidth="1.5" fill="none" />
          </svg>

          {/* Close button top-left */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar perfil"
            className="absolute top-3.5 left-3.5 z-30 w-[34px] h-[34px] rounded-full bg-white hover:bg-[#F2F4F5] text-[#191B1D] shadow-md flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-[18px] h-[18px]" strokeWidth={2.2} />
          </button>

          {/* Optional 3D / 2D toggle top-right when 3D OBJ is available */}
          {profile && hasOfficial3D && (
            <button
              type="button"
              onClick={() => setViewMode((prev) => (prev === '3d' ? '2d' : '3d'))}
              className="absolute top-3.5 right-3.5 z-20 px-2.5 py-1 rounded-full bg-black/60 hover:bg-black/80 text-white text-[11px] font-bold transition-colors cursor-pointer"
            >
              {showOfficial3D ? '2D' : '3D'}
            </button>
          )}

          {/* Official 3D Waving Avatar OR Official In-Game Full-Body Skin */}
          <div className="relative z-10 w-full h-full">
            {loading ? (
              <div className="w-full h-full flex items-end justify-center pb-6">
                <div className="w-32 h-52 rounded-2xl bg-white/25 animate-pulse" />
              </div>
            ) : showOfficial3D && avatar3d ? (
              <RobloxOfficial3DViewer avatar3d={avatar3d} theme="sunset" />
            ) : (
              <div className="h-full flex items-end justify-center pb-3 pt-6 [perspective:900px]">
                <motion.div
                  animate={{
                    y: [0, -4, 0],
                    rotate: [-1.2, 1.8, -1.2],
                    rotateY,
                  }}
                  transition={{
                    y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
                    rotate: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
                    rotateY: { type: 'spring', stiffness: 160, damping: 20 },
                  }}
                  className={`${fullSkinUrl ? 'h-[248px]' : 'h-[155px] mb-6 rounded-2xl overflow-hidden border-2 border-white/35'} flex items-end justify-center`}
                >
                  <img
                    src={officialSkinImg}
                    alt={`Skin oficial de ${displayName} en Roblox`}
                    referrerPolicy="no-referrer"
                    className="h-full w-auto object-contain drop-shadow-[0_14px_22px_rgba(0,0,0,0.45)]"
                  />
                </motion.div>
              </div>
            )}
          </div>
        </div>

        {/* Profile Info & Actions */}
        <div className="px-4 pb-6 flex-1">
          <div className="flex items-end gap-3">
            <div className="relative w-[78px] h-[78px] rounded-full border-4 border-white -mt-[39px] bg-[#ECEEEF] shadow-sm shrink-0 z-20">
              <img
                src={avatarThumb}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-full h-full rounded-full object-cover"
              />
              <span
                className={`absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full border-2 border-white ${
                  friendContext?.status === 'offline' ? 'bg-[#9CA3AF]' : 'bg-[#00B06F]'
                }`}
              />
            </div>

            <div className="pb-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-[20px] font-extrabold text-[#191B1D] leading-tight truncate">
                  {displayName}
                </h2>
                {(user?.hasVerifiedBadge || friendContext?.hasPremiumBadge) && (
                  <PremiumBadgeIcon className="w-[15px] h-[15px] shrink-0" />
                )}
              </div>
              {username && (
                <p className="text-[13px] text-[#606266] truncate">@{username}</p>
              )}
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-[10px] bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px]">
              {error}
            </div>
          )}

          {loading ? (
            <div className="mt-4 space-y-3 animate-pulse">
              <div className="flex gap-2">
                <div className="h-7 w-24 rounded-[8px] bg-[#ECEEEF]" />
                <div className="h-7 w-28 rounded-[8px] bg-[#ECEEEF]" />
                <div className="h-7 w-24 rounded-[8px] bg-[#ECEEEF]" />
              </div>
              <div className="h-10 w-full rounded-[8px] bg-[#ECEEEF]" />
              <div className="grid grid-cols-3 gap-2.5 pt-2">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="aspect-square rounded-[12px] bg-[#ECEEEF]" />
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Stats Pills */}
              {user && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-[8px] bg-[#F2F4F5] text-[12.5px] font-semibold text-[#191B1D] tabular-nums">
                    {user.friendsCount} Amigos
                  </span>
                  <span className="px-3 py-1 rounded-[8px] bg-[#F2F4F5] text-[12.5px] font-semibold text-[#191B1D] tabular-nums">
                    {user.followersCount} Seguidores
                  </span>
                  <span className="px-3 py-1 rounded-[8px] bg-[#F2F4F5] text-[12.5px] font-semibold text-[#191B1D] tabular-nums">
                    {user.followingsCount} Siguiendo
                  </span>
                </div>
              )}

              {/* Currently Playing Activity Card */}
              {friendContext?.activity && (
                <div className="mt-3 rounded-[10px] border border-[#E3E5E8] bg-white p-2.5 flex items-center gap-2.5">
                  <img
                    src="/assets/roblox/game_1.png"
                    alt={friendContext.activity}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-[8px] object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-[#191B1D] truncate">
                      {friendContext.activity}
                    </p>
                    <p className="text-[11.5px] text-[#606266]">Madurez: Leve</p>
                  </div>
                </div>
              )}

              {/* Primary Action Buttons */}
              {profile && (
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenFullProfile(profile)}
                    className="flex-1 h-[38px] rounded-[8px] bg-[#335FFF] hover:bg-[#244EE8] text-white text-[14px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {friendContext?.activity ? 'Unirse' : 'Ver perfil'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUseOnHome(profile)}
                    className="flex-1 h-[38px] rounded-[8px] bg-[#ECEEEF] hover:bg-[#E1E4E8] text-[#191B1D] text-[14px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Usar en Inicio
                  </button>
                  <button
                    type="button"
                    aria-label="Ver perfil completo"
                    onClick={() => onOpenFullProfile(profile)}
                    className="w-[38px] h-[38px] rounded-[8px] bg-[#ECEEEF] hover:bg-[#E1E4E8] text-[#191B1D] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Bio if present */}
              {user?.description && (
                <p className="mt-3 text-[12.5px] text-[#393B3D] line-clamp-2 break-words">
                  {user.description}
                </p>
              )}

              {/* Ropa actual */}
              <div className="mt-5">
                <h3 className="text-[18px] font-bold text-[#191B1D] mb-2.5">Ropa actual</h3>
                {wearing.length === 0 ? (
                  <p className="text-[13px] text-[#606266]">
                    No hay prendas u objetos públicos visibles en este perfil.
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-2.5">
                    {wearing.map((item) => (
                      <div key={item.id} className="flex flex-col">
                        <div className="aspect-square w-full rounded-[12px] bg-[#F2F4F5] p-2 flex items-center justify-center overflow-hidden">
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
                        <p className="mt-1 text-[11.5px] font-semibold text-[#191B1D] truncate">
                          {item.name}
                        </p>
                        <div className="text-[11px] text-[#606266] flex items-center gap-1">
                          {typeof item.price === 'number' && item.price > 0 ? (
                            <>
                              <RobuxIcon className="w-3 h-3 text-[#393B3D]" />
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
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
