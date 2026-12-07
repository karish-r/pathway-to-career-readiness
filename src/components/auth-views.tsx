import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowRight, Compass, LoaderCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export function AuthView({ mode: initialMode }: { mode?: "login" | "signup" }) {
  const search = useSearch({ strict: false }) as { mode?: string } | undefined;
  const isSignup = initialMode === "signup" || search?.mode === "signup";
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setBusy(true);
    try {
      if (isSignup) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name: fullName.trim() },
          },
        });

        if (signUpError) {
          const msg = signUpError.message.toLowerCase();
          if (msg.includes("already registered") || msg.includes("already exists")) {
            setError("This email is already registered. Please sign in instead.");
          } else {
            setError(signUpError.message);
          }
          return;
        }

        // Supabase returns empty identities when email confirmation is on and email already exists
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setError("This email is already registered. Please sign in instead.");
          return;
        }

        if (data.session) {
          toast.success("Account created — welcome to CareerPilot");
          await navigate({ to: "/onboarding" });
        } else {
          setInfo(
            "Check your email to confirm your account, or sign in if you have already confirmed it.",
          );
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (signInError) {
          setError(signInError.message);
          return;
        }

        toast.success("Signed in");
        await navigate({ to: "/" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-mark">
            <Compass size={20} />
          </div>
          <div>
            <div className="brand-name">CareerPilot</div>
            <div className="brand-tag">YOUR CAREER. REIMAGINED.</div>
          </div>
        </div>

        <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p className="subtle">
          {isSignup
            ? "Start your personalized career roadmap, skill gap analysis, and progress tracker."
            : "Sign in to access your profile, skill gaps, roadmap, and placement prep."}
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="auth-form">
          {isSignup && (
            <div className="field">
              <label htmlFor="auth-fullname">Full name</label>
              <input
                id="auth-fullname"
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Karishma R"
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">Email address</label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p role="alert" className="error-notice">
              {error}
            </p>
          )}
          {info && <p className="notice">{info}</p>}

          <Button type="submit" disabled={busy} className="w-full">
            {busy ? <LoaderCircle className="animate-spin" /> : <ArrowRight />}
            {isSignup ? "Create account" : "Sign in"}
          </Button>
        </form>

        <div className="auth-footer">
          {isSignup ? (
            <span>
              Already have an account?{" "}
              <Link to="/auth" className="auth-link">
                Sign in
              </Link>
            </span>
          ) : (
            <span>
              Don&apos;t have an account?{" "}
              <Link to="/auth" search={{ mode: "signup" }} className="auth-link">
                Sign up
              </Link>
            </span>
          )}
          <Link to="/reset-password" className="auth-link">
            Forgot password?
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ResetPasswordView() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  async function handleSendReset(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }
    setBusy(true);
    try {
      const redirectTo =
        typeof window !== "undefined" ? `${window.location.origin}/reset-password` : undefined;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        cleanEmail,
        redirectTo ? { redirectTo } : undefined,
      );
      if (resetError) {
        setError(resetError.message);
        return;
      }
      setMessage("Password reset instructions have been sent to your email.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send reset email.");
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdatePassword(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (password.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    setBusy(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message);
        return;
      }
      toast.success("Password updated");
      await navigate({ to: "/auth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-mark">
            <Compass size={20} />
          </div>
          <div>
            <div className="brand-name">CareerPilot</div>
            <div className="brand-tag">YOUR CAREER. REIMAGINED.</div>
          </div>
        </div>

        <h1>Reset password</h1>
        <p className="subtle">
          Send a password reset link to your email or update your password below.
        </p>

        <form onSubmit={(e) => void handleSendReset(e)} className="auth-form">
          <div className="field">
            <label htmlFor="reset-email">Email address</label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <Button type="submit" variant="outline" disabled={busy} className="w-full">
            {busy && <LoaderCircle className="animate-spin" />}
            Send reset link
          </Button>
        </form>

        <form onSubmit={(e) => void handleUpdatePassword(e)} className="auth-form mt-4">
          <div className="field">
            <label htmlFor="new-password">New password</label>
            <input
              id="new-password"
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <Button type="submit" disabled={busy} className="w-full">
            {busy && <LoaderCircle className="animate-spin" />}
            Update password
          </Button>
        </form>

        {error && (
          <p role="alert" className="error-notice">
            {error}
          </p>
        )}
        {message && <p className="notice">{message}</p>}

        <div className="auth-footer">
          <Link to="/auth" className="auth-link">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}