import React, { useMemo } from 'react';
import type { EntranceType } from '@/types/metalmagic';
import { createSeededPrng } from '@/lib/sequenceEngine';

interface SplitTextBandProps {
    text: string;
    bandIndex: number;
    entrance: EntranceType;
    as?: 'h1' | 'h2';
    className?: string;
    emphasisWords?: string[];
}

interface CharToken {
    char: string;
    delay: number;
    sx: number;
    sy: number;
    wy: number;
}

interface WordToken {
    word: string;
    delay: number;
    emphasis: boolean;
    chars: CharToken[];
}

/**
 * Splits headline text ONCE at mount using a deterministic seeded PRNG (seed = bandIndex * 1337 + 42).
 * Pairs a canonical .visually-hidden full sentence for screen readers with an aria-hidden visual split copy.
 * Every masked line includes em-based bottom breathing room so g, y, p, q descenders are never clipped.
 */
export const SplitTextBand: React.FC<SplitTextBandProps> = ({
    text,
    bandIndex,
    entrance,
    as = 'h2',
    className = '',
    emphasisWords = ['Safe', 'every'],
}) => {
    const tokens = useMemo<WordToken[]>(() => {
        const rand = createSeededPrng(bandIndex * 1337 + 42);
        const words = text.split(' ');
        const totalChars = Math.max(1, text.length);
        let charCounter = 0;

        return words.map((word, wIdx) => {
            const cleanWord = word.replace(/[^a-zA-Z0-9]/g, '');
            const emphasis = emphasisWords.includes(cleanWord);
            const wordDelay = (wIdx / Math.max(1, words.length)) * 0.28;

            const chars: CharToken[] = Array.from(word).map((ch) => {
                const idx = charCounter++;
                const charDelay = (idx / totalChars) * 0.34;
                const sx = Math.round((rand() - 0.5) * 68);
                const sy = Math.round((rand() - 0.5) * 44);
                const wy = idx % 2 === 0 ? -18 : 18;
                return {
                    char: ch,
                    delay: Number(charDelay.toFixed(3)),
                    sx,
                    sy,
                    wy,
                };
            });

            charCounter++; // account for space

            return {
                word,
                delay: Number(wordDelay.toFixed(3)),
                emphasis,
                chars,
            };
        });
    }, [text, bandIndex, emphasisWords]);

    const HeadingTag = as;
    const isCharMode =
        entrance === 'grid_snap' ||
        entrance === 'scatter_assemble' ||
        entrance === 'weave';

    return (
        <HeadingTag className={`story-headline entrance-${entrance} ${className}`}>
            {/* Semantic full sentence for screen readers & SEO */}
            <span className="visually-hidden">{text}</span>

            {/* Visual kinetic choreography */}
            {entrance === 'blur_sharp' ? (
                <span className="split-visual" aria-hidden="true">
                    <span className="split-ghost-blur">{text}</span>
                    <span className="split-sharp block">{text}</span>
                </span>
            ) : (
                <span className="split-visual" aria-hidden="true">
                    {tokens.map((wToken, wIdx) => (
                        <React.Fragment key={`${bandIndex}-w-${wIdx}`}>
                            <span className="mask-line">
                                {isCharMode ? (
                                    <span className="inline-block whitespace-nowrap">
                                        {wToken.chars.map((cToken, cIdx) => (
                                            <span
                                                key={`${bandIndex}-c-${wIdx}-${cIdx}`}
                                                className="split-char"
                                                style={
                                                    {
                                                        '--d': cToken.delay,
                                                        '--sx': `${cToken.sx}px`,
                                                        '--sy': `${cToken.sy}px`,
                                                        '--wy': `${cToken.wy}px`,
                                                    } as React.CSSProperties
                                                }
                                            >
                                                {cToken.char}
                                            </span>
                                        ))}
                                    </span>
                                ) : (
                                    <span
                                        className="split-word"
                                        data-emphasis={wToken.emphasis ? 'true' : undefined}
                                        style={
                                            {
                                                '--d': wToken.delay,
                                            } as React.CSSProperties
                                        }
                                    >
                                        {wToken.word}
                                    </span>
                                )}
                            </span>
                            {wIdx < tokens.length - 1 ? ' ' : ''}
                        </React.Fragment>
                    ))}
                </span>
            )}
        </HeadingTag>
    );
};
