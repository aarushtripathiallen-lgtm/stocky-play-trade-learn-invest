import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Loader2,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";

import { useAuth } from "@/lib/auth/AuthProvider";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
});

type AuthMode = "login" | "signup" | "forgot" | "recovery";

const inputClass =
  "w-full rounded-xl border border-border bg-background/70 py-3 pl-11 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-primary/60 focus:ring-2 focus:ring-primary/15";

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

function AuthPage() {
  const { supabase, user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");

  // Read email-verification and password-recovery redirect information.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("mode") === "recovery") {
      setMode("recovery");
    }

    if (params.get("verified") === "1") {
      setMode("login");
      setNotice("Your email has been verified. You can now sign in.");
    }
  }, []);

  // Supabase emits this event when a password-recovery link is opened.
  useEffect(() => {
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setMode("recovery");
        setErrorMessage("");
        setNotice("Choose a new password for your Stocky account.");
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrorMessage("");
    setNotice("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!supabase) {
      setErrorMessage("Authentication is still loading. Please try again.");
      return;
    }

    setErrorMessage("");
    setNotice("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    if (
      (mode === "signup" || mode === "recovery") &&
      password !== confirmPassword
    ) {
      setErrorMessage("Your passwords do not match.");
      return;
    }

    if (mode === "signup" && !acceptedPrivacy) {
      setErrorMessage("Please read and accept the Privacy Notice to continue.");
      return;
    }

    setSubmitting(true);

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: {
              display_name: name.trim(),
            },
            emailRedirectTo: `${window.location.origin}/auth?verified=1`,
          },
        });

        if (error) throw error;

        setPassword("");
        setConfirmPassword("");

        if (data.session) {
          setNotice("Your Stocky account has been created successfully.");
          await navigate({ to: "/" });
        } else {
          setMode("login");
          setNotice(
            `We sent a verification link to ${normalizedEmail}. Open that email to verify your account, then sign in here.`,
          );
        }
      } else if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (error) throw error;

        await navigate({ to: "/" });
      } else if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(
          normalizedEmail,
          {
            redirectTo: `${window.location.origin}/auth?mode=recovery`,
          },
        );

        if (error) throw error;

        setNotice(
          `If an account exists for ${normalizedEmail}, a password-reset link will be sent to that address.`,
        );
      } else if (mode === "recovery") {
        const { error } = await supabase.auth.updateUser({ password });

        if (error) throw error;

        setPassword("");
        setConfirmPassword("");
        setNotice("Your password has been updated successfully.");

        await navigate({ to: "/" });
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignOut() {
    setErrorMessage("");
    setNotice("");

    const result = await signOut();

    if (result) {
      setErrorMessage(result);
    } else {
      setNotice("You have been signed out of Stocky.");
    }
  }

  const isReady = Boolean(supabase) && !authLoading;
  const isSignup = mode === "signup";
  const isForgot = mode === "forgot";
  const isRecovery = mode === "recovery";

  const heading = {
    login: "Welcome back.",
    signup: "Create your account.",
    forgot: "Reset your password.",
    recovery: "Choose a new password.",
  }[mode];

  const subtitle = {
    login: "Sign in and continue your financial learning journey.",
    signup: "One account for your learning, practice and progress.",
    forgot: "Enter your email and we'll send you a password-reset link.",
    recovery: "Create a new password for your Stocky account.",
  }[mode];

  return (
    <section className="relative isolate min-h-[calc(100vh-4rem)] overflow-hidden px-4 py-12 sm:px-6 lg:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-20 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-primary/10 blur-[130px]"
      />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
        {/* Brand and product introduction */}
        <div className="mx-auto w-full max-w-xl lg:mx-0">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-2 text-xs font-medium text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Stocky
          </Link>

          <div className="mt-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Learn · Analyze · Practice
            </div>

            <h1 className="mt-6 text-5xl font-bold tracking-tight text-foreground sm:text-6xl">
              Where Money
              <br />
              Meets <span className="text-primary">Momentum.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
              Understand the markets, explore financial concepts and practise
              your investing knowledge with Stocky's learning tools and AI
              Tutor.
            </p>
          </div>

          {/* Decorative chart */}
          <div className="relative mt-12 overflow-hidden rounded-2xl border border-border bg-card/40 p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Your learning journey
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  Build knowledge. Practise with purpose.
                </p>
              </div>
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </div>

            <svg
              viewBox="0 0 560 150"
              className="mt-5 h-32 w-full"
              role="img"
              aria-label="Decorative rising market chart"
            >
              <defs>
                <linearGradient id="auth-chart-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              </defs>

              {[30, 65, 100, 135].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="560"
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.1"
                  strokeDasharray="4 7"
                />
              ))}

              <path
                d="M0 119 C35 112 48 122 79 99 S126 110 156 83 S205 93 237 70 S284 84 318 59 S362 69 395 47 S443 59 474 28 S523 43 560 12 L560 150 L0 150 Z"
                fill="url(#auth-chart-fill)"
                className="text-primary"
              />
              <path
                d="M0 119 C35 112 48 122 79 99 S126 110 156 83 S205 93 237 70 S284 84 318 59 S362 69 395 47 S443 59 474 28 S523 43 560 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                className="text-primary"
              />
              <circle cx="560" cy="12" r="5" fill="#34d399" />
              <circle
                cx="560"
                cy="12"
                r="10"
                fill="#34d399"
                fillOpacity="0.18"
              />
            </svg>

            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Learn at your pace
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-bull" />
                Practise without real-money trades
              </span>
            </div>
          </div>
        </div>

        {/* Authentication panel */}
        <div className="mx-auto w-full max-w-md">
          <div className="rounded-3xl border border-border bg-card/85 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8">
            {!isReady ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                <Loader2 className="h-7 w-7 animate-spin text-primary" />
                <p className="mt-4 text-sm text-muted-foreground">
                  Securing your Stocky session...
                </p>
              </div>
            ) : user && !isRecovery ? (
              <div className="py-8 text-center">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
                  <CheckCircle2 className="h-8 w-8" />
                </div>

                <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                  Account connected
                </p>

                <h2 className="mt-3 text-2xl font-bold text-foreground">
                  You're signed in.
                </h2>

                <p className="mt-3 text-sm text-muted-foreground">
                  Welcome to Stocky. Your account is ready.
                </p>

                <div className="mt-6 rounded-xl border border-border bg-background/60 p-4 text-left">
                  <p className="text-xs text-muted-foreground">
                    Signed in as
                  </p>
                  <p className="mt-1 break-all text-sm font-medium text-foreground">
                    {user.email}
                  </p>
                </div>

                {notice && (
                  <p
                    role="status"
                    className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-3 text-left text-sm text-foreground"
                  >
                    {notice}
                  </p>
                )}

                {errorMessage && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-left text-sm text-destructive"
                  >
                    {errorMessage}
                  </p>
                )}

                <Link
                  to="/"
                  className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
                >
                  Go to Stocky
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="mt-3 w-full rounded-xl border border-border px-5 py-3 text-sm font-medium text-muted-foreground transition hover:border-destructive/40 hover:text-destructive"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 text-primary">
                  <div className="grid h-9 w-9 place-items-center rounded-xl border border-primary/20 bg-primary/10">
                    <KeyRound className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-xs font-bold tracking-[0.2em]">
                    STOCKY ACCOUNT
                  </span>
                </div>

                <h2 className="mt-7 text-3xl font-bold tracking-tight text-foreground">
                  {heading}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {subtitle}
                </p>

                {notice && (
                  <div
                    role="status"
                    className="mt-6 flex gap-3 rounded-xl border border-primary/25 bg-primary/10 p-4 text-sm text-foreground"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <p>{notice}</p>
                  </div>
                )}

                {errorMessage && (
                  <div
                    role="alert"
                    className="mt-6 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
                  >
                    {errorMessage}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                  {isSignup && (
                    <div>
                      <label
                        htmlFor="display-name"
                        className="mb-2 block text-xs font-medium text-foreground"
                      >
                        Your name
                      </label>
                      <div className="relative">
                        <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          id="display-name"
                          type="text"
                          autoComplete="name"
                          placeholder="Enter your name"
                          value={name}
                          onChange={(event) => setName(event.target.value)}
                          required
                          maxLength={80}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}

                  {mode !== "recovery" && (
                    <div>
                      <label
                        htmlFor="email"
                        className="mb-2 block text-xs font-medium text-foreground"
                      >
                        Email address
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          id="email"
                          type="email"
                          autoComplete="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          required
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}

                  {mode !== "forgot" && (
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <label
                          htmlFor="password"
                          className="text-xs font-medium text-foreground"
                        >
                          {isRecovery ? "New password" : "Password"}
                        </label>

                        {mode === "login" && (
                          <button
                            type="button"
                            onClick={() => changeMode("forgot")}
                            className="text-xs font-medium text-primary transition hover:text-primary/80"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>

                      <div className="relative">
                        <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete={
                            isSignup
                              ? "new-password"
                              : isRecovery
                                ? "new-password"
                                : "current-password"
                          }
                          placeholder={
                            isRecovery
                              ? "Enter your new password"
                              : "Enter your password"
                          }
                          value={password}
                          onChange={(event) =>
                            setPassword(event.target.value)
                          }
                          required
                          minLength={8}
                          className={`${inputClass} pr-12`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((value) => !value)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition hover:text-foreground"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {(isSignup || isRecovery) && (
                    <div>
                      <label
                        htmlFor="confirm-password"
                        className="mb-2 block text-xs font-medium text-foreground"
                      >
                        Confirm password
                      </label>
                      <div className="relative">
                        <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          id="confirm-password"
                          type={showConfirmPassword ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder="Re-enter your password"
                          value={confirmPassword}
                          onChange={(event) =>
                            setConfirmPassword(event.target.value)
                          }
                          required
                          minLength={8}
                          className={`${inputClass} pr-12`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword((value) => !value)
                          }
                          aria-label={
                            showConfirmPassword
                              ? "Hide confirm password"
                              : "Show confirm password"
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition hover:text-foreground"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      <p className="mt-2 text-[11px] text-muted-foreground">
                        Use at least 8 characters.
                      </p>
                    </div>
                  )}

                  {isSignup && (
                    <div className="rounded-xl border border-border bg-background/40 p-3.5">
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={acceptedPrivacy}
                          onChange={(event) =>
                            setAcceptedPrivacy(event.target.checked)
                          }
                          required
                          className="mt-1 h-4 w-4 shrink-0 accent-primary"
                        />
                        <span className="text-xs leading-5 text-muted-foreground">
                          I have read and understand the Privacy Notice,
                          including how Stocky handles account information and
                          AI Tutor messages.
                        </span>
                      </label>

                      <details className="mt-3 border-t border-border pt-3">
                        <summary className="cursor-pointer text-xs font-semibold text-primary">
                          Read the Privacy Notice
                        </summary>

                        <div className="mt-3 space-y-3 text-xs leading-5 text-muted-foreground">
                          <p>
                            <strong className="text-foreground">
                              Account information:
                            </strong>{" "}
                            Stocky uses Supabase to manage your login and
                            account details, such as your email address and
                            display name.
                          </p>
                          <p>
                            <strong className="text-foreground">
                              AI Tutor:
                            </strong>{" "}
                            When you use the AI Tutor, the questions you submit
                            are sent to Google Gemini to generate responses.
                          </p>
                          <p>
                            <strong className="text-foreground">
                              Your responsibility:
                            </strong>{" "}
                            Do not enter passwords, bank details, identity
                            numbers or other sensitive personal information
                            into the AI Tutor.
                          </p>
                          <p>
                            Stocky is an educational platform. It is not a
                            broker or a substitute for professional financial
                            advice.
                          </p>
                        </div>
                      </details>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={
                      submitting ||
                      !isReady ||
                      (isSignup && !acceptedPrivacy)
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/15 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Please wait...
                      </>
                    ) : (
                      <>
                        {mode === "login"
                          ? "Sign in to Stocky"
                          : mode === "signup"
                            ? "Create my account"
                            : mode === "forgot"
                              ? "Send reset link"
                              : "Update password"}
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-6 border-t border-border pt-5 text-center">
                  {mode === "login" && (
                    <p className="text-sm text-muted-foreground">
                      New to Stocky?{" "}
                      <button
                        type="button"
                        onClick={() => changeMode("signup")}
                        className="font-semibold text-primary transition hover:text-primary/80"
                      >
                        Create an account
                      </button>
                    </p>
                  )}

                  {mode === "signup" && (
                    <p className="text-sm text-muted-foreground">
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => changeMode("login")}
                        className="font-semibold text-primary transition hover:text-primary/80"
                      >
                        Sign in
                      </button>
                    </p>
                  )}

                  {(isForgot || isRecovery) && (
                    <button
                      type="button"
                      onClick={() => changeMode("login")}
                      className="inline-flex items-center gap-2 text-sm font-medium text-primary transition hover:text-primary/80"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back to sign in
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          <p className="mt-5 flex items-center justify-center gap-2 text-center text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" />
            Account access is protected by Supabase Authentication.
          </p>
        </div>
      </div>
    </section>
  );
}
