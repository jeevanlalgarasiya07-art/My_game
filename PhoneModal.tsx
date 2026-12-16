import { useState } from 'react';
import {
  Car,
  Compass,
  Landmark,
  MapPin,
  Settings,
  Sun,
  Moon,
  Sunset,
  Users,
  X,
  CheckCircle2,
  Target,
  Tv,
  Coins,
} from 'lucide-react';
import {
  CharacterId,
  CHARACTERS,
  DISTRICTS,
  Language,
  PHASE1_MISSIONS,
  SaveState,
  TimeOfDay,
} from '../game/types';

interface PhoneModalProps {
  save: SaveState;
  lang: Language;
  money: number;
  completedMissions: number[];
  activeMissionId: number | null;
  onClose: () => void;
  onSwitchChar: (id: CharacterId) => void;
  onCustomizeScorpio: (color: number, plate: string) => void;
  onSummonScorpio: () => void;
  onTeleport: (districtId: string) => void;
  onSelectMission: (missionId: number) => void;
  onSetTimeOfDay: (tod: TimeOfDay) => void;
  onOpenSettings: () => void;
  onWatchBonusAd: () => void;
  onOpenAdSetup: () => void;
}

const PAINT_SWATCHES = [
  { name: { hi: 'काला (VIP)', en: 'Obsidian Black' }, hex: 0x0d0f14, css: '#0d0f14' },
  { name: { hi: 'पर्ल व्हाइट', en: 'Pearl White' }, hex: 0xebeef4, css: '#ebeef4' },
  { name: { hi: 'क्रिमसन रेड', en: 'Crimson Red' }, hex: 0x991b1b, css: '#991b1b' },
  { name: { hi: 'रॉयल ब्लू', en: 'Royal Blue' }, hex: 0x1e3a8a, css: '#1e3a8a' },
  { name: { hi: 'गोल्डन ब्लैक', en: 'Gold Bronze' }, hex: 0x854d0e, css: '#854d0e' },
];

export function PhoneModal({
  save,
  lang,
  money,
  completedMissions,
  activeMissionId,
  onClose,
  onSwitchChar,
  onCustomizeScorpio,
  onSummonScorpio,
  onTeleport,
  onSelectMission,
  onSetTimeOfDay,
  onOpenSettings,
  onWatchBonusAd,
  onOpenAdSetup,
}: PhoneModalProps) {
  const [tab, setTab] = useState<'contacts' | 'garage' | 'map' | 'missions' | 'bank'>('contacts');
  const [plateInput, setPlateInput] = useState(save.scorpioPlate);
  const [paintHex, setPaintHex] = useState(save.scorpioColor);

  const t = (hi: string, en: string) => (lang === 'hi' ? hi : en);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#d4af37]/40 bg-[#0d1017] text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Phone Top Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#121622]">
          <div>
            <div className="text-xs text-[#d4af37] font-display tracking-wider">GARASIYA OS</div>
            <div className="text-sm font-semibold text-white">
              {t('जीवन लाल स्मार्टफ़ोन', 'Jeevan Lal Smartphone')}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenSettings}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
              title={t('सेटिंग्स', 'Settings')}
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-red-300 transition-colors"
              aria-label="Close Phone"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Time & Quick Weather Strip */}
        <div className="flex items-center justify-between px-5 py-2.5 bg-[#090b10] border-b border-white/5 text-xs">
          <span className="text-slate-400">{t('शहर का समय', 'City Time')}</span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onSetTimeOfDay('day')}
              className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-colors ${save.timeOfDay === 'day' ? 'bg-[#d4af37] text-black font-semibold' : 'bg-white/5 text-slate-300'}`}
            >
              <Sun className="w-3.5 h-3.5" /> {t('दिन', 'Day')}
            </button>
            <button
              onClick={() => onSetTimeOfDay('sunset')}
              className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-colors ${save.timeOfDay === 'sunset' ? 'bg-[#d4af37] text-black font-semibold' : 'bg-white/5 text-slate-300'}`}
            >
              <Sunset className="w-3.5 h-3.5" /> {t('शाम', 'Sunset')}
            </button>
            <button
              onClick={() => onSetTimeOfDay('night')}
              className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-colors ${save.timeOfDay === 'night' ? 'bg-[#d4af37] text-black font-semibold' : 'bg-white/5 text-slate-300'}`}
            >
              <Moon className="w-3.5 h-3.5" /> {t('रात', 'Night')}
            </button>
          </div>
        </div>

        {/* App Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 game-scroll">
          {tab === 'contacts' && (
            <div className="space-y-2.5">
              <div className="text-xs text-slate-400 px-1">
                {t('पात्र बदलें या टीम से संपर्क करें', 'Switch Active Character')}
              </div>
              {CHARACTERS.map((c) => {
                const active = save.selectedCharacter === c.id;
                return (
                  <div
                    key={c.id}
                    className={`flex items-center justify-between p-3 rounded-xl border ${active ? 'border-[#d4af37] bg-[#d4af37]/10' : 'border-white/10 bg-[#141824]'}`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-white truncate">{c.name[lang]}</span>
                        {active && <span className="text-xs text-[#d4af37] font-medium">· {t('सक्रिय', 'Active')}</span>}
                      </div>
                      <div className="text-xs text-slate-400 truncate">{c.role[lang]}</div>
                    </div>
                    <button
                      onClick={() => {
                        onSwitchChar(c.id);
                        onClose();
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 whitespace-nowrap ${
                        active
                          ? 'bg-[#d4af37] text-black'
                          : 'bg-white/10 hover:bg-white/20 text-white'
                      }`}
                    >
                      {active ? t('चयनित', 'Selected') : t('बदलें', 'Switch')}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'garage' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-[#141824] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-white">{t('ब्लैक स्कॉर्पियो (VIP)', 'Black Scorpio (VIP)')}</div>
                    <div className="text-xs text-slate-400">{t('गारासिया कस्टम्स', 'Garasiya Customs')}</div>
                  </div>
                  <button
                    onClick={() => {
                      onSummonScorpio();
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#d4af37] text-black text-xs font-bold whitespace-nowrap"
                  >
                    {t('गाड़ी बुलाएँ', 'Summon Scorpio')}
                  </button>
                </div>

                <div>
                  <div className="text-xs text-slate-400 mb-2">{t('पेंट चुनें', 'Select Paint')}</div>
                  <div className="flex flex-wrap gap-2">
                    {PAINT_SWATCHES.map((sw) => (
                      <button
                        key={sw.hex}
                        onClick={() => {
                          setPaintHex(sw.hex);
                          onCustomizeScorpio(sw.hex, plateInput || 'JEEVAN');
                        }}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs ${
                          paintHex === sw.hex ? 'border-[#d4af37] bg-[#d4af37]/15 text-white' : 'border-white/10 bg-black/30 text-slate-300'
                        }`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full border border-white/30" style={{ backgroundColor: sw.css }} />
                        <span>{sw.name[lang]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-slate-400 mb-1.5">{t('नंबर प्लेट (JEEVAN / कस्टम)', 'Number Plate')}</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={9}
                      value={plateInput}
                      onChange={(e) => setPlateInput(e.target.value.toUpperCase())}
                      className="flex-1 px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm font-mono-num text-white uppercase focus:outline-none focus:border-[#d4af37]"
                      placeholder="JEEVAN"
                    />
                    <button
                      onClick={() => onCustomizeScorpio(paintHex, plateInput || 'JEEVAN')}
                      className="px-3.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold whitespace-nowrap"
                    >
                      {t('लागू करें', 'Apply')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'map' && (
            <div className="space-y-2">
              <div className="text-xs text-slate-400 px-1">
                {t('गारासिया सिटी के 10 मुख्य क्षेत्र (फ़ास्ट ट्रैवल)', 'Garasiya City Districts (Quick Travel)')}
              </div>
              {DISTRICTS.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#141824] border border-white/10"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MapPin className="w-4 h-4 shrink-0" style={{ color: d.color }} />
                    <div className="truncate">
                      <div className="text-sm font-medium text-white truncate">{d.name[lang]}</div>
                      <div className="text-xs text-slate-400 font-mono-num">X:{d.x} · Z:{d.z}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      onTeleport(d.id);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#d4af37] hover:text-black text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    {t('यहाँ जाएँ', 'Go Here')}
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'missions' && (
            <div className="space-y-2.5">
              <div className="text-xs text-slate-400 px-1">
                {t('फेज़ 1 स्टोरी मिशन (सभी खेलें)', 'Phase 1 Story Missions')}
              </div>
              {PHASE1_MISSIONS.map((m) => {
                const done = completedMissions.includes(m.id);
                const active = activeMissionId === m.id;
                return (
                  <div
                    key={m.id}
                    className={`p-3 rounded-xl border ${active ? 'border-[#d4af37] bg-[#d4af37]/10' : 'border-white/10 bg-[#141824]'}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-white flex items-center gap-1.5">
                          {done && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                          <span>{m.title[lang]}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{m.description[lang]}</p>
                        <div className="text-xs text-[#d4af37] font-mono-num mt-1.5">
                          {t('इनाम', 'Reward')}: ₹{m.reward.toLocaleString('en-IN')}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          onSelectMission(m.id);
                          onClose();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#d4af37] text-black text-xs font-bold shrink-0 whitespace-nowrap"
                      >
                        {active ? t('सक्रिय', 'Active') : t('शुरू करें', 'Start')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'bank' && (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[#141824] border border-[#d4af37]/30 space-y-2">
                <div className="text-xs text-slate-400">{t('गारासिया अंडरवर्ल्ड बैंक (वर्चुअल इकोनॉमी)', 'Garasiya Bank (Virtual Currency)')}</div>
                <div className="text-2xl font-bold font-mono-num text-[#d4af37]">
                  ₹{money.toLocaleString('en-IN')}
                </div>
                <div className="text-xs text-slate-400">
                  {t('बैंक जमा', 'Bank Reserve')}: ₹{save.bankBalance.toLocaleString('en-IN')}
                </div>
              </div>

              <button
                onClick={onWatchBonusAd}
                className="w-full py-3 px-4 rounded-xl bg-[#d4af37] hover:bg-[#e5c14d] text-black font-display font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <Tv className="w-4 h-4" />
                <span>{t('विज्ञापन देखें और ₹5,000 बोनस कमाएँ', 'Watch Sponsored Ad (+₹5,000)')}</span>
              </button>

              <div className="p-3.5 rounded-xl bg-[#141824] border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Coins className="w-3.5 h-3.5 text-[#d4af37]" />
                    <span>{t('क्रिएटर विज्ञापन आँकड़े', 'Creator Ad Stats')}</span>
                  </span>
                  <span className="font-mono-num text-slate-300">
                    {save.adMetrics.impressions} {t('इम्प्रेशन', 'views')}
                  </span>
                </div>
                <button
                  onClick={onOpenAdSetup}
                  className="w-full py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white"
                >
                  {t('AdSense कमाई सेटअप खोलें', 'Open AdSense Revenue Setup')}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Phone App Bar */}
        <div className="grid grid-cols-5 border-t border-white/10 bg-[#121622] px-2 py-2">
          {[
            { id: 'contacts', icon: Users, label: t('टीम', 'Crew') },
            { id: 'garage', icon: Car, label: t('गैराज', 'Garage') },
            { id: 'map', icon: Compass, label: t('नक़्शा', 'Map') },
            { id: 'missions', icon: Target, label: t('मिशन', 'Missions') },
            { id: 'bank', icon: Landmark, label: t('बैंक', 'Bank') },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as typeof tab)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
                  active ? 'text-[#d4af37] bg-[#d4af37]/10' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
