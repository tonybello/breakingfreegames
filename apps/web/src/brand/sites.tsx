import type { ReactNode } from "react";

export const LOGO_SRC = "/branding/breaking-free-logo.jpg";

export const CREDIT = "Created, designed and produced by Tony Bello at Breaking Free Academy";

const SITES = [
  { href: "https://breakingfreeworld.com", label: "breakingfreeworld.com" },
  { href: "https://breakingfreemarket.com", label: "breakingfreemarket.com" },
] as const;

export function SiteLinks({ className = "" }: { className?: string }) {
  return (
    <p className={`text-sm font-medium text-logo ${className}`}>
      {SITES.map((site, index) => (
        <span key={site.href}>
          {index > 0 && <span className="px-2 text-logo/70">·</span>}
          <a className="underline decoration-logo/40 underline-offset-4 hover:text-white" href={site.href} target="_blank" rel="noreferrer">
            {site.label}
          </a>
        </span>
      ))}
    </p>
  );
}

export function ScreenFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <img
        src={LOGO_SRC}
        alt="Breaking Free"
        className="fixed right-3 top-3 z-50 h-20 w-20 rounded-xl bg-black object-contain ring-2 ring-logo"
      />
      <div className="flex-1">{children}</div>
      <footer className="py-3 text-center">
        <SiteLinks />
      </footer>
    </div>
  );
}
