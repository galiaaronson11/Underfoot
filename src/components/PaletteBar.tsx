import React from 'react';
import {CREATURE_LIST} from '../constants/creatures';
import {ActiveEffectsStatus, CreatureType} from '../types/studio';
import {CreatureIcon} from './CreatureIcon';

interface PaletteBarProps {
  activeCreature: CreatureType;
  onSelectCreature: (creature: CreatureType) => void;
  activeEffects: ActiveEffectsStatus;
}

const TERRARIUM_ANIM_CLASS: Record<CreatureType, string> = {
  ant: 'anim-terrarium-ant',
  ladybug: 'anim-terrarium-crawl',
  bee: 'anim-terrarium-wing',
  dung_beetle: 'anim-terrarium-crawl',
  fly: 'anim-terrarium-wing',
  butterfly: 'anim-terrarium-wing',
  dragonfly: 'anim-terrarium-wing',
  cricket: 'anim-terrarium-crawl',
  mantis: 'anim-terrarium-crawl',
  firefly: 'anim-terrarium-wing',
};

export const PaletteBar: React.FC<PaletteBarProps> = ({
  activeCreature,
  onSelectCreature,
  activeEffects,
}) => {
  const activeLabels: string[] = [];
  if (activeEffects.shoes) activeLabels.push('נעליים מנקות');
  if (activeEffects.quake) activeLabels.push('רעידת אדמה');
  if (activeEffects.windCleared)
    activeLabels.push('הרוח העיפה את החרקים (לחץ רוח או צייר מחדש להחזרה)');
  if (activeEffects.flashlight) activeLabels.push('פנס מאיר');
  if (activeEffects.vortex) activeLabels.push('מערבולת מקומית');

  return (
    <div className="w-full max-w-full flex flex-col items-center gap-1.5 shrink-0">
      {/* Living Terrarium Bar — 10 Color-Insects */}
      <div className="w-full max-w-fit bg-[#23201B]/95 border border-[#38332B] rounded-2xl px-2 py-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.38)] flex items-center justify-start 2xl:justify-center gap-1.5 overflow-x-auto">
        {CREATURE_LIST.map((creature) => {
          const isActive = activeCreature === creature.id;
          return (
            <button
              key={creature.id}
              type="button"
              onClick={() => onSelectCreature(creature.id)}
              title={`${creature.hebrewName} (${creature.colorName}) — ${creature.behaviorLabel}`}
              className={`relative flex items-center gap-2 px-2 py-1.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-[#363129] border-amber-400/75 shadow-sm'
                  : 'bg-[#2B2721]/80 border-transparent hover:bg-[#322D26] hover:border-[#494237]'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-white/30"
                style={{backgroundColor: creature.hex}}
              />
              <div className="w-8 h-8 rounded-lg bg-[#EFEAD9] border border-[#D4CCB8] flex items-center justify-center shrink-0 shadow-inner overflow-hidden">
                <CreatureIcon
                  type={creature.id}
                  className={`w-7 h-7 ${TERRARIUM_ANIM_CLASS[creature.id]}`}
                />
              </div>
              <div className="text-right leading-tight">
                <div className="text-xs font-semibold text-[#F3EFE6] whitespace-nowrap">
                  {creature.hebrewName}
                </div>
                <div className="text-[11px] text-[#B5AD9E] whitespace-nowrap">
                  {creature.colorName}
                </div>
              </div>
              <span className="font-mono-nums text-[10px] text-[#8E8575] mr-0.5 hidden sm:inline">
                {creature.shortcut}
              </span>
            </button>
          );
        })}
      </div>

      {/* Concise Shortcuts & Active Effects Legend */}
      <div className="w-full px-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-[11px] text-[#9B9384] text-center">
        <span>
          <span className="font-mono-nums text-[#C9C1B0]">1–9, 0</span> חרקים
          {' · '}
          <span className="font-mono-nums text-[#C9C1B0]">Space</span> רוח
          {' · '}
          <span className="font-mono-nums text-[#C9C1B0]">K</span> נעליים
          {' · '}
          <span className="font-mono-nums text-[#C9C1B0]">Q</span> רעידה
          {' · '}
          <span className="font-mono-nums text-[#C9C1B0]">L</span> פנס
          {' · '}
          <span className="font-mono-nums text-[#C9C1B0]">V</span> מערבולת
          {' · '}
          <span className="font-mono-nums text-[#C9C1B0]">P</span> החלפה
          {' · '}
          <span className="font-mono-nums text-[#C9C1B0]">C</span> ניקוי
          {' · '}
          <span className="font-mono-nums text-[#C9C1B0]">Ctrl+Z</span> ביטול
        </span>

        {activeLabels.length > 0 && (
          <span className="text-amber-300/95 font-medium">
            פעיל: {activeLabels.join(' · ')}
          </span>
        )}
      </div>
    </div>
  );
};
