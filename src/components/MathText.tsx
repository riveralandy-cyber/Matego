import React from 'react';
import { splitMathSegments } from '../utils/mathFormatting';

interface MathTextProps {
  text?: string | null;
}

export const MathText: React.FC<MathTextProps> = ({ text }) => {
  if (!text) return null;
  const segments = splitMathSegments(text);
  if (segments.length === 0) return null;
  if (segments.length === 1 && !segments[0].isSup && !segments[0].frac) {
    return <>{segments[0].text}</>;
  }
  return (
    <>
      {segments.map((seg, idx) => {
        if (seg.frac) {
          return (
            <span
              key={idx}
              className="inline-flex items-center align-middle mx-[0.14em] my-[0.06em] leading-none"
            >
              {seg.frac.neg && (
                <span className="mr-[0.08em] font-bold leading-none">−</span>
              )}
              <span className="inline-flex flex-col items-center justify-center align-middle leading-none text-[0.76em] font-bold">
                <span className="px-[0.22em] pb-[0.1em] border-b-[1.5px] border-current leading-[1.05] text-center min-w-[1.05em]">
                  {seg.frac.num}
                </span>
                <span className="px-[0.22em] pt-[0.12em] leading-[1.05] text-center min-w-[1.05em]">
                  {seg.frac.den}
                </span>
              </span>
            </span>
          );
        }
        if (seg.isSup) {
          return (
            <sup
              key={idx}
              className="text-[0.68em] leading-none relative -top-[0.42em] font-bold"
            >
              {seg.text}
            </sup>
          );
        }
        return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
      })}
    </>
  );
};
