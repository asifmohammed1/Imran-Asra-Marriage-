import { useCallback, useEffect, useRef, useState } from 'react';

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (vol: number) => void;
  getPlayerState: () => number;
  getCurrentTime?: () => number;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  loadVideoById: (
    videoIdOrConfig: string | { videoId: string; startSeconds?: number },
  ) => void;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        config: {
          height?: string | number;
          width?: string | number;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayer }) => void;
            onStateChange?: (event: { data: number; target: YTPlayer }) => void;
            onError?: () => void;
          };
        },
      ) => YTPlayer;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface UseTemplateAudioOptions {
  musicUrl?: string;
  youtubeVideoId?: string;
  fallbackYoutubeVideoId?: string;
  startSeconds?: number;
  useMusic?: boolean;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export function useTemplateAudio({
  youtubeVideoId,
  fallbackYoutubeVideoId,
  startSeconds = 0,
  useMusic = true,
  isOpen,
  setIsOpen,
}: UseTemplateAudioOptions) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);
  const ytReadyRef = useRef(false);
  const pendingPlayRef = useRef(false);
  const usedFallbackRef = useRef(false);
  const hasStartedRef = useRef(false);

  const [isMuted, setIsMuted] = useState(true);
  const userPausedRef = useRef(false);
  const primedRef = useRef(false);

  const startOrResumeYT = useCallback(
    (player: YTPlayer) => {
      if (!hasStartedRef.current && startSeconds > 0) {
        hasStartedRef.current = true;
        player.seekTo(startSeconds, true);
      } else if (startSeconds > 0 && typeof player.getCurrentTime === 'function') {
        const current = player.getCurrentTime();
        if (current < startSeconds - 1) {
          player.seekTo(startSeconds, true);
        }
      }
      player.unMute();
      player.setVolume(85);
      player.playVideo();
      setIsMuted(false);
    },
    [startSeconds],
  );

  // Load YouTube IFrame API when youtubeVideoId is provided
  useEffect(() => {
    if (!useMusic || !youtubeVideoId) return;

    let cancelled = false;

    const initPlayer = () => {
      if (cancelled || !ytContainerRef.current || !window.YT?.Player || ytPlayerRef.current) {
        return;
      }

      ytPlayerRef.current = new window.YT.Player(ytContainerRef.current, {
        width: '1',
        height: '1',
        videoId: youtubeVideoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          start: startSeconds,
          playlist: youtubeVideoId,
        },
        events: {
          onReady: (event) => {
            ytReadyRef.current = true;
            event.target.setVolume(85);
            if (pendingPlayRef.current && !userPausedRef.current) {
              try {
                startOrResumeYT(event.target);
              } catch {
                // wait for user gesture
              }
            }
          },
          onStateChange: (event) => {
            // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
            if (event.data === 1) {
              hasStartedRef.current = true;
              setIsMuted(false);
            } else if (event.data === 2 && userPausedRef.current) {
              setIsMuted(true);
            } else if (event.data === 0) {
              if (startSeconds > 0) {
                event.target.seekTo(startSeconds, true);
              }
              event.target.playVideo();
            }
          },
          onError: () => {
            if (fallbackYoutubeVideoId && !usedFallbackRef.current && ytPlayerRef.current) {
              usedFallbackRef.current = true;
              hasStartedRef.current = false;
              try {
                ytPlayerRef.current.loadVideoById({
                  videoId: fallbackYoutubeVideoId,
                  startSeconds,
                });
              } catch {
                // ignore
              }
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        initPlayer();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
        ytReadyRef.current = false;
      }
    };
  }, [useMusic, youtubeVideoId, fallbackYoutubeVideoId, startSeconds, startOrResumeYT]);

  const primeAudio = useCallback(() => {
    if (!useMusic || primedRef.current) return;
    primedRef.current = true;

    if (youtubeVideoId) {
      userPausedRef.current = false;
      pendingPlayRef.current = true;
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          startOrResumeYT(ytPlayerRef.current);
        } catch {
          // will retry on open
        }
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = true;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          audio.pause();
          audio.currentTime = 0;
          audio.muted = false;
        })
        .catch(() => {
          audio.muted = false;
        });
    }
  }, [useMusic, youtubeVideoId, startOrResumeYT]);

  const playMusic = useCallback(() => {
    if (!useMusic) return;
    userPausedRef.current = false;
    pendingPlayRef.current = true;

    if (youtubeVideoId) {
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          startOrResumeYT(ytPlayerRef.current);
        } catch {
          setIsMuted(true);
        }
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;
    if (!hasStartedRef.current && startSeconds > 0) {
      audio.currentTime = startSeconds;
      hasStartedRef.current = true;
    }
    audio.muted = false;
    audio
      .play()
      .then(() => setIsMuted(false))
      .catch(() => setIsMuted(true));
  }, [useMusic, youtubeVideoId, startSeconds, startOrResumeYT]);

  const pauseMusic = useCallback(() => {
    userPausedRef.current = true;
    pendingPlayRef.current = false;

    if (youtubeVideoId) {
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.pauseVideo();
        } catch {
          // ignore
        }
      }
      setIsMuted(true);
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setIsMuted(true);
  }, [youtubeVideoId]);

  const toggleMusic = useCallback(() => {
    if (youtubeVideoId) {
      if (isMuted) {
        playMusic();
      } else {
        pauseMusic();
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      playMusic();
    } else {
      pauseMusic();
    }
  }, [youtubeVideoId, isMuted, playMusic, pauseMusic]);

  const handleOpen = useCallback(() => {
    setIsOpen(true);
    if (!useMusic) return;
    userPausedRef.current = false;
    pendingPlayRef.current = true;

    if (youtubeVideoId) {
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          startOrResumeYT(ytPlayerRef.current);
        } catch {
          // will resume on next interaction
        }
      }
      return;
    }

    const audio = audioRef.current;
    if (audio) {
      if (!hasStartedRef.current && startSeconds > 0) {
        audio.currentTime = startSeconds;
        hasStartedRef.current = true;
      }
      audio.muted = false;
      window.setTimeout(() => {
        audio
          .play()
          .then(() => setIsMuted(false))
          .catch(() => setIsMuted(true));
      }, 150);
    }
  }, [useMusic, setIsOpen, youtubeVideoId, startSeconds, startOrResumeYT]);

  useEffect(() => {
    if (!isOpen || !useMusic) return;
    const resumeOnInteraction = () => {
      if (userPausedRef.current) return;
      if (youtubeVideoId) {
        if (ytPlayerRef.current && ytReadyRef.current) {
          try {
            const state = ytPlayerRef.current.getPlayerState?.();
            if (state !== 1) {
              startOrResumeYT(ytPlayerRef.current);
            }
          } catch {
            // ignore
          }
        }
        return;
      }

      const audio = audioRef.current;
      if (audio && audio.paused) {
        audio.muted = false;
        audio
          .play()
          .then(() => setIsMuted(false))
          .catch(() => {});
      }
    };

    window.addEventListener('touchstart', resumeOnInteraction, { passive: true });
    window.addEventListener('click', resumeOnInteraction, { passive: true });
    return () => {
      window.removeEventListener('touchstart', resumeOnInteraction);
      window.removeEventListener('click', resumeOnInteraction);
    };
  }, [isOpen, useMusic, youtubeVideoId, startOrResumeYT]);

  return {
    audioRef,
    ytContainerRef,
    isMuted,
    setIsMuted,
    primeAudio,
    playMusic,
    pauseMusic,
    toggleMusic,
    handleOpen,
  };
}
