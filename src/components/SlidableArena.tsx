import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface SlidableArenaProps {
  gradientClassName?: string;
  backdrop?: React.ReactNode;
  children: React.ReactNode;
}

export const SlidableArena: React.FC<SlidableArenaProps> = ({
  gradientClassName = 'bg-gradient-to-b from-[#DCE5EE] via-[#EFF3F6] to-[#D6DFEA]',
  backdrop,
  children,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startScrollLeft: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
  });
  const hasUserScrolledRef = useRef(false);
  const [isOffCenter, setIsOffCenter] = useState(false);

  const recenter = useCallback((smooth: boolean) => {
    const el = scrollRef.current;
    if (!el) return;
    const center = Math.max(0, (el.scrollWidth - el.clientWidth) / 2);
    if (smooth) {
      el.scrollTo({ left: center, behavior: 'smooth' });
    } else {
      el.scrollLeft = center;
    }
    setIsOffCenter(false);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => recenter(false));
    const onResize = () => {
      if (!hasUserScrolledRef.current) {
        recenter(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [recenter]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const center = (el.scrollWidth - el.clientWidth) / 2;
    const diff = Math.abs(el.scrollLeft - center);
    if (diff > 18) {
      hasUserScrolledRef.current = true;
    }
    setIsOffCenter(diff > 28);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Let native touch-pan-x handle touch scrolling with full momentum inertia
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = scrollRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
    };
    el.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active || e.pointerId !== st.pointerId) return;
    const el = scrollRef.current;
    if (!el) return;
    const dx = e.clientX - st.startX;
    el.scrollLeft = st.startScrollLeft - dx;
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active || e.pointerId !== st.pointerId) return;
    st.active = false;
    try {
      scrollRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <div className={`relative flex-1 min-h-0 overflow-hidden ${gradientClassName}`}>
      {/* Horizontal Scrollable Battlefield Only */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        style={{ WebkitOverflowScrolling: 'touch' }}
        className="w-full h-full overflow-x-auto overflow-y-hidden no-scrollbar touch-pan-x cursor-grab active:cursor-grabbing select-none"
      >
        <div
          className="relative h-full flex"
          style={{ width: 'calc(100% + 280px)', minWidth: '900px' }}
        >
          {/* Full-width continuous backdrop (e.g., skyline) */}
          {backdrop}

          {/* Full-width continuous ground track */}
          <div className="absolute bottom-0 left-0 right-0 h-[28%] bg-[#CBD5E1] border-t-2 border-[#3E4856] pointer-events-none" />

          {/* Centered Main Stage with 140px left/right slide margin so castles clear phone notches */}
          <div className="relative h-full mx-[140px] flex-1">{children}</div>
        </div>
      </div>

      {/* Subtle Slide Indicator / Recenter Action */}
      {isOffCenter ? (
        <button
          type="button"
          onClick={() => {
            hasUserScrolledRef.current = false;
            recenter(true);
          }}
          className="absolute top-2 left-1/2 -translate-x-1/2 z-20 shibu-btn rounded-lg px-2.5 py-1 flex items-center gap-1 text-[11px] font-extrabold text-[#1E293B] opacity-90 cursor-pointer"
        >
          <MoveHorizontal className="w-3.5 h-3.5 text-[#0284C7]" />
          <span>中央に戻す</span>
        </button>
      ) : (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex items-center gap-1 text-[10px] font-bold text-[#475569]/75 bg-white/55 px-2 py-0.5 rounded-md border border-[#CBD5E1]">
          <MoveHorizontal className="w-3 h-3" />
          <span>戦場横スライド可</span>
        </div>
      )}
    </div>
  );
};
