export function KhatmBrandMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="shrink-0"
    >
      {/* Outer octagonal terracotta craft stamp */}
      <polygon
        points="13,3 27,3 37,13 37,27 27,37 13,37 3,27 3,13"
        fill="#C2562D"
      />
      {/* Inner rotated Nile Teal eight-point seal */}
      <rect
        x="11"
        y="11"
        width="18"
        height="18"
        rx="2"
        fill="#1A3C4A"
      />
      <rect
        x="11"
        y="11"
        width="18"
        height="18"
        rx="2"
        transform="rotate(45 20 20)"
        fill="#1A3C4A"
        stroke="#FBF8F3"
        strokeWidth="1.25"
      />
      {/* Center artisan diamond hallmark */}
      <polygon points="20,13.5 26.5,20 20,26.5 13.5,20" fill="#FBF8F3" />
      <circle cx="20" cy="20" r="2.2" fill="#C2562D" />
    </svg>
  );
}
