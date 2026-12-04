import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles } from 'lucide-react';

type UnboxState = 'closed' | 'cracked' | 'opening' | 'zooming' | 'revealed';

interface UnboxingScreenProps {
  data: {
    groomName: string;
    brideName: string;
    swapNames?: boolean;
    coverImage?: string;
    heroImage?: string;
    eventDateText?: string;
  };
  onStart?: () => void;
  onComplete: () => void;
}

const LOADING_MESSAGES = [
  'Preparing Your Invitation...',
  'Adding Golden Touches...',
  'Sealing with Blessings...',
  'Almost Ready to Celebrate...',
];

function SealSparkleBurst() {
  const particles = useMemo(
    () =>
      Array.from({ length: 24 }).map((_, idx) => {
        const angle = (idx / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const dist = 75 + Math.random() * 95;
        return {
          id: idx,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          size: 4 + Math.random() * 5,
          delay: Math.random() * 0.12,
        };
      }),
    [],
  );

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-[60]">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
          animate={{ x: p.x, y: p.y, scale: [0, 1.3, 0], opacity: [1, 1, 0] }}
          transition={{ duration: 0.75, delay: p.delay, ease: [0.16, 1, 0.3, 1] }}
          style={{ width: p.size, height: p.size }}
          className="absolute rounded-full bg-[#ffdf91] shadow-[0_0_12px_#C5A059]"
        />
      ))}
    </div>
  );
}

function CornerFiligree({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 60 60"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4 56V16C4 9.373 9.373 4 16 4H56"
        stroke="#C5A059"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      <path
        d="M10 48V20C10 14.477 14.477 10 20 10H48"
        stroke="#C5A059"
        strokeWidth="0.7"
        strokeOpacity="0.4"
      />
      <circle cx="15" cy="15" r="2.2" fill="#C5A059" fillOpacity="0.6" />
      <path
        d="M15 24C19 20 20 19 24 15"
        stroke="#C5A059"
        strokeWidth="0.8"
        strokeOpacity="0.5"
      />
    </svg>
  );
}

export function UnboxingScreen({ data, onStart, onComplete }: UnboxingScreenProps) {
  const [unboxState, setUnboxState] = useState<UnboxState>('closed');
  const [isLoaded, setIsLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('Preparing Your Invitation...');
  const [waxFailed, setWaxFailed] = useState(false);

  const firstName = data.swapNames ? data.brideName : data.groomName;
  const secondName = data.swapNames ? data.groomName : data.brideName;
  const firstInitial = firstName?.charAt(0).toUpperCase() || 'I';
  const secondInitial = secondName?.charAt(0).toUpperCase() || 'A';

  const coverPic = data.coverImage || '/src/assets/images/nikah_card_cover_1796379751715.jpg';
  const heroPic = data.heroImage || '/src/assets/images/nikah_cover_hero_1796379748940.jpg';

  const stardust = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, idx) => ({
        id: idx,
        left: `${(idx * 19 + 7) % 94}%`,
        top: `${(idx * 29 + 11) % 92}%`,
        size: 2 + (idx % 3),
        duration: 4 + (idx % 5) * 1.2,
        delay: (idx % 6) * 0.45,
      })),
    [],
  );

  useEffect(() => {
    let minDelayDone = false;
    let assetsReady = false;

    const finishIfReady = () => {
      if (minDelayDone && assetsReady) {
        setProgress(100);
        window.setTimeout(() => setIsLoaded(true), 320);
      }
    };

    const minTimer = window.setTimeout(() => {
      minDelayDone = true;
      finishIfReady();
    }, 1150);

    let pct = 0;
    const progressTimer = window.setInterval(() => {
      pct = Math.min(96, pct + Math.random() * 14 + 6);
      setProgress(Math.floor(pct));
    }, 110);

    let msgIndex = 0;
    const messageTimer = window.setInterval(() => {
      msgIndex = (msgIndex + 1) % LOADING_MESSAGES.length;
      setStatusMessage(LOADING_MESSAGES[msgIndex]);
    }, 650);

    const preloadImages = [
      '/animated-heart-envelope.svg',
      '/images/invitation/unbox/wax-seal/red-wax-seal.webp',
      coverPic,
      heroPic,
    ];

    Promise.all([
      document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
      ...preloadImages.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => resolve();
            img.onerror = () => resolve();
            img.src = src;
          }),
      ),
    ]).then(() => {
      assetsReady = true;
      finishIfReady();
    });

    return () => {
      window.clearTimeout(minTimer);
      window.clearInterval(progressTimer);
      window.clearInterval(messageTimer);
    };
  }, [coverPic, heroPic]);

  const handleUnbox = () => {
    if (unboxState !== 'closed') return;
    if (onStart) {
      try {
        onStart();
      } catch {
        // ignore audio priming error
      }
    }

    setUnboxState('cracked');
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(40);
    }

    window.setTimeout(() => {
      setUnboxState('opening');
      window.setTimeout(() => {
        setUnboxState('zooming');
        window.setTimeout(() => {
          setUnboxState('revealed');
          onComplete();
        }, 950);
      }, 1550);
    }, 450);
  };

  const doorsOpen = unboxState === 'opening' || unboxState === 'zooming';

  return (
    <>
      {/* Elegant Preloader */}
      <AnimatePresence>
        {!isLoaded && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeInOut' }}
            className="fixed inset-0 z-[9999] flex flex-col items-center justify-center px-8 bg-[#0a1a14]"
          >
            <div className="w-full max-w-[250px] flex flex-col items-center gap-5">
              <img
                src="/animated-heart-envelope.svg"
                alt="Loading Invitation"
                referrerPolicy="no-referrer"
                className="w-24 h-24 md:w-28 md:h-28 object-contain drop-shadow-md"
              />
              <div className="w-full h-[3px] rounded-full overflow-hidden relative bg-[#C5A059]/20">
                <motion.div
                  className="absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-[#8a6d3b] via-[#ffdf91] to-[#C5A059]"
                  initial={{ width: '0%' }}
                  animate={{ width: `${progress}%` }}
                  transition={{ ease: 'linear', duration: 0.18 }}
                />
              </div>
              <div className="flex flex-col items-center w-full min-h-[50px]">
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={statusMessage}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5, position: 'absolute' }}
                    transition={{ duration: 0.2 }}
                    className="font-sans tracking-[0.2em] uppercase text-[9px] sm:text-[10px] md:text-xs font-bold text-center block w-full text-[#C5A059]"
                  >
                    {statusMessage}
                  </motion.span>
                </AnimatePresence>
                <span className="font-sans tracking-[0.2em] text-[9px] mt-3 font-medium opacity-80 tabular-nums text-[#C5A059]">
                  {progress}%
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Animated Royal Cover Invitation Opening Screen */}
      <AnimatePresence>
        {unboxState !== 'revealed' && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: 'none' }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden select-none bg-[#06110d] ${
              unboxState === 'closed' ? 'cursor-pointer' : ''
            }`}
            onClick={unboxState === 'closed' ? handleUnbox : undefined}
            role="button"
            tabIndex={0}
            aria-label="Open Imran and Asra Wedding Invitation"
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && unboxState === 'closed') {
                e.preventDefault();
                handleUnbox();
              }
            }}
          >
            {/* Atmospheric Blurred Cover Background */}
            <motion.div
              animate={{
                scale: unboxState === 'zooming' ? 1.18 : 1.06,
                opacity: unboxState === 'zooming' ? 0.55 : 0.35,
              }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              className="absolute inset-0 pointer-events-none"
            >
              <img
                src={heroPic}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover blur-[8px]"
              />
            </motion.div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(10,26,20,0.45)_0%,rgba(4,12,9,0.92)_100%)] pointer-events-none" />

            {/* Floating Golden Stardust Motes */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {stardust.map((mote) => (
                <motion.span
                  key={mote.id}
                  style={{
                    left: mote.left,
                    top: mote.top,
                    width: mote.size,
                    height: mote.size,
                  }}
                  animate={{
                    y: [-14, 14, -14],
                    opacity: [0.15, 0.75, 0.15],
                    scale: [0.8, 1.3, 0.8],
                  }}
                  transition={{
                    duration: mote.duration,
                    delay: mote.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute rounded-full bg-[#ffdf91] shadow-[0_0_8px_#C5A059]"
                />
              ))}
            </div>

            {/* Top Floating Script Header */}
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{
                opacity: unboxState === 'closed' ? 1 : 0,
                y: unboxState === 'closed' ? 0 : -24,
              }}
              transition={{ duration: 0.6 }}
              className="relative z-20 text-center mb-4 sm:mb-5 px-4 pointer-events-none"
            >
              <span className="font-script text-2xl sm:text-3xl text-[#e7cb88] drop-shadow-[0_2px_12px_rgba(197,160,89,0.35)] block">
                In the name of Allah
              </span>
              <span className="font-sans text-[9px] sm:text-[10px] tracking-[0.42em] uppercase text-[#C5A059]/75 block mt-1">
                Royal Wedding Invitation
              </span>
            </motion.div>

            {/* 3D Animated Royal Emerald Folio Card */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: unboxState === 'zooming' ? 1.38 : 1,
              }}
              transition={{
                duration: unboxState === 'zooming' ? 1.05 : 0.9,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-20 w-[330px] sm:w-[390px] h-[495px] sm:h-[565px] max-w-[90vw] max-h-[72vh]"
              style={{ perspective: '2000px' }}
            >
              {/* Soft Ambient Gold Halo Behind Card */}
              <motion.div
                animate={{
                  opacity: doorsOpen ? 0.65 : [0.22, 0.4, 0.22],
                  scale: doorsOpen ? 1.12 : [0.98, 1.03, 0.98],
                }}
                transition={{
                  duration: doorsOpen ? 1 : 4,
                  repeat: doorsOpen ? 0 : Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute -inset-4 rounded-[2.2rem] bg-[radial-gradient(circle,rgba(197,160,89,0.35)_0%,transparent_72%)] blur-2xl pointer-events-none"
              />

              {/* Card Container */}
              <div
                className="relative w-full h-full rounded-[1.75rem] shadow-[0_32px_90px_rgba(0,0,0,0.85)] border border-[#C5A059]/45 bg-[#0a1a14] overflow-visible"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* INNER REVEALED COVER CARD (With Bespoke Nikah Cover Photo) */}
                <motion.div
                  animate={{
                    scale: unboxState === 'zooming' ? 1.08 : doorsOpen ? 1.03 : 0.97,
                    y: unboxState === 'zooming' ? -14 : doorsOpen ? -4 : 0,
                  }}
                  transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 rounded-[1.75rem] overflow-hidden bg-[#0a1a14] z-10"
                >
                  <img
                    src={coverPic}
                    alt={`${firstName} and ${secondName} Wedding Cover`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />

                  {/* Golden Arch Frame & Rich Readability Scrim */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06110d] via-[#06110d]/35 to-[#06110d]/45" />
                  <div className="absolute inset-3 rounded-[1.3rem] border border-[#C5A059]/55 pointer-events-none" />
                  <div className="absolute inset-4 rounded-[1.1rem] border border-[#C5A059]/25 pointer-events-none" />

                  {/* Radiant Light Sweep When Opened */}
                  {doorsOpen && (
                    <motion.div
                      initial={{ x: '-120%', opacity: 0.7 }}
                      animate={{ x: '160%', opacity: 0 }}
                      transition={{ duration: 1.35, ease: 'easeOut' }}
                      className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#ffdf91]/40 to-transparent skew-x-[-18deg] pointer-events-none"
                    />
                  )}

                  {/* Cover Card Typography Overlay */}
                  <div className="absolute inset-0 flex flex-col justify-between items-center text-center p-7 z-10">
                    <div className="pt-2">
                      <span className="font-sans text-[9px] tracking-[0.45em] uppercase text-[#ffdf91]/90 block">
                        Insha Allah Nikah
                      </span>
                    </div>

                    <div className="space-y-2 pb-2">
                      <div className="h-px w-14 bg-gradient-to-r from-transparent via-[#C5A059] to-transparent mx-auto mb-3" />
                      <h2 className="font-serif text-3xl sm:text-4xl text-white tracking-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)]">
                        {firstName}{' '}
                        <span className="font-script text-[#C5A059] text-4xl sm:text-5xl mx-1">
                          &amp;
                        </span>{' '}
                        {secondName}
                      </h2>
                      <p className="font-sans text-[10px] tracking-[0.35em] uppercase text-[#e5d5b5]/90">
                        {data.eventDateText || 'Sunday · 20 December 2026'}
                      </p>
                    </div>
                  </div>
                </motion.div>

                {/* LEFT 3D EMERALD VELVET DOOR */}
                <motion.div
                  animate={{
                    rotateY: doorsOpen ? -128 : 0,
                    opacity: unboxState === 'zooming' ? 0 : 1,
                  }}
                  transition={{
                    rotateY: { duration: 1.35, ease: [0.22, 1, 0.36, 1] },
                    opacity: { duration: 0.6 },
                  }}
                  style={{
                    transformOrigin: 'left center',
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                  }}
                  className="absolute top-0 left-0 w-1/2 h-full z-30 rounded-l-[1.75rem] overflow-hidden border-r border-[#C5A059]/45 shadow-[8px_0_30px_rgba(0,0,0,0.55)]"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-[#102b21] via-[#0a1c15] to-[#06120e]" />
                  {/* Subtle Cover Photo Peek Tint */}
                  <img
                    src={coverPic}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-[200%] max-w-none h-full object-cover opacity-[0.14] mix-blend-luminosity"
                  />
                  {/* Ornate Gold Borders */}
                  <div className="absolute inset-y-3 left-3 right-0 border-y border-l border-[#C5A059]/45 rounded-l-[1.25rem] pointer-events-none" />
                  <div className="absolute inset-y-5 left-5 right-0 border-y border-l border-[#C5A059]/20 rounded-l-[1rem] pointer-events-none" />
                  <CornerFiligree className="absolute top-4 left-4 w-11 h-11" />
                  <CornerFiligree className="absolute bottom-4 left-4 w-11 h-11 -scale-y-100" />
                  {/* Left Half of Gold Arch Crest */}
                  <div className="absolute inset-0 flex flex-col items-end justify-between py-10 pr-2 pointer-events-none">
                    <span className="font-serif text-[10px] tracking-[0.28em] uppercase text-[#C5A059]/80">
                      {firstName}
                    </span>
                    <div className="w-[75%] h-[1px] bg-gradient-to-l from-[#C5A059]/50 to-transparent" />
                    <span className="font-sans text-[9px] tracking-[0.3em] uppercase text-[#e5d5b5]/65">
                      20 · 12
                    </span>
                  </div>
                </motion.div>

                {/* RIGHT 3D EMERALD VELVET DOOR */}
                <motion.div
                  animate={{
                    rotateY: doorsOpen ? 128 : 0,
                    opacity: unboxState === 'zooming' ? 0 : 1,
                  }}
                  transition={{
                    rotateY: { duration: 1.35, ease: [0.22, 1, 0.36, 1] },
                    opacity: { duration: 0.6 },
                  }}
                  style={{
                    transformOrigin: 'right center',
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                  }}
                  className="absolute top-0 right-0 w-1/2 h-full z-30 rounded-r-[1.75rem] overflow-hidden border-l border-[#C5A059]/45 shadow-[-8px_0_30px_rgba(0,0,0,0.55)]"
                >
                  <div className="absolute inset-0 bg-gradient-to-bl from-[#102b21] via-[#0a1c15] to-[#06120e]" />
                  {/* Subtle Cover Photo Peek Tint */}
                  <img
                    src={coverPic}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-[200%] max-w-none -translate-x-1/2 h-full object-cover opacity-[0.14] mix-blend-luminosity"
                  />
                  {/* Ornate Gold Borders */}
                  <div className="absolute inset-y-3 right-3 left-0 border-y border-r border-[#C5A059]/45 rounded-r-[1.25rem] pointer-events-none" />
                  <div className="absolute inset-y-5 right-5 left-0 border-y border-r border-[#C5A059]/20 rounded-r-[1rem] pointer-events-none" />
                  <CornerFiligree className="absolute top-4 right-4 w-11 h-11 -scale-x-100" />
                  <CornerFiligree className="absolute bottom-4 right-4 w-11 h-11 -scale-x-100 -scale-y-100" />
                  {/* Right Half of Gold Arch Crest */}
                  <div className="absolute inset-0 flex flex-col items-start justify-between py-10 pl-2 pointer-events-none">
                    <span className="font-serif text-[10px] tracking-[0.28em] uppercase text-[#C5A059]/80">
                      {secondName}
                    </span>
                    <div className="w-[75%] h-[1px] bg-gradient-to-r from-[#C5A059]/50 to-transparent" />
                    <span className="font-sans text-[9px] tracking-[0.3em] uppercase text-[#e5d5b5]/65">
                      2026
                    </span>
                  </div>
                </motion.div>

                {/* TOP FLOATING COVER CREST OVER THE SEAM (Fades as doors open) */}
                <motion.div
                  animate={{
                    opacity: unboxState === 'closed' ? 1 : 0,
                    y: unboxState === 'closed' ? 0 : -12,
                  }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-x-0 top-14 sm:top-16 z-40 flex flex-col items-center pointer-events-none px-8 text-center"
                >
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 border border-[#C5A059]/60 shadow-[0_10px_30px_rgba(0,0,0,0.6)] bg-[#0a1a14]/90 mb-3 overflow-hidden">
                    <img
                      src={coverPic}
                      alt={`${firstName} & ${secondName}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <h1 className="font-serif text-2xl sm:text-3xl text-white tracking-wide drop-shadow-md">
                    {firstName}{' '}
                    <span className="font-script text-[#C5A059] text-3xl sm:text-4xl mx-0.5">
                      &amp;
                    </span>{' '}
                    {secondName}
                  </h1>
                </motion.div>

                {/* CENTER INTERACTIVE WAX SEAL */}
                <div className="absolute inset-0 z-50 flex items-center justify-center pt-20 sm:pt-24 pointer-events-none">
                  {unboxState === 'cracked' && <SealSparkleBurst />}

                  <motion.button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUnbox();
                    }}
                    animate={{
                      scale:
                        unboxState === 'cracked'
                          ? [1, 1.18, 0.7]
                          : doorsOpen
                            ? 0
                            : [1, 1.04, 1],
                      rotate: unboxState === 'cracked' ? [0, -8, 8, 0] : 0,
                      opacity: doorsOpen ? 0 : 1,
                    }}
                    transition={
                      unboxState === 'closed'
                        ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
                        : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
                    }
                    whileHover={unboxState === 'closed' ? { scale: 1.08 } : undefined}
                    whileTap={unboxState === 'closed' ? { scale: 0.94 } : undefined}
                    className={`relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center focus:outline-none ${
                      unboxState === 'closed' ? 'pointer-events-auto cursor-pointer' : ''
                    }`}
                    aria-label="Break wax seal to open invitation"
                  >
                    {/* Breathing Gold Aura Ring */}
                    <motion.div
                      animate={{ scale: [0.92, 1.18, 0.92], opacity: [0.25, 0.65, 0.25] }}
                      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                      className="absolute inset-1 rounded-full border border-[#C5A059]/60 shadow-[0_0_24px_rgba(197,160,89,0.5)]"
                    />

                    {!waxFailed ? (
                      <img
                        src="/images/invitation/unbox/wax-seal/red-wax-seal.webp"
                        alt="Wax Seal"
                        referrerPolicy="no-referrer"
                        onError={() => setWaxFailed(true)}
                        className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_12px_25px_rgba(0,0,0,0.75)]"
                      />
                    ) : (
                      <div
                        className="absolute inset-3 rounded-full shadow-2xl border-4 border-[#6c1616]"
                        style={{
                          background:
                            'radial-gradient(circle at 35% 30%, #b91c1c 0%, #881313 55%, #5c0c0c 100%)',
                        }}
                      />
                    )}

                    <span
                      className="relative z-10 text-4xl sm:text-5xl font-normal pointer-events-none select-none tracking-tight flex items-center gap-1"
                      style={{
                        fontFamily: '"Great Vibes", "Alex Brush", cursive, serif',
                        color: '#4a0d0d',
                        textShadow:
                          '1px 1px 0px rgba(255,255,255,0.22), -1px -1px 0px rgba(0,0,0,0.5)',
                      }}
                    >
                      <span>{firstInitial}</span>
                      <span>{secondInitial}</span>
                    </span>
                  </motion.button>
                </div>
              </div>
            </motion.div>

            {/* Bottom Interactive Prompt Button */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{
                opacity: unboxState === 'closed' ? 1 : 0,
                y: unboxState === 'closed' ? 0 : 18,
              }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="relative z-20 mt-6 sm:mt-7"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleUnbox();
                }}
                className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full border border-[#C5A059]/45 bg-[#0a1a14]/80 backdrop-blur-md text-[#e7cb88] hover:bg-[#C5A059] hover:text-[#0a1a14] transition-all duration-300 shadow-[0_10px_30px_rgba(0,0,0,0.5)] cursor-pointer group"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C5A059] group-hover:text-[#0a1a14] transition-colors" />
                <span className="font-sans text-[10px] sm:text-[11px] font-semibold tracking-[0.28em] uppercase whitespace-nowrap">
                  Tap to Open Invitation
                </span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
