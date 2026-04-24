import Link from "next/link";
import { BookOpen, Brain, BookMarked, ArrowRight, Sparkles } from "lucide-react";

const features = [
  {
    icon: BookOpen,
    label: "Fact Cards",
    color: "var(--brand)",
    soft: "var(--brand-soft)",
    description: "Surprising facts with deep context — built to stick in memory.",
  },
  {
    icon: Brain,
    label: "Quizzes",
    color: "var(--mint)",
    soft: "var(--mint-soft)",
    description: "Active recall with spaced repetition. The algorithm tracks what you've mastered.",
  },
  {
    icon: BookMarked,
    label: "Stories",
    color: "var(--amber)",
    soft: "var(--amber-soft)",
    description: "History, science, culture — told like a novel you can't put down.",
  },
];

export default function Home() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--cream)", fontFamily: "var(--font-outfit), sans-serif" }}>

      {/* Ambient gradient backdrop */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          background: `
            radial-gradient(ellipse 100% 70% at 5% 0%, rgba(79,70,229,0.09) 0%, transparent 55%),
            radial-gradient(ellipse 60% 50% at 95% 95%, rgba(232,146,63,0.10) 0%, transparent 55%),
            radial-gradient(ellipse 50% 60% at 50% 50%, rgba(16,185,129,0.04) 0%, transparent 60%)
          `,
        }}
      />

      {/* Nav */}
      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "rgba(250,248,242,0.80)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid var(--divider)",
        }}
      >
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Sparkles size={15} color="var(--brand)" />
            <span style={{ fontWeight: 700, fontSize: 15, color: "var(--ink)", letterSpacing: "-0.02em" }}>Learny</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Link href="/login" style={{ fontSize: 14, fontWeight: 500, color: "var(--ink-2)", textDecoration: "none" }}>
              Sign in
            </Link>
            <Link
              href="/feed"
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: "#fff",
                background: "var(--brand)",
                padding: "8px 20px",
                borderRadius: "var(--r-pill)",
                textDecoration: "none",
                boxShadow: "0 2px 12px rgba(79,70,229,0.30)",
              }}
            >
              Open app
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "80px 1.5rem 60px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "4rem",
          alignItems: "center",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Left: copy */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
          <div className="animate-fade-up animate-fade-up-1">
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--brand)",
                background: "var(--brand-soft)",
                padding: "5px 12px",
                borderRadius: "var(--r-pill)",
              }}
            >
              <Sparkles size={11} />
              AI Learning Feed
            </span>
          </div>

          <h1
            className="font-display animate-fade-up animate-fade-up-2"
            style={{
              fontSize: "clamp(2.5rem, 5vw, 3.75rem)",
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.025em",
              color: "var(--ink)",
              margin: 0,
            }}
          >
            Pick any topic.
            <br />
            <span style={{ color: "var(--brand)" }}>Learn it deeply.</span>
          </h1>

          <p
            className="animate-fade-up animate-fade-up-3"
            style={{ fontSize: "1.1rem", lineHeight: 1.7, color: "var(--ink-2)", maxWidth: 440, margin: 0 }}
          >
            An infinite, adaptive feed of facts, quizzes, and stories.
            The algorithm learns what sticks — and what doesn't.
          </p>

          <div className="animate-fade-up animate-fade-up-4" style={{ display: "flex", gap: 12 }}>
            <Link
              href="/feed"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                fontSize: 15,
                fontWeight: 600,
                color: "#fff",
                background: "var(--brand)",
                padding: "13px 28px",
                borderRadius: "var(--r-pill)",
                textDecoration: "none",
                boxShadow: "0 4px 20px rgba(79,70,229,0.35)",
                transition: "opacity 0.15s",
              }}
            >
              Start Learning
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/login"
              style={{
                display: "inline-flex",
                alignItems: "center",
                fontSize: 15,
                fontWeight: 500,
                color: "var(--ink)",
                background: "var(--white)",
                padding: "13px 24px",
                borderRadius: "var(--r-pill)",
                textDecoration: "none",
                border: "1px solid var(--divider)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              Sign in
            </Link>
          </div>
        </div>

        {/* Right: floating decorative card */}
        <div style={{ display: "flex", justifyContent: "center", paddingRight: "2rem" }}>
          <div style={{ animation: "float-card 5s ease-in-out infinite", transformOrigin: "center" }}>
            <div
              style={{
                width: 320,
                background: "var(--white)",
                borderRadius: 24,
                padding: "28px 28px 24px",
                boxShadow: "0 16px 64px rgba(79,70,229,0.14), 0 2px 12px rgba(26,22,40,0.08)",
                border: "1px solid rgba(79,70,229,0.08)",
                transform: "rotate(-4deg)",
                position: "relative",
              }}
            >
              {/* Badge */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--brand)" }}>
                  Quantum Physics
                </span>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "var(--brand)",
                    background: "var(--brand-soft)",
                    padding: "3px 8px",
                    borderRadius: "var(--r-pill)",
                  }}
                >
                  Fact
                </span>
              </div>

              <h3
                className="font-display"
                style={{ fontSize: "1.15rem", fontWeight: 700, lineHeight: 1.35, color: "var(--ink)", marginBottom: 12 }}
              >
                The universe has no center — every point is receding from every other.
              </h3>

              <p style={{ fontSize: "0.85rem", lineHeight: 1.65, color: "var(--ink-2)" }}>
                This follows directly from the Big Bang: space itself expands uniformly. No matter where you stand, galaxies rush away from you in all directions.
              </p>

              <div style={{ marginTop: 18, display: "flex", gap: 6 }}>
                {["space", "cosmology", "bigbang"].map((t) => (
                  <span
                    key={t}
                    style={{
                      fontSize: 11,
                      color: "var(--brand)",
                      background: "var(--brand-soft)",
                      padding: "3px 8px",
                      borderRadius: "var(--r-pill)",
                    }}
                  >
                    #{t}
                  </span>
                ))}
              </div>

              {/* Decorative dot */}
              <div
                style={{
                  position: "absolute",
                  top: -8,
                  right: 24,
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  background: "var(--amber)",
                  boxShadow: "0 2px 8px rgba(232,146,63,0.4)",
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "0 1.5rem 100px",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div
          style={{
            borderTop: "1px solid var(--divider)",
            paddingTop: "3rem",
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "1.5rem",
          }}
        >
          {features.map(({ icon: Icon, label, color, soft, description }) => (
            <div
              key={label}
              style={{
                background: "var(--white)",
                borderRadius: "var(--r-xl)",
                padding: "1.75rem",
                border: "1px solid var(--divider)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: soft,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "1rem",
                }}
              >
                <Icon size={19} color={color} />
              </div>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--ink)", marginBottom: 8 }}>
                {label}
              </h3>
              <p style={{ fontSize: "0.875rem", lineHeight: 1.65, color: "var(--ink-2)" }}>
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer
        style={{
          borderTop: "1px solid var(--divider)",
          textAlign: "center",
          padding: "1.5rem",
          fontSize: 13,
          color: "var(--ink-3)",
          position: "relative",
          zIndex: 1,
        }}
      >
        Learny · AI-powered learning
      </footer>
    </div>
  );
}
