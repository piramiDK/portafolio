import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import logoIcon from '../assets/logo.png';

const links = [
  ['Inicio', '#inicio'],
  ['Servicios', '#servicios'],
  ['Teca', '#teca'],
  ['Portafolio', '#portafolio'],
  ['Proceso', '#proceso'],
  ['Contacto', '#contacto'],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-cyan-300/10 bg-slate-950/80 backdrop-blur-2xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-5 sm:py-4 lg:px-8">
        <a
          href="#inicio"
          onClick={() => setOpen(false)}
          className="flex min-w-0 items-center gap-3"
        >
       <div className="flex h-10 w-10 shrink-0 items-center justify-center sm:h-11 sm:w-11">
        <img
          src={logoIcon}
          alt="Isotipo de Tech Code Craft"
          className="h-full w-full object-contain"
        />
      </div>
      <div className="min-w-0">
  <p className="whitespace-nowrap font-display text-xs font-black tracking-[.16em] sm:text-sm sm:tracking-[.18em]">
    <span className="text-white">TECH </span>

    <span className="bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
      CODE
    </span>

    <span className="text-white"> CRAFT</span>
  </p>
</div>
        </a>

        <div className="hidden items-center gap-7 lg:flex">
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="text-sm font-semibold text-slate-200 transition hover:text-cyan-200"
            >
              {label}
            </a>
          ))}
        </div>

        <a
          href="#contacto"
          className="hidden rounded-full border border-cyan-300/50 bg-cyan-300/10 px-5 py-2.5 text-sm font-bold text-cyan-100 shadow-glow transition hover:bg-cyan-300/20 lg:inline-flex"
        >
          Cotizar proyecto
        </a>

        <button
          onClick={() => setOpen(!open)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-300/20 bg-slate-900/70 text-cyan-100 transition hover:bg-cyan-300/10 lg:hidden"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-cyan-300/10 bg-slate-950/95 px-4 py-5 shadow-2xl backdrop-blur-2xl lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {links.map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="rounded-2xl border border-white/5 bg-white/[0.03] px-4 py-3 font-semibold text-slate-200 transition hover:border-cyan-300/30 hover:bg-cyan-300/10 hover:text-cyan-100"
              >
                {label}
              </a>
            ))}

            <a
              href="#contacto"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-2xl border border-cyan-300/40 bg-cyan-300/10 px-4 py-3 text-center font-bold text-cyan-100 shadow-glow transition hover:bg-cyan-300/20"
            >
              Cotizar proyecto
            </a>
          </div>
        </div>
      )}
    </header>
  );
}