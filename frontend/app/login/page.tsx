"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiUser, FiLock } from 'react-icons/fi';

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://localhost:5000/auth/login", {
        method: "POST",
        credentials: 'include',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Error en login");
        setLoading(false);
        return;
      }
      // Token is set as HttpOnly cookie by backend; redirect to dashboard
      router.push("/dashboard");
    } catch (err) {
      setError("No se pudo conectar al servidor");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md mx-auto">
        <main className="bg-[var(--card-bg)] rounded-xl p-8 shadow-sm">
          <h1 className="text-2xl font-bold mb-1 text-center">Iniciar sesión</h1>
          <p className="text-sm text-gray-600 mb-6 text-center">Ingresa con tu usuario y contraseña para acceder al panel.</p>

          <form onSubmit={onSubmit} className="space-y-4">
            {error && <div className="text-sm text-red-600">{error}</div>}

            <label className="block text-sm text-gray-700">Usuario</label>
            <div className="flex items-center gap-3 rounded-md border border-gray-200 px-3 py-2 bg-[var(--background)] focus-within:ring-2 focus-within:ring-indigo-500">
              <FiUser className="text-gray-500" />
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-transparent outline-none"
                placeholder="usuario"
                autoComplete="username"
              />
            </div>

            <label className="block text-sm text-gray-700">Contraseña</label>
            <div className="flex items-center gap-3 rounded-md border border-gray-200 px-3 py-2 bg-[var(--background)] focus-within:ring-2 focus-within:ring-indigo-500">
              <FiLock className="text-gray-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent outline-none"
                placeholder="contraseña"
                autoComplete="current-password"
              />
            </div>

            <div className="flex items-center justify-between">
              <a href="#" className="text-sm text-gray-500 hover:underline">¿Olvidaste tu contraseña?</a>
            </div>

            <button disabled={loading} className="w-full flex items-center justify-center gap-2 rounded-full bg-black text-white px-4 py-2 hover:opacity-95 transition">
              {loading ? 'Entrando...' : 'Entrar'}
            </button>

            <div className="pt-4 text-center text-sm text-gray-500">¿No tienes cuenta? <a href="#" className="text-indigo-600 hover:underline">Contacta al admin</a></div>
          </form>
        </main>
      </div>
    </div>
  );
}
