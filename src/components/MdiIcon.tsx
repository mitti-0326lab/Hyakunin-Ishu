interface MdiIconProps {
  path: string;
  size?: number;
  className?: string;
  ariaHidden?: boolean;
}

export function MdiIcon({
  path,
  size = 24,
  className = '',
  ariaHidden = true,
}: MdiIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`shrink-0 ${className}`}
      aria-hidden={ariaHidden}
    >
      <path d={path} />
    </svg>
  );
}
