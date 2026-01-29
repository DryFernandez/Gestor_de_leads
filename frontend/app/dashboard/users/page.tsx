"use client";

import { useEffect, useState } from "react";

export default function UsersPage() {
  interface UserLocal { id:number; username:string; created_at?:string }
  const [users, setUsers] = useState<UserLocal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await fetch("http://localhost:5000/users", { credentials: 'include' });
        if (!res.ok) {
          setUsers([]);
          setLoading(false);
          return;
        }
        const data = await res.json();
        setUsers(data);
      } catch {
        setUsers([]);
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold mb-1">Usuarios</h1>
          <p className="text-sm text-gray-600">Lista de usuarios del sistema.</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg shadow ring-1 ring-black/5">
        {loading ? (
          <div className="p-6">Cargando...</div>
        ) : users.length === 0 ? (
          <div className="p-6 text-gray-500">No hay usuarios aún.</div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Creado</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-700">{u.username}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(u.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
