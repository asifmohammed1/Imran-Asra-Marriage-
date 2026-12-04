import { useCallback, useEffect, useRef, useState } from 'react';

interface UseTemplateAudioOptions {
  musicUrl: string;
  useMusic?: boolean;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export function useTemplateAudio({
  useMusic = true,
  isOpen,
  setIsOpen,
}: UseTemplateAudioOptions) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const userPausedRef = useRef(false);
  const primedRef = useRef(false);

  const primeAudio = useCallback(() => {
    if (!useMusic || primedRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = true;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          primedRef.current = true;
          audio.pause();
          audio.currentTime = 0;
          audio.muted = false;
        })
        .catch(() => {
          audio.muted = false;
        });
    }
  }, [useMusic]);

  const playMusic = useCallback(() => {
    if (!useMusic) return;
    const audio = audioRef.current;
    if (!audio) return;
    userPausedRef.current = false;
    audio.muted = false;
    audio
      .play()
      .then(() => {
        setIsMuted(false);
      })
      .catch(() => {
        setIsMuted(true);
      });
  }, [useMusic]);

  const pauseMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    userPausedRef.current = true;
    audio.pause();
    setIsMuted(true);
  }, []);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      playMusic();
    } else {
      pauseMusic();
    }
  }, [playMusic, pauseMusic]);

  const handleOpen = useCallback(() => {
    setIsOpen(true);
    if (!useMusic) return;
    userPausedRef.current = false;
    const audio = audioRef.current;
    if (audio) {
      audio.muted = false;
      window.setTimeout(() => {
        audio
          .play()
          .then(() => {
            setIsMuted(false);
          })
          .catch(() => {
            setIsMuted(true);
          });
      }, 150);
    }
  }, [useMusic, setIsOpen]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlay = () => setIsMuted(false);
    const onPause = () => {
      if (userPausedRef.current) setIsMuted(true);
    };
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !useMusic) return;
    const resumeOnInteraction = () => {
      const audio = audioRef.current;
      if (audio && audio.paused && !userPausedRef.current) {
        audio.muted = false;
        audio
          .play()
          .then(() => setIsMuted(false))
          .catch(() => {});
      }
    };
    window.addEventListener('touchstart', resumeOnInteraction, { passive: true });
    window.addEventListener('touchend', resumeOnInteraction, { passive: true });
    window.addEventListener('click', resumeOnInteraction, { passive: true });
    window.addEventListener('scroll', resumeOnInteraction, { passive: true });
    return () => {
      window.removeEventListener('touchstart', resumeOnInteraction);
      window.removeEventListener('touchend', resumeOnInteraction);
      window.removeEventListener('click', resumeOnInteraction);
      window.removeEventListener('scroll', resumeOnInteraction);
    };
  }, [isOpen, useMusic]);

  return {
    audioRef,
    isMuted,
    setIsMuted,
    primeAudio,
    playMusic,
    pauseMusic,
    toggleMusic,
    handleOpen,
  };
}
