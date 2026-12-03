import React, { useState } from 'react';
import { SquarePen, X } from 'lucide-react';
import { FRIENDS_LIST } from '../data/robloxData';

export function ChatDock() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-0 right-5 z-40 w-[252px]">
      {isOpen && (
        <div className="bg-white border border-[#D4D6DC] border-b-0 rounded-t-[10px] shadow-lg overflow-hidden">
          <div className="h-[38px] px-3.5 border-b border-[#E6E8EB] flex items-center justify-between bg-[#F7F7F8]">
            <span className="text-[13.5px] font-bold text-[#191B1D]">Chat</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar chat"
              className="p-1 text-[#606266] hover:text-[#191B1D] rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="max-h-[260px] overflow-y-auto divide-y divide-[#F2F4F5] rbx-scroll">
            {FRIENDS_LIST.slice(0, 5).map((friend) => (
              <div
                key={friend.id}
                className="px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-[#F7F7F8] transition-colors"
              >
                <img
                  src={friend.avatar}
                  alt={friend.name}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-[#191B1D] truncate">
                    {friend.name}
                  </p>
                  <p className="text-[11.5px] text-[#606266] truncate">
                    {friend.activity ? `Jugando: ${friend.activity}` : 'En línea'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="w-full h-[36px] bg-white border border-[#D4D6DC] border-b-0 rounded-t-[8px] px-3.5 flex items-center justify-between shadow-[0_-1px_6px_rgba(0,0,0,0.05)] hover:bg-[#F7F7F8] transition-colors cursor-pointer"
        >
          <span className="text-[14px] font-bold text-[#191B1D]">Chat</span>
          <SquarePen className="w-[16px] h-[16px] text-[#393B3D]" strokeWidth={1.8} />
        </button>
      )}
    </div>
  );
}
