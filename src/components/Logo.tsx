import Image from "next/image";

export default function Logo({
  size = 28,
  withWordmark = false,
  className = "",
}: {
  size?: number;
  withWordmark?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center ${className}`}
      style={{ gap: size * 0.28 }}
    >
      <Image src="/app-icon.svg" alt="Streak" width={size} height={size} priority />
      {withWordmark && (
        <span
          className="leading-none font-semibold tracking-tight text-white/90"
          style={{ fontSize: size * 0.6 }}
        >
          streak
        </span>
      )}
    </div>
  );
}
