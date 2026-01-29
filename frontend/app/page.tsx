import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 text-[var(--foreground)]">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-black flex items-center justify-center text-white font-bold">GL</div>
            <nav className="hidden md:flex gap-6 text-sm text-gray-700">
              <a href="#features" className="hover:text-black">Features</a>
              <a href="#how" className="hover:text-black">Cómo funciona</a>
              <a href="#pricing" className="hover:text-black">Precios</a>
              <a href="#contact" className="hover:text-black">Contacto</a>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-gray-700 hidden md:inline">Entrar</Link>
            <Link href="/login" className="rounded-full bg-black text-white px-4 py-2 text-sm">Comenzar</Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-16">
        {/* Hero */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mb-12">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4">Convierte visitantes en clientes más rápido</h1>
            <p className="text-gray-600 mb-6">Automatiza la clasificación de leads, notifica a tu equipo y sigue cada oportunidad desde que llega hasta que se cierra.</p>
            <div className="flex gap-3">
              <Link href="/login" className="rounded-full bg-black text-white px-6 py-3">Comenzar</Link>
              <a href="#features" className="rounded-full border border-gray-200 px-6 py-3 text-gray-700">Ver features</a>
            </div>
          </div>

          <div className="flex items-center justify-center">
            {/* Simple illustrative SVG */}
            <div className="w-full max-w-md">
              <svg viewBox="0 0 600 400" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
                <rect x="0" y="0" width="600" height="400" rx="16" fill="#F8FAFC" />
                <g transform="translate(40,40)">
                  <rect x="0" y="0" width="220" height="120" rx="10" fill="#111827" opacity="0.08" />
                  <rect x="240" y="20" width="300" height="40" rx="8" fill="#111827" opacity="0.06" />
                  <rect x="240" y="80" width="300" height="220" rx="8" fill="#111827" opacity="0.04" />
                </g>
              </svg>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="p-6 rounded-xl bg-white shadow-sm border">
            <h3 className="font-semibold mb-2">Clasificación automática</h3>
            <p className="text-sm text-gray-600">Envía comentarios a un webhook y recibe la clasificación automáticamente.</p>
          </div>
          <div className="p-6 rounded-xl bg-white shadow-sm border">
            <h3 className="font-semibold mb-2">Notificaciones</h3>
            <p className="text-sm text-gray-600">Envía emails al equipo cuando llegan leads importantes.</p>
          </div>
          <div className="p-6 rounded-xl bg-white shadow-sm border">
            <h3 className="font-semibold mb-2">Dashboard</h3>
            <p className="text-sm text-gray-600">Panel con métricas, gráficos y lista de leads prioritarios.</p>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mb-12">
          <h3 className="text-xl font-semibold mb-4">Cómo funciona</h3>
          <ol className="space-y-4 list-decimal pl-5 text-gray-700">
            <li>Captura leads desde formularios o integraciones.</li>
            <li>Envía datos a un webhook para clasificación automática.</li>
            <li>Notifica al equipo y sigue el proceso hasta conversión.</li>
          </ol>
        </section>

        {/* Contact / CTA */}
        <section id="contact" className="bg-white rounded-xl p-6 shadow-sm border">
          <h3 className="text-lg font-semibold mb-3">¿Listo para empezar?</h3>
          <p className="text-sm text-gray-600 mb-4">Crea una cuenta y comienza a optimizar tu flujo de ventas.</p>
          <form className="flex flex-col md:flex-row gap-3">
            <input className="flex-1 rounded-md border border-gray-200 px-3 py-2" placeholder="Tu correo" />
            <button className="rounded-full bg-black text-white px-5 py-2">Empezar</button>
          </form>
        </section>

      </main>

      <footer className="mt-12 text-center text-sm text-gray-500 py-8">© {new Date().getFullYear()} Gestor de leads</footer>
    </div>
  );
}
