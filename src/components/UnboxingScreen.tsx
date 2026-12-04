import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

type UnboxState = 'back' | 'cracked' | 'opening' | 'zooming' | 'revealed';

interface UnboxingScreenProps {
  data: {
    groomName: string;
    brideName: string;
    swapNames?: boolean;
  };
  onStart?: () => void;
  onComplete: () => void;
}

const EMERALD_UNBOXING_THEME = {
  colors: {
    bg: '#0a1a14',
    primary: '#C5A059',
    secondary: '#8a6d3b',
    accent: '#ffdf91',
    text: '#C5A059',
    initials: '#4a0d0d',
    overlay: 'rgba(10, 26, 20, 0.6)',
  },
  waxSeal: {
    image: '/images/invitation/unbox/wax-seal/red-wax-seal.webp',
    initialsColor: '#4a0d0d',
  },
};

const LOADING_MESSAGES = [
  'Preparing Your Invitation...',
  'Adding Elegant Touches...',
  'Sealing with Love...',
  'Almost Ready to Celebrate...',
];

function WaxSeal({
  groomName,
  brideName,
  swapNames,
  unboxState,
  onClick,
}: {
  groomName: string;
  brideName: string;
  swapNames?: boolean;
  unboxState: UnboxState;
  onClick: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const gInitial = groomName?.charAt(0).toUpperCase() || 'J';
  const bInitial = brideName?.charAt(0).toUpperCase() || 'E';
  const firstInitial = swapNames ? bInitial : gInitial;
  const secondInitial = swapNames ? gInitial : bInitial;

  const isOpenOrZooming = unboxState === 'opening' || unboxState === 'zooming';

  return (
    <motion.div
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      animate={{
        scale: unboxState === 'cracked' ? [1, 1.1, 0.8] : isOpenOrZooming ? 0 : 1,
        rotate: unboxState === 'cracked' ? [0, -10, 10, -5, 5, 0] : 0,
        opacity: isOpenOrZooming ? 0 : 1,
      }}
      whileHover={{ scale: unboxState === 'back' ? 1.05 : 1 }}
      whileTap={{ scale: 0.9 }}
      transition={{
        duration: unboxState === 'cracked' ? 0.6 : 0.8,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="z-[40] cursor-pointer"
      initial={false}
    >
      <div className="relative w-40 h-40 flex items-center justify-center overflow-visible">
        {!imgFailed ? (
          <img
            src={EMERALD_UNBOXING_THEME.waxSeal.image}
            alt="Wax Seal"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-contain drop-shadow-2xl select-none"
            style={{
              filter: unboxState === 'cracked' ? 'sepia(0.3) saturate(2)' : 'none',
            }}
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
          className="relative z-10 text-5xl font-normal pointer-events-none select-none tracking-tight flex items-center gap-1"
          style={{
            fontFamily: '"Great Vibes", "Alex Brush", cursive, serif',
            color: EMERALD_UNBOXING_THEME.waxSeal.initialsColor,
            textShadow:
              '1px 1px 0px rgba(255,255,255,0.2), -1px -1px 0px rgba(0,0,0,0.5)',
          }}
        >
          <span>{firstInitial}</span>
          <span>{secondInitial}</span>
        </span>
      </div>
    </motion.div>
  );
}

export function UnboxingScreen({ data, onStart, onComplete }: UnboxingScreenProps) {
  const [unboxState, setUnboxState] = useState<UnboxState>('back');
  const [isMounted, setIsMounted] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('Preparing Your Experience...');

  useEffect(() => {
    setIsMounted(true);
    let minDelayDone = false;
    let assetsReady = false;

    const finishIfReady = () => {
      if (minDelayDone && assetsReady) {
        setProgress(100);
        window.setTimeout(() => setIsLoaded(true), 400);
      }
    };

    const minTimer = window.setTimeout(() => {
      minDelayDone = true;
      finishIfReady();
    }, 1800);

    let pct = 0;
    const progressTimer = window.setInterval(() => {
      pct = Math.min(95, pct + Math.random() * 10 + 4);
      setProgress(Math.floor(pct));
    }, 130);

    let msgIndex = 0;
    const messageTimer = window.setInterval(() => {
      msgIndex = (msgIndex + 1) % LOADING_MESSAGES.length;
      setStatusMessage(LOADING_MESSAGES[msgIndex]);
    }, 700);

    const preloadImages = [
      '/animated-heart-envelope.svg',
      '/images/invitation/unbox/wax-seal/red-wax-seal.webp',
      '/src/assets/images/hero_wedding_welcome_1796371363463.jpg',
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
  }, []);

  const handleUnbox = () => {
    if (unboxState !== 'back') return;
    if (onStart) {
      try {
        onStart();
      } catch {
        // ignore audio priming error
      }
    }
    setUnboxState('cracked');
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(50);
    }
    window.setTimeout(() => {
      setUnboxState('opening');
      window.setTimeout(() => {
        setUnboxState('zooming');
        window.setTimeout(() => {
          setUnboxState('revealed');
          onComplete();
        }, 1200);
      }, 2500);
    }, 600);
  };

  const monogramLetter = data.swapNames
    ? data.brideName?.charAt(0) || 'E'
    : data.groomName?.charAt(0) || 'J';

  return (
    <>
      <AnimatePresence>
        {!isLoaded && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            className="fixed inset-0 z-[9999] flex flex-col items-center justify-center px-8"
            style={{ backgroundColor: EMERALD_UNBOXING_THEME.colors.bg }}
          >
            <div className="w-full max-w-[250px] flex flex-col items-center gap-5">
              <img
                src="/animated-heart-envelope.svg"
                alt="Loading Invitation"
                referrerPolicy="no-referrer"
                className="w-24 h-24 md:w-28 md:h-28 object-contain drop-shadow-md"
              />
              <div
                className="w-full h-[3px] rounded-full overflow-hidden relative"
                style={{ backgroundColor: `${EMERALD_UNBOXING_THEME.colors.primary}33` }}
              >
                <motion.div
                  className="absolute top-0 left-0 h-full rounded-full"
                  style={{ backgroundColor: EMERALD_UNBOXING_THEME.colors.primary }}
                  initial={{ width: '0%' }}
                  animate={{ width: `${progress}%` }}
                  transition={{ ease: 'linear', duration: 0.2 }}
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
                    className="font-sans tracking-[0.2em] uppercase text-[9px] sm:text-[10px] md:text-xs font-bold text-center block w-full"
                    style={{ color: EMERALD_UNBOXING_THEME.colors.primary }}
                  >
                    {statusMessage}
                  </motion.span>
                </AnimatePresence>
                <span
                  className="font-sans tracking-[0.2em] text-[9px] mt-3 font-medium opacity-80 tabular-nums"
                  style={{ color: EMERALD_UNBOXING_THEME.colors.primary }}
                >
                  {progress}%
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {unboxState !== 'revealed' && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: 'none' }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden pointer-events-auto ${
              unboxState === 'back' ? 'cursor-pointer' : ''
            }`}
            style={{ backgroundColor: EMERALD_UNBOXING_THEME.colors.bg }}
            onClick={unboxState === 'back' ? handleUnbox : undefined}
            role="button"
            tabIndex={0}
            aria-label="Tap wax seal to open wedding invitation"
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && unboxState === 'back') {
                e.preventDefault();
                handleUnbox();
              }
            }}
          >
            <div
              className="absolute inset-0 backdrop-blur-2xl"
              style={{ backgroundColor: EMERALD_UNBOXING_THEME.colors.overlay }}
            />

            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {[...Array(6)].map((_, idx) => (
                <motion.div
                  key={idx}
                  className="absolute rounded-full blur-[60px]"
                  style={{
                    width: 300,
                    height: 300,
                    left: `${(17 * idx) % 100}%`,
                    top: `${(23 * idx) % 100}%`,
                    backgroundColor: `${EMERALD_UNBOXING_THEME.colors.primary}1a`,
                  }}
                  animate={{ x: [0, 50, -50, 0], y: [0, -50, 50, 0] }}
                  transition={{
                    duration: 20 + 2 * idx,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                />
              ))}
            </div>

            {isMounted && (
              <div
                className="relative flex items-center justify-center w-full h-full overflow-hidden"
                style={{
                  perspective: '2500px',
                  background: `radial-gradient(circle at center, ${EMERALD_UNBOXING_THEME.colors.bg} 0%, #000 100%)`,
                  transform: unboxState === 'zooming' ? 'scale(4)' : 'scale(1)',
                  transition: 'transform 1.5s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.5s ease',
                }}
              >
                <div
                  className="relative w-[600px] h-[400px] max-w-[90vw] max-h-[60vh] rounded-sm shadow-[0_50px_100px_rgba(0,0,0,0.5)]"
                  style={{
                    transformStyle: 'preserve-3d',
                    transform:
                      unboxState === 'back'
                        ? 'rotateX(5deg) rotateY(-5deg)'
                        : 'rotateX(0deg) rotateY(0deg)',
                    transition: 'transform 2s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                >
                  {/* Top Flap */}
                  <div
                    className="absolute top-0 left-0 w-full h-1/2 bg-[#f4f1ea] envelope-paper-texture"
                    style={{
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                      transformOrigin: 'top',
                      transform:
                        unboxState === 'opening' || unboxState === 'zooming'
                          ? 'rotateX(-160deg)'
                          : 'rotateX(0deg)',
                      zIndex: unboxState === 'opening' || unboxState === 'zooming' ? 5 : 35,
                      transition: 'transform 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      backfaceVisibility: 'hidden',
                    }}
                  />

                  {/* Envelope Body Back */}
                  <div className="absolute inset-0 bg-[#e8e4d8] z-20 shadow-[inset_0_0_40px_rgba(0,0,0,0.05)] envelope-paper-texture" />

                  {/* Wax Seal & Floating Prompt */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      zIndex: 40,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <div
                      className="relative"
                      style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.4))' }}
                    >
                      <WaxSeal
                        groomName={data.groomName}
                        brideName={data.brideName}
                        swapNames={data.swapNames}
                        unboxState={unboxState}
                        onClick={handleUnbox}
                      />
                    </div>

                    {unboxState === 'back' && (
                      <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute top-[-80px] left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 w-full pointer-events-none"
                      >
                        <span
                          className="font-script text-2xl italic drop-shadow-lg"
                          style={{ color: EMERALD_UNBOXING_THEME.colors.primary }}
                        >
                          You are invited
                        </span>
                        <motion.div
                          animate={{ y: [0, 5, 0] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="w-[1px] h-12 bg-gradient-to-b from-transparent via-current to-transparent"
                          style={{ color: `${EMERALD_UNBOXING_THEME.colors.primary}cc` }}
                        />
                      </motion.div>
                    )}
                  </div>

                  {/* Envelope Front Pocket */}
                  <div
                    className="absolute inset-0 bg-[#e8e4d8] z-[25] envelope-paper-texture"
                    style={{
                      clipPath: 'polygon(0 0, 50% 50%, 100% 0, 100% 100%, 0 100%)',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                    }}
                  />

                  {/* Sliding Inner Invitation Card */}
                  <div
                    className="absolute inset-4 bg-[#fcf8f0] z-[15] transition-all duration-1000 flex items-center justify-center shadow-2xl rounded-sm linen-card-texture"
                    style={{
                      transform:
                        unboxState === 'zooming'
                          ? 'translateX(120%) scale(1.2)'
                          : unboxState === 'opening'
                            ? 'translateX(10%)'
                            : 'translateX(0)',
                      opacity: unboxState === 'zooming' ? 0 : 1,
                    }}
                  >
                    <div
                      className="w-[85%] h-[85%] border-2 rounded-sm flex flex-col items-center justify-center p-8 text-center"
                      style={{ borderColor: `${EMERALD_UNBOXING_THEME.colors.primary}33` }}
                    >
                      <div
                        className="w-12 h-12 border rounded-full flex items-center justify-center mb-4"
                        style={{ borderColor: `${EMERALD_UNBOXING_THEME.colors.primary}66` }}
                      >
                        <span
                          className="font-serif text-xl"
                          style={{ color: EMERALD_UNBOXING_THEME.colors.primary }}
                        >
                          {monogramLetter}
                        </span>
                      </div>
                      <div
                        className="h-[1px] w-12 mb-4"
                        style={{ backgroundColor: `${EMERALD_UNBOXING_THEME.colors.primary}33` }}
                      />
                      <span className="font-script text-[#0a1a14] text-xl">
                        Wedding Invitation
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
