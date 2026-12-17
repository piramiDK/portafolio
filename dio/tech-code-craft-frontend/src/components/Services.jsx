import * as Icons from 'lucide-react';
import { motion } from 'framer-motion';
import { services } from '../data/content';

export default function Services() {
  return (
    <section
      id="servicios"
      className="relative overflow-hidden bg-slate-950 px-4 py-14 sm:px-5 sm:py-16 lg:px-8 lg:py-20"
    >
      {/* Fondo */}
      <div className="pointer-events-none absolute inset-0 bg-grid bg-[length:54px_54px] opacity-[0.14]" />

      {/* Glows ambientales */}
      <div className="pointer-events-none absolute left-[8%] top-[18%] h-64 w-64 rounded-full bg-cyan-400/[0.05] blur-3xl" />
      <div className="pointer-events-none absolute bottom-[5%] right-[6%] h-72 w-72 rounded-full bg-blue-500/[0.06] blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        {/* =========================
            ENCABEZADO
        ========================== */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="mb-3 text-xs font-black uppercase tracking-[.28em] text-cyan-200 sm:text-sm sm:tracking-[.34em]">
            Servicios
          </p>

          <h2
            className="
              font-display
              text-3xl
              font-black
              leading-[1.08]
              tracking-[-0.025em]
              text-white
              sm:text-4xl
              lg:text-[2.8rem]
            "
          >
            Creamos tecnología útil,
            <br className="hidden sm:block" /> hermosa y escalable.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-400 sm:mt-5 sm:text-[1.05rem] sm:leading-8">
            No nos limitamos a un lenguaje. Primero entendemos tu necesidad y
            luego escogemos la mejor ruta tecnológica para tu proyecto.
          </p>
        </motion.div>

        {/* =========================
            CARDS DE SERVICIOS
        ========================== */}
        <div className="mt-9 grid gap-4 sm:mt-11 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service, index) => {
            const Icon = Icons[service.icon] || Icons.Code2;

            return (
              <motion.article
                key={service.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{
                  once: true,
                  amount: 0.2,
                }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.055,
                  ease: 'easeOut',
                }}
                whileHover={{
                  y: -5,
                }}
                className="
                  group
                  relative
                  overflow-hidden
                  rounded-[1.45rem]
                  border
                  border-white/[0.09]
                  bg-white/[0.045]
                  p-5
                  text-center
                  shadow-[0_16px_45px_rgba(0,0,0,.18)]
                  backdrop-blur-xl
                  transition
                  duration-300
                  hover:border-cyan-300/30
                  hover:bg-cyan-300/[0.055]
                  sm:p-6
                  md:text-left
                "
              >
                {/* luz interna sutil */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan-300/[0.035] via-transparent to-blue-500/[0.025] opacity-0 transition duration-300 group-hover:opacity-100" />

                {/* Icono */}
                <div
                  className="
                    relative
                    mx-auto
                    mb-4
                    flex
                    h-12
                    w-12
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    border-cyan-300/[0.08]
                    bg-cyan-300/[0.08]
                    text-cyan-200
                    shadow-[0_0_28px_rgba(34,211,238,.10)]
                    transition
                    duration-300
                    group-hover:scale-105
                    group-hover:border-cyan-300/20
                    group-hover:bg-cyan-300/[0.12]
                    md:mx-0
                  "
                >
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>

                {/* Título */}
                <h3 className="relative text-lg font-black leading-tight text-white sm:text-[1.15rem]">
                  {service.title}
                </h3>

                {/* Descripción */}
                <p className="relative mt-2.5 text-sm leading-6 text-slate-400 sm:text-[0.95rem] sm:leading-7">
                  {service.description}
                </p>

                {/* detalle inferior */}
                <div className="absolute bottom-0 left-0 h-px w-0 bg-gradient-to-r from-cyan-300 via-blue-500 to-transparent transition-all duration-500 group-hover:w-full" />
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}