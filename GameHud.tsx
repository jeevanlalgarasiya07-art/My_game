import { useRef } from 'react';
import {
  Car,
  Pause,
  Smartphone,
  Lightbulb,
  Volume2,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Zap,
  Swords,
  Users,
  Megaphone,
  Frown,
} from 'lucide-react';
import { CHARACTERS, HudSnapshot, Language } from '../game/types';
import { Minimap } from './Minimap';

interface GameHudProps {
  hud: HudSnapshot;
  lang: Language;
  activeCharId: string;
  showTouch: boolean;
  onPause: () => void;
  onOpenPhone: () => void;
  onSwitchNextChar: () => void;
  onEnterExitVehicle: () => void;
  onJump: () => void;
  onPunch: () => void;
  onShout: () => void;
  onCry: () => void;
  onHorn: () => void;
  onToggleLights: () => void;
  onTouchJoy: (x: number, y: number, sprint: boolean) => void;
  onTouchDrive: (gas: boolean, brake: boolean, steer: number) => void;
  onCameraDrag: (dx: number, dy: number) => void;
}

export function GameHud({
  hud,
  lang,
  activeCharId,
  showTouch,
  onPause,
  onOpenPhone,
  onSwitchNextChar,
  onEnterExitVehicle,
  onJump,
  onPunch,
  onShout,
  onCry,
  onHorn,
  onToggleLights,
  onTouchJoy,
  onTouchDrive,
  onCameraDrag,
}: GameHudProps) {
  const t = (hi: string, en: string) => (lang === 'hi' ? hi : en);
  const charDef = CHARACTERS.find((c) => c.id === activeCharId) || CHARACTERS[0];
  const currentStep = hud.activeMission?.steps[hud.missionStepIndex] ?? null;

  // Virtual joystick tracking
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const joyKnobRef = useRef<HTMLDivElement | null>(null);
  const camTouchRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const driveStateRef = useRef({ gas: false, brake: false, steer: 0 });

  const updateDrive = (patch: Partial<typeof driveStateRef.current>) => {
    driveStateRef.current = { ...driveStateRef.current, ...patch };
    onTouchDrive(driveStateRef.current.gas, driveStateRef.current.brake, driveStateRef.current.steer);
  };

  const handleJoyPointer = (clientX: number, clientY: number) => {
    const base = joyBaseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width / 2 - 14;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    if (joyKnobRef.current) {
      joyKnobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    const nx = dx / maxR;
    const ny = dy / maxR;
    const sprint = dist > maxR * 0.84;
    onTouchJoy(nx, ny, sprint);
  };

  const resetJoy = () => {
    if (joyKnobRef.current) {
      joyKnobRef.current.style.transform = 'translate(0px, 0px)';
    }
    onTouchJoy(0, 0, false);
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none">
      {/* Right-half touch camera drag zone on mobile */}
      {showTouch && (
        <div
          className="absolute right-0 top-24 bottom-40 w-1/2 pointer-events-auto"
          onTouchStart={(e) => {
            const touch = e.changedTouches[0];
            camTouchRef.current = { id: touch.identifier, x: touch.clientX, y: touch.clientY };
          }}
          onTouchMove={(e) => {
            if (!camTouchRef.current) return;
            for (let i = 0; i < e.changedTouches.length; i++) {
              const touch = e.changedTouches[i];
              if (touch.identifier === camTouchRef.current.id) {
                onCameraDrag(touch.clientX - camTouchRef.current.x, touch.clientY - camTouchRef.current.y);
                camTouchRef.current.x = touch.clientX;
                camTouchRef.current.y = touch.clientY;
              }
            }
          }}
          onTouchEnd={() => {
            camTouchRef.current = null;
          }}
        />
      )}

      {/* TOP LEFT: Character, Health & Cash */}
      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex flex-col gap-2 pointer-events-auto">
        <div className="bg-[#0b0d14]/88 border border-white/12 rounded-xl px-3.5 py-2.5 min-w-[205px] shadow-lg">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-white">{charDef.name[lang]}</div>
              <div className="text-[11px] text-slate-400">{hud.districtName[lang]}</div>
            </div>
            <button
              onClick={onSwitchNextChar}
              className="p-1.5 rounded-lg bg-white/8 hover:bg-white/16 text-[#d4af37]"
              title={t('पात्र बदलें (C)', 'Switch Character (C)')}
            >
              <Users className="w-4 h-4" />
            </button>
          </div>

          {/* Health Bar */}
          <div className="mt-2 h-2 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-150"
              style={{ width: `${Math.max(0, Math.min(100, hud.health))}%` }}
            />
          </div>

          {/* Money Balance */}
          <div className="mt-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-400">{t('नकद', 'Cash')}</span>
            <span className="font-mono-num font-bold text-[#d4af37]">₹{hud.money.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Active Mission Objective */}
        {hud.activeMission && currentStep && (
          <div className="bg-[#0b0d14]/88 border border-[#d4af37]/35 rounded-xl px-3.5 py-2 max-w-[260px] shadow-lg">
            <div className="text-[11px] font-display text-[#d4af37] uppercase tracking-wider">
              {hud.activeMission.title[lang]}
            </div>
            <div className="text-xs text-slate-200 mt-0.5 leading-snug">
              {currentStep.hint[lang]}
              {hud.enemiesRemaining > 0 && ` (${hud.enemiesRemaining})`}
            </div>
          </div>
        )}

        {/* Character Voice / Emote Actions */}
        {!hud.inVehicle && (
          <div className="flex items-center gap-2">
            <button
              onClick={onShout}
              className="h-11 px-3 rounded-xl bg-[#0b0d14]/88 border border-white/15 hover:border-[#d4af37]/60 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-lg"
              title={t('चिल्लाएँ (V)', 'Shout (V)')}
            >
              <Megaphone className="w-4 h-4 text-[#d4af37]" />
              <span>{t('चिल्लाएँ', 'Shout')}</span>
            </button>
            <button
              onClick={onCry}
              className="h-11 px-3 rounded-xl bg-[#0b0d14]/88 border border-white/15 hover:border-sky-400/60 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-lg"
              title={t('रोएँ (B)', 'Cry (B)')}
            >
              <Frown className="w-4 h-4 text-sky-400" />
              <span>{t('रोएँ', 'Cry')}</span>
            </button>
          </div>
        )}
      </div>

      {/* TOP RIGHT: Minimap & Action Buttons */}
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex flex-col items-end gap-2 pointer-events-auto">
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenPhone}
            className="h-10 px-3 rounded-xl bg-[#0b0d14]/90 border border-[#d4af37]/40 hover:bg-[#d4af37] hover:text-black text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title={t('स्मार्टफ़ोन (P)', 'Smartphone (P)')}
          >
            <Smartphone className="w-4 h-4" />
            <span className="hidden sm:inline">{t('फ़ोन', 'Phone')}</span>
          </button>
          <button
            onClick={onPause}
            className="h-10 w-10 rounded-xl bg-[#0b0d14]/90 border border-white/15 hover:bg-white/15 text-white flex items-center justify-center transition-colors"
            title={t('रोकें (ESC)', 'Pause (ESC)')}
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
        <div className="hidden sm:block">
          <Minimap hud={hud} size={136} />
        </div>
        <div className="sm:hidden">
          <Minimap hud={hud} size={98} />
        </div>
      </div>

      {/* BOTTOM CENTER: Enter Vehicle Prompt OR Vehicle Speedometer */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-auto">
        {!hud.inVehicle && hud.nearVehicleName && (
          <button
            onClick={onEnterExitVehicle}
            className="px-4 py-2.5 rounded-xl bg-[#d4af37] text-black font-display font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xl whitespace-nowrap"
          >
            <Car className="w-4 h-4" />
            <span>
              {t(`${hud.nearVehicleName.hi} चलाएँ [E]`, `Drive ${hud.nearVehicleName.en} [E]`)}
            </span>
          </button>
        )}

        {hud.inVehicle && (
          <div className="bg-[#0b0d14]/90 border border-[#d4af37]/40 rounded-2xl px-4 py-2.5 flex items-center gap-4 shadow-xl">
            <div>
              <div className="text-[11px] text-slate-400 whitespace-nowrap">{hud.vehicleName?.[lang]}</div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono-num text-2xl font-bold text-white">{hud.speedKmh}</span>
                <span className="text-xs text-[#d4af37] font-display">KM/H</span>
                <span className="ml-1 text-xs font-mono-num px-1.5 py-0.5 rounded bg-white/10 text-slate-200">{hud.gear}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={onHorn}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
                title={t('हॉर्न (H)', 'Horn (H)')}
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <button
                onClick={onToggleLights}
                className={`p-2.5 rounded-xl ${hud.headlightsOn ? 'bg-[#d4af37] text-black' : 'bg-white/10 text-slate-300'}`}
                title={t('हेडलाइट (L)', 'Headlights (L)')}
              >
                <Lightbulb className="w-4 h-4" />
              </button>
              <button
                onClick={onEnterExitVehicle}
                className="px-3 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/35 text-red-200 text-xs font-semibold whitespace-nowrap"
              >
                {t('उतरें [E]', 'Exit [E]')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MOBILE TOUCH CONTROLS (Auto-detected on touchscreens or forced in Settings) */}
      {showTouch && !hud.inVehicle && (
        <>
          {/* Virtual Joystick (Bottom Left) */}
          <div
            ref={joyBaseRef}
            className="absolute bottom-6 left-5 w-28 h-28 rounded-full bg-black/45 border-2 border-white/20 flex items-center justify-center pointer-events-auto"
            onTouchStart={(e) => {
              const touch = e.changedTouches[0];
              handleJoyPointer(touch.clientX, touch.clientY);
            }}
            onTouchMove={(e) => {
              const touch = e.changedTouches[0];
              handleJoyPointer(touch.clientX, touch.clientY);
            }}
            onTouchEnd={resetJoy}
            onTouchCancel={resetJoy}
          >
            <div
              ref={joyKnobRef}
              className="w-12 h-12 rounded-full bg-[#d4af37]/90 border-2 border-white/60 shadow-lg pointer-events-none"
            />
          </div>

          {/* Action Buttons (Bottom Right) */}
          <div className="absolute bottom-6 right-5 flex items-end gap-3 pointer-events-auto">
            <button
              onTouchStart={(e) => {
                e.preventDefault();
                onPunch();
              }}
              onClick={onPunch}
              className="w-14 h-14 rounded-full bg-red-600/85 active:scale-95 text-white flex items-center justify-center border border-white/25 shadow-lg"
              aria-label="Fight"
            >
              <Swords className="w-6 h-6" />
            </button>
            <button
              onTouchStart={(e) => {
                e.preventDefault();
                onJump();
              }}
              onClick={onJump}
              className="w-14 h-14 rounded-full bg-[#d4af37]/90 active:scale-95 text-black flex items-center justify-center border border-white/30 shadow-lg"
              aria-label="Jump"
            >
              <Zap className="w-6 h-6" />
            </button>
          </div>
        </>
      )}

      {showTouch && hud.inVehicle && (
        <>
          {/* Steering Left/Right (Bottom Left) */}
          <div className="absolute bottom-6 left-5 flex items-center gap-3 pointer-events-auto">
            <button
              onTouchStart={() => updateDrive({ steer: -1 })}
              onTouchEnd={() => updateDrive({ steer: 0 })}
              onMouseDown={() => updateDrive({ steer: -1 })}
              onMouseUp={() => updateDrive({ steer: 0 })}
              className="w-14 h-14 rounded-2xl bg-black/60 border border-white/20 text-white flex items-center justify-center active:bg-[#d4af37] active:text-black"
              aria-label="Steer Left"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <button
              onTouchStart={() => updateDrive({ steer: 1 })}
              onTouchEnd={() => updateDrive({ steer: 0 })}
              onMouseDown={() => updateDrive({ steer: 1 })}
              onMouseUp={() => updateDrive({ steer: 0 })}
              className="w-14 h-14 rounded-2xl bg-black/60 border border-white/20 text-white flex items-center justify-center active:bg-[#d4af37] active:text-black"
              aria-label="Steer Right"
            >
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>

          {/* Gas & Brake Pedals (Bottom Right) */}
          <div className="absolute bottom-6 right-5 flex items-center gap-3 pointer-events-auto">
            <button
              onTouchStart={() => updateDrive({ brake: true })}
              onTouchEnd={() => updateDrive({ brake: false })}
              onMouseDown={() => updateDrive({ brake: true })}
              onMouseUp={() => updateDrive({ brake: false })}
              className="w-14 h-16 rounded-2xl bg-red-600/80 border border-white/25 text-white flex items-center justify-center active:scale-95"
              aria-label="Brake / Reverse"
            >
              <ArrowDown className="w-6 h-6" />
            </button>
            <button
              onTouchStart={() => updateDrive({ gas: true })}
              onTouchEnd={() => updateDrive({ gas: false })}
              onMouseDown={() => updateDrive({ gas: true })}
              onMouseUp={() => updateDrive({ gas: false })}
              className="w-16 h-20 rounded-2xl bg-[#d4af37]/90 border border-white/30 text-black flex items-center justify-center active:scale-95"
              aria-label="Accelerate"
            >
              <ArrowUp className="w-7 h-7" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
