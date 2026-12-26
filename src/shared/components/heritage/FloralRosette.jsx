/**
 * Reusable 8-petal golden Mughal floral rosette with cream ring and terracotta center.
 */
export function FloralRosette({ size = 28, className = '', ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className || undefined}
      aria-hidden="true"
      {...rest}
    >
      <g transform="translate(16 16)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <path
            key={deg}
            d="M0 -13 C2.2 -9 2.4 -5 0 -2.6 C-2.4 -5 -2.2 -9 0 -13 Z"
            transform={`rotate(${deg})`}
            fill="#D8A756"
            stroke="#8C4820"
            strokeWidth="0.6"
          />
        ))}
        <circle cx="0" cy="0" r="4.2" fill="#F8E4BA" stroke="#B84A26" strokeWidth="0.9" />
        <circle cx="0" cy="0" r="1.8" fill="#BD4A25" />
      </g>
    </svg>
  );
}

export default FloralRosette;
