import React from 'react';
import { splitMathSegments } from '../utils/mathFormatting';

interface MathTextProps {
  text?: string | null;
}

export const MathText: React.FC<MathTextProps> = ({ text }) => {
  if (!text) return null;
  const segments = splitMathSegments(text);
  if (segments.length === 0) return null;
  if (segments.length === 1 && !segments[0].isSup) {
    return <>{segments[0].text}</>;
  }
  return (
    <>
      {segments.map((seg, idx) =>
        seg.isSup ? (
          <sup
            key={idx}
            className="text-[0.68em] leading-none relative -top-[0.42em] font-bold"
          >
            {seg.text}
          </sup>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
};
