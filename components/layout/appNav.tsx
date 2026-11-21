"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import UserMenu from "@/components/layout/userMenu";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/resume", label: "Resume" },
  { href: "/interview", label: "Interview" },
  { href: "/code-tutor", label: "Code Tutor" },
  { href: "/coach", label: "Coach" },
  { href: "/assesments", label: "Assessments" }, // rename the folder to /assessments later and update this
];

export default function AppNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // close the mobile menu when the page changes
  useEffect(() => setOpen(false), [pathname]);

  // close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="app-nav">
      <div className="app-nav-inner container-x">
        <Link href="/dashboard" className="logo display">
          <span className="logo-mark" aria-hidden="true" />
          MockMind
        </Link>

        <nav className="app-nav-links" aria-label="Main">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={isActive(l.href) ? "active" : ""}
              aria-current={isActive(l.href) ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="app-nav-right">
          <UserMenu />
          <button
            type="button"
            className="app-nav-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="app-nav-mobile" aria-label="Mobile">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={isActive(l.href) ? "active" : ""}
              aria-current={isActive(l.href) ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
          <Link href="/profile" className={isActive("/profile") ? "active" : ""}>
            Profile
          </Link>
        </nav>
      )}
    </header>
  );
}