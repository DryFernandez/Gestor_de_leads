"use client";

import { useEffect, useState } from "react";

export default function ConfiguracionPage() {
  const [notificationEmail, setNotificationEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("http://localhost:5000/settings", { credentials: 'include' });
        if (!res.ok) return;
        const data = await res.json();
        setNotificationEmail(data.notification_email || "");
      } catch (e) {}
      setLoading(false);
    }
    load();
  }, []);

  async function onSave() {
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("http://localhost:5000/settings", {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notification_email: notificationEmail }),
      });
      if (!res.ok) {
        const d = await res.json();
        setMsg(d.error || 'Error al guardar');
        setSaving(false);
        return;
      }
      setMsg('Guardado');
    } catch (err) {
      setMsg('No se pudo conectar');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold mb-1">Configuración</h1>
          <p className="text-sm text-gray-600">Ajustes de la aplicación.</p>
        </div>
        <div className="flex items-center gap-3">
          {msg && <div className={`text-sm ${msg === 'Guardado' ? 'text-green-600' : 'text-red-600'}`}>{msg}</div>}
        </div>
      </div>

      <div className="overflow-hidden rounded-lg shadow ring-1 ring-black/5">
        <div className="p-6 max-w-xl">
          <label className="text-sm text-gray-700">Email de notificaciones</label>
          <input value={notificationEmail} onChange={(e) => setNotificationEmail(e.target.value)} placeholder="correo@ejemplo.com" className="w-full rounded border border-gray-200 px-3 py-2 mb-3 bg-[var(--background)]" />

          <div className="flex gap-3">
            <button onClick={onSave} disabled={saving} className="rounded-full bg-gray-900 text-white px-4 py-2">{saving ? 'Guardando...' : 'Guardar'}</button>
            <div className="text-sm text-gray-600 self-center">&nbsp;</div>
          </div>

          <p className="text-xs text-gray-500 mt-3">Las credenciales SMTP se configuran en el servidor (`.env`).</p>
        </div>
      </div>
    </div>
  );
}
