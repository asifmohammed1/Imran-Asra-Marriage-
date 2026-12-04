import React, { useEffect, useRef, useState } from 'react';

interface SparkleParticle {
  id: number;
  tx: string;
  ty: string;
  scale: number;
  delay: string;
  duration: string;
  color: string;
  isStar: boolean;
}

function CelebrationBurst() {
  const [particles, setParticles] = useState<SparkleParticle[]>([]);

  useEffect(() => {
    const colors = ['#FFD700', '#FFE082', '#FFFFFF', '#FFB74D'];
    setParticles(
      Array.from({ length: 40 }).map((_, idx) => {
        const angle = Math.random() * 360 * (Math.PI / 180);
        const distance = Math.random() * 120 + 80;
        return {
          id: idx,
          tx: `${Math.cos(angle) * distance}px`,
          ty: `${Math.sin(angle) * distance}px`,
          scale: Math.random() * 0.8 + 0.4,
          delay: `${Math.random() * 0.25}s`,
          duration: `${Math.random() * 0.8 + 0.8}s`,
          color: colors[Math.floor(Math.random() * colors.length)],
          isStar: Math.random() > 0.4,
        };
      }),
    );
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none z-50 flex items-center justify-center overflow-visible">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute scratch-pop-fade"
          style={
            {
              animationDuration: p.duration,
              animationDelay: p.delay,
              '--tx': p.tx,
              '--ty': p.ty,
            } as React.CSSProperties
          }
        >
          {p.isStar ? (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              style={{
                transform: `scale(${p.scale})`,
                color: p.color,
                filter: 'drop-shadow(0 0 4px currentColor)',
              }}
            >
              <path
                d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
                fill="currentColor"
              />
            </svg>
          ) : (
            <div
              className="rounded-full"
              style={{
                width: '10px',
                height: '10px',
                backgroundColor: p.color,
                transform: `scale(${p.scale})`,
                filter: 'drop-shadow(0 0 4px currentColor)',
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

interface ScratchCardProps {
  width: number;
  height: number;
  finishPercent?: number;
  onComplete?: () => void;
  children: React.ReactNode;
  overlayColor?: string;
  brushSize?: number;
  containerClassName?: string;
  shape?: 'rectangle' | 'circle' | 'heart';
  overlayText?: string;
  overlayTextColor?: string;
  borderColor?: string;
}

export function ScratchCard({
  width,
  height,
  finishPercent = 50,
  onComplete,
  children,
  overlayColor = '#C5A059',
  brushSize = 30,
  containerClassName = '',
  shape = 'rectangle',
  overlayText = 'SCRATCH TO REVEAL',
  overlayTextColor = '#1a1a1a',
  borderColor,
}: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isScratching, setIsScratching] = useState(false);
  const [scale, setScale] = useState(1);

  const effectiveShape =
    shape === 'rectangle' && width === 240 && height === 240 ? 'heart' : shape;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setScale(entry.contentRect.width / width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [width]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let r = 197;
    let g = 160;
    let b = 89;
    const hex = overlayColor.replace('#', '');
    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 6) {
      r = parseInt(hex.substring(0, 2), 16);
      g = parseInt(hex.substring(2, 4), 16);
      b = parseInt(hex.substring(4, 6), 16);
    }

    ctx.globalCompositeOperation = 'source-over';
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, `rgb(${Math.round(0.8 * r)}, ${Math.round(0.8 * g)}, ${Math.round(0.8 * b)})`);
    gradient.addColorStop(1, overlayColor);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const sparkleCount = Math.floor((width * height) / 12);
    for (let i = 0; i < sparkleCount; i++) {
      const px = Math.random() * width;
      const py = Math.random() * height;
      const sz = Math.random() * 1.5;
      ctx.fillStyle =
        Math.random() > 0.3
          ? `rgba(255, 255, 255, ${Math.random() * 0.9})`
          : `rgba(0, 0, 0, ${Math.random() * 0.4})`;
      ctx.fillRect(px, py, sz, sz);
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.font = effectiveShape === 'heart' ? 'bold 14px sans-serif' : 'bold 16px sans-serif';
    ctx.fillStyle = overlayTextColor;
    ctx.textAlign = 'center';
    ctx.fillText(
      overlayText,
      width / 2,
      effectiveShape === 'heart' ? height * 0.45 : height / 2 + 6,
    );
  }, [width, height, overlayColor, overlayText, overlayTextColor, effectiveShape]);

  const checkCompletion = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pixels = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] === 0) cleared++;
    }
    const percent = (cleared / (width * height)) * 100;
    const threshold = finishPercent * (effectiveShape === 'rectangle' ? 1 : 0.55);
    if (percent >= threshold) {
      setIsCompleted(true);
      onComplete?.();
    }
  };

  const scratchAt = (
    event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    if (isCompleted) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX = 0;
    let clientY = 0;
    if ('touches' in event && event.touches.length > 0) {
      clientX = event.touches[0].clientX;
      clientY = event.touches[0].clientY;
    } else if ('clientX' in event) {
      clientX = event.clientX;
      clientY = event.clientY;
    }

    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, brushSize, 0, Math.PI * 2);
    ctx.fill();
    checkCompletion();
  };

  const handleStart = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    setIsScratching(true);
    scratchAt(e);
  };

  const handleMove = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    if (isScratching) {
      scratchAt(e);
    }
  };

  const handleEnd = () => {
    setIsScratching(false);
  };

  const shapeStyle: React.CSSProperties =
    effectiveShape === 'circle'
      ? { clipPath: 'circle(50%)', WebkitClipPath: 'circle(50%)', borderRadius: '50%' }
      : effectiveShape === 'heart'
        ? { clipPath: 'url(#heart-clip)', WebkitClipPath: 'url(#heart-clip)', border: 'none' }
        : { borderRadius: '0.75rem' };

  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <clipPath id="heart-clip" clipPathUnits="objectBoundingBox">
            <path d="M0.5,0.92 C0.5,0.92 0.05,0.6 0.05,0.3 C0.05,0.1 0.35,0.05 0.5,0.25 C0.65,0.05 0.95,0.1 0.95,0.3 C0.95,0.6 0.5,0.92 0.5,0.92 Z" />
          </clipPath>
        </defs>
      </svg>

      <div
        ref={containerRef}
        className={`relative shadow-lg mx-auto ${containerClassName}`}
        style={{
          width,
          maxWidth: '100%',
          aspectRatio: `${width} / ${height}`,
          overflow: 'hidden',
          ...(borderColor ? { borderColor } : {}),
          ...shapeStyle,
        }}
      >
        <div
          className="absolute top-0 left-0 bg-white origin-top-left flex items-center justify-center scratch-card-content"
          style={{
            width,
            height,
            transform: `scale(${scale})`,
          }}
        >
          {children}
        </div>

        <div
          className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
            isCompleted ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="scratch-shine" />
        </div>

        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className={`absolute inset-0 cursor-pointer transition-opacity duration-500 touch-none w-full h-full ${
            isCompleted ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          onTouchStart={handleStart}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
          aria-label="Scratch to reveal the wedding date"
        />

        {effectiveShape === 'heart' && (
          <svg
            viewBox="0 0 1 1"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none z-40"
          >
            <path
              d="M0.5,0.92 C0.5,0.92 0.05,0.6 0.05,0.3 C0.05,0.1 0.35,0.05 0.5,0.25 C0.65,0.05 0.95,0.1 0.95,0.3 C0.95,0.6 0.5,0.92 0.5,0.92 Z"
              fill="none"
              stroke={borderColor || overlayColor}
              strokeWidth="4"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}

        {isCompleted && <CelebrationBurst />}
      </div>
    </>
  );
}
