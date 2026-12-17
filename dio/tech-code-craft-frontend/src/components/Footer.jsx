import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldCheck,
  FileText,
  Mail,
  Cookie,
  Database,
  LockKeyhole,
  Sparkles,
  Handshake,
  ClipboardCheck,
  PenLine,
  CreditCard,
  Rocket,
  CheckCircle2,
} from 'lucide-react';

import logoIcon from '../assets/logo.png';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [showPolicies, setShowPolicies] = useState(false);

  const links = [
    { label: 'Inicio', href: '#inicio' },
    { label: 'Servicios', href: '#servicios' },
    { label: 'Teca', href: '#teca' },
    { label: 'Proceso', href: '#proceso' },
    { label: 'Contacto', href: '#contacto' },
  ];

  const services = [
    'Sistemas web personalizados',
    'Frontend y backend',
    'Automatización de procesos',
    'Integraciones y APIs',
  ];

  const policies = [
    {
      icon: ShieldCheck,
      title: 'Privacidad de datos',
      text:
        'La información enviada por formularios, WhatsApp o correo será utilizada únicamente para responder solicitudes, preparar propuestas, coordinar reuniones o dar seguimiento a proyectos relacionados con Tech Code Craft.',
    },
    {
      icon: Database,
      title: 'Uso de la información',
      text:
        'Los datos como nombre, correo, servicio de interés y mensaje pueden almacenarse de forma interna para organizar solicitudes comerciales, mejorar la atención y mantener un historial básico de contacto.',
    },
    {
      icon: FileText,
      title: 'Propuestas y cotizaciones',
      text:
        'Las cotizaciones, tiempos de entrega y alcances dependen de los módulos, pantallas, integraciones, diseño, usuarios, base de datos, soporte, hosting, dominio y demás necesidades del proyecto.',
    },
    {
      icon: Cookie,
      title: 'Cookies y experiencia web',
      text:
        'Este sitio puede utilizar recursos técnicos necesarios para su funcionamiento, medición básica de rendimiento o mejora de experiencia. No vendemos información personal a terceros.',
    },
    {
      icon: Mail,
      title: 'Contacto y comunicaciones',
      text:
        'Al enviar una solicitud, autorizas a Tech Code Craft a contactarte por correo, WhatsApp u otro medio indicado para responder dudas, solicitar detalles y dar seguimiento a tu proyecto.',
    },
    {
      icon: LockKeyhole,
      title: 'Confidencialidad del proyecto',
      text:
        'La información compartida sobre ideas, procesos internos, accesos, documentos, requerimientos o funcionamiento del negocio será tratada con confidencialidad y usada únicamente para analizar, diseñar y desarrollar la solución solicitada.',
    },
  ];

  const projectFlow = [
    {
      icon: ClipboardCheck,
      title: '1. Propuesta técnica',
      text:
        'Definimos alcance, módulos, funcionalidades, tiempos, entregables, costos y forma de trabajo.',
    },
    {
      icon: CheckCircle2,
      title: '2. Revisión y aprobación',
      text:
        'El cliente revisa la propuesta, solicita ajustes si lo requiere y confirma su aprobación.',
    },
    {
      icon: PenLine,
      title: '3. Contrato firmado',
      text:
        'Se formalizan responsabilidades, condiciones de pago, fases, entregables y acuerdos de ambas partes.',
    },
    {
      icon: CreditCard,
      title: '4. Pago inicial',
      text:
        'Para iniciar oficialmente el desarrollo, se realiza la inicial acordada dentro del contrato.',
    },
    {
      icon: Rocket,
      title: '5. Inicio del desarrollo',
      text:
        'Comenzamos el diseño, programación, pruebas y avances según las fases establecidas.',
    },
  ];

  return (
    <>
      {/* ======================================================
          FOOTER
      ====================================================== */}
      <footer className="relative overflow-hidden border-t border-cyan-300/10 bg-slate-950 px-4 pb-8 pt-10 text-white sm:px-5 sm:pt-14 lg:px-8">
        {/* Glows más suaves */}
        <div className="pointer-events-none absolute -top-32 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-cyan-400/[0.06] blur-3xl sm:h-72 sm:w-72" />

        <div className="pointer-events-none absolute bottom-0 right-0 h-48 w-48 rounded-full bg-blue-500/[0.06] blur-3xl sm:h-56 sm:w-56" />

        <div className="relative mx-auto max-w-7xl">
          {/* =========================
              BLOQUE PRINCIPAL
          ========================== */}
          <div className="grid gap-10 border-b border-white/[0.08] pb-8 text-center sm:grid-cols-2 sm:text-left lg:grid-cols-[1.2fr_.8fr_.8fr_1fr]">
            {/* =========================
                MARCA
            ========================== */}
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="flex justify-center sm:justify-start">
                <a
                  href="#inicio"
                  className="group relative inline-flex w-fit flex-col pt-12"
                  aria-label="Ir al inicio"
                >
                  {/* Isotipo */}
                  <div className="absolute left-[48%] -top-4 flex h-12 w-12 -translate-x-1/2 items-center justify-center transition duration-300 group-hover:-translate-y-1 sm:h-14 sm:w-14">
                    <img
                      src={logoIcon}
                      alt="Isotipo de Tech Code Craft"
                      className="h-full w-full object-contain"
                    />
                  </div>

                  {/* Nombre */}
                  <p className="whitespace-nowrap font-display text-xs font-black tracking-[.16em] sm:text-sm sm:tracking-[.18em]">
                    <span className="text-white">TECH </span>

                    <span className="bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                      CODE
                    </span>

                    <span className="text-white"> CRAFT</span>
                  </p>
                </a>
              </div>

              <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-slate-400 sm:mx-0">
                El arte de transformar ideas en sistemas digitales modernos,
                seguros y adaptados a las necesidades de cada negocio.
              </p>
            </div>

            {/* =========================
                NAVEGACIÓN
            ========================== */}
            <div>
              <h3 className="mb-4 text-xs font-black uppercase tracking-[.22em] text-cyan-200 sm:text-sm sm:tracking-[.25em]">
                Navegación
              </h3>

              <ul className="space-y-3 text-sm text-slate-400">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="inline-flex transition duration-200 hover:translate-x-1 hover:text-cyan-200"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}

                <li>
                  <button
                    type="button"
                    onClick={() => setShowPolicies(true)}
                    className="font-semibold text-cyan-200 transition hover:text-white"
                  >
                    Políticas
                  </button>
                </li>
              </ul>
            </div>

            {/* =========================
                SERVICIOS
            ========================== */}
            <div>
              <h3 className="mb-4 text-xs font-black uppercase tracking-[.22em] text-cyan-200 sm:text-sm sm:tracking-[.25em]">
                Servicios
              </h3>

              <ul className="space-y-3 text-sm text-slate-400">
                {services.map((service) => (
                  <li key={service}>{service}</li>
                ))}
              </ul>
            </div>

            {/* =========================
                CTA
            ========================== */}
            <div className="sm:col-span-2 lg:col-span-1">
              <h3 className="mb-4 text-xs font-black uppercase tracking-[.22em] text-cyan-200 sm:text-sm sm:tracking-[.25em]">
                ¿Tienes una idea?
              </h3>

              <p className="mx-auto max-w-md text-sm leading-7 text-slate-400 sm:mx-0">
                Cuéntanos qué necesitas y te ayudamos a convertirlo en una
                solución funcional, profesional y escalable.
              </p>

              <a
                href="#contacto"
                className="
                  mt-6
                  inline-flex
                  rounded-full
                  border
                  border-cyan-300/30
                  bg-cyan-300/[0.03]
                  px-6
                  py-3
                  text-sm
                  font-bold
                  text-cyan-100
                  transition
                  duration-300
                  hover:-translate-y-0.5
                  hover:border-cyan-200/60
                  hover:bg-cyan-300/[0.08]
                  hover:text-white
                "
              >
                Cotizar proyecto
              </a>
            </div>
          </div>

          {/* =========================
              FOOTER INFERIOR
          ========================== */}
          <div className="flex flex-col items-center justify-between gap-3 pt-7 text-center text-xs leading-6 text-slate-500 md:flex-row md:text-left">
            <p>
              © {currentYear} Tech Code Craft. Todos los derechos reservados.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <p>
                Desarrollo web, software a medida e innovación digital.
              </p>

              <span className="hidden text-slate-700 md:inline">|</span>

              <button
                type="button"
                onClick={() => setShowPolicies(true)}
                className="font-semibold text-cyan-200 transition hover:text-white"
              >
                Políticas de uso y privacidad
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* ======================================================
          MODAL POLÍTICAS
      ====================================================== */}
      <AnimatePresence>
        {showPolicies && (
          <motion.div
            className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-950/85 px-4 py-6 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{
                opacity: 0,
                y: 40,
                scale: 0.97,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: 30,
                scale: 0.97,
              }}
              transition={{
                duration: 0.35,
                ease: 'easeOut',
              }}
              className="
                relative
                max-h-[92vh]
                w-full
                max-w-5xl
                overflow-hidden
                rounded-[1.8rem]
                border
                border-cyan-300/20
                bg-[#06102d]
                text-white
                shadow-[0_30px_90px_rgba(0,0,0,.55)]
              "
            >
              {/* Fondo */}
              <div className="pointer-events-none absolute inset-0 bg-grid bg-[length:46px_46px] opacity-[0.07]" />

              <div className="pointer-events-none absolute -top-28 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-300/10 blur-3xl" />

              <div className="pointer-events-none absolute -bottom-28 right-0 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />

              <div className="pointer-events-none absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent" />

              {/* Cerrar */}
              <button
                type="button"
                onClick={() => setShowPolicies(false)}
                className="
                  absolute
                  right-4
                  top-4
                  z-20
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-full
                  border
                  border-white/10
                  bg-white/[0.04]
                  text-slate-300
                  transition
                  hover:border-cyan-300/25
                  hover:bg-cyan-300/[0.08]
                  hover:text-white
                "
                aria-label="Cerrar políticas"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative max-h-[92vh] overflow-y-auto p-5 sm:p-8">
                {/* =========================
                    ENCABEZADO
                ========================== */}
                <div className="mb-7 pr-10">
                  <motion.div
                    initial={{
                      opacity: 0,
                      y: 14,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      delay: 0.1,
                    }}
                    className="
                      mb-4
                      inline-flex
                      items-center
                      gap-2
                      rounded-full
                      border
                      border-cyan-300/20
                      bg-cyan-300/[0.07]
                      px-4
                      py-2
                      text-xs
                      font-black
                      uppercase
                      tracking-[.25em]
                      text-cyan-200
                    "
                  >
                    <Sparkles className="h-4 w-4" />

                    Centro de confianza
                  </motion.div>

                  <motion.h2
                    initial={{
                      opacity: 0,
                      y: 14,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      delay: 0.15,
                    }}
                    className="font-display text-3xl font-black leading-[1.08] tracking-[-0.025em] text-white sm:text-5xl"
                  >
                    Políticas de uso y privacidad
                  </motion.h2>

                  <motion.p
                    initial={{
                      opacity: 0,
                      y: 14,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      delay: 0.2,
                    }}
                    className="mt-4 max-w-3xl text-sm leading-7 text-slate-400 sm:text-base"
                  >
                    En Tech Code Craft protegemos la información de nuestros
                    clientes y trabajamos con procesos claros para que cada
                    proyecto avance con confianza, orden y profesionalismo.
                  </motion.p>
                </div>

                {/* =========================
                    POLÍTICAS
                ========================== */}
                <div className="grid gap-4 md:grid-cols-2">
                  {policies.map((policy, index) => {
                    const Icon = policy.icon;

                    return (
                      <motion.article
                        key={policy.title}
                        initial={{
                          opacity: 0,
                          y: 22,
                        }}
                        animate={{
                          opacity: 1,
                          y: 0,
                        }}
                        transition={{
                          delay: 0.08 * index,
                        }}
                        whileHover={{
                          y: -4,
                        }}
                        className="
                          group
                          rounded-[1.4rem]
                          border
                          border-white/[0.08]
                          bg-white/[0.035]
                          p-5
                          backdrop-blur-xl
                          transition
                          duration-300
                          hover:border-cyan-300/30
                          hover:bg-cyan-300/[0.045]
                        "
                      >
                        <div
                          className="
                            mb-4
                            flex
                            h-11
                            w-11
                            items-center
                            justify-center
                            rounded-xl
                            border
                            border-cyan-300/10
                            bg-cyan-300/[0.07]
                            text-cyan-200
                            shadow-[0_0_20px_rgba(34,211,238,.10)]
                            transition
                            duration-300
                            group-hover:scale-105
                            group-hover:bg-cyan-300/[0.1]
                          "
                        >
                          <Icon className="h-5 w-5" />
                        </div>

                        <h3 className="text-lg font-black text-white">
                          {policy.title}
                        </h3>

                        <p className="mt-3 text-sm leading-7 text-slate-400">
                          {policy.text}
                        </p>
                      </motion.article>
                    );
                  })}
                </div>

                {/* =========================
                    PROCESO FORMAL
                ========================== */}
                <motion.div
                  initial={{
                    opacity: 0,
                    y: 24,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    delay: 0.35,
                  }}
                  className="
                    mt-6
                    overflow-hidden
                    rounded-[1.6rem]
                    border
                    border-cyan-300/18
                    bg-cyan-300/[0.045]
                    p-5
                    sm:p-6
                  "
                >
                  <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs font-black uppercase tracking-[.22em] text-cyan-200">
                        <Handshake className="h-4 w-4" />

                        Proceso formal
                      </div>

                      <h3 className="mt-4 font-display text-2xl font-black text-white">
                        Propuesta técnica, contrato e inicio del desarrollo
                      </h3>
                    </div>

                    <div className="rounded-xl border border-white/[0.08] bg-slate-950/35 px-4 py-3 text-sm font-bold text-cyan-100">
                      Transparencia + confianza
                    </div>
                  </div>

                  <p className="text-sm leading-7 text-slate-400">
                    Antes de iniciar un proyecto, Tech Code Craft realiza una
                    propuesta técnica donde se define el alcance del desarrollo,
                    módulos, funcionalidades, tiempos estimados, condiciones de
                    entrega, costos y forma de trabajo. Esta propuesta permite
                    que ambas partes tengan claridad sobre lo que se va a
                    desarrollar y ayuda a evitar malentendidos durante el
                    proceso.
                  </p>

                  {/* Flujo */}
                  <div className="mt-6 grid gap-4 lg:grid-cols-5">
                    {projectFlow.map((step, index) => {
                      const Icon = step.icon;

                      return (
                        <motion.div
                          key={step.title}
                          initial={{
                            opacity: 0,
                            y: 18,
                          }}
                          animate={{
                            opacity: 1,
                            y: 0,
                          }}
                          transition={{
                            delay: 0.4 + index * 0.08,
                          }}
                          className="
                            relative
                            rounded-[1.3rem]
                            border
                            border-white/[0.08]
                            bg-slate-950/30
                            p-4
                          "
                        >
                          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300/[0.07] text-cyan-200">
                            <Icon className="h-5 w-5" />
                          </div>

                          <h4 className="text-sm font-black text-white">
                            {step.title}
                          </h4>

                          <p className="mt-2 text-xs leading-6 text-slate-500">
                            {step.text}
                          </p>
                        </motion.div>
                      );
                    })}
                  </div>

                  <p className="mt-6 rounded-[1.3rem] border border-cyan-300/15 bg-slate-950/30 p-4 text-sm leading-7 text-slate-400">
                    Una vez que la propuesta técnica es revisada y aprobada por
                    el cliente, se procede a la elaboración del contrato
                    correspondiente. Dicho contrato debe ser firmado por ambas
                    partes, dejando establecidos los acuerdos,
                    responsabilidades, condiciones de pago, entregables y fases
                    del proyecto. Para dar inicio formal al desarrollo, será
                    necesario realizar el pago inicial acordado.
                  </p>
                </motion.div>

                {/* =========================
                    CIERRE
                ========================== */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs leading-6 text-slate-500">
                    Última actualización: {currentYear}. Tech Code Craft.
                  </p>

                  <button
                    type="button"
                    onClick={() => setShowPolicies(false)}
                    className="
                      rounded-full
                      bg-cyan-300
                      px-6
                      py-3
                      text-sm
                      font-black
                      text-slate-950
                      shadow-[0_10px_28px_rgba(34,211,238,.16)]
                      transition
                      hover:-translate-y-0.5
                      hover:bg-cyan-200
                    "
                  >
                    Entendido
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}