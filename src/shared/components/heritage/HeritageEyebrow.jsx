function EyebrowCap({ side, variant = 'default' }) {
  if (variant === 'pipeline') {
    return (
      <svg
        className={`sp-eb-cap sp-eb-cap--pipeline sp-eb-cap--${side}`}
        viewBox="0 0 48 86"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Pointed scalloped ivory plaque cap matching 03-pipeline-bubble */}
        <path
          d="M48 2 H34 C28 2 24 6 24 12 C24 18 18 24 12 28 C7 32 4 38 1 43 C4 48 7 54 12 58 C18 62 24 68 24 74 C24 80 28 84 34 84 H48 Z"
          fill="#FCF9F1"
        />
        {/* Outer gold contour */}
        <path
          d="M48 2 H34 C28 2 24 6 24 12 C24 18 18 24 12 28 C7 32 4 38 1 43 C4 48 7 54 12 58 C18 62 24 68 24 74 C24 80 28 84 34 84 H48"
          stroke="#C29954"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Inner terracotta contour creating the botanical frame channel */}
        <path
          d="M48 11 H36.5 C32.5 11 30.5 13 30.5 17 C30.5 22.5 25 28 19.5 32.5 C15 36 12.5 40 10.5 43 C12.5 46 15 50 19.5 53.5 C25 58 30.5 63.5 30.5 69 C30.5 73 32.5 75 36.5 75 H48"
          stroke="#B54927"
          strokeWidth="0.95"
          strokeOpacity="0.82"
        />
        {/* Subtle floral dots along the curved channel */}
        <circle cx="28" cy="14" r="1.4" fill="#BD4A25" fillOpacity="0.72" />
        <circle cx="20" cy="27" r="1.35" fill="#C49A5A" fillOpacity="0.85" />
        <circle cx="11" cy="36" r="1.4" fill="#BD4A25" fillOpacity="0.72" />
        <circle cx="6.5" cy="43" r="1.5" fill="#C49A5A" fillOpacity="0.88" />
        <circle cx="11" cy="50" r="1.4" fill="#BD4A25" fillOpacity="0.72" />
        <circle cx="20" cy="59" r="1.35" fill="#C49A5A" fillOpacity="0.85" />
        <circle cx="28" cy="72" r="1.4" fill="#BD4A25" fillOpacity="0.72" />
      </svg>
    );
  }

  return (
    <svg
      className={`sp-eb-cap sp-eb-cap--${side}`}
      viewBox="0 0 34 52"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Cream scalloped Mughal bracket body */}
      <path
        d="M34 2 H22 C19.5 2 18 3.5 18 6 C18 11 12 16 7.5 19.5 C4 22.5 2 24.5 2 26 C2 27.5 4 29.5 7.5 32.5 C12 36 18 41 18 46 C18 48.5 19.5 50 22 50 H34 Z"
        fill="#FFFBF2"
      />
      {/* Outer brass border */}
      <path
        d="M34 2 H22 C19.5 2 18 3.5 18 6 C18 11 12 16 7.5 19.5 C4 22.5 2 24.5 2 26 C2 27.5 4 29.5 7.5 32.5 C12 36 18 41 18 46 C18 48.5 19.5 50 22 50 H34"
        stroke="#C5A678"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {/* Inner terracotta filigree border */}
      <path
        d="M34 6.5 H23 C21.2 6.5 20.5 7.5 20.5 9.2 C20.5 13.8 14.8 18.5 10.5 21.8 C8 23.8 6.5 25 6.5 26 C6.5 27 8 28.2 10.5 30.2 C14.8 33.5 20.5 38.2 20.5 42.8 C20.5 44.5 21.2 45.5 23 45.5 H34"
        stroke="#B8532E"
        strokeWidth="0.9"
        strokeOpacity="0.72"
      />
      {/* Delicate corner scroll dots */}
      <circle cx="25" cy="9" r="1.2" fill="#C4562C" fillOpacity="0.6" />
      <circle cx="25" cy="43" r="1.2" fill="#C4562C" fillOpacity="0.6" />
      <circle cx="13" cy="26" r="1.3" fill="#C28A2E" fillOpacity="0.7" />
    </svg>
  );
}

function LeftShamsaRosette({ variant = 'default' }) {
  if (variant === 'pipeline') {
    return (
      <svg className="sp-eb-rosette sp-eb-rosette--pipeline" width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <g transform="translate(18 18)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <path
              key={deg}
              d="M0 -15.5 C3 -11.5 3.6 -6.5 0 -3.2 C-3.6 -6.5 -3 -11.5 0 -15.5 Z"
              transform={`rotate(${deg})`}
              fill="#BD4A25"
              stroke="#E2B862"
              strokeWidth="0.8"
            />
          ))}
          {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => (
            <path
              key={`in-${deg}`}
              d="M0 -11 C1.8 -8 2.1 -4.5 0 -2.4 C-2.1 -4.5 -1.8 -8 0 -11 Z"
              transform={`rotate(${deg})`}
              fill="#F8E9CC"
              stroke="#B58D53"
              strokeWidth="0.65"
            />
          ))}
          <circle cx="0" cy="0" r="5.2" fill="#E8BA67" stroke="#8C3318" strokeWidth="0.8" />
          <circle cx="0" cy="0" r="2.2" fill="#2A6E74" />
        </g>
      </svg>
    );
  }

  return (
    <svg className="sp-eb-rosette" width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <g transform="translate(14 14)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <path
            key={deg}
            d="M0 -11 C2.2 -8 2.4 -4.5 0 -2.5 C-2.4 -4.5 -2.2 -8 0 -11 Z"
            transform={`rotate(${deg})`}
            fill="#C4562C"
            fillOpacity="0.88"
            stroke="#9B3C1D"
            strokeWidth="0.5"
          />
        ))}
        <circle cx="0" cy="0" r="4.2" fill="#F8E4BA" stroke="#C28A2E" strokeWidth="0.8" />
        <circle cx="0" cy="0" r="1.8" fill="#B84A26" />
      </g>
    </svg>
  );
}

function RightFloralSprig({ variant = 'default' }) {
  if (variant === 'pipeline') {
    return (
      <svg className="sp-eb-sprig sp-eb-sprig--pipeline" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M21 12 H15" stroke="#B58D53" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M15 12 C11 7.5 6.5 8 3 12 C6.5 16 11 16.5 15 12 Z" fill="#BD4A25" />
        <path d="M14 9 C11.5 5 9 4.5 8 6.5 C9.5 7 11.5 8 14 9 Z" fill="#C49A5A" />
        <path d="M14 15 C11.5 19 9 19.5 8 17.5 C9.5 17 11.5 16 14 15 Z" fill="#C49A5A" />
        <circle cx="10.5" cy="12" r="1.6" fill="#F7E1B2" />
      </svg>
    );
  }

  return (
    <svg className="sp-eb-sprig" width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M2 10 H8" stroke="#C28A2E" strokeWidth="1" strokeLinecap="round" />
      <path d="M8 10 C11 6.5 14.5 6.5 17.5 10 C14.5 13.5 11 13.5 8 10 Z" fill="#C4562C" fillOpacity="0.82" />
      <circle cx="10" cy="5.5" r="1.3" fill="#C28A2E" fillOpacity="0.85" />
      <circle cx="10" cy="14.5" r="1.3" fill="#C28A2E" fillOpacity="0.85" />
      <circle cx="13" cy="10" r="1.4" fill="#F8E4BA" />
    </svg>
  );
}

/**
 * Reusable scalloped Mughal cartouche eyebrow/section bubble matching SharePlate's heritage UI.
 */
export function HeritageEyebrow({
  children,
  subtitle,
  variant = 'default',
  className = '',
}) {
  const isPipeline = variant === 'pipeline';
  return (
    <div className={`sp-eb-wrap ${isPipeline ? 'sp-eb-wrap--pipeline' : ''} ${className}`.trim()}>
      <div className={`sp-eb ${isPipeline ? 'sp-eb--pipeline' : ''}`.trim()}>
        <EyebrowCap side="start" variant={variant} />
        <div className="sp-eb-mid">
          <span className="sp-eb-rail sp-eb-rail--top" aria-hidden="true" />
          <span className="sp-eb-rail sp-eb-rail--bottom" aria-hidden="true" />
          <div className="sp-eb-body">
            <LeftShamsaRosette variant={variant} />
            <div className="sp-eb-text-col">
              <span className="sp-eb-title">{children}</span>
              {subtitle ? (
                <span className="sp-eb-sub">
                  {isPipeline ? <span className="sp-eb-dot" aria-hidden="true" /> : null}
                  {subtitle}
                </span>
              ) : null}
            </div>
            <RightFloralSprig variant={variant} />
          </div>
        </div>
        <EyebrowCap side="end" variant={variant} />
      </div>
    </div>
  );
}

export default HeritageEyebrow;
