import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Cpu, Sparkles, ShieldCheck } from 'lucide-react';
import logo from '../assets/logo-tech-code-craft.jpeg';

export default function Hero() {
  const reduceMotion = useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, {
    stiffness: 150,
    damping: 22,
    mass: 0.7,
  });

  const smoothY = useSpring(pointerY, {
    stiffness: 150,
    damping: 22,
    mass: 0.7,
  });

  const rotateY = useTransform(
    smoothX,
    [-0.5, 0.5],
    [-5, 5],
  );

  const rotateX = useTransform(
    smoothY,
    [-0.5, 0.5],
    [5, -5],
  );

  const handleImageMove = (event) => {
    if (reduceMotion) return;

    const bounds = event.currentTarget.getBoundingClientRect();

    pointerX.set(
      (event.clientX - bounds.left) / bounds.width - 0.5,
    );

    pointerY.set(
      (event.clientY - bounds.top) / bounds.height - 0.5,
    );
  };

  const resetImagePosition = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <section
      id="inicio"
      className="relative min-h-screen overflow-hidden bg-radialblue pt-16 sm:pt-20"
    >
      {/* Fondo */}
      <div className="absolute inset-0 bg-grid bg-[length:42px_42px] opacity-30" />

      {/* Líneas decorativas del fondo */}
      <div className="circuit-line left-0 top-40 hidden w-1/2 sm:block" />
      <div className="circuit-line right-0 top-72 hidden w-2/3 sm:block" />

      {/* Glow ambiental más suave */}
      <div className="pointer-events-none absolute left-[12%] top-[18%] h-64 w-64 rounded-full bg-cyan-400/5 blur-3xl" />
      <div className="pointer-events-none absolute right-[8%] top-[22%] h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl gap-8 px-4 pb-14 pt-4 sm:px-5 sm:pb-16 sm:pt-6 lg:grid-cols-[1.05fr_.95fr] lg:grid-rows-[auto_118px] lg:gap-x-12 lg:gap-y-5 lg:px-8 lg:pt-8">
        {/* =========================
            TEXTO IZQUIERDO
        ========================== */}
        <div className="self-start text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="mx-auto mb-4 inline-flex w-fit items-center justify-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/[0.08] px-4 py-2 text-center text-xs font-bold text-cyan-100 backdrop-blur-xl sm:mb-5 sm:text-sm lg:mx-0"
          >
            <Sparkles className="h-4 w-4 shrink-0 text-cyan-200" />

            <span>
              El Arte de la Tecnología en Códigos
            </span>

            <Sparkles className="h-4 w-4 shrink-0 text-cyan-200" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.72,
              delay: 0.08,
              ease: 'easeOut',
            }}
            className="
              max-w-[760px]
              font-display
              text-[2.65rem]
              font-black
              leading-[1.02]
              tracking-[-0.035em]
              text-white
              sm:text-5xl
              md:text-[3.55rem]
              lg:text-[4rem]
              xl:text-[4.3rem]
            "
          >
            Soluciones digitales{' '}
            <span className="text-gradient neon-text">
              a la medida
            </span>{' '}
            de tu negocio.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.72,
              delay: 0.18,
              ease: 'easeOut',
            }}
            className="
              mx-auto
              mt-5
              max-w-[670px]
              text-base
              leading-7
              text-slate-300
              sm:mt-6
              sm:text-[1.05rem]
              sm:leading-8
              lg:mx-0
            "
          >
            En Tech Code Craft convertimos tus ideas en sistemas web,
            aplicaciones, automatizaciones e integraciones. Nos adaptamos a tu
            necesidad, lo construimos con estrategia, seguridad y creatividad.
          </motion.p>
        </div>

        {/* =========================
            IMAGEN DERECHA
        ========================== */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            duration: 0.9,
            delay: 0.18,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative self-start [perspective:1200px] lg:mt-14"
        >
          {/* Halo exterior pulsante */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-5 rounded-[2.2rem] bg-cyan-300/10 blur-3xl sm:-inset-7"
            animate={
              reduceMotion
                ? undefined
                : {
                    opacity: [0.35, 0.7, 0.35],
                    scale: [0.96, 1.04, 0.96],
                  }
            }
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* Órbitas tecnológicas decorativas */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -right-7 -top-7 hidden h-24 w-24 rounded-full border border-cyan-300/20 sm:block"
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={{
              duration: 18,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            <span className="absolute left-1/2 top-[-4px] h-2 w-2 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_14px_rgba(103,232,249,.9)]" />
          </motion.div>

          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-5 -left-5 hidden h-16 w-16 rounded-full border border-blue-400/15 sm:block"
            animate={reduceMotion ? undefined : { rotate: -360 }}
            transition={{
              duration: 14,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            <span className="absolute bottom-1/2 right-[-3px] h-1.5 w-1.5 translate-y-1/2 rounded-full bg-blue-400 shadow-[0_0_12px_rgba(96,165,250,.85)]" />
          </motion.div>

          {/* Flotación suave */}
          <motion.div
            animate={
              reduceMotion
                ? undefined
                : {
                    y: [0, -8, 0],
                  }
            }
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            {/* Inclinación interactiva */}
            <motion.div
              onMouseMove={handleImageMove}
              onMouseLeave={resetImagePosition}
              style={
                reduceMotion
                  ? undefined
                  : {
                      rotateX,
                      rotateY,
                      transformStyle: 'preserve-3d',
                    }
              }
              whileHover={reduceMotion ? undefined : { scale: 1.015 }}
              transition={{ duration: 0.25 }}
              className="
                group
                relative
                overflow-hidden
                rounded-[1.5rem]
                border
                border-cyan-200/20
                bg-slate-950/45
                p-2.5
                shadow-[0_24px_70px_rgba(0,0,0,.34),0_0_35px_rgba(34,211,238,.08)]
                backdrop-blur-xl
                sm:rounded-[1.8rem]
                sm:p-3
              "
            >
              {/* Borde luminoso animado */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[60%] bg-[conic-gradient(from_90deg,transparent_0deg,transparent_250deg,rgba(34,211,238,.65)_290deg,rgba(59,130,246,.35)_320deg,transparent_360deg)] opacity-50"
                animate={reduceMotion ? undefined : { rotate: 360 }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />

              <div className="pointer-events-none absolute inset-[1px] rounded-[inherit] bg-[#031027]" />

              {/* Resplandor ambiental que se desplaza detrás del logo */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute z-[1] h-40 w-40 rounded-full bg-cyan-400/15 blur-[55px]"
                animate={
                  reduceMotion
                    ? { left: '50%', top: '50%' }
                    : {
                        left: ['5%', '68%', '38%', '5%'],
                        top: ['12%', '20%', '66%', '12%'],
                        scale: [0.85, 1.1, 0.95, 0.85],
                        opacity: [0.35, 0.65, 0.45, 0.35],
                      }
                }
                transition={{
                  duration: 12,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />

              {/* Brillo interno */}
              <div className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] bg-gradient-to-br from-white/[0.06] via-transparent to-cyan-300/[0.05]" />

              <img
                src={logo}
                alt="Logo de Tech Code Craft"
                className="
                  relative
                  z-[2]
                  block
                  h-auto
                  w-full
                  rounded-[1.15rem]
                  object-contain
                  sm:rounded-[1.45rem]
                "
              />

              {/* Nodos luminosos de interfaz */}
              {[
                {
                  className: 'left-[18%] top-3',
                  delay: 0,
                },
                {
                  className: 'right-3 top-[34%]',
                  delay: 1.1,
                },
                {
                  className: 'bottom-3 right-[24%]',
                  delay: 2.2,
                },
              ].map((node) => (
                <motion.span
                  key={node.className}
                  aria-hidden="true"
                  className={`pointer-events-none absolute z-20 h-1.5 w-1.5 rounded-full bg-cyan-200 shadow-[0_0_12px_rgba(103,232,249,.95)] ${node.className}`}
                  animate={
                    reduceMotion
                      ? undefined
                      : {
                          opacity: [0.25, 1, 0.25],
                          scale: [0.8, 1.5, 0.8],
                        }
                  }
                  transition={{
                    duration: 3.2,
                    delay: node.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              ))}

            </motion.div>
          </motion.div>
        </motion.div>

        {/* =========================
            3 TARJETAS IZQUIERDAS
        ========================== */}
        <div className="grid gap-3 self-start sm:grid-cols-3 sm:gap-4">
          {[
            ['100%', 'Personalizado', Cpu],
            ['Seguro', 'Buenas prácticas', ShieldCheck],
            ['Dinámico', 'Diseño moderno', Sparkles],
          ].map(([title, subtitle, Icon]) => (
            <motion.div
              key={title}
              whileHover={{
                y: -4,
              }}
              transition={{
                duration: 0.25,
              }}
              className="
                group
                flex
                min-h-[108px]
                flex-col
                justify-center
                rounded-[1.4rem]
                border
                border-white/[0.08]
                bg-white/[0.045]
                p-4
                text-center
                backdrop-blur-xl
                transition
                hover:border-cyan-300/25
                hover:bg-cyan-300/[0.055]
                sm:min-h-[116px]
                sm:text-left
              "
            >
              <Icon className="mx-auto mb-2.5 h-5 w-5 text-cyan-200 transition group-hover:scale-110 sm:mx-0" />

              <p className="text-xl font-black leading-none text-white sm:text-[1.35rem]">
                {title}
              </p>

              <p className="mt-1.5 text-xs text-slate-400 sm:text-sm">
                {subtitle}
              </p>
            </motion.div>
          ))}
        </div>

        {/* =========================
            RECTÁNGULO DERECHO
        ========================== */}
        <motion.div
          whileHover={{
            y: -3,
          }}
          transition={{
            duration: 0.25,
          }}
          className="
            flex
            min-h-[108px]
            items-center
            justify-center
            self-start
            rounded-[1.5rem]
            border
            border-cyan-300/20
            bg-slate-950/45
            p-5
            text-center
            shadow-[0_18px_50px_rgba(6,182,212,.08)]
            backdrop-blur-xl
            sm:min-h-[116px]
          "
        >
          <div>
            <p className="font-display text-lg font-black text-cyan-100 sm:text-xl">
              Tu idea, nuestro código.
            </p>

            <p className="mt-2 text-sm text-slate-400 sm:text-[0.95rem]">
              Desarrollamos soluciones que elevan tu marca.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
