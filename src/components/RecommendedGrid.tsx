import React from 'react';
import { GameItem } from '../data/robloxData';
import { ThumbsUpSmallIcon } from './RobloxIcons';

interface RecommendedGridProps {
  games: GameItem[];
  onSelectGame: (game: GameItem) => void;
  searchQuery: string;
  onClearSearch: () => void;
}

export function RecommendedGrid({
  games,
  onSelectGame,
  searchQuery,
  onClearSearch,
}: RecommendedGridProps) {
  return (
    <section aria-labelledby="recommended-heading" className="mt-6">
      <h2
        id="recommended-heading"
        className="text-[18px] font-bold text-[#191B1D] tracking-[-0.01em] mb-3"
      >
        Recomendadas para ti
      </h2>

      {games.length === 0 ? (
        <div className="py-12 px-6 rounded-[10px] border border-[#E6E8EB] bg-[#F7F7F8] text-center">
          <p className="text-[15px] font-semibold text-[#191B1D]">
            No se encontraron experiencias para &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={onClearSearch}
            className="mt-3 px-4 py-1.5 rounded-[8px] bg-[#191B1D] text-white text-[13px] font-semibold hover:bg-[#393B3D] transition-colors cursor-pointer"
          >
            Mostrar todas
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-6">
          {games.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => onSelectGame(game)}
              className="group flex flex-col text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#191B1D] rounded-[10px]"
            >
              <div className="w-full aspect-[16/9] rounded-[10px] overflow-hidden bg-[#ECEEEF]">
                <img
                  src={game.thumbnail}
                  alt={game.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </div>

              <h3 className="mt-2 text-[14.5px] font-bold text-[#191B1D] leading-[1.3] truncate w-full group-hover:underline">
                {game.title}
              </h3>

              <div className="mt-0.5 flex items-center gap-1 text-[12px] text-[#606266] leading-tight">
                {game.isAd && (
                  <>
                    <span>Anuncio</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <ThumbsUpSmallIcon className="w-[13px] h-[13px] text-[#606266] shrink-0" />
                <span className="tabular-nums">Valoración {game.rating}%</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
