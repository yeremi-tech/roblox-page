import React, { useState } from 'react';
import { motion } from 'motion/react';
import { OfficialAvatar3DData, RobloxOfficial3DViewer } from './RobloxOfficial3DViewer';

export interface AvatarAnimationItem {
  id: number;
  name: string;
  type: string;
}

export interface EquippedSkinItem {
  id: number;
  name: string;
  type: string;
  thumbnail: string | null;
}

export interface AvatarDetails {
  playerAvatarType: string;
  scales: {
    height: number;
    width: number;
    head: number;
    depth: number;
    proportion: number;
    bodyType: number;
  };
  bodyColors: {
    headColorId: number;
    torsoColorId: number;
    rightArmColorId: number;
    leftArmColorId: number;
    rightLegColorId: number;
    leftLegColorId: number;
  };
  animations: AvatarAnimationItem[];
  equippedItems: EquippedSkinItem[];
}

interface RobloxAvatarStageProps {
  displayName: string;
  avatarHeadshotUrl: string | null;
  fullBodyAvatarUrl: string | null;
  avatar3d?: OfficialAvatar3DData;
  avatarDetails: AvatarDetails;
}

export function RobloxAvatarStage({
  displayName,
  avatarHeadshotUrl,
  fullBodyAvatarUrl,
  avatar3d,
}: RobloxAvatarStageProps) {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [rotateY, setRotateY] = useState(0);

  const hasOfficial3D = Boolean(avatar3d?.available && avatar3d.objUrl && avatar3d.mtlUrl);
  const showOfficial3D = hasOfficial3D && viewMode === '3d';
  const officialSkinImg = fullBodyAvatarUrl ?? avatarHeadshotUrl;

  return (
    <div className="relative w-full h-[235px] rounded-[12px] overflow-hidden bg-gradient-to-br from-[#1d1145] via-[#5b21b6] to-[#3b0764] select-none">
      {/* Starry meadow backdrop matching Screenshot 3 */}
      <div
        className="absolute inset-0 opacity-65 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 25%, rgba(255,255,255,0.5) 1px, transparent 1px), radial-gradient(circle at 65% 18%, rgba(255,255,255,0.4) 1px, transparent 1px), radial-gradient(circle at 82% 40%, rgba(233,213,255,0.55) 1.5px, transparent 1.5px), radial-gradient(circle at 38% 60%, rgba(216,180,254,0.45) 1px, transparent 1px)',
          backgroundSize: '180px 180px',
        }}
      />
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#2e1065]/95 to-transparent pointer-events-none" />

      {/* Clean top-right 3D/2D toggle only when official 3D is available */}
      {hasOfficial3D && (
        <div className="absolute top-3 right-3 z-20">
          <button
            type="button"
            onClick={() => setViewMode((prev) => (prev === '3d' ? '2d' : '3d'))}
            className="px-2.5 py-1 rounded-[6px] bg-black/60 hover:bg-black/80 text-white text-[12px] font-bold transition-colors cursor-pointer"
          >
            {showOfficial3D ? '2D' : '3D'}
          </button>
        </div>
      )}

      {/* Official 3D Waving Avatar OR Official In-Game Roblox Skin */}
      <div
        className="relative z-10 w-full h-full"
        onMouseMove={(e) => {
          if (showOfficial3D) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const norm = (e.clientX - rect.left) / rect.width - 0.5;
          setRotateY(norm * 22);
        }}
        onMouseLeave={() => setRotateY(0)}
      >
        {showOfficial3D && avatar3d ? (
          <RobloxOfficial3DViewer avatar3d={avatar3d} theme="meadow" />
        ) : (
          <div className="h-full flex items-end justify-center pb-3 [perspective:900px]">
            {officialSkinImg && (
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
                className={`${fullBodyAvatarUrl ? 'h-[205px]' : 'h-[145px] mb-5 rounded-2xl overflow-hidden border-2 border-white/25'} flex items-end justify-center`}
              >
                <img
                  src={officialSkinImg}
                  alt={`Skin oficial de ${displayName} en Roblox`}
                  referrerPolicy="no-referrer"
                  className="h-full w-auto object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.48)]"
                />
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
