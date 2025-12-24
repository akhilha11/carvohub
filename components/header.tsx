// components/header.tsx
"use client";

import { useEffect, useState } from "react";
import { FaUserCircle } from "react-icons/fa";

export default function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070A12]/80 backdrop-blur">
        <div className="mx-auto w-full max-w-xl px-4 py-4">
          {/* 3 columns: left (menu), center (brand), right (spacer) */}
          <div className="grid grid-cols-3 items-center">
            {/* LEFT */}
            <div className="justify-self-start">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/90 hover:bg-white/10 active:scale-[0.99]"
                aria-label="Open menu"
              >
                <FaUserCircle className="h-5 w-5 text-cyan-300" />
                <span className="hidden sm:inline">Profile</span>
              </button>
            </div>

            {/* CENTER (always centered) */}
            <div className="justify-self-center text-center">
              <div className="font-brand text-xl leading-none text-white">CarvoHub</div>
            </div>

            {/* RIGHT spacer (balances left width) */}
            <div className="justify-self-end">
              {/* optional tiny status chip; or keep empty */}
              <div className="hidden sm:block rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/60">
                
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Backdrop + Drawer (from LEFT) */}
      <div
        className={[
          "fixed inset-0 z-50 transition",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        ].join(" ")}
      >
        <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />

        <aside
          className={[
            "absolute left-0 top-0 h-full w-[86%] max-w-sm transform transition-transform",
            open ? "translate-x-0" : "-translate-x-full",
          ].join(" ")}
          role="dialog"
          aria-modal="true"
        >
          <div className="h-full neon-card">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <div className="font-brand text-lg">carvohub</div>
                <div className="text-xs text-white/50">Quick menu</div>
              </div>

              <button
                onClick={() => setOpen(false)}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm hover:bg-white/10"
              >
                Close
              </button>
            </div>

            <nav className="px-3 py-3">
              {[
                { label: "Dashboard", href: "#" },
                { label: "Bills", href: "#" },
                { label: "Insights", href: "#" },
                { label: "Settings", href: "#" },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="block rounded-xl px-4 py-3 text-sm text-white/85 hover:bg-white/5"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="mt-auto px-5 pb-6 pt-2 text-xs text-white/40">
              CarvoHub Ltd
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
