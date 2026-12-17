import { motion } from 'framer-motion';

import {
  BadgeCheck,
  Crown,
  Sparkles,
  Trophy,
  UserRound,
  Zap,
} from 'lucide-react';

import tccLogo from '../../../assets/logo.png';


/* =========================================================
   HITOS DEL CICLO
========================================================= */

const milestoneCopy = {
  3: '5%',
  7: '8%',
  10: '10%',
};


const milestoneTone = {
  3: {
    ring: `
      border-amber-300/60
      shadow-[0_0_32px_rgba(251,191,36,.20)]
    `,

    glow:
      'bg-amber-300/20',

    badge: `
      border-amber-300/30
      bg-amber-300/10
      text-amber-200
    `,

    crown:
      'text-amber-300',
  },

  7: {
    ring: `
      border-fuchsia-300/60
      shadow-[0_0_34px_rgba(217,70,239,.22)]
    `,

    glow:
      'bg-fuchsia-400/20',

    badge: `
      border-fuchsia-300/30
      bg-fuchsia-300/10
      text-fuchsia-200
    `,

    crown:
      'text-fuchsia-300',
  },

  10: {
    ring: `
      border-amber-300/70
      shadow-[0_0_38px_rgba(251,191,36,.24)]
    `,

    glow:
      'bg-amber-300/20',

    badge: `
      border-amber-300/30
      bg-amber-300/10
      text-amber-200
    `,

    crown:
      'text-amber-300',
  },
};


/* =========================================================
   HELPERS
========================================================= */

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(
      (word) =>
        word[0]?.toUpperCase()
    )
    .join('');
}


/* =========================================================
   COMPONENTE PRINCIPAL
========================================================= */

export default function SellerLoyaltyCard({
  seller,
  confirmedCount = 0,
  cycleNumber = null,
  onSeal,
  canSeal = false,
}) {

  /*
  |--------------------------------------------------------------------------
  | CLIENTES COMPLETADOS EN EL CICLO ACTUAL
  |--------------------------------------------------------------------------
  */

  const completedInCycle =
    confirmedCount % 10 ||
    (
      confirmedCount > 0
        ? 10
        : 0
    );


  /*
  |--------------------------------------------------------------------------
  | NÚMERO DE CICLO
  |--------------------------------------------------------------------------
  */

  const cycle =
    cycleNumber ||
    (
      Math.floor(
        Math.max(
          confirmedCount - 1,
          0
        ) / 10
      ) + 1
    );


  /*
  |--------------------------------------------------------------------------
  | PRÓXIMO PREMIO
  |--------------------------------------------------------------------------
  */

  const nextReward =
    completedInCycle < 3
      ? 'Cliente #3 · 5%'
      : completedInCycle < 7
        ? 'Cliente #7 · 8%'
        : completedInCycle < 10
          ? 'Cliente #10 · 10%'
          : 'Nuevo ciclo';


  return (
    <section
      className="
        relative
        overflow-hidden
        rounded-[26px]

        border
        border-cyan-300/20

        bg-[linear-gradient(145deg,#07111f_0%,#0b1628_42%,#0a1322_100%)]

        shadow-[0_30px_90px_rgba(0,0,0,.34)]
      "
    >

      {/* =====================================================
          LUCES AMBIENTALES
      ===================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          -left-24
          top-10

          h-64
          w-64

          rounded-full

          bg-cyan-400/10
          blur-[90px]
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          right-8
          top-0

          h-72
          w-72

          rounded-full

          bg-blue-500/10
          blur-[100px]
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          bottom-[-120px]
          left-[40%]

          h-72
          w-72

          rounded-full

          bg-fuchsia-500/[0.08]
          blur-[110px]
        "
      />


      {/* =====================================================
          TEXTURA TECNOLÓGICA
      ===================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          opacity-[0.16]
        "
        style={{
          backgroundImage: `
            linear-gradient(
              rgba(56,189,248,.09) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(56,189,248,.09) 1px,
              transparent 1px
            )
          `,

          backgroundSize:
            '28px 28px',

          maskImage:
            'linear-gradient(to bottom, black, transparent 76%)',
        }}
      />


      {/* LÍNEA SUPERIOR */}

      <div
        className="
          pointer-events-none
          absolute
          left-0
          top-0

          h-px
          w-full

          bg-gradient-to-r
          from-transparent
          via-cyan-300/70
          to-transparent
        "
      />


      {/* =====================================================
          LÍNEA DE ENERGÍA
      ===================================================== */}

      <motion.div
        className="
          pointer-events-none
          absolute
          -left-40
          top-[18%]

          h-px
          w-[260px]

          bg-gradient-to-r
          from-transparent
          via-cyan-300/80
          to-transparent
        "
        animate={{
          x: [
            0,
            1650,
          ],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'linear',
        }}
      />


      {/* =====================================================
          CONTENIDO
      ===================================================== */}

      <div
        className="
          relative
          z-10

          p-5

          sm:p-6
          lg:p-7
        "
      >

        {/* ===================================================
            CABECERA
        =================================================== */}

        <div
          className="
            flex
            flex-col
            gap-5

            xl:flex-row
            xl:items-start
            xl:justify-between
          "
        >

          {/* VENDEDOR */}

          <div
            className="
              flex
              min-w-0
              items-center
              gap-3.5
            "
          >

            {seller?.avatar ? (

              <img
                src={
                  seller.avatar
                }
                alt={
                  seller?.name ||
                  'Vendedor'
                }
                className="
                  h-12
                  w-12

                  rounded-[14px]
                  object-cover

                  ring-1
                  ring-cyan-300/20
                "
              />

            ) : (

              <div
                className="
                  flex
                  h-12
                  w-12

                  shrink-0

                  items-center
                  justify-center

                  rounded-[14px]

                  border
                  border-cyan-300/20

                  bg-cyan-300/[0.07]

                  text-sm
                  font-bold
                  text-cyan-200
                "
              >
                {initials(
                  seller?.name
                ) || (
                  <UserRound
                    className="
                      h-5
                      w-5
                    "
                  />
                )}
              </div>

            )}


            <div className="min-w-0">

              <div
                className="
                  flex
                  flex-wrap
                  items-center
                  gap-2
                "
              >

                <p
                  className="
                    text-[8px]
                    font-bold
                    uppercase
                    tracking-[0.18em]
                    text-cyan-300
                  "
                >
                  Tarjeta comercial TCC
                </p>


                <span
                  className="
                    inline-flex
                    items-center
                    gap-1

                    rounded-full

                    border
                    border-fuchsia-300/15

                    bg-fuchsia-400/[0.06]

                    px-2
                    py-0.5

                    text-[7px]
                    font-bold
                    uppercase
                    tracking-[0.12em]

                    text-fuchsia-200
                  "
                >

                  <Sparkles
                    className="
                      h-2.5
                      w-2.5
                    "
                  />

                  Ciclo {cycle}

                </span>

              </div>


              <h2
                className="
                  mt-1

                  truncate

                  text-[20px]
                  font-black
                  tracking-[-0.035em]

                  text-white

                  sm:text-[22px]
                "
              >
                {seller?.name ||
                  'Vendedor Tech Code Craft'}
              </h2>


              <p
                className="
                  mt-0.5

                  text-[9px]
                  text-slate-500
                "
              >
                {completedInCycle}/10 clientes confirmados
              </p>

            </div>

          </div>


          {/* RESUMEN CICLO */}

          <div
            className="
              flex
              flex-wrap
              gap-2
            "
          >

            <div
              className="
                rounded-[14px]

                border
                border-white/[0.08]

                bg-white/[0.035]

                px-4
                py-3
              "
            >

              <p
                className="
                  text-[7px]
                  font-bold
                  uppercase
                  tracking-[0.13em]
                  text-slate-600
                "
              >
                Siguiente premio
              </p>

              <p
                className="
                  mt-1

                  text-[12px]
                  font-bold
                  text-white
                "
              >
                {nextReward}
              </p>

            </div>


            <div
              className="
                rounded-[14px]

                border
                border-cyan-300/15

                bg-cyan-300/[0.05]

                px-4
                py-3
              "
            >

              <p
                className="
                  text-[7px]
                  font-bold
                  uppercase
                  tracking-[0.13em]
                  text-cyan-300
                "
              >
                Progreso del ciclo
              </p>

              <p
                className="
                  mt-1

                  text-[12px]
                  font-black
                  text-white
                "
              >
                {Math.round(
                  (
                    completedInCycle /
                    10
                  ) * 100
                )}
                %
              </p>

            </div>

          </div>

        </div>


        {/* ===================================================
            BRAND STRIP
        =================================================== */}

        <div
          className="
            mt-5

            flex
            flex-col
            gap-3

            border-y
            border-white/[0.06]

            py-4

            lg:flex-row
            lg:items-center
            lg:justify-between
          "
        >

          <div
            className="
              flex
              items-center
              gap-3
            "
          >

            <img
              src={tccLogo}
              alt="Tech Code Craft"
              className="
                h-8
                w-8

                object-contain

                drop-shadow-[0_0_10px_rgba(34,211,238,.35)]
              "
            />


            <div>

              <p
                className="
                  text-[13px]
                  font-black
                  tracking-[0.16em]
                  text-white
                "
              >
                TECH CODE CRAFT
              </p>


              <p
                className="
                  mt-0.5

                  text-[7px]
                  uppercase
                  tracking-[0.18em]

                  text-cyan-300/70
                "
              >
                Clientes que confían · Historias que crecen
              </p>

            </div>

          </div>


          <div
            className="
              flex
              items-center
              gap-2

              text-[8px]
              uppercase
              tracking-[0.14em]

              text-slate-600
            "
          >

            <Zap
              className="
                h-3.5
                w-3.5
                text-cyan-300
              "
            />

            Sellos inteligentes de fidelización

          </div>

        </div>


        {/* ===================================================
            SELLOS
        =================================================== */}

        <div
          className="
            mt-6

            rounded-[22px]

            border
            border-white/[0.07]

            bg-black/[0.10]

            p-4

            sm:p-5
          "
        >

          <div
            className="
              grid
              grid-cols-2

              gap-x-4
              gap-y-6

              sm:grid-cols-5

              lg:gap-x-5
            "
          >

            {Array.from(
              {
                length: 10,
              },
              (
                _,
                index
              ) => {

                const position =
                  index + 1;


                const filled =
                  position <=
                  completedInCycle;


                const milestone =
                  milestoneCopy[
                    position
                  ];


                const tone =
                  milestoneTone[
                    position
                  ];


                return (

                  <div
                    key={position}
                    className="
                      text-center
                    "
                  >

                    <div
                      className="
                        relative

                        mx-auto

                        w-full
                        max-w-[104px]
                      "
                    >

                      {/* NÚMERO */}

                      <span
                        className="
                          absolute
                          -left-1
                          -top-1
                          z-20

                          flex
                          h-6
                          min-w-6

                          items-center
                          justify-center

                          rounded-full

                          border
                          border-white/[0.09]

                          bg-[#0a1322]

                          px-1.5

                          text-[8px]
                          font-black

                          text-slate-300
                        "
                      >
                        {position}
                      </span>


                      {/* CORONA DE HITO */}

                      {milestone && (

                        <motion.div
                          animate={{
                            y: [
                              0,
                              -3,
                              0,
                            ],

                            rotate: [
                              0,

                              position === 7
                                ? -4
                                : 4,

                              0,
                            ],
                          }}
                          transition={{
                            duration: 2.4,
                            repeat: Infinity,
                            ease:
                              'easeInOut',
                          }}
                          className={`
                            absolute
                            -top-4
                            left-1/2
                            z-20

                            -translate-x-1/2

                            ${
                              tone?.crown ||
                              'text-amber-300'
                            }
                          `}
                        >

                          <Crown
                            className="
                              h-4
                              w-4
                              fill-current/15
                            "
                          />

                        </motion.div>

                      )}


                      {/* CÍRCULO PRINCIPAL */}

                      <motion.div
                        initial={{
                          scale: 0.86,
                          opacity: 0,
                        }}
                        animate={{
                          scale: 1,
                          opacity: 1,
                        }}
                        transition={{
                          delay:
                            index *
                            0.045,

                          type:
                            'spring',

                          stiffness:
                            170,

                          damping:
                            16,
                        }}
                        whileHover={{
                          scale: 1.06,

                          rotate:
                            filled
                              ? 1.5
                              : 0,
                        }}
                        className={`
                          group
                          relative

                          mx-auto

                          aspect-square
                          w-full

                          overflow-hidden

                          rounded-full

                          border

                          bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,.07),rgba(255,255,255,.015)_58%,rgba(0,0,0,.06)_100%)]

                          ${
                            filled
                              ? milestone
                                ? tone?.ring
                                : `
                                    border-cyan-300/45
                                    shadow-[0_0_30px_rgba(34,211,238,.16)]
                                  `
                              : milestone
                                ? 'border-amber-300/16'
                                : 'border-white/[0.10]'
                          }
                        `}
                      >

                        {/* GLOW INTERIOR */}

                        <motion.div
                          className={`
                            absolute
                            inset-[9%]

                            rounded-full

                            blur-xl

                            ${
                              filled
                                ? milestone
                                  ? tone?.glow
                                  : 'bg-cyan-300/14'
                                : 'bg-transparent'
                            }
                          `}
                          animate={
                            filled
                              ? {
                                  opacity: [
                                    0.35,
                                    0.7,
                                    0.35,
                                  ],

                                  scale: [
                                    0.92,
                                    1.04,
                                    0.92,
                                  ],
                                }
                              : {}
                          }
                          transition={{
                            duration:
                              milestone
                                ? 2.1
                                : 2.8,

                            repeat:
                              filled
                                ? Infinity
                                : 0,

                            ease:
                              'easeInOut',
                          }}
                        />


                        {/* ARO INTERIOR FIJO
                            SIN PUNTO GIRATORIO */}

                        <div
                          className="
                            absolute
                            inset-[8%]

                            rounded-full

                            border
                            border-cyan-300/10
                          "
                        />


                        {/* LOGO TCC */}

                        <div
                          className="
                            absolute
                            inset-0

                            flex
                            items-center
                            justify-center
                          "
                        >

                          <motion.img
                            src={
                              tccLogo
                            }
                            alt={`Sello ${position}`}
                            className={`
                              relative
                              z-10

                              h-[46%]
                              w-[46%]

                              object-contain

                              transition-all
                              duration-300

                              ${
                                filled
                                  ? `
                                      opacity-100
                                      drop-shadow-[0_0_14px_rgba(34,211,238,.65)]
                                    `
                                  : `
                                      opacity-25
                                      grayscale
                                    `
                              }
                            `}
                            animate={
                              filled
                                ? {
                                    filter: [
                                      'drop-shadow(0 0 7px rgba(34,211,238,.38))',
                                      'drop-shadow(0 0 15px rgba(34,211,238,.72))',
                                      'drop-shadow(0 0 7px rgba(34,211,238,.38))',
                                    ],
                                  }
                                : {}
                            }
                            transition={{
                              duration:
                                2.6,

                              repeat:
                                filled
                                  ? Infinity
                                  : 0,

                              ease:
                                'easeInOut',
                            }}
                          />

                        </div>


                        {/* OSCURECER SELLO VACÍO */}

                        {!filled && (

                          <div
                            className="
                              absolute
                              inset-0

                              bg-[#07111f]/24
                            "
                          />

                        )}


                        {/* CHECK CONFIRMADO */}

                        {filled && (

                          <motion.span
                            initial={{
                              opacity: 0,
                              scale: 0.4,
                            }}
                            animate={{
                              opacity: 1,
                              scale: 1,
                            }}
                            className="
                              absolute
                              right-[10%]
                              top-[10%]
                              z-20

                              flex
                              h-5
                              w-5

                              items-center
                              justify-center

                              rounded-full

                              border
                              border-emerald-300/30

                              bg-emerald-400/15

                              text-emerald-200
                            "
                          >

                            <BadgeCheck
                              className="
                                h-3
                                w-3
                              "
                            />

                          </motion.span>

                        )}

                      </motion.div>


                      {/* TEXTO INFERIOR */}

                      {milestone ? (

                        <motion.span
                          animate={
                            filled
                              ? {
                                  boxShadow: [
                                    '0 0 0 rgba(0,0,0,0)',

                                    position ===
                                    7
                                      ? '0 0 18px rgba(217,70,239,.28)'
                                      : '0 0 18px rgba(251,191,36,.26)',

                                    '0 0 0 rgba(0,0,0,0)',
                                  ],
                                }
                              : {}
                          }
                          transition={{
                            duration: 2.2,

                            repeat:
                              filled
                                ? Infinity
                                : 0,
                          }}
                          className={`
                            mt-2

                            inline-flex

                            rounded-full

                            border

                            px-2.5
                            py-1

                            text-[8px]
                            font-black

                            ${tone?.badge}
                          `}
                        >
                          {milestone}
                        </motion.span>

                      ) : (

                        <span
                          className="
                            mt-2

                            inline-flex

                            rounded-full

                            border
                            border-white/[0.06]

                            bg-white/[0.025]

                            px-2
                            py-1

                            text-[7px]
                            font-bold
                            uppercase
                            tracking-[0.11em]

                            text-slate-600
                          "
                        >
                          {filled
                            ? 'Confirmado'
                            : 'Pendiente'}
                        </span>

                      )}

                    </div>

                  </div>

                );
              }
            )}

          </div>

        </div>


        {/* ===================================================
            HITOS DEL CICLO
        =================================================== */}

        <div
          className="
            mt-5

            grid
            gap-2

            sm:grid-cols-3
          "
        >

          <Milestone
            position="3"
            percent="5%"
            tone="amber"
          />

          <Milestone
            position="7"
            percent="8%"
            tone="fuchsia"
          />

          <Milestone
            position="10"
            percent="10%"
            tone="amber"
          />

        </div>


        {/* ===================================================
            FOOTER
        =================================================== */}

        <div
          className="
            mt-5

            flex
            flex-col
            gap-3

            border-t
            border-white/[0.06]

            pt-5

            lg:flex-row
            lg:items-center
            lg:justify-between
          "
        >

          <div
            className="
              flex
              items-center
              gap-2
            "
          >

            <Trophy
              className="
                h-4
                w-4
                text-amber-300
              "
            />

            <p
              className="
                text-[8px]
                leading-4
                text-slate-500
              "
            >
              Cada sello representa un cliente/proyecto confirmado por administración.
            </p>

          </div>


          {/* BOTÓN SOLO ADMIN / SUBADMIN */}

          {canSeal && (

            <motion.button
              type="button"
              onClick={
                onSeal
              }
              disabled={
                completedInCycle >=
                10
              }
              whileHover={{
                y: -1,
                scale: 1.01,
              }}
              whileTap={{
                scale: 0.985,
              }}
              className="
                group
                relative

                inline-flex
                h-11

                items-center
                justify-center
                gap-2

                overflow-hidden

                rounded-[12px]

                border
                border-cyan-300/25

                bg-gradient-to-r
                from-blue-600
                via-cyan-500
                to-blue-600

                px-5

                text-[10px]
                font-black
                text-white

                shadow-[0_12px_30px_rgba(37,99,235,.22)]

                transition

                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >

              {/* BRILLO DEL BOTÓN */}

              <motion.span
                className="
                  absolute
                  inset-y-0
                  -left-20

                  w-16

                  rotate-12

                  bg-white/20

                  blur-md
                "
                animate={{
                  x: [
                    0,
                    360,
                  ],
                }}
                transition={{
                  duration:
                    2.8,

                  repeat:
                    Infinity,

                  repeatDelay:
                    1.4,

                  ease:
                    'easeInOut',
                }}
              />


              <BadgeCheck
                className="
                  relative
                  z-10

                  h-4
                  w-4
                "
              />


              <span
                className="
                  relative
                  z-10
                "
              >
                Sellar cliente confirmado
              </span>

            </motion.button>

          )}

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   TARJETA DE HITO
========================================================= */

function Milestone({
  position,
  percent,
  tone = 'amber',
}) {

  const isFuchsia =
    tone ===
    'fuchsia';


  return (
    <motion.div
      whileHover={{
        y: -2,
      }}
      className={`
        relative
        overflow-hidden

        rounded-[14px]

        border

        px-4
        py-3

        ${
          isFuchsia
            ? `
                border-fuchsia-300/15
                bg-fuchsia-400/[0.05]
              `
            : `
                border-amber-300/15
                bg-amber-300/[0.045]
              `
        }
      `}
    >

      {/* LUZ */}

      <div
        className={`
          pointer-events-none

          absolute
          right-[-18px]
          top-[-18px]

          h-16
          w-16

          rounded-full

          blur-2xl

          ${
            isFuchsia
              ? 'bg-fuchsia-400/15'
              : 'bg-amber-300/15'
          }
        `}
      />


      <p
        className="
          relative

          text-[7px]
          font-bold
          uppercase
          tracking-[0.14em]

          text-slate-600
        "
      >
        Cliente {position}
      </p>


      <div
        className="
          relative

          mt-1

          flex
          items-end
          justify-between
          gap-2
        "
      >

        <p
          className={`
            text-[18px]
            font-black

            ${
              isFuchsia
                ? 'text-fuchsia-200'
                : 'text-amber-200'
            }
          `}
        >
          {percent}
        </p>


        <Crown
          className={`
            h-4
            w-4

            ${
              isFuchsia
                ? 'text-fuchsia-300'
                : 'text-amber-300'
            }
          `}
        />

      </div>


      <p
        className="
          relative

          mt-0.5

          text-[7px]
          text-slate-600
        "
      >
        Comisión especial en ese proyecto
      </p>

    </motion.div>
  );
}