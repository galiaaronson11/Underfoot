import {useCallback, useEffect, useRef, useState} from 'react';
import {PaletteBar} from './components/PaletteBar';
import {PaletteCanvas, PaletteCanvasHandle} from './components/PaletteCanvas';
import {TopBar} from './components/TopBar';
import {BRUSH_SIZES, CREATURE_LIST} from './constants/creatures';
import {
  ActiveEffectsStatus,
  CreatureType,
  NatureSceneId,
} from './types/studio';

export default function App() {
  const canvasRef = useRef<PaletteCanvasHandle | null>(null);

  const [activeCreature, setActiveCreature] = useState<CreatureType>('ant');
  const [natureScene, setNatureScene] =
    useState<NatureSceneId>('cotton_paper');
  const [brushSizeIndex, setBrushSizeIndex] = useState<number>(1);
  const [highlightMode, setHighlightMode] = useState<boolean>(false);
  const [flashlightOn, setFlashlightOn] = useState<boolean>(false);
  const [hasContent, setHasContent] = useState<boolean>(false);
  const [activeEffects, setActiveEffects] = useState<ActiveEffectsStatus>({
    shoes: false,
    quake: false,
    windCleared: false,
    flashlight: false,
    vortex: false,
  });

  const activeBrush = BRUSH_SIZES[brushSizeIndex] ?? BRUSH_SIZES[1];

  const handleNextCreature = useCallback(() => {
    setActiveCreature((prev) => {
      const idx = CREATURE_LIST.findIndex((c) => c.id === prev);
      return CREATURE_LIST[(idx + 1) % CREATURE_LIST.length].id;
    });
  }, []);

  const handleClear = useCallback(() => {
    canvasRef.current?.clearCanvas();
    setHighlightMode(false);
  }, []);

  const handleUndo = useCallback(() => {
    canvasRef.current?.undoLastStroke();
  }, []);

  const handleTriggerShoes = useCallback(() => {
    canvasRef.current?.triggerShoes();
  }, []);

  const handleTriggerQuake = useCallback(() => {
    canvasRef.current?.triggerQuake();
  }, []);

  const handleTriggerWind = useCallback(() => {
    canvasRef.current?.triggerWind();
  }, []);

  const handleToggleFlashlight = useCallback(() => {
    setFlashlightOn((v) => !v);
  }, []);

  const handleTriggerVortex = useCallback(() => {
    canvasRef.current?.triggerVortex();
  }, []);

  const handleExportPng = useCallback(() => {
    canvasRef.current?.exportPng();
  }, []);

  // Keyboard shortcuts using physical key codes + Hebrew/English fallback
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyZ' || e.key.toLowerCase() === 'z')) {
        e.preventDefault();
        handleUndo();
        return;
      }

      const key = e.key.toLowerCase();
      const matched = CREATURE_LIST.find((c) => c.shortcut === key);
      if (matched) {
        setActiveCreature(matched.id);
        return;
      }

      if (e.code === 'Space' || key === ' ') {
        e.preventDefault();
        handleTriggerWind();
      } else if (e.code === 'KeyK' || key === 'k' || key === 'ל') {
        handleTriggerShoes();
      } else if (e.code === 'KeyQ' || key === 'q' || key === '/') {
        handleTriggerQuake();
      } else if (e.code === 'KeyL' || key === 'l' || key === 'ך') {
        handleToggleFlashlight();
      } else if (e.code === 'KeyV' || key === 'v' || key === 'ה') {
        handleTriggerVortex();
      } else if (e.code === 'KeyC' || key === 'c' || key === 'ב') {
        handleClear();
      } else if (e.code === 'KeyP' || key === 'p' || key === 'פ') {
        handleNextCreature();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleClear,
    handleNextCreature,
    handleToggleFlashlight,
    handleTriggerQuake,
    handleTriggerShoes,
    handleTriggerVortex,
    handleTriggerWind,
    handleUndo,
  ]);

  return (
    <div className="h-dvh w-screen flex flex-col bg-[#1B1915] text-[#F3EFE6] overflow-hidden">
      <TopBar
        brushSizeIndex={brushSizeIndex}
        onBrushSizeChange={setBrushSizeIndex}
        natureScene={natureScene}
        onNatureSceneChange={setNatureScene}
        highlightMode={highlightMode}
        onToggleHighlight={() => setHighlightMode((v) => !v)}
        activeEffects={activeEffects}
        onTriggerShoes={handleTriggerShoes}
        onTriggerQuake={handleTriggerQuake}
        onTriggerWind={handleTriggerWind}
        onToggleFlashlight={handleToggleFlashlight}
        onTriggerVortex={handleTriggerVortex}
        onNextCreature={handleNextCreature}
        onUndo={handleUndo}
        onClear={handleClear}
        onExportPng={handleExportPng}
        hasContent={hasContent}
      />

      <main className="flex-1 min-h-0 flex flex-col items-center justify-between gap-2.5 p-2.5 sm:p-4 bg-[radial-gradient(circle_at_top,_#26221C_0%,_#181612_78%)]">
        <PaletteCanvas
          ref={canvasRef}
          activeCreature={activeCreature}
          natureScene={natureScene}
          brushLineWidth={activeBrush.lineWidth}
          insectSize={activeBrush.insectSize}
          highlightMode={highlightMode}
          flashlightOn={flashlightOn}
          onContentChange={setHasContent}
          onEffectsStatusChange={setActiveEffects}
        />

        <PaletteBar
          activeCreature={activeCreature}
          onSelectCreature={setActiveCreature}
          activeEffects={activeEffects}
        />
      </main>
    </div>
  );
}
