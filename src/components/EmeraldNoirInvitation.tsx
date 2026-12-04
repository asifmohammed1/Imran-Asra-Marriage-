import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bus,
  CalendarDays,
  Clock,
  Gift,
  Heart,
  Hotel,
  MapPin,
  MessageCircle,
  Shirt,
  Sparkles,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useTranslation } from '../context/TranslationContext';
import { useTemplateAudio } from '../hooks/useTemplateAudio';
import {
  filterRSVPEvents,
  formatDateRSVP,
  formatDateTimeVerbose,
  formatTime12Hour,
  formatTimelineTime,
  getCalendarDateParts,
  getRSVPEventQuestion,
  toNameCase,
} from '../utils/dateFormat';
import { ScratchCard } from './ScratchCard';
import { TypewriterText } from './TypewriterText';
import { UnboxingScreen } from './UnboxingScreen';

interface RSVPFormState {
  name: string;
  phone: string;
  email: string;
  attendance: 'joyfully accept' | 'regretfully decline';
  notes: string;
  adultsCount: number;
  childrenCount: number;
  attendingEvents: string[];
}

export function EmeraldNoirInvitation() {
  const { translatedData: data, tUI } = useTranslation();

  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [rsvpCount, setRsvpCount] = useState(data.rsvpCount ?? 12);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [formState, setFormState] = useState<RSVPFormState>({
    name: '',
    phone: '',
    email: '',
    attendance: 'joyfully accept',
    notes: '',
    adultsCount: 1,
    childrenCount: 0,
    attendingEvents: [],
  });

  const slideshowRef = useRef<HTMLDivElement | null>(null);

  const { audioRef, ytContainerRef, isMuted, primeAudio, toggleMusic, handleOpen } =
    useTemplateAudio({
      musicUrl: data.musicUrl,
      youtubeVideoId: data.youtubeVideoId,
      fallbackYoutubeVideoId: data.fallbackYoutubeVideoId,
      useMusic: data.useMusic,
      isOpen,
      setIsOpen,
    });

  const floatingPetals = useMemo(
    () =>
      Array.from({ length: 25 }).map((_, idx) => ({
        id: idx,
        x: `${Math.random() * 100}%`,
        duration: Math.random() * 10 + 10,
        delay: Math.random() * 10,
      })),
    [],
  );

  const heroSparkles = useMemo(
    () =>
      Array.from({ length: 20 }).map((_, idx) => ({
        id: idx,
        x: `${Math.random() * 100}%`,
        y: `${Math.random() * 100}%`,
        duration: Math.random() * 20 + 15,
        delay: Math.random() * 10,
      })),
    [],
  );

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const parse24hTime = (t: string) => {
      const m = t.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
      if (!m) return '11:00:00';
      let h = parseInt(m[1], 10);
      const min = m[2];
      const period = m[3]?.toUpperCase();
      if (period === 'PM' && h < 12) h += 12;
      if (period === 'AM' && h === 12) h = 0;
      return `${h.toString().padStart(2, '0')}:${min}:00`;
    };

    const targetTime = new Date(`${data.eventDate}T${parse24hTime(data.eventTime)}`).getTime();

    const updateTimer = () => {
      const diff = targetTime - Date.now();
      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        setCountdown({
          days: Math.floor(diff / 86400000),
          hours: Math.floor((diff % 86400000) / 3600000),
          minutes: Math.floor((diff % 3600000) / 60000),
          seconds: Math.floor((diff % 60000) / 1000),
        });
      }
    };

    updateTimer();
    const timerId = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(timerId);
  }, [data.eventDate, data.eventTime]);

  useEffect(() => {
    if (!isOpen) return;
    const autoScrollId = window.setInterval(() => {
      const container = slideshowRef.current;
      if (!container) return;
      const { scrollLeft, scrollWidth, clientWidth } = container;
      if (scrollLeft >= scrollWidth - clientWidth - 10) {
        container.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: clientWidth * 0.8, behavior: 'smooth' });
      }
    }, 4000);
    return () => window.clearInterval(autoScrollId);
  }, [isOpen]);

  const groomName = toNameCase(data.groomName || 'Imran');
  const brideName = toNameCase(data.brideName || 'Asra');
  const firstPerson = data.swapNames ? brideName : groomName;
  const secondPerson = data.swapNames ? groomName : brideName;
  const firstSuffix = data.swapNames ? data.brideNameSuffix : data.groomNameSuffix;
  const secondSuffix = data.swapNames ? data.groomNameSuffix : data.brideNameSuffix;
  const maxNameLen = Math.max(brideName.length, groomName.length);
  const nameSizeClass =
    maxNameLen > 15
      ? 'text-3xl sm:text-4xl md:text-5xl lg:text-5xl'
      : maxNameLen > 10
        ? 'text-4xl sm:text-5xl md:text-6xl lg:text-6xl'
        : 'text-5xl sm:text-6xl md:text-7xl lg:text-7xl';

  const dateParts = getCalendarDateParts(data.eventDate);

  const rsvpEventOptions = useMemo(() => {
    const mainTitle = (data.eventType || 'Insha Allah Nikah').trim();
    const rawOptions = [
      {
        title: mainTitle,
        date: data.eventDate,
        time: data.eventTime,
        venue: `${data.venueName}, ${data.venueAddress}`,
      },
      ...(data.useSecondaryMap && data.secondaryMapTitle
        ? [
            {
              title: data.secondaryMapTitle,
              date: data.secondaryMapDate,
              time: data.secondaryMapTime,
              timeText: data.secondaryMapTimeText,
              venue: data.secondaryVenueName
                ? `${data.secondaryVenueName}, ${data.secondaryMapAddress || ''}`
                : data.secondaryMapAddress,
            },
          ]
        : []),
      ...(data.preWeddingEvents.active
        ? data.preWeddingEvents.items.map((ev) => ({
            title: ev.title,
            date: ev.date,
            time: ev.time,
            timeText: ev.timeText,
            venue: ev.venue,
          }))
        : []),
    ];

    const filtered = filterRSVPEvents(rawOptions);
    return filtered.sort((a, b) => {
      if (!a.date || !b.date) return 0;
      const parseTs = (d?: string, t?: string) => {
        if (!d) return 0;
        const combined = t ? `${d} ${t}` : d;
        const ts = new Date(combined).getTime();
        if (!Number.isNaN(ts)) return ts;
        const fallback = new Date(d).getTime();
        return Number.isNaN(fallback) ? 0 : fallback;
      };
      const tsA = parseTs(a.date, a.time);
      const tsB = parseTs(b.date, b.time);
      if (tsA === 0 || tsB === 0) return 0;
      return tsA - tsB;
    });
  }, [data]);

  const handleSubmitRSVP = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setRsvpCount((prev) => prev + 1);
    }, 1200);
  };

  return (
    <div
      className={`min-h-screen bg-[#0a1a14] text-[#e5d5b5] selection:bg-[#C5A059] selection:text-[#0a1a14] overflow-x-hidden ${
        !isOpen ? 'h-screen overflow-hidden' : ''
      }`}
    >
      {data.useMusic && data.youtubeVideoId ? (
        <div
          aria-hidden="true"
          className="fixed -left-[9999px] -top-[9999px] w-px h-px opacity-0 pointer-events-none overflow-hidden"
        >
          <div ref={ytContainerRef} />
        </div>
      ) : (
        data.useMusic && (
          <audio ref={audioRef} src={data.musicUrl} loop playsInline preload="auto" />
        )
      )}

      <AnimatePresence>
        {!isOpen && (
          <UnboxingScreen
            data={{
              groomName: data.groomName,
              brideName: data.brideName,
              swapNames: data.swapNames,
              coverImage: data.coverImage,
              heroImage: data.welcomeImage.value,
              eventDateText: `${dateParts.weekday} · ${dateParts.day} ${dateParts.monthYear}`,
            }}
            onStart={primeAudio}
            onComplete={handleOpen}
          />
        )}
      </AnimatePresence>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="w-full max-w-[500px] mx-auto relative min-h-screen shadow-[0_0_100px_rgba(0,0,0,0.8)] bg-[#0a1a14]"
        >
          {/* Floating Gold Botanical Petals */}
          <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
            {isMounted &&
              floatingPetals.map((petal) => (
                <motion.div
                  key={petal.id}
                  initial={{ x: petal.x, y: '110%', rotate: 0, opacity: 0 }}
                  animate={{ y: '-10%', rotate: 360, opacity: [0, 0.5, 0] }}
                  transition={{
                    duration: petal.duration,
                    repeat: Infinity,
                    ease: 'linear',
                    delay: petal.delay,
                  }}
                  className="absolute text-[#C5A059]/20 text-5xl select-none"
                >
                  ❀
                </motion.div>
              ))}
          </div>

          {/* Floating Music Toggle */}
          {data.useMusic && (
            <button
              type="button"
              onClick={toggleMusic}
              title={
                data.songTitle
                  ? `${isMuted ? 'Play' : 'Pause'} ${data.songTitle}`
                  : isMuted
                    ? 'Play music'
                    : 'Pause music'
              }
              aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
              className="fixed top-6 right-6 z-[60] w-12 h-12 bg-[#0a1a14]/80 backdrop-blur-md border border-[#C5A059]/30 rounded-full flex items-center justify-center shadow-xl hover:scale-110 transition-all cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="h-5 w-5 text-[#C5A059]" />
              ) : (
                <Volume2 className="h-5 w-5 text-[#C5A059]" />
              )}
            </button>
          )}

          {/* Section 1: Hero */}
          <section className="relative min-h-screen w-full flex flex-col items-center justify-center py-10 overflow-hidden bg-[#0a1a14]">
            <motion.div
              initial={{ scale: 1.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
              className="absolute inset-0 z-0"
            >
              <img
                src={data.welcomeImage.value}
                alt="Wedding Welcome"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-50 transition-opacity duration-1000"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#0a1a14]/40 via-transparent to-[#0a1a14]" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="relative z-10 text-center px-6 py-10 w-full max-w-md mx-auto flex flex-col items-center pb-16 md:pb-0 sm:px-6"
            >
              {data.inviteTitle.active && (
                <div className="mb-6 md:mb-10 inline-block">
                  <motion.div
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    className="py-3 px-6 md:py-4 md:px-8 border border-[#C5A059]/30 rounded-full backdrop-blur-sm bg-white/5 shadow-2xl"
                  >
                    <span className="whitespace-pre-line font-serif tracking-[0.6em] uppercase font-bold text-[10px] md:text-[11px] text-[#C5A059] block">
                      {data.inviteTitle.value || 'The Union Of'}
                    </span>
                  </motion.div>
                </div>
              )}

              <h1 className="flex flex-col items-center justify-center gap-2 md:gap-6 mb-8 md:mb-10 px-4 w-full overflow-hidden">
                <span
                  className={`font-serif ${nameSizeClass} text-white tracking-tighter drop-shadow-2xl text-center break-words w-full leading-none`}
                >
                  <TypewriterText text={firstPerson} delayOffset={1.2} />
                  {firstSuffix && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.9 }}
                      className="block text-[11px] md:text-xs font-sans uppercase tracking-[0.18em] mt-3 text-[#C5A059] opacity-85 leading-relaxed"
                    >
                      {firstSuffix}
                    </motion.span>
                  )}
                </span>

                <div className="flex items-center justify-center scale-110 md:scale-125 py-2">
                  <span className="font-script text-3xl md:text-4xl text-[#C5A059] italic drop-shadow-lg shrink-0">
                    &amp;
                  </span>
                </div>

                <span
                  className={`font-serif ${nameSizeClass} text-white tracking-tighter drop-shadow-2xl text-center break-words w-full leading-none`}
                >
                  <TypewriterText
                    text={secondPerson}
                    delayOffset={1.2 + 0.1 * firstPerson.length + 0.4}
                  />
                  {secondSuffix && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 2.3 }}
                      className="block text-[11px] md:text-xs font-sans uppercase tracking-[0.18em] mt-3 text-[#C5A059] opacity-85 leading-relaxed"
                    >
                      {secondSuffix}
                    </motion.span>
                  )}
                </span>
              </h1>

              <div className="h-px w-24 md:w-32 bg-[#C5A059] opacity-30 mx-auto mb-8" />

              <div className="space-y-4 md:space-y-8">
                {data.welcomeMessage.active && (
                  <p className="font-serif text-lg md:text-xl text-[#e5d5b5] italic opacity-90 leading-relaxed max-w-3xl mx-auto px-4">
                    {data.welcomeMessage.value}
                  </p>
                )}

                {data.inviteParagraph.active && (
                  <p className="font-sans text-[10px] md:text-[11px] tracking-[0.5em] uppercase font-black text-[#C5A059] opacity-60">
                    {data.inviteParagraph.value}
                  </p>
                )}

                {data.guestName && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.5 }}
                    className="space-y-2 mt-8"
                  >
                    <span className="font-sans text-[8px] tracking-[0.6em] uppercase opacity-40 text-white block">
                      {tUI('personalInviteFor', 'Personal Invite for')}
                    </span>
                    <p className="font-script text-3xl md:text-4xl text-[#C5A059] drop-shadow-md capitalize">
                      {data.guestName}
                    </p>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 2 }}
                  className="mt-12 md:mt-16 flex flex-col items-center gap-4 pb-12 md:pb-0"
                >
                  <span className="text-[10px] tracking-[0.6em] uppercase text-[#C5A059] opacity-50 font-black">
                    {tUI('beginJourney', 'Begin Journey')}
                  </span>
                  <div className="w-[1px] h-16 bg-gradient-to-b from-[#C5A059]/40 to-transparent relative overflow-hidden">
                    <motion.div
                      animate={{ y: ['-100%', '100%'] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
                      className="absolute inset-0 bg-[#C5A059] w-full"
                    />
                  </div>
                </motion.div>
              </div>

              {/* Hero Floating Sparkles */}
              <div className="absolute -inset-20 pointer-events-none">
                {heroSparkles.map((s) => (
                  <motion.div
                    key={s.id}
                    initial={{ x: s.x, y: s.y, opacity: 0, scale: 0 }}
                    animate={{
                      y: ['-10%', '110%'],
                      opacity: [0, 0.3, 0],
                      scale: [0.5, 1, 0.5],
                      rotate: [0, 360],
                    }}
                    transition={{
                      duration: s.duration,
                      repeat: Infinity,
                      delay: s.delay,
                      ease: 'linear',
                    }}
                    className="absolute text-[#C5A059] opacity-10 text-2xl select-none"
                  >
                    ✧
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </section>

          {/* Section 2: Quote */}
          <section className="py-24 px-8 text-center bg-[#0a1a14] relative overflow-hidden">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.5 }}
              className="max-w-md mx-auto"
            >
              <div className="mb-10 text-[#C5A059]/40 text-6xl font-serif leading-none">“</div>
              <p className="font-serif text-lg md:text-xl text-[#e5d5b5] italic leading-relaxed tracking-wide">
                {data.quoteText || data.welcomeMessage.value}
              </p>
              {data.quoteAttribution && (
                <p className="mt-5 font-sans text-[11px] uppercase tracking-[0.25em] text-[#C5A059] opacity-80">
                  {data.quoteAttribution}
                </p>
              )}
              <div className="mt-10 text-[#C5A059]/40 text-6xl font-serif rotate-180 leading-none">
                “
              </div>
              <div className="mt-12 w-12 h-[1px] bg-[#C5A059]/30 mx-auto" />
            </motion.div>
          </section>

          {/* Section 3: Countdown */}
          {data.countdownTitle.active && (
            <section className="py-24 px-4 bg-[#0d1f18] text-center border-b border-[#C5A059]/10">
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="max-w-4xl mx-auto overflow-hidden"
              >
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="flex flex-col items-center justify-center gap-4 mb-12"
                >
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <Timer className="h-9 w-9 text-[#C5A059] opacity-30" />
                  </motion.div>
                  <h2 className="font-script text-4xl text-[#C5A059]">
                    {data.countdownTitle.value}
                  </h2>
                </motion.div>

                <div className="flex justify-center gap-3 md:gap-8 flex-nowrap overflow-x-auto pb-4 no-scrollbar">
                  {[
                    { label: tUI('days', 'Days'), value: countdown.days },
                    { label: tUI('hours', 'Hours'), value: countdown.hours },
                    { label: tUI('mins', 'Mins'), value: countdown.minutes },
                    { label: tUI('secs', 'Secs'), value: countdown.seconds },
                  ].map((unit, idx) => (
                    <div key={idx} className="flex flex-col items-center shrink-0">
                      <div className="w-16 h-16 md:w-24 md:h-24 rounded-2xl border border-[#C5A059]/20 flex items-center justify-center mb-3 bg-[#0a1a14] shadow-2xl">
                        <span className="font-serif text-2xl md:text-4xl text-white tabular-nums">
                          {unit.value.toString().padStart(2, '0')}
                        </span>
                      </div>
                      <span className="font-sans text-[8px] md:text-[10px] uppercase tracking-[0.2em] md:tracking-[0.3em] opacity-60">
                        {unit.label}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </section>
          )}

          {/* Section 4: Pre-Wedding Events */}
          {data.preWeddingEvents.active && (
            <section className="py-24 px-6 bg-[#0a1a14] border-b border-[#C5A059]/10">
              <div className="max-w-xl mx-auto">
                <div className="flex flex-col items-center justify-center gap-4 mb-16">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <CalendarDays className="h-9 w-9 text-[#C5A059] opacity-30" />
                  </motion.div>
                  <h2 className="font-script text-4xl text-[#C5A059] italic">
                    {data.preWeddingTitle || tUI('preWeddingTitle', 'Pre-Wedding Events')}
                  </h2>
                </div>

                <div className="space-y-8">
                  {data.preWeddingEvents.items.map((ev, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      className="p-8 rounded-3xl bg-[#0d1f18] border border-[#C5A059]/20 shadow-xl"
                    >
                      <h3 className="font-serif text-xl text-white mb-4 uppercase tracking-widest">
                        {ev.title}
                      </h3>
                      <div className="space-y-3 font-sans text-xs opacity-70 tracking-wide uppercase">
                        <p>
                          {ev.date} • {ev.time}
                        </p>
                        <p className="text-[#C5A059]">{ev.venue}</p>
                        {ev.message && (
                          <p className="normal-case italic opacity-50 pt-2 border-t border-[#C5A059]/10">
                            {ev.message}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Section 5: Auto-Scrolling Couple Gallery Slideshow */}
          {data.slideshow.active && (
            <section className="py-24 px-4 bg-[#0d1f18]">
              <div className="max-w-6xl mx-auto">
                <div
                  ref={slideshowRef}
                  className="flex gap-6 overflow-x-auto pb-8 snap-x no-scrollbar scroll-smooth"
                >
                  {data.slideshow.links.map((imgSrc, idx) => (
                    <motion.button
                      key={idx}
                      type="button"
                      onClick={() => setLightboxImage(imgSrc)}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      className="relative min-w-[280px] md:min-w-[400px] aspect-[4/5] bg-gray-900 rounded-3xl overflow-hidden group shadow-2xl snap-center cursor-zoom-in text-left"
                    >
                      <img
                        src={imgSrc}
                        alt={`Couple ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70"
                      />
                      <div className="absolute inset-0 border-[15px] border-[#0d1f18] pointer-events-none" />
                      <div className="absolute inset-[15px] border border-[#C5A059]/20 pointer-events-none" />
                    </motion.button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Section 6: Special Date Reveal (Scratch Card) & The Venue Map */}
          <section className="py-24 px-6 bg-[#0d1f18] border-y border-[#C5A059]/10">
            <div className="max-w-xl mx-auto flex flex-col gap-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="flex flex-col items-center justify-center text-center space-y-6 max-w-full overflow-hidden"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className="flex flex-col items-center justify-center gap-4 mb-6"
                >
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <Sparkles className="h-9 w-9 text-[#C5A059] opacity-30" />
                  </motion.div>
                  <h3 className="font-script text-3xl text-[#C5A059]">
                    {data.revealTitle || tUI('revealTitle', 'Special Date Reveal')}
                  </h3>
                </motion.div>

                <p className="font-sans text-[10px] uppercase tracking-widest opacity-60">
                  {tUI('scratchPrompt', 'Scratch the gold to see the magic date')}
                </p>

                <ScratchCard
                  width={data.scratchCardShape === 'circle' ? 240 : 280}
                  height={data.scratchCardShape === 'circle' ? 240 : 260}
                  shape={data.scratchCardShape}
                >
                  <div
                    style={{ backgroundColor: '#fdfaf5' }}
                    className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden"
                  >
                    <div className="absolute inset-0 opacity-[0.04] pointer-events-none linen-card-texture" />
                    <span
                      style={{ color: '#C5A059' }}
                      className="font-script text-xl sm:text-2xl mt-1 relative z-10 leading-none capitalize"
                    >
                      {isMounted ? dateParts.weekday : ''}
                    </span>
                    <span
                      style={{
                        color: '#C5A059',
                        fontWeight: 900,
                        WebkitTextStroke: '1px #C5A059',
                      }}
                      className="font-serif text-4xl sm:text-5xl relative z-10 leading-none my-2 tabular-nums"
                    >
                      {isMounted ? dateParts.day : ''}
                    </span>
                    <span
                      style={{ color: '#C5A059' }}
                      className="font-script text-lg sm:text-xl mt-1 relative z-10 leading-none capitalize"
                    >
                      {isMounted ? dateParts.monthYear : ''}
                    </span>
                    {data.hijriDate && (
                      <span
                        style={{ color: '#8a6d3b' }}
                        className="font-sans text-[10px] tracking-[0.12em] uppercase mt-2.5 relative z-10 px-3 text-center"
                      >
                        {data.hijriDate}
                      </span>
                    )}
                  </div>
                </ScratchCard>
              </motion.div>

              {/* Primary Venue Card: Insha Allah Nikah */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-[#0a1a14] p-10 rounded-[2.5rem] border border-[#C5A059]/10 relative overflow-hidden group shadow-2xl"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#C5A059]/5 rounded-bl-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
                <Heart className="text-[#C5A059] h-8 w-8 mb-6" />
                <h3 className="font-serif text-2xl text-white mb-6 uppercase tracking-wide">
                  {data.primaryMapTitle || data.ceremonyTitle}
                </h3>
                <ul className="space-y-6">
                  <li className="flex gap-4">
                    <MapPin className="h-5 w-5 text-[#C5A059] shrink-0 mt-0.5" />
                    <span className="font-sans text-sm opacity-80 leading-relaxed">
                      {data.venueName}, <br />
                      {data.venueAddress}
                    </span>
                  </li>
                  <li className="flex gap-4">
                    <Clock className="h-5 w-5 text-[#C5A059] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <span className="font-sans text-sm opacity-90 leading-relaxed font-medium block">
                        {formatDateTimeVerbose(data.eventDate, data.eventTime)}
                      </span>
                      {data.primaryVenueNote && (
                        <span className="font-sans text-xs text-[#C5A059] opacity-85 block">
                          {data.primaryVenueNote}
                        </span>
                      )}
                    </div>
                  </li>
                </ul>

                {data.useGoogleMap && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                    className="mt-8 w-full h-48 rounded-2xl overflow-hidden border border-[#C5A059]/20"
                  >
                    <iframe
                      title="Nikah Venue Map"
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      scrolling="no"
                      marginHeight={0}
                      marginWidth={0}
                      loading="lazy"
                      src={`https://maps.google.com/maps?q=${encodeURIComponent(
                        `${data.venueName} ${data.venueAddress}`,
                      )}&t=&z=15&ie=UTF8&iwloc=B&output=embed`}
                    />
                  </motion.div>
                )}

                <div className="mt-8">
                  <a
                    href={
                      data.googleMapLink ||
                      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${data.venueName} ${data.venueAddress}`,
                      )}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-[0.2em] text-[#C5A059] hover:gap-4 transition-all"
                  >
                    {tUI('getDirections', 'Get Directions')} <span className="text-lg">→</span>
                  </a>
                </div>
              </motion.div>

              {/* Secondary Venue Card: Valima Dinner */}
              {data.useSecondaryMap && data.secondaryMapTitle && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-[#0a1a14] p-10 rounded-[2.5rem] border border-[#C5A059]/10 relative overflow-hidden group shadow-2xl"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#C5A059]/5 rounded-bl-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
                  <Heart className="text-[#C5A059] h-8 w-8 mb-6" />
                  <h3 className="font-serif text-2xl text-white mb-6 uppercase tracking-wide">
                    {data.secondaryMapTitle}
                  </h3>
                  <ul className="space-y-6">
                    <li className="flex gap-4">
                      <MapPin className="h-5 w-5 text-[#C5A059] shrink-0 mt-0.5" />
                      <span className="font-sans text-sm opacity-80 leading-relaxed">
                        {data.secondaryVenueName && (
                          <>
                            {data.secondaryVenueName}, <br />
                          </>
                        )}
                        {data.secondaryMapAddress}
                      </span>
                    </li>
                    <li className="flex gap-4">
                      <Clock className="h-5 w-5 text-[#C5A059] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <span className="font-sans text-sm opacity-90 leading-relaxed font-medium block">
                          {formatDateTimeVerbose(
                            data.secondaryMapDate || data.eventDate,
                            formatTimelineTime(data.secondaryMapTime, data.secondaryMapTimeText) ||
                              data.secondaryMapTime ||
                              data.eventTime,
                          )}
                        </span>
                        {data.secondaryVenueNote && (
                          <span className="font-sans text-xs text-[#C5A059] opacity-85 block">
                            {data.secondaryVenueNote}
                          </span>
                        )}
                      </div>
                    </li>
                  </ul>

                  {data.useGoogleMap && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3 }}
                      className="mt-8 w-full h-48 rounded-2xl overflow-hidden border border-[#C5A059]/20"
                    >
                      <iframe
                        title="Valima Dinner Venue Map"
                        width="100%"
                        height="100%"
                        frameBorder="0"
                        scrolling="no"
                        marginHeight={0}
                        marginWidth={0}
                        loading="lazy"
                        src={`https://maps.google.com/maps?q=${encodeURIComponent(
                          `${data.secondaryVenueName || ''} ${data.secondaryMapAddress || ''}`.trim(),
                        )}&t=&z=15&ie=UTF8&iwloc=B&output=embed`}
                      />
                    </motion.div>
                  )}

                  <div className="mt-8">
                    <a
                      href={
                        data.secondaryMapLink ||
                        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          `${data.secondaryVenueName || ''} ${data.secondaryMapAddress || ''}`.trim(),
                        )}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-[0.2em] text-[#C5A059] hover:gap-4 transition-all"
                    >
                      {tUI('getDirections', 'Get Directions')} <span className="text-lg">→</span>
                    </a>
                  </div>
                </motion.div>
              )}
            </div>
          </section>

          {/* Section 7: Program Timeline */}
          {data.programTimeline.active && (
            <section className="py-24 px-6 bg-[#0a1a14]">
              <div className="max-w-xs mx-auto text-left">
                <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-[#C5A059] mb-4 block text-center">
                  {tUI('theItinerary', 'The Itinerary')}
                </span>
                <div className="flex flex-col items-center gap-4 mb-16">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <Clock className="h-9 w-9 text-[#C5A059] opacity-30" />
                  </motion.div>
                  <h2 className="font-script text-3xl text-[#C5A059]">
                    {tUI('programTimeline', 'Program Timeline')}
                  </h2>
                </div>

                <div className="relative space-y-12 before:absolute before:inset-0 before:left-0 before:h-full before:w-[1px] before:bg-gradient-to-b before:from-[#C5A059]/40 before:to-transparent">
                  {data.programTimeline.items.map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      className="relative pl-8 flex flex-col w-full"
                    >
                      <div className="absolute left-[-4px] top-2 w-2 h-2 bg-[#C5A059] rounded-full shadow-[0_0_10px_#C5A059] z-10" />
                      <h4 className="font-sans text-xs text-white uppercase tracking-[0.2em] opacity-90 w-full mb-1">
                        {item.event}
                      </h4>
                      <span className="font-serif text-sm text-[#C5A059] block tabular-nums">
                        {formatTimelineTime(item.time, item.timeText) || item.time}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Section 8: Dress Code, Gifts, Travel, Accommodation */}
          <div className="bg-[#0d1f18] divide-y divide-[#C5A059]/10">
            {data.dressCode.active && (
              <section className="py-24 px-8 text-center">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="max-w-md mx-auto space-y-6"
                >
                  <div className="flex flex-col items-center justify-center gap-4">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <Shirt className="h-9 w-9 text-[#C5A059] opacity-30" />
                    </motion.div>
                    <h3 className="font-script text-3xl text-[#C5A059]">
                      {tUI('dressCode', 'Dress Code')}
                    </h3>
                  </div>
                  <p className="font-sans text-sm leading-relaxed opacity-70 italic whitespace-pre-line">
                    {data.dressCode.value}
                  </p>
                </motion.div>
              </section>
            )}

            {data.giftMessage.active && (
              <section className="py-24 px-8 text-center bg-[#0a1a14]">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="max-w-md mx-auto space-y-6"
                >
                  <div className="flex flex-col items-center justify-center gap-4">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <Gift className="h-9 w-9 text-[#C5A059] opacity-30" />
                    </motion.div>
                    <h3 className="font-script text-3xl text-[#C5A059]">
                      {tUI('gifts', 'Registry & Gifts')}
                    </h3>
                  </div>
                  <p className="font-sans text-sm leading-relaxed opacity-70 italic whitespace-pre-line">
                    {data.giftMessage.value}
                  </p>
                </motion.div>
              </section>
            )}

            {data.transportation.active && (
              <section className="py-24 px-8 text-center">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="max-w-md mx-auto space-y-6"
                >
                  <div className="flex flex-col items-center justify-center gap-4">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <Bus className="h-9 w-9 text-[#C5A059] opacity-30" />
                    </motion.div>
                    <h3 className="font-script text-3xl text-[#C5A059]">
                      {tUI('transport', 'Travel & Transport')}
                    </h3>
                  </div>
                  <p className="font-sans text-sm leading-relaxed opacity-70 italic whitespace-pre-line">
                    {data.transportation.value}
                  </p>
                </motion.div>
              </section>
            )}

            {data.accommodation.active && (
              <section className="py-24 px-8 text-center bg-[#0a1a14]">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="max-w-md mx-auto space-y-6"
                >
                  <div className="flex flex-col items-center justify-center gap-4">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <Hotel className="h-9 w-9 text-[#C5A059] opacity-30" />
                    </motion.div>
                    <h3 className="font-script text-3xl text-[#C5A059]">
                      {tUI('accommodation', 'Where to Stay')}
                    </h3>
                  </div>
                  <p className="font-sans text-sm leading-relaxed opacity-70 italic whitespace-pre-line">
                    {data.accommodation.value}
                  </p>
                </motion.div>
              </section>
            )}
          </div>

          {/* Section 9: Interactive R.S.V.P. & Closing Footer */}
          <footer className="py-32 px-6 text-center bg-[#0a1a14] relative">
            <div className="max-w-2xl mx-auto">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                className="mb-12"
              >
                {data.showRsvp !== false && (
                  <>
                    <div className="flex flex-col items-center justify-center gap-4 mb-4">
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                      >
                        <MessageCircle className="h-9 w-9 text-[#C5A059] opacity-30" />
                      </motion.div>
                      <span className="font-script text-4xl text-[#C5A059] block">
                        {tUI('areYouComing', 'Are you coming?')}
                      </span>
                    </div>

                    <h2 className="font-serif text-4xl md:text-6xl text-white uppercase tracking-tighter mb-1">
                      R.S.V.P
                    </h2>

                    <div className="text-[10px] font-sans tracking-[0.2em] text-[#C5A059] uppercase mb-12 tabular-nums">
                      {rsvpCount > 0 ? (
                        <span>{rsvpCount} guests have responded so far</span>
                      ) : (
                        <span>Be the first to respond!</span>
                      )}
                    </div>

                    {data.closingMessage.active && (
                      <p className="font-sans text-sm opacity-60 mb-12 max-w-sm mx-auto whitespace-pre-line">
                        {data.closingMessage.value}
                      </p>
                    )}

                    {isSubmitted ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="max-w-lg mx-auto bg-[#C5A059] p-12 rounded-[3rem] text-[#0a1a14] text-center space-y-4"
                      >
                        <div className="h-20 w-20 bg-[#0a1a14] text-[#C5A059] rounded-full flex items-center justify-center mx-auto mb-6">
                          <Heart className="h-10 w-10 fill-current" />
                        </div>
                        <h3 className="font-serif text-3xl uppercase tracking-tighter">
                          Thank You!
                        </h3>
                        <p className="font-sans text-sm font-medium opacity-80">
                          Your response has been saved successfully. We can&apos;t wait to see you!
                        </p>
                      </motion.div>
                    ) : (
                      <motion.form
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        onSubmit={handleSubmitRSVP}
                        className="max-w-lg mx-auto bg-[#0d1f18] p-6 sm:p-7 rounded-3xl border border-[#C5A059]/10 text-left space-y-4"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                          <div className="space-y-1.5">
                            <label className="text-[10px] uppercase tracking-widest text-[#C5A059] font-bold block">
                              Your Full Name
                            </label>
                            <input
                              required
                              type="text"
                              value={formState.name}
                              onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                              placeholder="Enter your name"
                              className="w-full bg-[#0a1a14] border border-[#C5A059]/20 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059] transition-all"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] uppercase tracking-widest text-[#C5A059] font-bold block">
                              Phone Number
                            </label>
                            <input
                              required
                              type="tel"
                              value={formState.phone}
                              onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                              placeholder="Enter your phone number"
                              className="w-full bg-[#0a1a14] border border-[#C5A059]/20 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059] transition-all"
                            />
                          </div>

                          <div className="space-y-1.5 md:col-span-2">
                            <label className="text-[10px] uppercase tracking-widest text-[#C5A059] font-bold block">
                              Email Address (Optional)
                            </label>
                            <input
                              type="email"
                              value={formState.email}
                              onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                              placeholder="Enter your email"
                              className="w-full bg-[#0a1a14] border border-[#C5A059]/20 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059] transition-all"
                            />
                          </div>
                        </div>

                        {formState.attendance === 'joyfully accept' && (
                          <div className="grid grid-cols-2 gap-3.5">
                            <div className="space-y-1.5">
                              <label className="text-[10px] uppercase tracking-widest text-[#C5A059] font-bold block">
                                Adults Count
                              </label>
                              <input
                                required
                                type="number"
                                min="1"
                                value={formState.adultsCount}
                                onChange={(e) =>
                                  setFormState({
                                    ...formState,
                                    adultsCount: parseInt(e.target.value, 10) || 1,
                                  })
                                }
                                className="w-full bg-[#0a1a14] border border-[#C5A059]/20 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#C5A059] transition-all tabular-nums"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[10px] uppercase tracking-widest text-[#C5A059] font-bold block">
                                Children Count
                              </label>
                              <input
                                required
                                type="number"
                                min="0"
                                value={formState.childrenCount}
                                onChange={(e) =>
                                  setFormState({
                                    ...formState,
                                    childrenCount: parseInt(e.target.value, 10) || 0,
                                  })
                                }
                                className="w-full bg-[#0a1a14] border border-[#C5A059]/20 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#C5A059] transition-all tabular-nums"
                              />
                            </div>
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <label className="text-[10px] uppercase tracking-widest text-[#C5A059] font-bold block">
                            Notes
                          </label>
                          <textarea
                            rows={2}
                            value={formState.notes}
                            onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                            placeholder="Wishes, diet requirements, or just a hello..."
                            className="w-full bg-[#0a1a14] border border-[#C5A059]/20 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059] transition-all resize-none h-20"
                          />
                        </div>

                        <div className="space-y-2.5 pt-2 pb-2">
                          <label className="text-[10px] md:text-xs font-black opacity-75 uppercase tracking-widest ml-1 block">
                            {getRSVPEventQuestion(rsvpEventOptions, data.eventType)}
                          </label>
                          <div className="flex flex-col gap-2 pl-1">
                            {rsvpEventOptions.map((ev, idx) => {
                              const checked = formState.attendingEvents.includes(ev.title);
                              return (
                                <label
                                  key={idx}
                                  className="flex items-start gap-3 p-2.5 border-2 border-current/10 hover:border-current/30 rounded-lg cursor-pointer hover:bg-current/5 transition-all relative group text-left"
                                >
                                  <div className="flex items-center h-4 mt-0.5">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => {
                                        const current = formState.attendingEvents;
                                        const next = current.includes(ev.title)
                                          ? current.filter((t) => t !== ev.title)
                                          : [...current, ev.title];
                                        setFormState({
                                          ...formState,
                                          attendingEvents: next,
                                          attendance:
                                            next.length > 0
                                              ? 'joyfully accept'
                                              : 'regretfully decline',
                                        });
                                      }}
                                      className="w-4 h-4 rounded border-current/40 bg-transparent accent-[#C5A059] cursor-pointer transition-all"
                                    />
                                  </div>
                                  <div className="flex flex-col flex-1">
                                    <span className="text-xs font-bold opacity-90 group-hover:opacity-100 transition-opacity">
                                      {ev.title}
                                    </span>
                                    {(ev.date || ev.time || ev.timeText || ev.venue) && (
                                      <div className="mt-1 space-y-1">
                                        {(ev.date || ev.time || ev.timeText) && (
                                          <div className="flex items-center gap-1.5 text-[10px] opacity-75 font-medium">
                                            <svg
                                              xmlns="http://www.w3.org/2000/svg"
                                              width="12"
                                              height="12"
                                              viewBox="0 0 24 24"
                                              fill="none"
                                              stroke="currentColor"
                                              strokeWidth="2"
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                            >
                                              <rect
                                                width="18"
                                                height="18"
                                                x="3"
                                                y="4"
                                                rx="2"
                                                ry="2"
                                              />
                                              <line x1="16" x2="16" y1="2" y2="6" />
                                              <line x1="8" x2="8" y1="2" y2="6" />
                                              <line x1="3" x2="21" y1="10" y2="10" />
                                            </svg>
                                            <span>
                                              {formatDateRSVP(ev.date)}
                                              {ev.date && (ev.time || ev.timeText) ? ' at ' : ''}
                                              {formatTimelineTime(ev.time, ev.timeText) ||
                                                formatTime12Hour(ev.time)}
                                            </span>
                                          </div>
                                        )}
                                        {ev.venue && (
                                          <div className="flex items-start gap-1.5 text-[10px] opacity-75">
                                            <svg
                                              xmlns="http://www.w3.org/2000/svg"
                                              width="12"
                                              height="12"
                                              viewBox="0 0 24 24"
                                              fill="none"
                                              stroke="currentColor"
                                              strokeWidth="2"
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                              className="mt-0.5 shrink-0"
                                            >
                                              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                                              <circle cx="12" cy="10" r="3" />
                                            </svg>
                                            <span className="line-clamp-2 leading-tight">
                                              {ev.venue}
                                            </span>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </label>
                              );
                            })}

                            <label className="flex items-start gap-3 p-2.5 border-2 border-current/10 hover:border-current/30 rounded-lg cursor-pointer hover:bg-current/5 transition-all relative group text-left mt-1">
                              <div className="flex items-center h-4 mt-0.5">
                                <input
                                  type="checkbox"
                                  checked={formState.attendance === 'regretfully decline'}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setFormState({
                                        ...formState,
                                        attendance: 'regretfully decline',
                                        attendingEvents: [],
                                      });
                                    } else {
                                      setFormState({
                                        ...formState,
                                        attendance: 'joyfully accept',
                                      });
                                    }
                                  }}
                                  className="w-4 h-4 rounded border-current/40 bg-transparent accent-[#C5A059] cursor-pointer transition-all"
                                />
                              </div>
                              <div className="flex flex-col flex-1">
                                <span className="text-xs font-bold opacity-90 group-hover:opacity-100 transition-opacity">
                                  Thank you! All the very best, unable to attend :)
                                </span>
                              </div>
                            </label>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full py-3.5 bg-[#C5A059] text-[#0a1a14] font-sans font-bold text-xs uppercase tracking-[0.2em] rounded-xl hover:bg-white transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                        >
                          {isSubmitting
                            ? tUI('submitting', 'Submitting...')
                            : tUI('sendRsvp', 'Send R.S.V.P')}
                        </button>
                      </motion.form>
                    )}
                  </>
                )}

                {/* Closing Signature & Brand Footer */}
                <div className="pt-24 space-y-8">
                  <h2 className="font-script text-5xl text-[#C5A059] mb-4 text-center whitespace-pre-line">
                    {data.closingMessage.value}
                  </h2>

                  <div className="flex flex-col items-center gap-6">
                    <div className="h-px w-24 bg-gradient-to-r from-transparent via-[#C5A059] to-transparent" />
                    <span className="font-serif text-xl tracking-[0.2em] text-[#f4e4bc]">
                      {firstPerson} &amp; {secondPerson}
                    </span>

                    {!data.isBrandingRemoved && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        className="pt-16 flex flex-col items-center gap-4"
                      >
                        <div className="h-px w-12 bg-[#C5A059]/20" />
                        <a
                          href="https://risingstar.gt.tc/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-col items-center gap-2 group"
                        >
                          <span className="font-sans text-[10px] tracking-[0.45em] uppercase text-[#f4e4bc] opacity-60 group-hover:opacity-100 transition-opacity">
                            &copy; {new Date().getFullYear()} Rising Star
                          </span>
                          <span className="font-sans text-[10px] tracking-[0.35em] text-[#C5A059] uppercase group-hover:tracking-[0.5em] transition-all duration-500 opacity-75 group-hover:opacity-100">
                            risingstar.gt.tc
                          </span>
                        </a>
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Bottom-right Subtle Ornamental SVG */}
            <div className="absolute bottom-0 right-0 w-64 h-64 opacity-10 pointer-events-none">
              <svg viewBox="0 0 100 100" fill="none" stroke="#C5A059" strokeWidth="0.5">
                <path d="M100,0 Q100,100 0,100" />
                <path d="M100,20 Q80,80 20,100" />
                <path d="M100,40 Q60,60 40,100" />
              </svg>
            </div>
          </footer>
        </motion.div>
      )}

      {/* Fullscreen Lightbox for Couple Slideshow */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 p-4 cursor-zoom-out"
          >
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              src={lightboxImage}
              alt="Full View"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-full object-contain rounded-xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
