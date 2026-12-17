interface LiveiraBrandMarkProps {
    className?: string;
}

export function LiveiraBrandMark({ className = '' }: LiveiraBrandMarkProps) {
    return (
        <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
    <svg
        viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="h-8 w-8 shrink-0"
    aria-hidden="true"
    >
    <defs>
        <linearGradient
            id="liveiraEmeraldTeal"
    x1="4"
    y1="4"
    x2="36"
    y2="36"
    gradientUnits="userSpaceOnUse"
    >
    <stop offset="0%" stopColor="#10B981" />
    <stop offset="100%" stopColor="#14B8A6" />
        </linearGradient>
        </defs>
        <rect
    x="2"
    y="2"
    width="36"
    height="36"
    rx="10"
    fill="#131E24"
    stroke="url(#liveiraEmeraldTeal)"
    strokeWidth="1.75"
    />
    <path
        d="M12.5 11.5V26.5H25.5"
    stroke="#F8FAFC"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    />
    <path
        d="M18 15L22.5 19.5L18 24"
    stroke="url(#liveiraEmeraldTeal)"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
        />
        </svg>

        <div className="flex flex-col leading-none">
    <span className="text-sm font-extrabold tracking-[0.18em] text-[#F8FAFC]">
        LIVERA
        </span>
        <span className="mt-1 text-[10px] font-semibold tracking-[0.22em] text-emerald-400">
        MOVEMENT
        </span>
        </div>
        </div>
);
}
