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
    <div className={`flex items-center gap-2 ${className}`}>
      <Image src="/logo.svg" alt="Streak" width={size} height={size} priority />
      {withWordmark && (
        <span className="text-[1.05rem] font-semibold tracking-tight text-white/90">
          streak
        </span>
      )}
    </div>
  );
}
