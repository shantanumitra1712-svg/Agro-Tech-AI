import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity, Bot, CloudSun, Droplets, Leaf, LogOut, Menu, Settings2, Sprout, TrendingUp, X,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/app", label: "Overview", icon: Sprout, end: true },
  { to: "/app/weather", label: "Weather", icon: CloudSun },
  { to: "/app/irrigation", label: "Smart irrigation", icon: Droplets },
  { to: "/app/assistant", label: "AI assistant", icon: Bot },
  { to: "/app/disease", label: "Disease detection", icon: Activity },
  { to: "/app/markets", label: "Market prices", icon: TrendingUp },
  { to: "/app/profile", label: "Farmer profile", icon: Settings2 },
];

export default function AppLayout() {
  const { user, configured, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  async function leave() {
    await logout();
    navigate("/");
  }

  const navigation = (
    <>
      <div className="sidebar-brand">
        <span className="brand-icon"><Leaf size={22} /></span>
        <span>agrotech<span className="brand-accent">.</span><small>FARMING, MADE CLEAR</small></span>
      </div>
      <p className="nav-section-label">WORKSPACE</p>
      <nav className="side-nav" aria-label="Main navigation">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            <Icon size={19} strokeWidth={1.8} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="user-chip">
          <span className="avatar">{user ? (user.email?.[0] || "F").toUpperCase() : "G"}</span>
          <span className="user-label"><strong>{user?.displayName || user?.email || "Guest farmer"}</strong><small>{user ? "Firebase account" : "Guest mode · local only"}</small></span>
          <button className="icon-button logout-button" type="button" onClick={leave} aria-label={user ? "Sign out" : "Return to home"}><LogOut size={17} /></button>
        </div>
        {!configured && <p className="sidebar-hint">Firebase is not configured. Your profile stays on this device.</p>}
      </div>
    </>
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">{navigation}</aside>
      {open && <div className="mobile-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />}
      <aside className={`mobile-sidebar${open ? " mobile-sidebar-open" : ""}`}>
        <button className="icon-button mobile-close" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={21} /></button>
        {navigation}
      </aside>
      <main className="main-area">
        <div className="mobile-topbar">
          <button className="icon-button" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={23} /></button>
          <span><Leaf size={19} /> agrotech<span className="brand-accent">.</span></span>
          <span className="mobile-avatar">{user ? "F" : "G"}</span>
        </div>
        <div className="content-wrap"><Outlet /></div>
        <footer className="app-footer">Decision support for your farm · Always verify advice with local conditions.</footer>
      </main>
    </div>
  );
}
