"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

// Types
interface Lead {
  id: number;
  name: string;
  telefono?: string;
  vehiculo?: string;
  comentarios?: string;
  clasificacion?: 'importante' | 'normal' | 'baja' | string;
  estado?: 'nuevo' | 'contactado' | 'cerrado' | string;
  convertido?: boolean;
  created_at?: string;
}
interface User { user?: string; }

export default function DashboardPage() {
  // we only use setUser to validate auth; user value itself is not used here
  const [, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [leadsCount, setLeadsCount] = useState<number | null>(null);
  const [usersCount, setUsersCount] = useState<number | null>(null);
  const [conversionsCount, setConversionsCount] = useState<number | null>(null);
  const [leadsList, setLeadsList] = useState<Lead[]>([]);
  const [notificationEmail, setNotificationEmail] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    async function fetchStats() {
      try {
        const [lr, ur] = await Promise.all([
          fetch("http://localhost:5000/leads", { credentials: 'include' }),
          fetch("http://localhost:5000/users", { credentials: 'include' }),
        ]);

        if (lr.ok) {
          const leads = await lr.json();
          setLeadsList(leads);
          setLeadsCount(leads.length);
          setConversionsCount(leads.filter((l: Lead) => !!l.convertido).length);
        } else {
          setLeadsList([]);
          setLeadsCount(0);
          setConversionsCount(0);
        }

        if (ur.ok) {
          const users = await ur.json();
          setUsersCount(users.length);
        } else {
          setUsersCount(0);
        }

        // fetch settings (notification email)
        try {
          const sr = await fetch("http://localhost:5000/settings", { credentials: 'include' });
          if (sr.ok) {
            const sd = await sr.json();
            setNotificationEmail(sd.notification_email || null);
          } else {
            setNotificationEmail(null);
          }
        } catch (_e) {
          setNotificationEmail(null);
        }
      } catch {
        setLeadsList([]);
        setLeadsCount(0);
        setUsersCount(0);
        setConversionsCount(0);
        setNotificationEmail(null);
      }
    }
    fetchStats();
  }, [loading]);

  // prepare chart data: last 7 days
  const chartData = (() => {
    const arr: { label: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString(undefined, { weekday: 'short' });
      const count = leadsList.filter((l: Lead) => {
        if (!l.created_at) return false;
        const cd = new Date(l.created_at);
        cd.setHours(0, 0, 0, 0);
        return cd.getTime() === d.getTime() && !!l.convertido;
      }).length;
      arr.push({ label, count });
    }
    return arr;
  })();

  useEffect(() => {
    async function fetchMe() {
      try {
        let res = await fetch("http://localhost:5000/auth/me", { credentials: 'include' });
        if (res.status === 401) {
          // Try refresh once
          const r = await fetch('http://localhost:5000/auth/refresh', { method: 'POST', credentials: 'include' });
          if (!r.ok) {
            router.push('/login');
            return;
          }
          // retry
          res = await fetch("http://localhost:5000/auth/me", { credentials: 'include' });
          if (!res.ok) {
            router.push('/login');
            return;
          }
        } else if (!res.ok) {
          router.push('/login');
          return;
        }
        const data = await res.json();
        setUser(data.user);
        setLoading(false);
      } catch {
        router.push('/login');
      }
    }
    fetchMe();
  }, [router]);



  if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
          <p className="text-sm text-gray-600">Resumen y estadísticas del sistema.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="overflow-hidden rounded-lg shadow ring-1 ring-black/5">
          <div className="p-6">
            <h3 className="font-semibold">Leads totales</h3>
            <p className="text-2xl mt-2">{typeof leadsCount === 'number' ? leadsCount : '—'}</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg shadow ring-1 ring-black/5">
          <div className="p-6">
            <h3 className="font-semibold">Usuarios</h3>
            <p className="text-2xl mt-2">{typeof usersCount === 'number' ? usersCount : '—'}</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg shadow ring-1 ring-black/5">
          <div className="p-6">
            <h3 className="font-semibold">Leads convertidos</h3>
            <p className="text-2xl mt-2">{typeof conversionsCount === 'number' ? conversionsCount : '—'}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {/* Left: conversions chart (last 7 days) - 60% */}
        <div className="md:col-span-3 overflow-hidden rounded-lg shadow ring-1 ring-black/5 p-6 h-[22rem]">
          <h3 className="font-semibold mb-3">Leads convertidos (últimos 7 días)</h3>
          <div className="w-full h-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#111827" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: important leads table - 40% */}
        <div className="md:col-span-2 overflow-hidden rounded-lg shadow ring-1 ring-black/5 p-6 h-[22rem]">
          <h3 className="font-semibold mb-3">Leads importantes</h3>
          {leadsList.filter(l => l.clasificacion === 'importante' && !l.convertido).length === 0 ? (
            <div className="text-gray-500">No hay leads importantes.</div>
          ) : (
            <div className="w-full overflow-x-auto">
              <div className="max-h-64 overflow-y-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teléfono</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehículo</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Creado</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {leadsList.filter(l => l.clasificacion === 'importante' && !l.convertido).slice(0, 8).map((l: Lead) => (
                      <tr key={l.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-700">{l.name}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{l.telefono || '-'}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{l.vehiculo || '-'}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{l.created_at ? new Date(l.created_at).toLocaleString() : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div> 
      </div>

      <div className="mt-4 overflow-hidden rounded-lg shadow ring-1 ring-black/5 p-6 w-full">
        <h3 className="font-semibold mb-2">Email de notificaciones activo</h3>
        <p className="text-sm text-gray-700">{notificationEmail ? notificationEmail : <span className="text-gray-500">No configurado</span>}</p>
        <div className="mt-3">
          <a href="/dashboard/configuracion" className="text-sm text-indigo-600 hover:underline">Ir a configuración</a>
        </div>
      </div>
    </div>
  );
}
