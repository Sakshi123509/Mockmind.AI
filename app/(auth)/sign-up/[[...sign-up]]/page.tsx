// app/sign-up/[[...sign-up]]/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = { title: "Create account | MockMind" };

export default function SignUpPage() {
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
          <span className="chip fade-up">Free for students</span>
          <h1 className="display fade-up">
            Start your prep with an AI that <span className="gradient-text">knows your resume</span>
          </h1>
          <p className="lead fade-up">
            Create your account, upload a resume and get your ATS score and first interview questions in minutes.
          </p>
        </section>

        <section className="auth-main">
          <div className="glass auth-card fade-up">
            <div className="auth-form">
              {/* "Continue with Google" appears here once Google is enabled in the Clerk dashboard */}
              <SignUp
                fallbackRedirectUrl="/profile"
                signInUrl="/sign-in"
                appearance={{
                  layout: { socialButtonsPlacement: "top", socialButtonsVariant: "blockButton" },
                  variables: {
                    colorPrimary: "#38bdf8",
                    colorBackground: "#0e1730",
                    colorInputBackground: "#0a1020",
                    colorInputText: "#ffffff",
                    colorText: "#ffffff",
                    colorTextSecondary: "#a9b6d3",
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