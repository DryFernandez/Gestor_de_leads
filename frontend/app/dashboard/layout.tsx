"use client";

import React, { useEffect, useState, createContext } from "react";

interface LayoutUser { user?: string; }
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FiHome, FiList, FiUsers, FiSettings, FiLogOut } from 'react-icons/fi';

export const DashboardContext = createContext<{ user: LayoutUser | null } | null>(null);

function NavLink({ href, children, active, expanded, icon }: { href: string; children: React.ReactNode; active?: boolean; expanded?: boolean; icon?: React.ReactNode }) {
  return (    <Link
      href={href}
      className={`flex items-center ${expanded ? 'gap-3 px-2' : 'justify-center px-1'} py-2 rounded-md transition-colors text-sm focus:outline-none focus:ring-2 focus:ring-white/25 ${
        active ? "bg-white/10 text-white shadow-inner" : "text-gray-300 hover:bg-white/5 hover:text-white"
      }`}
      aria-label={typeof children === 'string' ? children : undefined}
    >
      <span className="flex-shrink-0 flex items-center justify-center w-6">
        {icon ?? <span className="w-1.5 h-1.5 rounded-full bg-white/30" aria-hidden />}
      </span>
      <span className={`${expanded ? 'ml-3 inline' : 'hidden'}`}>{children}</span>
    </Link>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<LayoutUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // sidebar expand/collapse on hover with delayed collapse
  const [expanded, setExpanded] = useState(false);
  const collapseTimer = React.useRef<number | null>(null);

  useEffect(() => {
    async function fetchMe() {
      try {
        let res = await fetch("http://localhost:5000/auth/me", { credentials: "include" });
        if (res.status === 401) {
          const r = await fetch("http://localhost:5000/auth/refresh", { method: "POST", credentials: "include" });
          if (!r.ok) {
            router.push("/login");
            return;
          }
          res = await fetch("http://localhost:5000/auth/me", { credentials: "include" });
          if (!res.ok) {
            router.push("/login");
            return;
          }
        } else if (!res.ok) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        setUser(data.user);
        setLoading(false);
      } catch (_err) {
        router.push("/login");
      }
    }
    fetchMe();

    return () => {
      if (collapseTimer.current) {
        window.clearTimeout(collapseTimer.current);
      }
    };
  }, [router]);

  async function handleLogout() {
    await fetch("http://localhost:5000/auth/logout", { method: "POST", credentials: "include" });
    router.push("/login");
  }

  function onSidebarEnter() {
    if (collapseTimer.current) {
      window.clearTimeout(collapseTimer.current);
      collapseTimer.current = null;
    }
    setExpanded(true);
  }

  function onSidebarLeave() {
    collapseTimer.current = window.setTimeout(() => setExpanded(false), 3000);
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;

  return (
    <DashboardContext.Provider value={{ user }}>
      <div className="min-h-screen flex bg-[var(--background)] text-[var(--foreground)]">
        <aside onMouseEnter={onSidebarEnter} onMouseLeave={onSidebarLeave} onFocus={onSidebarEnter} onBlur={onSidebarLeave} className={`${expanded ? 'w-64' : 'w-16'} bg-black text-white p-4 hidden md:flex md:flex-col md:justify-between md:h-screen shadow-md transition-all duration-200`}>
          <div>
            <h2 className={`font-bold tracking-tight mb-2 ${expanded ? 'text-xl' : 'text-lg text-center'}`}>{expanded ? 'Gestor de leads' : 'GDL'}</h2>
            <div className={`text-sm text-white/70 mb-4 ${expanded ? 'block' : 'hidden'}`}>{user?.user}</div>

            <nav className="flex flex-col gap-2">
              <NavLink expanded={expanded} href="/dashboard" active={pathname === "/dashboard"} icon={<FiHome className="h-5 w-5 text-white/90" />}>Dashboard</NavLink>
              <NavLink expanded={expanded} href="/dashboard/leads" active={pathname?.startsWith("/dashboard/leads")} icon={<FiList className="h-5 w-5 text-white/90" />}>Leads</NavLink>
<NavLink expanded={expanded} href="/dashboard/users" active={pathname?.startsWith("/dashboard/users")} icon={<FiUsers className="h-5 w-5 text-white/90" />}>Usuarios</NavLink>
              <NavLink expanded={expanded} href="/dashboard/configuracion" active={pathname?.startsWith("/dashboard/configuracion")} icon={<FiSettings className="h-5 w-5 text-white/90" />}>Configuración</NavLink>
            </nav>
          </div>

          <div className="mt-6">
            {expanded ? (
              <button className="w-full rounded-md bg-white/10 text-white px-3 py-2 hover:bg-white/20 transition" onClick={handleLogout}>
                Cerrar sesión
              </button>
            ) : (
              <button aria-label="Cerrar sesión" onClick={handleLogout} className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition mx-auto">
                <FiLogOut className="h-5 w-5 text-white/90" />
              </button>
            )}
          </div>
        </aside>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </DashboardContext.Provider>
  );
}
