import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Coins, ExternalLink, FastForward, Tv } from 'lucide-react';
import { AdConfig, Language, MissionDef } from '../game/types';
import { gameAudio } from '../game/audio';

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

interface MissionAdModalProps {
  lang: Language;
  mission: MissionDef | null;
  bonusAmount: number;
  adConfig: AdConfig;
  onOpenAdSetup: () => void;
  onCompleteAd: (rewardBonus: number, watchedFull: boolean) => void;
}

const SPONSOR_SPOTS = [
  {
    brand: { hi: 'गारासिया मोटर्स', en: 'Garasiya Motors' },
    headline: {
      hi: 'नई ब्लैक स्कॉर्पियो VIP एडिशन — बुकिंग शुरू',
      en: 'New Black Scorpio VIP Edition — Bookings Open',
    },
    sub: {
      hi: 'बुलेट-रेडी बॉडी, कस्टम नंबर प्लेट और टर्बो डीज़ल पावर।',
      en: 'Armored SUV stance, custom plates, and twin-turbo diesel torque.',
    },
    accent: '#d4af37',
    cta: { hi: 'गैराज में देखें', en: 'View in Garage' },
  },
  {
    brand: { hi: 'रॉयल गारासिया रियल एस्टेट', en: 'Royal Garasiya Estates' },
    headline: {
      hi: 'VIP कॉलोनी में लग्ज़री मेंशन और होटल खरीदें',
      en: 'Own Luxury Mansions & Hotels in VIP Colony',
    },
    sub: {
      hi: 'हर दिन निष्क्रिय कमाई बढ़ाएँ और शहर के असली मालिक बनें।',
      en: 'Expand your daily business empire across Garasiya City.',
    },
    accent: '#10b981',
    cta: { hi: 'एम्पायर बढ़ाएँ', en: 'Expand Empire' },
  },
  {
    brand: { hi: 'गारासिया टर्बो टायर्स', en: 'Garasiya Turbo Tires' },
    headline: {
      hi: 'थार 4x4 और स्पोर्ट्स बाइक के लिए हाई-ग्रिप टायर',
      en: 'High-Grip Performance Tires for Thar 4x4 & Bikes',
    },
    sub: {
      hi: 'हाईवे और पहाड़ी रास्तों पर बेमिसाल कंट्रोल।',
      en: 'Unmatched drift stability across highways and mountain bends.',
    },
    accent: '#38bdf8',
    cta: { hi: 'अपग्रेड जानें', en: 'Explore Upgrades' },
  },
];

const AD_DURATION_SEC = 8;
const SKIP_UNLOCK_SEC = 4;

export function MissionAdModal({
  lang,
  mission,
  bonusAmount,
  adConfig,
  onOpenAdSetup,
  onCompleteAd,
}: MissionAdModalProps) {
  const t = (hi: string, en: string) => (lang === 'hi' ? hi : en);
  const [secondsLeft, setSecondsLeft] = useState(AD_DURATION_SEC);
  const adPushedRef = useRef(false);

  const hasLiveAdSense =
    adConfig.publisherId.trim().startsWith('ca-pub-') && adConfig.slotId.trim().length > 3;

  const spot = useMemo(() => {
    const idx = mission ? mission.id % SPONSOR_SPOTS.length : Math.floor(Math.random() * SPONSOR_SPOTS.length);
    return SPONSOR_SPOTS[idx];
  }, [mission]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!hasLiveAdSense || adPushedRef.current) return;
    adPushedRef.current = true;
    const client = adConfig.publisherId.trim();
    const scriptId = 'garasiya-adsense-script';

    const pushAd = () => {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // AdSense blocked or not yet verified on current domain
      }
    };

    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!existing) {
      const s = document.createElement('script');
      s.id = scriptId;
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
      s.onload = pushAd;
      document.head.appendChild(s);
    } else {
      pushAd();
    }
  }, [hasLiveAdSense, adConfig.publisherId]);

  const elapsed = AD_DURATION_SEC - secondsLeft;
  const canSkip = elapsed >= SKIP_UNLOCK_SEC && secondsLeft > 0;
  const finished = secondsLeft === 0;
  const progressPct = Math.round((elapsed / AD_DURATION_SEC) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-[#d4af37]/50 bg-[#0d1017] text-slate-100 shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-white/10 bg-[#121622] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs text-[#d4af37] font-display tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">
                {mission
                  ? t(`मिशन पूरा! +₹${mission.reward.toLocaleString('en-IN')}`, `Mission Complete! +₹${mission.reward.toLocaleString('en-IN')}`)
                  : t('प्रायोजित बोनस विज्ञापन', 'Sponsored Bonus Ad')}
              </span>
            </div>
            <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
              <span>{hasLiveAdSense ? t('लाइव AdSense नेटवर्क', 'Live AdSense Slot') : t('स्पॉन्सर्ड विज्ञापन ब्रेक', 'Sponsored Ad Break')}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-slate-300">
                {finished ? t('इनाम तैयार', 'Reward Ready') : t(`${secondsLeft} सेकंड शेष`, `${secondsLeft}s remaining`)}
              </span>
            </div>
          </div>

          <button
            onClick={onOpenAdSetup}
            className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs text-slate-300 whitespace-nowrap shrink-0 flex items-center gap-1"
            title={t('AdSense कमाई सेटअप', 'Configure AdSense Revenue')}
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>{t('कमाई सेटअप', 'Ad Setup')}</span>
          </button>
        </div>

        {/* Countdown Progress Bar */}
        <div className="h-1.5 w-full bg-white/10">
          <div
            className="h-full bg-[#d4af37] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Ad Content Viewport */}
        <div className="p-5 space-y-4">
          {hasLiveAdSense ? (
            <div className="rounded-xl border border-white/10 bg-[#131826] p-3 min-h-[210px] flex flex-col items-center justify-center">
              <div className="text-[11px] text-slate-400 mb-2">
                {t('गूगल विज्ञापन (AdSense)', 'Advertisement · Google AdSense')}
              </div>
              <ins
                className="adsbygoogle block w-full min-h-[170px]"
                data-ad-client={adConfig.publisherId.trim()}
                data-ad-slot={adConfig.slotId.trim()}
                data-ad-format="auto"
                data-full-width-responsive="true"
              />
            </div>
          ) : (
            <div className="rounded-xl border border-white/10 bg-[#141926] p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Tv className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>{t('प्रायोजित विज्ञापन · गारासिया नेटवर्क', 'Sponsored Ad · Garasiya Ad Network')}</span>
                </span>
                <span className="font-mono-num">AD</span>
              </div>

              <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: spot.accent }}>
                {spot.brand[lang]}
              </div>
              <h3 className="font-display text-xl font-bold text-white leading-snug">
                {spot.headline[lang]}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {spot.sub[lang]}
              </p>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3 text-xs text-slate-400">
                <span>
                  {t(
                    'असली पैसे कमाने के लिए "कमाई सेटअप" में अपनी Google AdSense ID डालें।',
                    'Add your Google AdSense Publisher & Slot ID in Ad Setup to earn real revenue on your published site.'
                  )}
                </span>
              </div>
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
            {!finished ? (
              <>
                <div className="text-xs text-slate-300 flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-[#d4af37] shrink-0" />
                  <span>
                    {t(
                      `पूरा देखने पर +₹${bonusAmount.toLocaleString('en-IN')} अतिरिक्त बोनस मिलेगा`,
                      `Watch until 0s to earn +₹${bonusAmount.toLocaleString('en-IN')} extra bonus`
                    )}
                  </span>
                </div>

                {canSkip ? (
                  <button
                    onClick={() => {
                      gameAudio.playClick();
                      onCompleteAd(0, false);
                    }}
                    className="h-11 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <FastForward className="w-4 h-4" />
                    <span>{t('विज्ञापन छोड़ें', 'Skip Ad')}</span>
                  </button>
                ) : (
                  <button
                    disabled
                    className="h-11 px-4 rounded-xl bg-white/5 text-slate-500 text-xs font-semibold whitespace-nowrap shrink-0 cursor-not-allowed font-mono-num"
                  >
                    {t(`स्किप ${SKIP_UNLOCK_SEC - elapsed}s में`, `Skip in ${SKIP_UNLOCK_SEC - elapsed}s`)}
                  </button>
                )}
              </>
            ) : (
              <button
                onClick={() => {
                  gameAudio.playMissionComplete();
                  onCompleteAd(bonusAmount, true);
                }}
                className="w-full h-12 px-5 rounded-xl bg-[#d4af37] hover:bg-[#e5c14d] text-black font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Coins className="w-4 h-4" />
                <span>
                  {t(
                    `बोनस इनाम लें (+₹${bonusAmount.toLocaleString('en-IN')}) और खेल जारी रखें`,
                    `Claim +₹${bonusAmount.toLocaleString('en-IN')} Bonus & Continue`
                  )}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
