/**
 * Bespoke warm terracotta & golden-ochre heritage editorial icons for SharePlate.
 * Reusable across landing cards, portal headers, and empty states.
 */

export function ShamianaIcon({ size = 40, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Top finial */}
      <circle cx="24" cy="7" r="2" fill="#C28A2E" />
      <path d="M24 9V11" stroke="#6D321D" strokeWidth="1.8" strokeLinecap="round" />
      {/* Striped tent canopy */}
      <path d="M24 11L7 22H41L24 11Z" fill="#E8A46C" stroke="#6D321D" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M24 11L15.5 22H21L24 11Z" fill="#C4562C" fillOpacity="0.82" />
      <path d="M24 11L32.5 22H27L24 11Z" fill="#C4562C" fillOpacity="0.82" />
      {/* Scalloped valance */}
      <path
        d="M7 22C7 24.2 10.5 24.5 11.5 22.5C12.5 24.5 16.5 24.5 17.5 22.5C18.5 24.5 22.5 24.5 24 22.5C25.5 24.5 29.5 24.5 30.5 22.5C31.5 24.5 35.5 24.5 36.5 22.5C37.5 24.5 41 24.2 41 22"
        stroke="#6D321D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tent poles & draped curtains */}
      <path d="M10 24V40M38 24V40" stroke="#6D321D" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M10 24C14 27 17 31 15 40H10V24Z" fill="#D4744A" fillOpacity="0.7" stroke="#6D321D" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M38 24C34 27 31 31 33 40H38V24Z" fill="#D4744A" fillOpacity="0.7" stroke="#6D321D" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Warm inner glow */}
      <path d="M15 40C17 31 20 27 24 27C28 27 31 31 33 40" stroke="#C28A2E" strokeWidth="1.2" strokeDasharray="2 2" />
      {/* Base */}
      <path d="M6 40H42" stroke="#6D321D" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function BakeryLoafIcon({ size = 40, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Wheat stem arching left */}
      <path d="M13 38C14 29 19 19 29 9" stroke="#6D321D" strokeWidth="1.6" strokeLinecap="round" />
      {/* Wheat grains */}
      <ellipse cx="26" cy="11" rx="2.5" ry="4.5" transform="rotate(-35 26 11)" fill="#E0A148" stroke="#6D321D" strokeWidth="1.2" />
      <ellipse cx="21" cy="16" rx="2.5" ry="4.5" transform="rotate(-35 21 16)" fill="#D98B41" stroke="#6D321D" strokeWidth="1.2" />
      <ellipse cx="17" cy="22" rx="2.4" ry="4.2" transform="rotate(-30 17 22)" fill="#E0A148" stroke="#6D321D" strokeWidth="1.2" />
      <ellipse cx="29" cy="16" rx="2.3" ry="4.2" transform="rotate(28 29 16)" fill="#C4562C" fillOpacity="0.85" stroke="#6D321D" strokeWidth="1.2" />
      <ellipse cx="24" cy="22" rx="2.3" ry="4.2" transform="rotate(28 24 22)" fill="#E0A148" stroke="#6D321D" strokeWidth="1.2" />
      {/* Artisan bread loaf */}
      <path
        d="M21 39C21 32.5 26 28 32 28C38 28 43 32.5 43 39C43 40.1 42.1 41 41 41H23C21.9 41 21 40.1 21 39Z"
        fill="#E5A25C"
        stroke="#6D321D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Loaf scoring marks */}
      <path d="M27 31.5L30 36M32 30.5L35 35.5M37 32L39.5 36" stroke="#6D321D" strokeWidth="1.4" strokeLinecap="round" />
      {/* Bottom shadow line */}
      <path d="M9 41H44" stroke="#C28A2E" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  );
}

export function ShelterHomeIcon({ size = 40, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Roof frame */}
      <path
        d="M8 22L24 9L40 22"
        stroke="#6D321D"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 20V39C12 40.1 12.9 41 14 41H34C35.1 41 36 40.1 36 39V20L24 10.5L12 20Z"
        fill="#F8E7D3"
        stroke="#6D321D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Subtle roof accent */}
      <path d="M12 20L24 10.5L36 20H12Z" fill="#D98B41" fillOpacity="0.32" />
      {/* Small top heart */}
      <path
        d="M24 22.8C22.6 20.8 19.5 21 19.5 23.4C19.5 25.3 24 28 24 28C24 28 28.5 25.3 28.5 23.4C28.5 21 25.4 20.8 24 22.8Z"
        fill="#C4562C"
        fillOpacity="0.88"
      />
      {/* Two sheltered silhouettes */}
      <circle cx="19.5" cy="32" r="2.2" fill="#8C4022" />
      <path d="M15.8 40C15.8 36.8 17.4 35 19.5 35C21.6 35 23.2 36.8 23.2 40" fill="#D4744A" stroke="#6D321D" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="28.5" cy="32" r="2.2" fill="#8C4022" />
      <path d="M24.8 40C24.8 36.8 26.4 35 28.5 35C30.6 35 32.2 36.8 32.2 40" fill="#E0A148" stroke="#6D321D" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M7 41H41" stroke="#6D321D" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function ThermalRiderIcon({ size = 40, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Wheels */}
      <circle cx="13" cy="34" r="6.5" stroke="#6D321D" strokeWidth="1.7" fill="#FAF0E2" />
      <circle cx="35" cy="34" r="6.5" stroke="#6D321D" strokeWidth="1.7" fill="#FAF0E2" />
      <circle cx="13" cy="34" r="1.6" fill="#C4562C" />
      <circle cx="35" cy="34" r="1.6" fill="#C4562C" />
      {/* Frame */}
      <path d="M13 34L20 24H29L35 34M20 24L24 34H13M29 24L27.5 18H31.5" stroke="#6D321D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* Insulated thermal box on rear rack */}
      <rect x="7" y="17" width="11" height="10" rx="2" fill="#E09450" stroke="#6D321D" strokeWidth="1.5" />
      <path d="M7 20.5H18" stroke="#6D321D" strokeWidth="1.2" />
      {/* Rider head & body */}
      <circle cx="24.5" cy="11.5" r="3" fill="#C4562C" stroke="#6D321D" strokeWidth="1.3" />
      <path d="M20.5 23L22.5 16.5C23 15.2 24.4 14.8 25.5 15.6L29.5 18.5" stroke="#C4562C" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22.5 24L25 28.5L23.5 34" stroke="#6D321D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      {/* Ground line */}
      <path d="M6 41H42" stroke="#C28A2E" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  );
}

/* ============================================================================
   Impact Band & Safety Section Bespoke Line Icons (Pale Gold / Heritage)
   ============================================================================ */

export function ImpactBowlIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 6.5C8 5 9 4 9 3M12 6C12 4.5 13 3.5 13 2.5M16 6.5C16 5 17 4 17 3" stroke="#F2C97D" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M4 11H20C19.5 15.8 16.2 19 12 19C7.8 19 4.5 15.8 4 11Z" fill="#F2C97D" fillOpacity="0.22" stroke="#F2C97D" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8 20.5H16" stroke="#F2C97D" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function ImpactWheatIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 19L19 5" stroke="#F2C97D" strokeWidth="1.35" strokeLinecap="round" />
      <ellipse cx="14.5" cy="6.5" rx="1.6" ry="3" transform="rotate(-35 14.5 6.5)" fill="#F2C97D" fillOpacity="0.85" />
      <ellipse cx="11.5" cy="9.5" rx="1.6" ry="3" transform="rotate(-35 11.5 9.5)" fill="#F2C97D" fillOpacity="0.85" />
      <ellipse cx="8.5" cy="12.5" rx="1.5" ry="2.8" transform="rotate(-35 8.5 12.5)" fill="#F2C97D" fillOpacity="0.85" />
      <ellipse cx="17.5" cy="9.5" rx="1.6" ry="3" transform="rotate(35 17.5 9.5)" fill="#F2C97D" fillOpacity="0.85" />
      <ellipse cx="14.5" cy="12.5" rx="1.6" ry="3" transform="rotate(35 14.5 12.5)" fill="#F2C97D" fillOpacity="0.85" />
      <ellipse cx="11.5" cy="15.5" rx="1.5" ry="2.8" transform="rotate(35 11.5 15.5)" fill="#F2C97D" fillOpacity="0.85" />
    </svg>
  );
}

export function ImpactWeightIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="6.5" r="2.2" stroke="#F2C97D" strokeWidth="1.35" />
      <path d="M6.5 9.5H17.5L19.5 19.5H4.5L6.5 9.5Z" fill="#F2C97D" fillOpacity="0.25" stroke="#F2C97D" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M9.5 14.5H14.5" stroke="#F2C97D" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function ImpactScalesIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 4V20M7 20H17M5 8H19" stroke="#F2C97D" strokeWidth="1.35" strokeLinecap="round" />
      <path d="M5 8L3 13.5H7L5 8ZM19 8L17 13.5H21L19 8Z" stroke="#F2C97D" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M2.5 13.5C2.5 15 3.6 16 5 16C6.4 16 7.5 15 7.5 13.5H2.5ZM16.5 13.5C16.5 15 17.6 16 19 16C20.4 16 21.5 15 21.5 13.5H16.5Z" fill="#F2C97D" fillOpacity="0.35" />
    </svg>
  );
}

export function ImpactBuildingIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 20V9C4 6 12 4 12 4C12 4 20 6 20 9V20H4Z" fill="#F2C97D" fillOpacity="0.18" stroke="#F2C97D" strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M9.5 20V14C9.5 12.6 10.6 11.5 12 11.5C13.4 11.5 14.5 12.6 14.5 14V20" stroke="#F2C97D" strokeWidth="1.25" />
      <path d="M6.5 11.5H8M16 11.5H17.5M2.5 20H21.5" stroke="#F2C97D" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function ImpactCounterIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 4.5C12 3.5 12.5 3 12.5 2.5" stroke="#F2C97D" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M5 13C5 9 8.1 6 12 6C15.9 6 19 9 19 13H5Z" fill="#F2C97D" fillOpacity="0.22" stroke="#F2C97D" strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M3.5 15.5H20.5V20H3.5V15.5Z" fill="#F2C97D" fillOpacity="0.28" stroke="#F2C97D" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

export function ImpactArchwayIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3C13.8 5 16.5 6 18 7.5V20H6V7.5C7.5 6 10.2 5 12 3Z" fill="#F2C97D" fillOpacity="0.16" stroke="#F2C97D" strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M9 20V13.5C9 11.6 10.4 10.2 12 9.2C13.6 10.2 15 11.6 15 13.5V20" stroke="#F2C97D" strokeWidth="1.25" />
      <path d="M3.5 20H20.5" stroke="#F2C97D" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function SafetyApprovalStamp({ className = '' }) {
  return (
    <svg
      className={className}
      width="74"
      height="74"
      viewBox="0 0 84 84"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="42" cy="42" r="34" fill="#FAF4E6" fillOpacity="0.88" stroke="#C9A86A" strokeWidth="1.35" />
      <circle cx="42" cy="42" r="29" stroke="#C9A86A" strokeWidth="0.9" strokeOpacity="0.7" />
      {/* Sealed meal container */}
      <path d="M25 38 L29 31 H55 L59 38 H25 Z" fill="#F2E2C2" stroke="#9D763D" strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="27" y="38" width="30" height="15" rx="3" fill="#FFFDF7" stroke="#9D763D" strokeWidth="1.2" />
      {/* Gold check seal center */}
      <circle cx="42" cy="45.5" r="5.5" fill="#D5A64A" stroke="#8C6223" strokeWidth="0.9" />
      <path d="M39.5 45.5 L41.2 47.2 L44.8 43.6" stroke="#FFFDF8" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* Small olive sprigs & orange flower on bottom right */}
      <path d="M51 64 C56 62 61 57 64 50" stroke="#4D7C4D" strokeWidth="1.2" strokeLinecap="round" />
      <ellipse cx="55" cy="59" rx="3" ry="1.5" transform="rotate(-35 55 59)" fill="#588A52" />
      <ellipse cx="62" cy="54" rx="2.8" ry="1.4" transform="rotate(-55 62 54)" fill="#588A52" />
      <g transform="translate(62 63)">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse key={deg} cx="0" cy="-3.4" rx="1.6" ry="2.8" transform={`rotate(${deg})`} fill="#D96B27" />
        ))}
        <circle cx="0" cy="0" r="2.2" fill="#F4C763" />
      </g>
    </svg>
  );
}
