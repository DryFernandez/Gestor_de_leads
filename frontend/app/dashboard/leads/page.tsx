"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiPlus, FiX, FiCheck, FiTrash2, FiEdit3 } from 'react-icons/fi';

function formatPhoneInput(v: string) {
  const digits = v ? v.replace(/\D/g, '').slice(0, 10) : '';
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return digits.slice(0,3) + '-' + digits.slice(3);
  return digits.slice(0,3) + '-' + digits.slice(3,6) + '-' + digits.slice(6);
}

export default function LeadsPage() {
  const router = useRouter();
  interface LeadLocal { id:number; name:string; telefono?:string; vehiculo?:string; comentarios?:string; clasificacion?:string; estado?:string; convertido?:boolean; created_at?:string }
  const [leads, setLeads] = useState<LeadLocal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', telefono: '', vehiculo: '', clasificacion: '', estado: '', comentarios: '', convertido: false });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState<'all'|'importantes'|'convertidos'>('all');

  const filteredLeads = leads.filter((l) => {
    if (filter === 'all') return true;
    if (filter === 'importantes') return l.clasificacion === 'importante';
    return l.estado === 'cerrado';
  });

  // Detail modal & edit state
  const [selectedLead, setSelectedLead] = useState<LeadLocal | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', telefono: '', vehiculo: '', clasificacion: '', estado: '', comentarios: '', convertido: false });
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    async function fetchLeads() {
      try {
        const res = await fetch("http://localhost:5000/leads");
        if (!res.ok) {
          setLeads([]);
          setLoading(false);
          return;
        }
        const data = await res.json();
        setLeads(data);
      } catch (_err) {
        setLeads([]);
      } finally {
        setLoading(false);
      }
    }
    fetchLeads();
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setShowForm(false);
      if (e.key === 'Escape') setSelectedLead(null);
    }
    if (showForm) window.addEventListener('keydown', onKey);
    if (selectedLead) window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [showForm, selectedLead]);

  useEffect(() => {
    if (selectedLead) {
      setEditForm({
        name: selectedLead.name || '',
        telefono: selectedLead.telefono ? formatPhoneInput(selectedLead.telefono) : '',
        vehiculo: selectedLead.vehiculo || '',
        clasificacion: selectedLead.clasificacion || 'normal',
        estado: selectedLead.estado || 'nuevo',
        comentarios: selectedLead.comentarios || '',
        convertido: selectedLead.convertido ?? false,
      });
      setEditMode(false);
    }
  }, [selectedLead]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      // validate phone if provided
      if (form.telefono && !/^\d{3}-\d{3}-\d{4}$/.test(form.telefono)) {
        setError('Teléfono inválido. Formato requerido: 000-000-0000');
        setSubmitting(false);
        return;
      }

      // Only send allowed fields on create (do not allow setting convertido manually)
      const payload = {
        name: form.name,
        telefono: form.telefono,
        vehiculo: form.vehiculo,
        clasificacion: form.clasificacion,
        estado: form.estado,
        comentarios: form.comentarios,
      };

      const res = await fetch('http://localhost:5000/leads', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        setError(data.error || 'Error creando lead');
        setSubmitting(false);
        return;
      }
      setLeads((prev) => [data, ...prev]);
      setShowForm(false);
      setForm({ name: '', telefono: '', vehiculo: '', clasificacion: '', estado: '', comentarios: '', convertido: false });
      setSuccess('Lead creado con éxito');
    } catch (_err) {
      setError('No se pudo conectar al servidor');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold mb-1">Leads</h1>
              <p className="text-sm text-gray-600">Lista de leads.</p>
            </div>

            <div className="hidden sm:flex items-center gap-1 bg-gray-100 rounded-md p-1">
              <button onClick={() => setFilter('all')} className={`px-3 py-1 text-sm rounded ${filter === 'all' ? 'bg-white shadow text-gray-900' : 'text-gray-600'}`}>Todos</button>
              <button onClick={() => setFilter('importantes')} className={`px-3 py-1 text-sm rounded ${filter === 'importantes' ? 'bg-white shadow text-gray-900' : 'text-gray-600'}`}>Importantes</button>
              <button onClick={() => setFilter('convertidos')} className={`px-3 py-1 text-sm rounded ${filter === 'convertidos' ? 'bg-white shadow text-gray-900' : 'text-gray-600'}`}>Convertidos</button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {success && <div className="inline-flex items-center gap-2 text-sm text-green-600"><FiCheck className="h-4 w-4" />{success}</div>}
          <button onClick={() => { if (showForm) { setShowForm(false); setError(''); setSuccess(''); } else { setForm({ name: '', telefono: '', vehiculo: '', clasificacion: 'normal', estado: 'nuevo', comentarios: '', convertido: false }); setShowForm(true); setError(''); setSuccess(''); } }} className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white text-gray-900 px-3 py-1 text-sm shadow-sm hover:shadow">{showForm ? <><FiX className="h-4 w-4" /> Cancelar</> : <><FiPlus className="h-4 w-4" /> Nuevo</>}</button>
        </div>
      </div> 

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowForm(false)} />

          <div className="relative w-full max-w-2xl rounded p-6 bg-[var(--background)] text-[var(--foreground)] shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Nuevo lead</h3>
              <button type="button" className="text-sm text-gray-600" onClick={() => setShowForm(false)}>Cancelar</button>
            </div>

            {error && <div className="mb-2 text-sm text-red-600">{error}</div>}
            <form onSubmit={onSubmit} className="grid gap-2 md:grid-cols-2">
              <div>
                <label className="text-sm text-gray-700">Nombre *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded border border-gray-200 px-3 py-2 mb-2 bg-[var(--background)]" />
              </div>
              <div>
                <label className="text-sm text-gray-700">Teléfono</label>
                <input inputMode="numeric" pattern="[0-9]{3}-[0-9]{3}-[0-9]{4}" maxLength={12} placeholder="000-000-0000" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: formatPhoneInput(e.target.value) })} className="w-full rounded border border-gray-200 px-3 py-2 mb-2 bg-[var(--background)]" />
              </div>
              <div>
                <label className="text-sm text-gray-700">Vehículo</label>
                <input value={form.vehiculo} onChange={(e) => setForm({ ...form, vehiculo: e.target.value })} className="w-full rounded border border-gray-200 px-3 py-2 mb-2 bg-[var(--background)]" />
              </div>
              <div>
                <label className="text-sm text-gray-700">Estado</label>
                <select value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })} className="w-full rounded border border-gray-200 px-3 py-2 mb-2 bg-[var(--background)]">
                  <option value="nuevo">Nuevo</option>
                  <option value="contactado">Contactado</option>
                  <option value="cerrado">Cerrado</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="text-sm text-gray-700">Comentarios</label>
                <textarea value={form.comentarios} onChange={(e) => setForm({ ...form, comentarios: e.target.value })} className="w-full rounded border border-gray-200 px-3 py-2 mb-2 bg-[var(--background)]" rows={4} />
              </div>

                      <div className="md:col-span-2 mt-2 flex justify-end gap-3 items-center">
                <button disabled={submitting} className="inline-flex items-center gap-2 rounded-md bg-gray-900 text-white px-3 py-1 text-sm">{submitting ? 'Creando...' : <><FiPlus className="h-4 w-4" /> Crear</>}</button>
                <button type="button" onClick={() => setShowForm(false)} className="inline-flex items-center gap-2 rounded-md border border-gray-200 px-3 py-1 text-sm text-gray-700"><FiX className="h-4 w-4" /> Cancelar</button>
              </div> 
            </form>
          </div>
        </div>
      )} 

      <div className="overflow-hidden rounded-lg shadow ring-1 ring-black/5">
        {loading ? (
          <div className="p-6">Cargando...</div>
        ) : leads.length === 0 ? (
          <div className="p-6 text-gray-500">No hay datos todavía.</div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teléfono</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehículo</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clasificación</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Convertido</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Creado</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredLeads.map((l) => (
                  <tr key={l.id} className="hover:bg-gray-50 transition-colors cursor-pointer" tabIndex={0} role="button" onClick={() => setSelectedLead(l)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedLead(l); }}>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-700">{l.name}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{l.telefono || '-'}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{l.vehiculo || '-'}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm">
                      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${l.clasificacion === 'importante' ? 'bg-red-100 text-red-800' : l.clasificacion === 'baja' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{l.clasificacion || '-'}</span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm">
                      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${l.estado === 'nuevo' ? 'bg-blue-100 text-blue-800' : l.estado === 'contactado' ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>{l.estado || '-'}</span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm">
                      {l.convertido ? <span className="inline-flex items-center px-2 py-1 rounded text-xs font-semibold bg-green-100 text-green-800">Sí</span> : <span className="text-gray-500">—</span>}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">{l.created_at ? new Date(l.created_at).toLocaleString() : '-'}</td>
                  </tr>
                ))} 
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSelectedLead(null)} />
          <div className="relative w-full max-w-2xl rounded p-6 bg-[var(--background)] text-[var(--foreground)] shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Lead: {selectedLead.name}</h3>
              <button type="button" className="text-sm text-gray-600" onClick={() => setSelectedLead(null)}>Cerrar</button>
            </div>

            {!editMode ? (
              <div>
                <p><strong>Teléfono:</strong> {selectedLead.telefono || '-'}</p>
                <p><strong>Vehículo:</strong> {selectedLead.vehiculo || '-'}</p>
                <p><strong>Clasificación:</strong> {selectedLead.clasificacion || '-'}</p>
                <p><strong>Estado:</strong> {selectedLead.estado || '-'}</p>
                <p className="mt-3"><strong>Comentarios:</strong></p>
                <p className="whitespace-pre-wrap text-gray-700">{selectedLead.comentarios || '-'}</p>

                <div className="mt-4 flex gap-2">
                  <button onClick={() => setEditMode(true)} className="inline-flex items-center gap-2 rounded-md border border-gray-200 px-3 py-1 text-sm text-gray-700"><FiEdit3 className="h-4 w-4" /> Editar</button>
                  <button onClick={async () => { if(confirm('Eliminar lead?')){ const res = await fetch(`http://localhost:5000/leads/${selectedLead.id}`, { method: 'DELETE', credentials: 'include' }); if(res.ok){ setLeads((prev)=>prev.filter(x=>x.id!==selectedLead.id)); setSelectedLead(null); } } }} className="inline-flex items-center gap-2 rounded-md border border-red-200 px-3 py-1 text-sm text-red-600"><FiTrash2 className="h-4 w-4" /> Eliminar</button>
                  <button onClick={async ()=>{ try { const res = await fetch(`http://localhost:5000/leads/${selectedLead.id}/convert`, { method: 'POST', credentials: 'include' }); if(res.ok){ const data = await res.json(); setLeads((prev)=>prev.map(x=>x.id===data.id?data:x)); setSelectedLead(null); setSuccess('Lead convertido'); setTimeout(()=>setSuccess(''), 4000); } else { const d = await res.json(); alert(d.error || 'Error convirtiendo lead'); } } catch (_err) { alert('No se pudo conectar al servidor'); } }} className="inline-flex items-center gap-2 rounded-md bg-green-600 text-white px-3 py-1 text-sm"><FiCheck className="h-4 w-4" /> Convertir</button>
                </div> 
              </div>
            ) : (
                <form onSubmit={async (e)=>{ e.preventDefault(); const payload = { name: editForm.name, telefono: editForm.telefono, vehiculo: editForm.vehiculo, estado: editForm.estado, comentarios: editForm.comentarios }; if (payload.telefono && !/^\d{3}-\d{3}-\d{4}$/.test(payload.telefono)) { alert('Teléfono inválido. Formato requerido: 000-000-0000'); return; } setSavingEdit(true); try { const res = await fetch(`http://localhost:5000/leads/${selectedLead.id}`, { method: 'PUT', credentials: 'include', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) }); if(res.ok){ const data = await res.json(); const prevClas = selectedLead?.clasificacion; setLeads((prev)=>prev.map(x=>x.id===data.id?data:x)); setSelectedLead(data); setEditMode(false); if (data.clasificacion && data.clasificacion !== prevClas) { setSuccess(`Clasificación actualizada: ${data.clasificacion}`); setTimeout(()=>setSuccess(''), 4000); } } else { const d = await res.json(); alert(d.error || 'Error actualizando lead'); } } catch (_err) { alert('No se pudo conectar al servidor'); } finally { setSavingEdit(false); } }} className="grid gap-2">
                <div>
                  <label className="text-sm text-gray-700">Nombre</label>
                  <input disabled={savingEdit} value={editForm.name} onChange={(e)=>setEditForm({...editForm,name:e.target.value})} className="w-full rounded border border-gray-200 px-3 py-2 mb-2 bg-[var(--background)]" />
                </div>
                <div>
                  <label className="text-sm text-gray-700">Teléfono</label>
                  <input inputMode="numeric" pattern="[0-9]{3}-[0-9]{3}-[0-9]{4}" maxLength={12} placeholder="000-000-0000" value={editForm.telefono} disabled={savingEdit} onChange={(e)=>setEditForm({...editForm,telefono:formatPhoneInput(e.target.value)})} className="w-full rounded border border-gray-200 px-3 py-2 mb-2 bg-[var(--background)]" />
                </div>
                <div>
                  <label className="text-sm text-gray-700">Vehículo</label>
                  <input disabled={savingEdit} value={editForm.vehiculo} onChange={(e)=>setEditForm({...editForm,vehiculo:e.target.value})} className="w-full rounded border border-gray-200 px-3 py-2 mb-2 bg-[var(--background)]" />
                </div>

                <div>
                  <label className="text-sm text-gray-700">Estado</label>
                  <select disabled={savingEdit} value={editForm.estado} onChange={(e)=>setEditForm({...editForm,estado:e.target.value})} className="w-full rounded border border-gray-200 px-3 py-2 mb-2 bg-[var(--background)]">
                    <option value="nuevo">Nuevo</option>
                    <option value="contactado">Contactado</option>
                    <option value="cerrado">Cerrado</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-gray-700">Comentarios</label>
                  <textarea disabled={savingEdit} value={editForm.comentarios} onChange={(e)=>setEditForm({...editForm,comentarios:e.target.value})} className="w-full rounded border border-gray-200 px-3 py-2 mb-2 bg-[var(--background)]" rows={4} />
                </div>
                <div className="flex gap-3 mt-2">
                  <button disabled={savingEdit} className="inline-flex items-center gap-2 rounded-md bg-gray-900 text-white px-3 py-1 text-sm">{savingEdit ? 'Guardando...' : <><FiCheck className="h-4 w-4" /> Guardar</>}</button>
                  <button type="button" disabled={savingEdit} onClick={()=>setEditMode(false)} className="inline-flex items-center gap-2 rounded-md border border-gray-200 px-3 py-1 text-sm text-gray-700"><FiX className="h-4 w-4" /> Cancelar</button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
