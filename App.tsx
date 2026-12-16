/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CharacterId,
  CHARACTERS,
  DEFAULT_SAVE,
  HudSnapshot,
  MissionDef,
  PHASE1_MISSIONS,
  SaveState,
  TimeOfDay,
  UI_TEXT,
} from './game/types';
import { GarasiyaEngine } from './game/engine';
import { gameAudio } from './game/audio';
import { MainMenu, MenuScreen } from './components/MainMenu';
import { GameHud } from './components/GameHud';
import { PhoneModal } from './components/PhoneModal';
import { MissionAdModal } from './components/MissionAdModal';

const SAVE_KEY = 'jeevan_garasiya_save_v1';

function loadSave(): SaveState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      playerPos: { ...DEFAULT_SAVE.playerPos, ...(parsed.playerPos || {}) },
      adConfig: { ...DEFAULT_SAVE.adConfig, ...(parsed.adConfig || {}) },
      adMetrics: { ...DEFAULT_SAVE.adMetrics, ...(parsed.adMetrics || {}) },
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

const INITIAL_HUD: HudSnapshot = {
  health: 100,
  maxHealth: 100,
  money: DEFAULT_SAVE.money,
  inVehicle: false,
  vehicleName: null,
  vehicleHealth: 100,
  speedKmh: 0,
  gear: 'P',
  headlightsOn: true,
  nearVehicleName: null,
  playerX: DEFAULT_SAVE.playerPos.x,
  playerZ: DEFAULT_SAVE.playerPos.z,
  playerRotY: DEFAULT_SAVE.playerPos.rotY,
  districtName: { hi: 'डाउनटाउन सिटी', en: 'Downtown City' },
  activeMission: PHASE1_MISSIONS[0],
  missionStepIndex: 0,
  missionTarget: { x: PHASE1_MISSIONS[0].steps[0].targetX, z: PHASE1_MISSIONS[0].steps[0].targetZ },
  enemiesRemaining: 0,
  vehicles: [],
  enemies: [],
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GarasiyaEngine | null>(null);
  const saveRef = useRef<SaveState>(loadSave());

  const [save, setSave] = useState<SaveState>(saveRef.current);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'menu' | 'playing' | 'paused'>('menu');
  const [menuScreen, setMenuScreen] = useState<MenuScreen>('home');
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [hasStartedSession, setHasStartedSession] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [toast, setToast] = useState<{ title: string; body: string } | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [activeAdBreak, setActiveAdBreak] = useState<{ mission: MissionDef | null; bonusAmount: number } | null>(null);

  const persistSave = useCallback((next: SaveState) => {
    saveRef.current = next;
    setSave(next);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const showToast = useCallback((title: string, body: string, durationMs = 4500) => {
    setToast({ title, body });
    window.setTimeout(() => {
      setToast((prev) => (prev?.title === title && prev?.body === body ? null : prev));
    }, durationMs);
  }, []);

  useEffect(() => {
    const touchCapable =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 820);
    setIsTouchDevice(touchCapable);
  }, []);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new GarasiyaEngine(mount, saveRef.current, {
      onHudUpdate: (snapshot) => {
        setHud(snapshot);
      },
      onMissionEvent: (type, mission: MissionDef) => {
        const lang = saveRef.current.language;
        if (type === 'start') {
          showToast(mission.title[lang], mission.dialogueStart[lang], 5500);
        } else if (saveRef.current.adConfig.adsEnabled) {
          engineRef.current?.setMode('paused');
          setActiveAdBreak({ mission, bonusAmount: mission.reward });
        } else {
          const rewardStr = `₹${mission.reward.toLocaleString('en-IN')}`;
          showToast(
            `${lang === 'hi' ? 'मिशन पूरा!' : 'Mission Complete!'} +${rewardStr}`,
            mission.dialogueComplete[lang],
            6500
          );
        }
      },
      onContextLost: (lost) => setContextLost(lost),
      onSaveRequested: () => {
        if (!engineRef.current) return;
        const next = engineRef.current.getSaveSnapshot(saveRef.current);
        persistSave(next);
      },
    });

    engineRef.current = engine;
    const loadTimer = window.setTimeout(() => setLoading(false), 450);

    return () => {
      window.clearTimeout(loadTimer);
      engine.dispose();
      engineRef.current = null;
    };
  }, [persistSave, showToast]);

  // Global Keyboard Shortcuts (ESC / P)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Escape') {
        if (phoneOpen) {
          setPhoneOpen(false);
          return;
        }
        if (viewMode === 'playing') {
          setViewMode('paused');
          engineRef.current?.setMode('paused');
        } else if (viewMode === 'paused') {
          setViewMode('playing');
          engineRef.current?.setMode('playing');
        }
      } else if (e.code === 'KeyP' && viewMode === 'playing') {
        setPhoneOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phoneOpen, viewMode]);

  const handlePlay = () => {
    gameAudio.unlock();
    gameAudio.playClick();
    setHasStartedSession(true);
    setViewMode('playing');
    engineRef.current?.setMode('playing');
    const activeM = PHASE1_MISSIONS.find((m) => m.id === (saveRef.current.activeMissionId || 1));
    if (activeM && !hasStartedSession) {
      showToast(activeM.title[save.language], activeM.dialogueStart[save.language], 5500);
    }
  };

  const handleSelectCharacter = (id: CharacterId) => {
    engineRef.current?.switchCharacter(id);
    persistSave({ ...saveRef.current, selectedCharacter: id });
  };

  const handleSwitchNextChar = () => {
    const idx = CHARACTERS.findIndex((c) => c.id === saveRef.current.selectedCharacter);
    const next = CHARACTERS[(idx + 1) % CHARACTERS.length];
    handleSelectCharacter(next.id);
    showToast(next.name[save.language], next.role[save.language], 2400);
  };

  const handleCustomizeScorpio = (color: number, plate: string) => {
    engineRef.current?.customizeScorpio(color, plate);
    persistSave({ ...saveRef.current, scorpioColor: color, scorpioPlate: plate });
  };

  const handleUpdateSettings = (patch: Partial<SaveState>) => {
    const next = { ...saveRef.current, ...patch };
    persistSave(next);
    if (patch.graphicsQuality) engineRef.current?.applyGraphicsQuality(patch.graphicsQuality);
    if (patch.timeOfDay) engineRef.current?.applyTimeOfDay(patch.timeOfDay);
    if (patch.soundEnabled !== undefined) gameAudio.setEnabled(patch.soundEnabled);
    if (patch.cameraSensitivity !== undefined) engineRef.current?.setCameraSensitivity(patch.cameraSensitivity);
  };

  const handleMenuScreenChange = (s: MenuScreen) => {
    gameAudio.playClick();
    setMenuScreen(s);
    engineRef.current?.setMode(s === 'characters' ? 'character_select' : 'menu');
  };

  const handleSaveManual = () => {
    if (!engineRef.current) return;
    const snap = engineRef.current.getSaveSnapshot(saveRef.current);
    persistSave(snap);
    showToast(UI_TEXT.savedToast[save.language], save.language === 'hi' ? 'गारासिया सिटी डेटा सुरक्षित है।' : 'Garasiya City progress saved locally.', 2200);
  };

  const handleResetSave = () => {
    localStorage.removeItem(SAVE_KEY);
    const fresh = { ...DEFAULT_SAVE };
    persistSave(fresh);
    engineRef.current?.switchCharacter(fresh.selectedCharacter);
    engineRef.current?.customizeScorpio(fresh.scorpioColor, fresh.scorpioPlate);
    engineRef.current?.startMissionById(1);
    engineRef.current?.teleportToDistrict('downtown');
    showToast(save.language === 'hi' ? 'डेटा रीसेट हुआ' : 'Save Reset', save.language === 'hi' ? 'नई शुरुआत के लिए तैयार।' : 'Ready for a fresh start.', 2500);
  };

  const lang = save.language;
  const t = (hi: string, en: string) => (lang === 'hi' ? hi : en);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#08090d]">
      {/* Isolated 3D WebGL Mount Container */}
      <div ref={canvasMountRef} className="fixed inset-0 z-0" />

      {/* Loading Backdrop */}
      {loading && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#08090d] text-white px-6">
          <div className="text-xs font-display tracking-[0.28em] text-[#d4af37] mb-2">
            OPEN WORLD · THE UNDERWORLD
          </div>
          <h1 className="font-brand text-3xl sm:text-5xl font-extrabold text-center tracking-wider">
            JEEVAN LAL GARASIYA
          </h1>
          <div className="mt-6 w-56 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full w-3/4 bg-[#d4af37] rounded-full" />
          </div>
          <p className="mt-3 text-xs text-slate-400">
            {t('गारासिया सिटी लोड हो रही है...', 'Loading Garasiya City 3D World...')}
          </p>
        </div>
      )}

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08090d]/95 text-center p-6">
          <div className="max-w-sm space-y-3">
            <h2 className="font-display text-xl text-[#d4af37]">WebGL Graphics Interrupted</h2>
            <p className="text-sm text-slate-300">
              {t('ग्राफ़िक्स कॉन्टेक्स्ट रीस्टोर किया जा रहा है। कृपया पेज रिफ्रेश करें।', 'Graphics context was paused. Refresh the page if 3D rendering does not resume.')}
            </p>
          </div>
        </div>
      )}

      {/* Main Menu */}
      {!loading && viewMode === 'menu' && (
        <MainMenu
          screen={menuScreen}
          setScreen={handleMenuScreenChange}
          save={save}
          hasStartedSession={hasStartedSession}
          onPlay={handlePlay}
          onSelectCharacter={handleSelectCharacter}
          onStartMission={(id) => {
            engineRef.current?.startMissionById(id);
            persistSave({ ...saveRef.current, activeMissionId: id });
          }}
          onCustomizeScorpio={handleCustomizeScorpio}
          onUpdateSettings={handleUpdateSettings}
          onResetSave={handleResetSave}
          onExitToSplash={() => {
            setHasStartedSession(false);
            setMenuScreen('home');
          }}
        />
      )}

      {/* In-Game HUD */}
      {!loading && viewMode === 'playing' && (
        <GameHud
          hud={hud}
          lang={lang}
          activeCharId={save.selectedCharacter}
          showTouch={isTouchDevice || save.forceTouchControls}
          onPause={() => {
            setViewMode('paused');
            engineRef.current?.setMode('paused');
          }}
          onOpenPhone={() => {
            gameAudio.playClick();
            setPhoneOpen(true);
          }}
          onSwitchNextChar={handleSwitchNextChar}
          onEnterExitVehicle={() => engineRef.current?.toggleEnterExitVehicle()}
          onJump={() => engineRef.current?.triggerJump()}
          onPunch={() => engineRef.current?.triggerPunch()}
          onShout={() => engineRef.current?.triggerShout()}
          onCry={() => engineRef.current?.triggerCry()}
          onHorn={() => engineRef.current?.playCurrentHorn()}
          onToggleLights={() => engineRef.current?.toggleHeadlights()}
          onTouchJoy={(x, y, sprint) => engineRef.current?.setTouchInput(x, y, sprint)}
          onTouchDrive={(g, b, s) => engineRef.current?.setDriveButtons(g, b, s)}
          onCameraDrag={(dx, dy) => engineRef.current?.rotateCameraBy(dx, dy)}
        />
      )}

      {/* In-Game Smartphone */}
      {phoneOpen && viewMode === 'playing' && (
        <PhoneModal
          save={save}
          lang={lang}
          money={hud.money}
          completedMissions={save.completedMissions}
          activeMissionId={hud.activeMission?.id ?? null}
          onClose={() => setPhoneOpen(false)}
          onSwitchChar={handleSelectCharacter}
          onCustomizeScorpio={handleCustomizeScorpio}
          onSummonScorpio={() => engineRef.current?.summonScorpioToPlayer()}
          onTeleport={(dId) => engineRef.current?.teleportToDistrict(dId)}
          onSelectMission={(mId) => {
            engineRef.current?.startMissionById(mId);
            persistSave({ ...saveRef.current, activeMissionId: mId });
          }}
          onSetTimeOfDay={(tod: TimeOfDay) => handleUpdateSettings({ timeOfDay: tod })}
          onOpenSettings={() => {
            setPhoneOpen(false);
            setViewMode('menu');
            setMenuScreen('settings');
            engineRef.current?.setMode('menu');
          }}
          onWatchBonusAd={() => {
            setPhoneOpen(false);
            engineRef.current?.setMode('paused');
            setActiveAdBreak({ mission: null, bonusAmount: 5000 });
          }}
          onOpenAdSetup={() => {
            setPhoneOpen(false);
            setViewMode('menu');
            setMenuScreen('monetization');
            engineRef.current?.setMode('menu');
          }}
        />
      )}

      {/* Post-Mission / Rewarded Ad Break Modal */}
      {activeAdBreak && (
        <MissionAdModal
          lang={lang}
          mission={activeAdBreak.mission}
          bonusAmount={activeAdBreak.bonusAmount}
          adConfig={save.adConfig}
          onOpenAdSetup={() => {
            setActiveAdBreak(null);
            setViewMode('menu');
            setMenuScreen('monetization');
            engineRef.current?.setMode('menu');
          }}
          onCompleteAd={(rewardBonus, watchedFull) => {
            if (rewardBonus > 0) {
              engineRef.current?.addMoney(rewardBonus);
            }
            const nextMetrics = {
              impressions: saveRef.current.adMetrics.impressions + 1,
              completedViews: saveRef.current.adMetrics.completedViews + (watchedFull ? 1 : 0),
              bonusCashEarned: saveRef.current.adMetrics.bonusCashEarned + rewardBonus,
            };
            persistSave({ ...saveRef.current, adMetrics: nextMetrics });

            const finishedMission = activeAdBreak.mission;
            setActiveAdBreak(null);
            setViewMode('playing');
            engineRef.current?.setMode('playing');

            if (rewardBonus > 0) {
              showToast(
                t(`बोनस मिला! +₹${rewardBonus.toLocaleString('en-IN')}`, `Bonus Earned! +₹${rewardBonus.toLocaleString('en-IN')}`),
                finishedMission ? finishedMission.dialogueComplete[lang] : t('विज्ञापन देखने के लिए धन्यवाद!', 'Thanks for watching the sponsored ad!'),
                4500
              );
            } else if (finishedMission) {
              showToast(finishedMission.title[lang], finishedMission.dialogueComplete[lang], 4500);
            }
          }}
        />
      )}

      {/* Pause Overlay */}
      {viewMode === 'paused' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-xs rounded-2xl border border-[#d4af37]/40 bg-[#0d1017] p-5 space-y-2.5 shadow-2xl">
            <h2 className="font-display text-xl font-bold text-[#d4af37] text-center mb-3">
              {t('गेम रुका हुआ है', 'GAME PAUSED')}
            </h2>
            <button
              onClick={() => {
                setViewMode('playing');
                engineRef.current?.setMode('playing');
              }}
              className="w-full py-3 rounded-xl bg-[#d4af37] text-black font-display font-bold text-sm"
            >
              {UI_TEXT.resumeGame[lang]}
            </button>
            <button
              onClick={handleSaveManual}
              className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold"
            >
              {UI_TEXT.save[lang]}
            </button>
            <button
              onClick={() => {
                setViewMode('menu');
                setMenuScreen('settings');
                engineRef.current?.setMode('menu');
              }}
              className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold"
            >
              {UI_TEXT.settings[lang]}
            </button>
            <button
              onClick={() => {
                handleSaveManual();
                setViewMode('menu');
                setMenuScreen('home');
                engineRef.current?.setMode('menu');
              }}
              className="w-full py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-200 text-sm font-semibold"
            >
              {t('मुख्य मेनू', 'Main Menu')}
            </button>
          </div>
        </div>
      )}

      {/* Story Dialogue & Reward Banner Toast */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-md bg-[#0b0d14]/95 border border-[#d4af37] rounded-xl px-4 py-3 shadow-2xl pointer-events-none">
          <div className="text-xs font-display font-bold text-[#d4af37] uppercase tracking-wide">
            {toast.title}
          </div>
          <div className="text-sm text-white mt-0.5 leading-snug">{toast.body}</div>
        </div>
      )}
    </div>
  );
}
