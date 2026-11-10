// app/sign-in/[[...sign-in]]/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = { title: "Sign in | MockMind" };

export default function SignInPage() {
  return (
    <div className="auth-page">
      <header className="container-x auth-top">
        <Link href="/" className="logo display">
          <span className="logo-mark" aria-hidden="true" />
          MockMind
        </Link>
        <Link href="/" className="auth-back">
          <ArrowLeft size={16} aria-hidden="true" /> Back to home
        </Link>
      </header>

      <main className="container-x auth-grid">
        <section className="auth-aside">
          <span className="chip fade-up">Welcome back</span>
          <h1 className="display fade-up">
            Pick up where your <span className="gradient-text">last interview</span> ended
          </h1>
          <p className="lead fade-up">
            Log in to see your readiness score, your weak topics and what to practise next.
          </p>
        </section>

        <section className="auth-main">
          <div className="glass auth-card fade-up">
            <div className="auth-form">
              {/* "Continue with Google" appears here once Google is enabled in the Clerk dashboard */}
              <SignIn
                fallbackRedirectUrl="/profile"
                signUpUrl="/sign-up"
                appearance={{
                  layout: { socialButtonsPlacement: "top", socialButtonsVariant: "blockButton" },
                  variables: {
                    colorPrimary: "#38bdf8",
                    colorBackground: "#0e1730",
                    colorInput: "#ffffff",
                    colorForeground: "#ffffff",
                    colorTextOnPrimaryBackground: "#04111f",
                    colorNeutral: "#ffffff",
                    colorDanger: "#f87171",
                    borderRadius: "10px",
                    fontFamily: 'var(--font-abel), "Abel", system-ui, sans-serif',
                    fontFamilyButtons: 'var(--font-bricolage), "Bricolage Grotesque", system-ui, sans-serif',
                  },
                }}
              />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}