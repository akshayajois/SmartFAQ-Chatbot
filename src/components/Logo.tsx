interface LogoProps {
  className?: string;
}

export function Logo({ className = '' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="28" height="28" rx="8" fill="#113D2C" />
        <path
          d="M8.5 11.2C8.5 9.43 9.93 8 11.7 8H16.3C18.07 8 19.5 9.43 19.5 11.2V14.8C19.5 16.57 18.07 18 16.3 18H12.9L9.6 20.5C9.24 20.77 8.75 20.51 8.75 20.06V17.4C8.59 16.95 8.5 16.47 8.5 15.96V11.2Z"
          stroke="#EAF3EC"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M12.2 13C12.2 11.95 13 11.2 14 11.2C15 11.2 15.8 11.95 15.8 13C15.8 13.85 15.18 14.3 14.55 14.65C14.2 14.84 14 15.1 14 15.5"
          stroke="#BBD3C2"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-display text-[19px] font-bold tracking-tight text-[#10261D]">
        SmartFAQ
      </span>
    </span>
  );
}
