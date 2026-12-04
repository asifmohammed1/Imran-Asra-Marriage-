import { motion } from 'motion/react';

interface TypewriterTextProps {
  text: string;
  delayOffset?: number;
}

function segmentGraphemes(word: string): string[] {
  if (!word) return [];
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
      return Array.from(segmenter.segment(word), (seg) => seg.segment);
    } catch {
      return Array.from(word);
    }
  }
  return Array.from(word);
}

export function TypewriterText({ text, delayOffset = 0 }: TypewriterTextProps) {
  const trimmed = (text || '').trim();
  if (!trimmed) return null;

  let charIndex = 0;
  const words = trimmed.split(/\s+/);

  return (
    <span className="inline-block overflow-visible px-1">
      {words.map((word, wordIdx) => {
        const graphemes = segmentGraphemes(word);
        const isLastWord = wordIdx === words.length - 1;
        return (
          <span
            key={`word-${wordIdx}-${word}`}
            className={`inline-block whitespace-nowrap overflow-visible ${isLastWord ? 'pr-1.5' : 'mr-[0.3em]'}`}
          >
            {graphemes.map((char, gIdx) => {
              const delay = delayOffset + Math.min(0.06 * charIndex, 1.2);
              charIndex++;
              const isLastChar = isLastWord && gIdx === graphemes.length - 1;
              return (
                <motion.span
                  key={`char-${wordIdx}-${gIdx}-${char}`}
                  initial={{ opacity: 0, filter: 'blur(3px)', y: 8 }}
                  animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                  transition={{ duration: 0.5, delay, ease: 'easeOut' }}
                  className={`inline-block overflow-visible ${isLastChar ? 'pr-1' : ''}`}
                >
                  {char}
                </motion.span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}
