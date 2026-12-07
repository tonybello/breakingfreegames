import { useEffect } from "react";
import { primeAudio, startSplashMusic, stopSplashMusic } from "../game/audio";
import { CREDIT, LOGO_SRC, SiteLinks } from "./sites";

export function SplashScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    startSplashMusic();
    const begin = () => {
      primeAudio();
      startSplashMusic();
    };
    window.addEventListener("pointerdown", begin);
    const timer = window.setTimeout(onDone, 7000);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", begin);
      stopSplashMusic();
    };
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-ink px-6 text-center" role="dialog" aria-label="Breaking Free">
      <div className="relative">
        <span className="absolute inset-6 animate-logo-glow rounded-full bg-logo/50 blur-2xl" />
        <img src={LOGO_SRC} alt="Breaking Free" className="relative h-72 w-72 animate-logo-arrive rounded-3xl object-contain sm:h-80 sm:w-80" />
      </div>
      <p className="mt-8 max-w-xl animate-rise text-lg text-logo [animation-delay:700ms]">{CREDIT}</p>
      <div className="absolute inset-x-0 bottom-8">
        <SiteLinks />
      </div>
    </div>
  );
}
