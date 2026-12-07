import { useEffect, useState } from "react";
import { SIM_WALLET, type PrisonBreakSave } from "@bfg/shared";
import { ghostButton, primaryButton } from "../styles";
import { speakInstruction } from "./audio";

const LESSON =
  "Copy the fictional private key into the software safe. Anyone who gets a private key controls that wallet. Then copy the wallet address. The address is the part you can share. This key is made up for the lesson. It cannot open a real wallet.";

export function SafeDialog({
  save,
  error,
  onClose,
  onConfirm,
}: {
  save: PrisonBreakSave;
  error: string | null;
  onClose: () => void;
  onConfirm: (privateKey: string, address: string) => void;
}) {
  const [privateKey, setPrivateKey] = useState("");
  const [address, setAddress] = useState("");

  useEffect(() => {
    speakInstruction(LESSON);
  }, []);

  async function copyInto(value: string, field: "key" | "address") {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // The field still receives the lesson value when the browser blocks the clipboard.
    }
    if (field === "key") setPrivateKey(value);
    else setAddress(value);
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/55 p-3 sm:items-center" role="dialog" aria-modal="true">
      <div className="max-h-[90%] w-full max-w-lg overflow-auto rounded-2xl border border-sand/30 bg-panel p-4">
        <p className="text-xs uppercase tracking-[0.16em] text-sand">Software safe</p>
        <h2 className="text-xl text-white">Keep the private key where nobody else can read it</h2>
        <p className="mt-2 text-sm leading-6 text-mist/85">{LESSON}</p>
        {save.flags.walletSecured ? (
          <p className="mt-4 rounded-xl bg-black/40 p-3 text-sm text-sand">
            The fictional key is locked in this safe, and the fictional address is copied. The Book of Freedom plus at least 12 simulated POL makes a player Level 1 — Visionary.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="rounded-xl bg-black/40 p-3">
              <p className="text-xs uppercase tracking-[0.14em] text-logo">Fictional private key</p>
              <p className="mt-1 font-mono text-sand">{SIM_WALLET.privateKey}</p>
              <button type="button" className={`${ghostButton} mt-2`} onClick={() => void copyInto(SIM_WALLET.privateKey, "key")}>
                Copy private key into the safe
              </button>
            </div>
            <label className="block text-sm font-medium text-logo">
              Software safe
              <input
                className="mt-1 w-full rounded-lg border border-white/10 bg-ink px-3 py-2 font-mono text-white"
                value={privateKey}
                onChange={(event) => setPrivateKey(event.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
            </label>
            <div className="rounded-xl bg-black/40 p-3">
              <p className="text-xs uppercase tracking-[0.14em] text-logo">Fictional wallet address</p>
              <p className="mt-1 font-mono text-sand">{SIM_WALLET.address}</p>
              <button type="button" className={`${ghostButton} mt-2`} onClick={() => void copyInto(SIM_WALLET.address, "address")}>
                Copy wallet address
              </button>
            </div>
            <label className="block text-sm font-medium text-logo">
              Copied address
              <input
                className="mt-1 w-full rounded-lg border border-white/10 bg-ink px-3 py-2 font-mono text-white"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
            </label>
            {error && <p className="text-sm text-magenta">{error}</p>}
          </div>
        )}
        <div className="mt-4 flex gap-2">
          <button type="button" className={ghostButton} onClick={onClose}>
            Close
          </button>
          {!save.flags.walletSecured && (
            <button type="button" className={primaryButton} onClick={() => onConfirm(privateKey, address)}>
              Lock the safe
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
