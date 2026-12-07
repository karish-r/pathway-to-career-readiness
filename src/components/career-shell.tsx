import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  ChevronRight,
  Compass,
  Download,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Search,
  Settings,
  Sparkles,
  TrendingUp,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCareer } from "./career-provider";

const mainNav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/profile", label: "My Profile", icon: UserRound },
  { to: "/careers", label: "Career Explorer", icon: Compass },
  { to: "/assessment", label: "Skill Assessment", icon: ChartNoAxesCombined },
  { to: "/skill-gap", label: "Skill Gap Analyzer", icon: TrendingUp },
  { to: "/roadmap", label: "AI Roadmap", icon: Map },
  { to: "/resources", label: "Learning Resources", icon: BookOpen },
  { to: "/progress", label: "Progress Tracker", icon: ChartNoAxesCombined },
] as const;

const prepNav = [
  { to: "/placement", label: "Placement Prep", icon: BriefcaseBusiness },
  { to: "/download", label: "Download Roadmap", icon: Download },
] as const;

export function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark">
        <Compass size={24} />
      </div>
      <span>
        Career<span>Pilot</span>
      </span>
    </div>
  );
}

export function CareerShell({ children, title }: { children: ReactNode; title: string }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [notifications, setNotifications] = useState(false);
  const { user, demo, profile, signOut } = useCareer();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="flex items-center justify-between">
          <Link to="/" className="no-underline">
            <Brand />
          </Link>
          {open && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
            >
              <X />
            </Button>
          )}
        </div>
        <div className="brand-caption">YOUR CAREER. REIMAGINED.</div>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {mainNav.map((n) =>
            n.to === "/resources" ? (
              <Link
                key={n.to}
                to="/resources"
                search={{ mode: "global" }}
                onClick={() => setOpen(false)}
                className={`nav-link ${location.pathname === n.to ? "active" : ""}`}
              >
                <n.icon />
                {n.label}
              </Link>
            ) : (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className={`nav-link ${location.pathname === n.to ? "active" : ""}`}
              >
                <n.icon />
                {n.label}
                {n.to === "/roadmap" && <span className="badge">AI</span>}
              </Link>
            ),
          )}
        </nav>
        <div className="nav-label mt-6">CAREER READINESS</div>
        <nav aria-label="Career readiness">
          {prepNav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className={`nav-link ${location.pathname === n.to ? "active" : ""}`}
            >
              <n.icon />
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <Sparkles size={19} className="text-primary" />
            <h3>A little progress, every day.</h3>
            <p>Your next chapter starts with the skills you build today.</p>
            <Button asChild size="sm" className="w-full">
              <Link to="/roadmap">
                Build my roadmap <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <Link
            to="/settings"
            className={`nav-link ${location.pathname === "/settings" ? "active" : ""}`}
          >
            <Settings />
            Settings
          </Link>
          <div className="sidebar-credit">
            Developed by <strong>SmartSphere</strong>
            <br />
            Team 10 · Portfolio Development
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <Button
              className="mobile-menu"
              variant="ghost"
              size="icon"
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
            >
              <Menu />
            </Button>
            <div className="breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={13} />
              <strong>{title}</strong>
            </div>
          </div>
          <div className="top-actions">
            <form
              className="top-search"
              onSubmit={(e) => {
                e.preventDefault();
                void navigate({ to: "/careers", search: { q: search } });
              }}
            >
              <Search size={15} />
              <input
                aria-label="Search careers"
                placeholder="Search for a career..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </form>
            <div className="relative">
              <Button
                title="Notifications"
                aria-label="Notifications"
                variant="ghost"
                size="icon"
                onClick={() => setNotifications(!notifications)}
              >
                <Bell size={18} />
              </Button>
              {notifications && (
                <div className="panel absolute right-0 top-12 z-50 w-64">
                  <h3 className="font-semibold mb-2">You&apos;re all caught up</h3>
                  <p className="subtle">Your next learning milestone is waiting in your roadmap.</p>
                  <Link to="/roadmap" className="text-link mt-3">
                    Open roadmap <ChevronRight size={12} />
                  </Link>
                </div>
              )}
            </div>
            <div className="top-user">
              <Link to="/profile" className="avatar">
                {profile.full_name
                  .split(" ")
                  .filter(Boolean)
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("") || "CP"}
              </Link>
              <div className="user-copy">
                <strong>{profile.full_name || "Your account"}</strong>
                <small>{demo ? "Demo account" : "Student account"}</small>
              </div>
              {user ? (
                <Button
                  title="Sign out"
                  aria-label="Sign out"
                  variant="ghost"
                  size="icon"
                  onClick={() => void signOut()}
                >
                  <LogOut />
                </Button>
              ) : (
                <Button asChild size="sm" variant="outline">
                  <Link to="/auth">Sign in</Link>
                </Button>
              )}
            </div>
          </div>
        </header>
        <main className="main">
          {children}
          <footer className="footer">
            <span>© 2026 CareerPilot · SmartSphere Team 10</span>
            <span>Your Future. Your Skills. Your Roadmap.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
