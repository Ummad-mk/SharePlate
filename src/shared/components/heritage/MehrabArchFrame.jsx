import React from 'react';

const MEHRAB_PATH =
  'M12,452 L12,196 Q12,168 34,162 Q28,134 56,124 Q60,92 94,80 Q120,50 156,42 Q184,22 200,8 Q216,22 244,42 Q280,50 306,80 Q340,92 344,124 Q372,134 366,162 Q388,168 388,196 L388,452 Q388,456 384,456 L16,456 Q12,456 12,452 Z';

const MEHRAB_INNER =
  'M18,448 L18,198 Q18,173 39,167 Q34,140 60,130 Q64,99 97,87 Q122,58 158,49 Q185,30 200,17 Q215,30 242,49 Q278,58 303,87 Q336,99 340,130 Q366,140 361,167 Q382,173 382,198 L382,448 Z';

export function MehrabArchFrame({ src, alt = 'Lahore heritage arch', className = '', children }) {
  return (
    <div className={`sp-mehrab-frame ${className}`.trim()}>
      <svg
        viewBox="0 0 400 460"
        className="sp-mehrab-frame__svg"
        role="img"
        aria-label={alt}
      >
        <defs>
          <clipPath id="sp-mehrab-clip">
            <path d={MEHRAB_PATH} />
          </clipPath>
        </defs>
        {src ? (
          <image
            href={src}
            width="400"
            height="460"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#sp-mehrab-clip)"
          />
        ) : null}
        <path
          d={MEHRAB_PATH}
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="1.5"
        />
        <path
          d={MEHRAB_INNER}
          fill="none"
          stroke="var(--brand-brass)"
          strokeOpacity="0.55"
          strokeWidth="0.9"
        />
      </svg>
      {children ? <div className="sp-mehrab-frame__overlay">{children}</div> : null}
    </div>
  );
}

export default MehrabArchFrame;
