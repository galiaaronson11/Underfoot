import React from 'react';
import {
  Activity,
  Download,
  Eye,
  Flashlight,
  Footprints,
  Orbit,
  RotateCcw,
  Trash2,
  Undo2,
  Wind,
} from 'lucide-react';
import {BRUSH_SIZES, NATURE_SCENES} from '../constants/creatures';
import {ActiveEffectsStatus, NatureSceneId} from '../types/studio';

interface TopBarProps {
  brushSizeIndex: number;
  onBrushSizeChange: (idx: number) => void;
  natureScene: NatureSceneId;
  onNatureSceneChange: (scene: NatureSceneId) => void;
  highlightMode: boolean;
  onToggleHighlight: () => void;
  activeEffects: ActiveEffectsStatus;
  onTriggerShoes: () => void;
  onTriggerQuake: () => void;
  onTriggerWind: () => void;
  onToggleFlashlight: () => void;
  onTriggerVortex: () => void;
  onNextCreature: () => void;
  onUndo: () => void;
  onClear: () => void;
  onExportPng: () => void;
  hasContent: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  brushSizeIndex,
  onBrushSizeChange,
  natureScene,
  onNatureSceneChange,
  highlightMode,
  onToggleHighlight,
  activeEffects,
  onTriggerShoes,
  onTriggerQuake,
  onTriggerWind,
  onToggleFlashlight,
  onTriggerVortex,
  onNextCreature,
  onUndo,
  onClear,
  onExportPng,
  hasContent,
}) => {
  return (
    <header className="min-h-14 py-1.5 px-3 sm:px-5 bg-[#23201B] border-b border-[#38332B] flex items-center justify-between gap-2.5 shrink-0">
      {/* Brand Title */}
      <div className="flex items-baseline gap-2 shrink-0">
        <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#F3EFE6] whitespace-nowrap">
          חרקי הצבע
        </h1>
        <span className="text-xs text-[#A39B8B] hidden xl:inline whitespace-nowrap">
          Insect Palette
        </span>
      </div>

      {/* Surfaces, Brush Thickness, Environmental Effects & Actions */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
        {/* Surface Textures */}
        <div
          className="flex items-center gap-1 bg-[#181612] p-1 rounded-lg border border-[#38332B] shrink-0"
          aria-label="משטח טבעי"
        >
          {NATURE_SCENES.map((scene) => {
            const active = natureScene === scene.id;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => onNatureSceneChange(scene.id)}
                title={scene.name}
                className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#363129] text-[#F3EFE6]'
                    : 'text-[#A39B8B] hover:text-[#F3EFE6]'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-white/25 shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${scene.previewStart}, ${scene.previewEnd})`,
                  }}
                />
                <span className="hidden 2xl:inline">{scene.name}</span>
              </button>
            );
          })}
        </div>

        {/* Brush Thickness */}
        <div
          className="hidden md:flex items-center gap-1 bg-[#181612] p-1 rounded-lg border border-[#38332B] shrink-0"
          aria-label="עובי מכחול"
        >
          {BRUSH_SIZES.map((sz, idx) => (
            <button
              key={sz.id}
              type="button"
              onClick={() => onBrushSizeChange(idx)}
              className={`px-2 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                brushSizeIndex === idx
                  ? 'bg-[#363129] text-[#F3EFE6]'
                  : 'text-[#A39B8B] hover:text-[#F3EFE6]'
              }`}
            >
              {sz.label}
            </button>
          ))}
        </div>

        {/* Environmental Effects */}
        <div className="flex items-center gap-1 bg-[#181612] p-1 rounded-lg border border-[#38332B] shrink-0">
          <button
            type="button"
            onClick={onTriggerShoes}
            title="נעליים גדולות שמוחקות ומבריחות (מקש K)"
            className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeEffects.shoes
                ? 'bg-amber-700 text-white'
                : 'text-[#D6CFC0] hover:bg-[#2F2B24] hover:text-[#F3EFE6]'
            }`}
          >
            <Footprints className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">נעליים</span>
            <span className="font-mono-nums text-[10px] opacity-65 hidden xl:inline">
              K
            </span>
          </button>

          <button
            type="button"
            onClick={onTriggerQuake}
            title="רעידת אדמה וחריצים שהחרקים בורחים אליהם (מקש Q)"
            className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeEffects.quake
                ? 'bg-orange-700 text-white'
                : 'text-[#D6CFC0] hover:bg-[#2F2B24] hover:text-[#F3EFE6]'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">רעידה</span>
            <span className="font-mono-nums text-[10px] opacity-65 hidden xl:inline">
              Q
            </span>
          </button>

          <button
            type="button"
            onClick={onTriggerWind}
            title="משב רוח שמעיף חרקים החוצה ומשאיר קווים — לחיצה נוספת או משיכה מחזירים (רווח)"
            className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeEffects.windCleared
                ? 'bg-sky-700 text-white'
                : 'text-[#D6CFC0] hover:bg-[#2F2B24] hover:text-[#F3EFE6]'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">רוח</span>
          </button>

          <button
            type="button"
            onClick={onToggleFlashlight}
            title="פנס מאיר ממוקד סביב הסמן (מקש L)"
            className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeEffects.flashlight
                ? 'bg-amber-500 text-[#181612] font-semibold'
                : 'text-[#D6CFC0] hover:bg-[#2F2B24] hover:text-[#F3EFE6]'
            }`}
          >
            <Flashlight className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">פנס</span>
            <span className="font-mono-nums text-[10px] opacity-65 hidden xl:inline">
              L
            </span>
          </button>

          <button
            type="button"
            onClick={onTriggerVortex}
            title="מערבולת / התקהלות מקומית סביב הסמן (מקש V)"
            className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeEffects.vortex
                ? 'bg-teal-700 text-white'
                : 'text-[#D6CFC0] hover:bg-[#2F2B24] hover:text-[#F3EFE6]'
            }`}
          >
            <Orbit className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">מערבולת</span>
            <span className="font-mono-nums text-[10px] opacity-65 hidden xl:inline">
              V
            </span>
          </button>
        </div>

        {/* Standard Studio Actions */}
        <button
          type="button"
          onClick={onNextCreature}
          title="החלף לחרק הצבע הבא (מקש P)"
          className="h-8 px-2.5 rounded-lg border border-[#38332B] bg-[#2B2721] hover:bg-[#363129] text-xs font-medium text-[#E8E2D5] flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">החלף (P)</span>
        </button>

        <button
          type="button"
          onClick={onToggleHighlight}
          title="הדגש רק את החרק הפעיל"
          className={`h-8 px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            highlightMode
              ? 'border-emerald-500 bg-emerald-700 text-white'
              : 'border-[#38332B] bg-[#2B2721] hover:bg-[#363129] text-[#E8E2D5]'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">הדגש</span>
        </button>

        <button
          type="button"
          onClick={onUndo}
          disabled={!hasContent}
          title="בטל משיכה אחרונה (Ctrl+Z)"
          className="h-8 w-8 rounded-lg border border-[#38332B] bg-[#2B2721] hover:bg-[#363129] text-xs font-medium text-[#E8E2D5] flex items-center justify-center disabled:opacity-35 disabled:pointer-events-none transition-colors shrink-0 cursor-pointer"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onClear}
          disabled={!hasContent}
          title="נקה קנבס (מקש C)"
          className="h-8 px-2.5 rounded-lg border border-[#38332B] bg-[#2B2721] hover:bg-red-950/60 hover:text-red-200 hover:border-red-800/60 text-xs font-medium text-[#E8E2D5] flex items-center gap-1 disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">נקה (C)</span>
        </button>
      </div>

      {/* PNG Export */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={onExportPng}
          className="h-8 px-3 rounded-lg bg-[#3A6B4C] hover:bg-[#467E5A] text-[#F7F5EE] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>שמירה PNG</span>
        </button>
      </div>
    </header>
  );
};
