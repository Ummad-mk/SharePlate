function EyebrowCap({ side }) {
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

function LeftShamsaRosette() {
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

function RightFloralSprig() {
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
  className = '',
}) {
  return (
    <div className={`sp-eb-wrap ${className}`.trim()}>
      <div className="sp-eb">
        <EyebrowCap side="start" />
        <div className="sp-eb-mid">
          <span className="sp-eb-rail sp-eb-rail--top" aria-hidden="true" />
          <span className="sp-eb-rail sp-eb-rail--bottom" aria-hidden="true" />
          <div className="sp-eb-body">
            <LeftShamsaRosette />
            <div className="sp-eb-text-col">
              <span className="sp-eb-title">{children}</span>
              {subtitle ? <span className="sp-eb-sub">{subtitle}</span> : null}
            </div>
            <RightFloralSprig />
          </div>
        </div>
        <EyebrowCap side="end" />
      </div>
    </div>
  );
}

export default HeritageEyebrow;
