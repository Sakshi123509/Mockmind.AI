"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useClerk, useUser } from "@clerk/nextjs";
import { LogOut, Settings, User } from "lucide-react";

export default function UserMenu() {
  const { user, isLoaded } = useUser();
  const { signOut, openUserProfile } = useClerk();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!isLoaded || !user) return <div className="um-avatar um-loading" aria-hidden="true" />;

  const name = user.firstName || user.username || "Account";
  const email = user.primaryEmailAddress?.emailAddress ?? "";
  const initial = name.charAt(0).toUpperCase();

  const avatar = user.hasImage ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.imageUrl} alt="" className="um-avatar" />
  ) : (
    <span className="um-avatar um-initial">{initial}</span>
  );

  return (
    <div className="um" ref={ref}>
      <button
        type="button"
        className="um-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open account menu"
        onClick={() => setOpen((o) => !o)}
      >
        {avatar}
      </button>

      {open && (
        <div className="um-menu" role="menu">
          <div className="um-head">
            {avatar}
            <div className="um-who">
              <strong className="truncate">{name}</strong>
              <span className="truncate text-muted text-sm">{email}</span>
            </div>
          </div>

          <Link href="/profile" role="menuitem" className="um-item" onClick={() => setOpen(false)}>
            <User size={16} aria-hidden="true" /> Go to profile
          </Link>

          {/* optional: password / email / security settings live in Clerk */}
          <button
            type="button"
            role="menuitem"
            className="um-item"
            onClick={() => {
              setOpen(false);
              openUserProfile();
            }}
          >
            <Settings size={16} aria-hidden="true" /> Account settings
          </button>

          <button
            type="button"
            role="menuitem"
            className="um-item um-danger"
            onClick={() => signOut({ redirectUrl: "/" })}
          >
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}