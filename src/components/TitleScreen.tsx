import React from 'react';
import { Play } from 'lucide-react';
import { sound } from '../utils/sound';
import { CatSprite } from './CatSprite';

interface TitleScreenProps {
  onStart: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStart }) => {
  return (
    <div className="w-full h-[100dvh] bg-[#EFF3F6] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      <div className="max-w-lg w-full flex flex-col items-center">
        <div className="flex items-center justify-center gap-4 mb-3">
          <CatSprite catId="tank_shibunyan" size={62} />
          <CatSprite catId="shibunyan" size={76} className="animate-float-slow" />
          <CatSprite catId="banchou_nyan" size={62} />
        </div>

        <p className="text-xs font-bold tracking-[0.25em] text-[#475569] mb-1">
          SHIBUNYAN WARS
        </p>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-[#0F172A] tracking-wider mb-2">
          渋にゃん戦争
        </h1>
        <p className="text-xs sm:text-sm text-[#475569] mb-6 max-w-md">
          日本全国を舞台に、クセが強くて渋いネコたちが大暴れする横スクロール防衛バトル。
        </p>

        <button
          type="button"
          onClick={() => {
            sound.playMeow();
            onStart();
          }}
          className="shibu-cta rounded-2xl px-10 py-3.5 flex items-center gap-2.5 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-[#0F172A] text-[#0F172A]" />
          <span className="text-lg font-extrabold tracking-wide text-[#0F172A]">
            基地へ入る / ENTER HOME
          </span>
        </button>
      </div>
    </div>
  );
};
