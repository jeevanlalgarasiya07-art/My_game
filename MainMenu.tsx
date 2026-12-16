import { useState } from 'react';
import {
  Car,
  CheckCircle2,
  Globe,
  Play,
  Settings,
  ShieldAlert,
  Target,
  Users,
  LogOut,
  RotateCcw,
  Volume2,
  VolumeX,
  Smartphone,
  Tv,
  Coins,
} from 'lucide-react';
import {
  CharacterId,
  CHARACTERS,
  GraphicsQuality,
  Language,
  PHASE1_MISSIONS,
  ROADMAP_MISSIONS,
  SaveState,
  UI_TEXT,
} from '../game/types';

export type MenuScreen = 'home' | 'characters' | 'garage' | 'missions' | 'online' | 'monetization' | 'settings';

interface MainMenuProps {
  screen: MenuScreen;
  setScreen: (s: MenuScreen) => void;
  save: SaveState;
  hasStartedSession: boolean;
  onPlay: () => void;
  onSelectCharacter: (id: CharacterId) => void;
  onStartMission: (id: number) => void;
  onCustomizeScorpio: (color: number, plate: string) => void;
  onUpdateSettings: (patch: Partial<SaveState>) => void;
  onResetSave: () => void;
  onExitToSplash: () => void;
}

const SCORPIO_PAINTS = [
  { label: { hi: 'ब्लैक सिग्नेचर', en: 'Signature Black' }, hex: 0x0d0f14, css: '#0d0f14' },
  { label: { hi: 'पर्ल व्हाइट', en: 'Pearl White' }, hex: 0xebeef4, css: '#ebeef4' },
  { label: { hi: 'रॉयल रेड', en: 'Royal Red' }, hex: 0x991b1b, css: '#991b1b' },
  { label: { hi: 'मिडनाइट ब्लू', en: 'Midnight Blue' }, hex: 0x1e3a8a, css: '#1e3a8a' },
];

export function MainMenu({
  screen,
  setScreen,
  save,
  hasStartedSession,
  onPlay,
  onSelectCharacter,
  onStartMission,
  onCustomizeScorpio,
  onUpdateSettings,
  onResetSave,
  onExitToSplash,
}: MainMenuProps) {
  const lang: Language = save.language;
  const t = (hi: string, en: string) => (lang === 'hi' ? hi : en);
  const [plate, setPlate] = useState(save.scorpioPlate);
  const [nameInput, setNameInput] = useState(save.playerName);
  const [pubIdInput, setPubIdInput] = useState(save.adConfig.publisherId);
  const [slotIdInput, setSlotIdInput] = useState(save.adConfig.slotId);
  const [adSavedNote, setAdSavedNote] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const selectedChar = CHARACTERS.find((c) => c.id === save.selectedCharacter) || CHARACTERS[0];
  const hasLiveAdSense =
    save.adConfig.publisherId.trim().startsWith('ca-pub-') && save.adConfig.slotId.trim().length > 3;

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between pointer-events-none">
      {/* Top Left Brand Logo Header */}
      <div className="flex items-start justify-between p-5 sm:p-8 pointer-events-auto">
        <div>
          <div className="text-xs font-display tracking-[0.22em] text-[#d4af37]">
            OPEN WORLD · THE UNDERWORLD
          </div>
          <h1 className="font-brand text-2xl sm:text-4xl font-extrabold tracking-wide text-white mt-0.5">
            JEEVAN LAL GARASIYA
          </h1>
          <div className="text-xs text-slate-300 mt-1 flex items-center gap-2">
            <span>{t('गारासिया सिटी', 'Garasiya City')}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num text-[#d4af37]">₹{save.money.toLocaleString('en-IN')}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedChar.name[lang]}</span>
          </div>
        </div>

        {/* Language Quick Switch */}
        <button
          onClick={() => onUpdateSettings({ language: lang === 'hi' ? 'en' : 'hi' })}
          className="px-3.5 py-2 rounded-lg bg-[#0d1017]/90 border border-white/15 hover:border-[#d4af37] text-xs font-semibold text-white transition-colors whitespace-nowrap"
        >
          {lang === 'hi' ? 'English' : 'हिंदी'}
        </button>
      </div>

      {/* Main Content Area (Left-anchored menu or focused sub-panel so 3D city/character remains visible) */}
      <div className="flex-1 flex items-center px-5 sm:px-8 pb-6 overflow-hidden">
        {screen === 'home' && (
          <div className="w-full max-w-sm bg-[#0b0d14]/90 border border-white/12 rounded-2xl p-4 sm:p-5 space-y-2 pointer-events-auto shadow-2xl">
            <button
              onClick={onPlay}
              className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-[#d4af37] hover:bg-[#e3bf46] text-black font-display font-bold text-base tracking-wide transition-colors"
            >
              <span>{hasStartedSession ? UI_TEXT.resumeGame[lang] : UI_TEXT.playGame[lang]}</span>
              <Play className="w-5 h-5 fill-current" />
            </button>

            <button
              onClick={() => {
                onStartMission(save.activeMissionId || 1);
                onPlay();
              }}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/8 hover:bg-white/14 text-white text-sm font-semibold transition-colors"
            >
              <span>{UI_TEXT.storyMode[lang]}</span>
              <Target className="w-4 h-4 text-[#d4af37]" />
            </button>

            <button
              onClick={() => setScreen('characters')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/8 hover:bg-white/14 text-white text-sm font-semibold transition-colors"
            >
              <span>{UI_TEXT.selectChar[lang]}</span>
              <Users className="w-4 h-4 text-[#d4af37]" />
            </button>

            <button
              onClick={() => setScreen('garage')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/8 hover:bg-white/14 text-white text-sm font-semibold transition-colors"
            >
              <span>{UI_TEXT.garage[lang]}</span>
              <Car className="w-4 h-4 text-[#d4af37]" />
            </button>

            <button
              onClick={() => setScreen('missions')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/8 hover:bg-white/14 text-white text-sm font-semibold transition-colors"
            >
              <span>{UI_TEXT.missions[lang]}</span>
              <span className="text-xs font-mono-num text-slate-300">
                {save.completedMissions.length}/{PHASE1_MISSIONS.length}
              </span>
            </button>

            <button
              onClick={() => setScreen('online')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/8 hover:bg-white/14 text-white text-sm font-semibold transition-colors"
            >
              <span>{UI_TEXT.onlineMode[lang]}</span>
              <Globe className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => setScreen('monetization')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/8 hover:bg-white/14 text-white text-sm font-semibold transition-colors"
            >
              <span>{t('विज्ञापन और कमाई', 'Ads & Monetization')}</span>
              <Coins className="w-4 h-4 text-[#d4af37]" />
            </button>

            <button
              onClick={() => setScreen('settings')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/8 hover:bg-white/14 text-white text-sm font-semibold transition-colors"
            >
              <span>{UI_TEXT.settings[lang]}</span>
              <Settings className="w-4 h-4 text-slate-300" />
            </button>

            {hasStartedSession && (
              <button
                onClick={onExitToSplash}
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-red-500/12 hover:bg-red-500/22 text-red-300 text-sm font-semibold transition-colors"
              >
                <span>{UI_TEXT.exitGame[lang]}</span>
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {screen === 'characters' && (
          <div className="w-full max-w-md bg-[#0b0d14]/92 border border-white/12 rounded-2xl p-5 space-y-3 pointer-events-auto shadow-2xl max-h-[75vh] flex flex-col">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#d4af37]">
                {t('5 मुख्य पात्र चुनें', 'Select Playable Character')}
              </h2>
              <button onClick={() => setScreen('home')} className="text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white">
                {UI_TEXT.back[lang]}
              </button>
            </div>
            <div className="space-y-2 overflow-y-auto pr-1 game-scroll">
              {CHARACTERS.map((c) => {
                const isSel = save.selectedCharacter === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => onSelectCharacter(c.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                      isSel ? 'border-[#d4af37] bg-[#d4af37]/12' : 'border-white/10 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white text-sm">{c.name[lang]}</span>
                      <span className="text-xs font-medium" style={{ color: c.badgeColor }}>
                        {isSel ? t('चयनित', 'Selected') : t('चुनें', 'Select')}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{c.role[lang]}</div>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{c.bio[lang]}</p>
                  </button>
                );
              })}
            </div>
            <button
              onClick={onPlay}
              className="w-full py-3 rounded-xl bg-[#d4af37] text-black font-display font-bold text-sm"
            >
              {t('इस पात्र के साथ खेलें', 'PLAY WITH CHARACTER')}
            </button>
          </div>
        )}

        {screen === 'garage' && (
          <div className="w-full max-w-md bg-[#0b0d14]/92 border border-white/12 rounded-2xl p-5 space-y-4 pointer-events-auto shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#d4af37]">{t('गारासिया गैराज · ब्लैक स्कॉर्पियो', 'Garasiya Garage')}</h2>
              <button onClick={() => setScreen('home')} className="text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white">
                {UI_TEXT.back[lang]}
              </button>
            </div>
            <div className="text-xs text-slate-300">
              {t('अपनी सिग्नेचर ब्लैक स्कॉर्पियो का रंग और नंबर प्लेट चुनें। शहर में स्कॉर्पियो एन, थार 4x4, पुलिस कार और स्पोर्ट्स बाइक भी उपलब्ध हैं।', 'Customize your signature Black Scorpio paint and plate. Scorpio N, Thar 4x4, Police Car, and Sports Bike are also parked across Garasiya City.')}
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-2">{t('पेंट विकल्प', 'Paint Finish')}</div>
              <div className="grid grid-cols-2 gap-2">
                {SCORPIO_PAINTS.map((p) => (
                  <button
                    key={p.hex}
                    onClick={() => onCustomizeScorpio(p.hex, plate || 'JEEVAN')}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium ${
                      save.scorpioColor === p.hex ? 'border-[#d4af37] bg-[#d4af37]/15 text-white' : 'border-white/10 bg-white/5 text-slate-300'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full border border-white/30" style={{ backgroundColor: p.css }} />
                    <span>{p.label[lang]}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1.5">{t('कस्टम नंबर प्लेट', 'Custom Number Plate')}</div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={9}
                  value={plate}
                  onChange={(e) => setPlate(e.target.value.toUpperCase())}
                  className="flex-1 px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm font-mono-num text-white uppercase"
                />
                <button
                  onClick={() => onCustomizeScorpio(save.scorpioColor, plate || 'JEEVAN')}
                  className="px-4 py-2 rounded-lg bg-[#d4af37] text-black text-xs font-bold"
                >
                  {t('सेव', 'Save')}
                </button>
              </div>
            </div>
            <button onClick={onPlay} className="w-full py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold">
              {t('ड्राइव शुरू करें', 'Enter City & Drive')}
            </button>
          </div>
        )}

        {screen === 'missions' && (
          <div className="w-full max-w-lg bg-[#0b0d14]/92 border border-white/12 rounded-2xl p-5 space-y-3 pointer-events-auto shadow-2xl max-h-[75vh] flex flex-col">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#d4af37]">{t('स्टोरी मिशन (20 मिशन रोडमैप)', 'Story Missions (20-Mission Plan)')}</h2>
              <button onClick={() => setScreen('home')} className="text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white">
                {UI_TEXT.back[lang]}
              </button>
            </div>
            <div className="space-y-2 overflow-y-auto pr-1 game-scroll">
              <div className="text-xs font-semibold text-emerald-400 px-1">
                {t('फेज़ 1 · अभी खेलने योग्य (Playable)', 'Phase 1 · Playable Now')}
              </div>
              {PHASE1_MISSIONS.map((m) => {
                const done = save.completedMissions.includes(m.id);
                return (
                  <div key={m.id} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-white flex items-center gap-1.5">
                        {done && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                        <span>{m.title[lang]}</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">{m.description[lang]}</div>
                    </div>
                    <button
                      onClick={() => {
                        onStartMission(m.id);
                        onPlay();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#d4af37] text-black text-xs font-bold shrink-0"
                    >
                      {t('खेलें', 'Play')}
                    </button>
                  </div>
                );
              })}

              <div className="text-xs font-semibold text-slate-400 px-1 pt-2">
                {t('फेज़ 2–4 · आगामी अपडेट मिशन (6–20)', 'Phase 2–4 · Upcoming Storyline (6–20)')}
              </div>
              {ROADMAP_MISSIONS.map((rm) => (
                <div key={rm.id} className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between text-xs text-slate-400">
                  <span>{rm.id}. {rm.title[lang]}</span>
                  <span className="font-mono-num text-slate-500">{rm.phase}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {screen === 'online' && (
          <div className="w-full max-w-md bg-[#0b0d14]/92 border border-white/12 rounded-2xl p-5 space-y-4 pointer-events-auto shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#d4af37]">{t('ऑनलाइन मल्टीप्लेयर (सर्वर-रेडी)', 'Online Mode (Server-Ready)')}</h2>
              <button onClick={() => setScreen('home')} className="text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white">
                {UI_TEXT.back[lang]}
              </button>
            </div>
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200 leading-relaxed">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>
                {t(
                  'फेज़ 1 में ऑफ़लाइन स्टोरी मोड और लोकल सेव पूरी तरह चालू हैं। रियल-टाइम ऑनलाइन मल्टीप्लेयर (रेस, गैंग टीम, फ्रेंड्स) फेज़ 5 में WebSocket बैकएंड सर्वर जुड़ने पर सक्रिय होगा।',
                  'Phase 1 runs Offline Story Mode with local saving. Real-time Online Multiplayer (races, gang teams, friends) requires configuring a backend server in Phase 5.'
                )}
              </span>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">{t('प्लेयर प्रोफ़ाइल नाम', 'Player Profile Callsign')}</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={18}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm text-white"
                />
                <button
                  onClick={() => onUpdateSettings({ playerName: nameInput || 'JeevanBoss' })}
                  className="px-4 py-2 rounded-lg bg-[#d4af37] text-black text-xs font-bold"
                >
                  {t('सेव', 'Save')}
                </button>
              </div>
            </div>
            <div className="text-xs text-slate-400 space-y-1">
              <div>· {t('प्रोफ़ाइल आईडी', 'Profile ID')}: <span className="text-white font-mono-num">{save.playerName}</span></div>
              <div>· {t('कनेक्शन स्थिति', 'Backend Server')}: <span className="text-slate-300">{t('ऑफ़लाइन / सर्वर कॉन्फ़िगर नहीं', 'Offline · No Server Configured')}</span></div>
            </div>
          </div>
        )}

        {screen === 'monetization' && (
          <div className="w-full max-w-md bg-[#0b0d14]/92 border border-white/12 rounded-2xl p-5 space-y-4 pointer-events-auto shadow-2xl max-h-[78vh] overflow-y-auto game-scroll">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#d4af37]">
                {t('विज्ञापन और कमाई (Monetization)', 'Ads & Revenue Setup')}
              </h2>
              <button onClick={() => setScreen('home')} className="text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white">
                {UI_TEXT.back[lang]}
              </button>
            </div>

            {/* Post-Mission Ad Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
              <div>
                <div className="text-sm font-semibold text-white">
                  {t('मिशन पूरा होने पर विज्ञापन', 'Post-Mission Ads')}
                </div>
                <div className="text-xs text-slate-400">
                  {t('हर मिशन के बाद एड और 2x बोनस इनाम', 'Show ad break & 2x bonus after missions')}
                </div>
              </div>
              <button
                onClick={() =>
                  onUpdateSettings({
                    adConfig: { ...save.adConfig, adsEnabled: !save.adConfig.adsEnabled },
                  })
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  save.adConfig.adsEnabled ? 'bg-[#d4af37] text-black' : 'bg-white/10 text-slate-300'
                }`}
              >
                <Tv className="w-3.5 h-3.5" />
                <span>{save.adConfig.adsEnabled ? t('चालू', 'On') : t('बंद', 'Off')}</span>
              </button>
            </div>

            {/* Ad Analytics Summary */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[11px] text-slate-400">{t('विज्ञापन दिखे', 'Impressions')}</div>
                <div className="text-base font-bold font-mono-num text-white mt-0.5">
                  {save.adMetrics.impressions}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[11px] text-slate-400">{t('पूरे देखे गए', 'Full Views')}</div>
                <div className="text-base font-bold font-mono-num text-emerald-400 mt-0.5">
                  {save.adMetrics.completedViews}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[11px] text-slate-400">{t('गेम बोनस', 'Bonus Given')}</div>
                <div className="text-base font-bold font-mono-num text-[#d4af37] mt-0.5">
                  ₹{save.adMetrics.bonusCashEarned.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Real AdSense Configuration */}
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white">
                  {t('Google AdSense कनेक्शन (असली कमाई)', 'Google AdSense (Real Earnings)')}
                </span>
                <span className={hasLiveAdSense ? 'text-emerald-400' : 'text-amber-300'}>
                  {hasLiveAdSense ? t('लाइव कनेक्टेड', 'Live Connected') : t('प्रीव्यू मोड', 'Preview Mode')}
                </span>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  {t('Publisher ID (जैसे ca-pub-1234567890123456)', 'Publisher ID (e.g. ca-pub-1234567890123456)')}
                </label>
                <input
                  type="text"
                  value={pubIdInput}
                  onChange={(e) => setPubIdInput(e.target.value)}
                  placeholder="ca-pub-xxxxxxxxxxxxxxxx"
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs font-mono-num text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  {t('Ad Unit / Slot ID', 'Ad Unit / Slot ID')}
                </label>
                <input
                  type="text"
                  value={slotIdInput}
                  onChange={(e) => setSlotIdInput(e.target.value)}
                  placeholder="1234567890"
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-xs font-mono-num text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <button
                onClick={() => {
                  onUpdateSettings({
                    adConfig: {
                      ...save.adConfig,
                      publisherId: pubIdInput.trim(),
                      slotId: slotIdInput.trim(),
                    },
                  });
                  setAdSavedNote(true);
                  window.setTimeout(() => setAdSavedNote(false), 2500);
                }}
                className="w-full py-2.5 rounded-lg bg-[#d4af37] text-black text-xs font-bold"
              >
                {adSavedNote ? t('AdSense सेटिंग सेव हो गई!', 'AdSense Settings Saved!') : t('AdSense ID सेव करें', 'Save AdSense IDs')}
              </button>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                {t(
                  'प्रीव्यू में हर मिशन के बाद स्पॉन्सर्ड एड चलता है और खिलाड़ी को 2x गेम कैश मिलता है। वेबसाइट पब्लिश करने के बाद जब आप अपनी असली AdSense ID यहाँ जोड़ेंगे, तब मिशन के बाद असली गूगल विज्ञापन चलेंगे और आपकी कमाई होगी।',
                  'In preview mode, built-in sponsor ads run after each mission and grant 2x in-game cash. Once published to your domain, enter your approved Google AdSense IDs above to serve live ads and earn real revenue.'
                )}
              </p>
            </div>
          </div>
        )}

        {screen === 'settings' && (
          <div className="w-full max-w-md bg-[#0b0d14]/92 border border-white/12 rounded-2xl p-5 space-y-4 pointer-events-auto shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#d4af37]">{UI_TEXT.settings[lang]}</h2>
              <button onClick={() => setScreen('home')} className="text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white">
                {UI_TEXT.back[lang]}
              </button>
            </div>

            {/* Language */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-200">{t('भाषा / Language', 'Language')}</span>
              <div className="flex gap-1.5">
                {(['hi', 'en'] as Language[]).map((l) => (
                  <button
                    key={l}
                    onClick={() => onUpdateSettings({ language: l })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${save.language === l ? 'bg-[#d4af37] text-black' : 'bg-white/10 text-slate-300'}`}
                  >
                    {l === 'hi' ? 'हिंदी' : 'English'}
                  </button>
                ))}
              </div>
            </div>

            {/* Graphics */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-200">{t('ग्राफ़िक्स क्वालिटी', 'Graphics Quality')}</span>
              <div className="flex gap-1.5">
                {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                  <button
                    key={q}
                    onClick={() => onUpdateSettings({ graphicsQuality: q })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${save.graphicsQuality === q ? 'bg-[#d4af37] text-black' : 'bg-white/10 text-slate-300'}`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Sound */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-200">{t('साउंड इफ़ेक्ट्स', 'Sound Effects')}</span>
              <button
                onClick={() => onUpdateSettings({ soundEnabled: !save.soundEnabled })}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  save.soundEnabled ? 'bg-[#d4af37] text-black' : 'bg-white/10 text-slate-300'
                }`}
              >
                {save.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{save.soundEnabled ? t('चालू', 'On') : t('बंद', 'Off')}</span>
              </button>
            </div>

            {/* Force Touch HUD */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-200">{t('मोबाइल टच कंट्रोल दिखाएँ', 'Show Touch Controls')}</span>
              <button
                onClick={() => onUpdateSettings({ forceTouchControls: !save.forceTouchControls })}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  save.forceTouchControls ? 'bg-[#d4af37] text-black' : 'bg-white/10 text-slate-300'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>{save.forceTouchControls ? t('चालू', 'On') : t('ऑटो', 'Auto')}</span>
              </button>
            </div>

            {/* Reset Save */}
            <div className="pt-2 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs text-slate-400">{t('सेव डेटा रीसेट', 'Reset Local Save')}</span>
              {!confirmReset ? (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 text-xs font-semibold flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('रीसेट', 'Reset')}</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    onResetSave();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold"
                >
                  {t('पक्का रीसेट करें?', 'Confirm Reset')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls Hint Strip */}
      <div className="px-6 py-3 text-xs text-slate-300 bg-gradient-to-t from-black/80 to-transparent flex flex-wrap items-center justify-between gap-2">
        <div>
          {t(
            'PC: WASD चलें/चलाएँ · Shift दौड़ें · Space जंप · E गाड़ी में बैठें/उतरें · F अटैक · Mouse ड्रैग कैमरा · P फ़ोन',
            'PC: WASD Move/Drive · Shift Sprint · Space Jump · E Enter/Exit Vehicle · F Fight · Drag Mouse Camera · P Phone'
          )}
        </div>
        <div className="text-slate-400">Phase 1 · Offline Story & Free Roam</div>
      </div>
    </div>
  );
}
