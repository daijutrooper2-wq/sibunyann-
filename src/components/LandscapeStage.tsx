import React, { useEffect, useState } from 'react';

const BASE_DESIGN_W = 960;
const BASE_DESIGN_H = 540;

interface LandscapeStageProps {
  children: React.ReactNode;
  className?: string;
}

export const LandscapeStage: React.FC<LandscapeStageProps> = ({
  children,
  className = '',
}) => {
  const [layoutMetrics, setLayoutMetrics] = useState(() => ({
    scale: 1,
    stageW: BASE_DESIGN_W,
    stageH: BASE_DESIGN_H,
  }));

  useEffect(() => {
    const updateScale = () => {
      const vw = window.visualViewport?.width ?? window.innerWidth;
      const vh = window.visualViewport?.height ?? window.innerHeight;
      if (vw <= 0 || vh <= 0) return;

      const scale = Math.min(vw / BASE_DESIGN_W, vh / BASE_DESIGN_H);
      const safeScale = Math.max(0.35, scale);

      setLayoutMetrics({
        scale: safeScale,
        stageW: Math.max(BASE_DESIGN_W, vw / safeScale),
        stageH: Math.max(BASE_DESIGN_H, vh / safeScale),
      });
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    window.addEventListener('orientationchange', updateScale);
    window.visualViewport?.addEventListener('resize', updateScale);
    return () => {
      window.removeEventListener('resize', updateScale);
      window.removeEventListener('orientationchange', updateScale);
      window.visualViewport?.removeEventListener('resize', updateScale);
    };
  }, []);

  return (
    <div className="relative w-full h-[100dvh] bg-[#EFF3F6] text-[#111827] overflow-hidden flex items-center justify-center">
      {/* Full-bleed subtle architectural ambient backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 45%, #FFFFFF 0%, #EFF3F6 65%, #E4EBF1 100%)',
        }}
      />

      <div
        className={`relative shrink-0 flex flex-col justify-between safe-area-pad ${className}`}
        style={{
          width: `${layoutMetrics.stageW}px`,
          height: `${layoutMetrics.stageH}px`,
          transform: `scale(${layoutMetrics.scale})`,
          transformOrigin: 'center center',
        }}
      >
        {children}
      </div>
    </div>
  );
};
