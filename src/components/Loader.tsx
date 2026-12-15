import Logo from "./Logo";

export default function Loader() {
  return (
    <div className="flex h-dvh w-full items-center justify-center">
      <div className="relative flex items-center justify-center">
        <span className="absolute size-24 animate-breathe rounded-full bg-[radial-gradient(closest-side,rgb(255_138_61/0.25),transparent)]" />
        <Logo size={44} className="animate-breathe" />
      </div>
    </div>
  );
}
