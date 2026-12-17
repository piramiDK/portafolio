import { processSteps } from '../data/content';

export default function Process() {
  return (
    <section
      id="proceso"
      className="relative bg-gradient-to-b from-slate-950 to-[#030B2F] px-4 py-14 sm:px-5 sm:py-16 lg:px-8 lg:py-20"
    >
      {/* Fondo tecnológico muy sutil */}
      <div className="pointer-events-none absolute inset-0 bg-grid bg-[length:52px_52px] opacity-[0.06]" />

      <div className="relative mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-14">
          {/* =====================================================
              IZQUIERDA
              IMPORTANTE:
              Se mantiene sticky exactamente como en tu versión.
          ====================================================== */}
          <div className="text-center lg:sticky lg:top-28 lg:text-left">
            <p className="mb-3 text-xs font-black uppercase tracking-[.28em] text-cyan-200 sm:text-sm sm:tracking-[.35em]">
              Proceso
            </p>

            <h2 className="font-display text-3xl font-black leading-[1.08] tracking-[-0.025em] text-white sm:text-4xl lg:text-[2.8rem]">
              De una idea a un sistema funcionando.
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-400 sm:text-[1.05rem] sm:leading-8 lg:mx-0">
              Antes de escribir una línea de código, entendemos tu negocio,
              documentamos tus necesidades y construimos una solución clara,
              segura y escalable.
            </p>

            {/* detalle decorativo */}
            <div className="mx-auto mt-7 hidden h-px w-24 bg-gradient-to-r from-cyan-300/70 to-transparent lg:mx-0 lg:block" />
          </div>

          {/* =====================================================
              DERECHA
              LOS PASOS SIGUEN EN FLUJO NORMAL.

              Esto hace que al bajar:
              - la izquierda se quede fija
              - 01, 02, 03... vayan pasando
          ====================================================== */}
          <div className="relative">
            {/* Línea vertical del proceso */}
            <div
              className="
                pointer-events-none
                absolute
                bottom-10
                left-[55px]
                top-10
                hidden
                w-px
                bg-gradient-to-b
                from-cyan-300/45
                via-cyan-300/20
                to-cyan-300/5
                sm:block
              "
            />

            <div className="space-y-4 sm:space-y-5">
              {processSteps.map((step) => (
                <article
                  key={step.number}
                  className="
                    group
                    relative
                    overflow-hidden
                    rounded-[1.4rem]
                    border
                    border-white/[0.09]
                    bg-white/[0.045]
                    px-5
                    py-5
                    shadow-[0_12px_35px_rgba(0,0,0,.14)]
                    backdrop-blur-xl

                    transition
                    duration-300
                    ease-out

                    hover:-translate-y-1
                    hover:border-cyan-300/30
                    hover:bg-cyan-300/[0.04]
                    hover:shadow-[0_18px_45px_rgba(0,0,0,.20)]

                    sm:rounded-[1.65rem]
                    sm:px-6
                    sm:py-5
                  "
                >
                  {/* iluminación interna muy sutil */}
                  <div
                    className="
                      pointer-events-none
                      absolute
                      inset-0
                      bg-gradient-to-r
                      from-cyan-300/[0.035]
                      via-transparent
                      to-blue-500/[0.02]
                      opacity-0
                      transition
                      duration-300
                      group-hover:opacity-100
                    "
                  />

                  <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                    {/* ===============================
                        NÚMERO
                    ================================ */}
                    <div className="relative shrink-0">
                      <span
                        className="
                          relative
                          z-10
                          flex
                          min-w-[86px]
                          items-center
                          font-display
                          text-4xl
                          font-black
                          leading-none
                          text-cyan-200

                          transition
                          duration-300

                          group-hover:-translate-y-1
                          group-hover:text-cyan-100
                          group-hover:drop-shadow-[0_0_14px_rgba(103,232,249,.22)]

                          sm:min-w-[98px]
                          sm:text-5xl
                          lg:text-[3.35rem]
                        "
                      >
                        {step.number}
                      </span>

                      {/* Nodo sobre la línea vertical */}
                  <div
  className="
    pointer-events-none
    absolute
    bottom-10
    left-[55px]
    top-10
    hidden
    w-px
    bg-gradient-to-b
    from-cyan-300/45
    via-cyan-300/20
    to-cyan-300/5
    sm:block
  "
/>
                    </div>

                    {/* ===============================
                        TEXTO
                    ================================ */}
                    <div className="min-w-0">
                      <h3 className="text-lg font-black leading-tight text-white sm:text-xl lg:text-[1.3rem]">
                        {step.title}
                      </h3>

                      <p className="mt-1.5 text-sm leading-6 text-slate-400 sm:text-[0.95rem] sm:leading-7">
                        {step.text}
                      </p>
                    </div>
                  </div>

                  {/* línea inferior hover */}
                  <div
                    className="
                      absolute
                      bottom-0
                      left-0
                      h-px
                      w-0
                      bg-gradient-to-r
                      from-cyan-300
                      via-blue-500
                      to-transparent
                      transition-all
                      duration-500
                      group-hover:w-full
                    "
                  />
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}