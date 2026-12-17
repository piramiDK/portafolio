import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  AlertCircle,
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Eye,
  ListChecks,
  LoaderCircle,
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';

import { tccworkApi } from '../services/tccworkApi';
import { useTccWorkAuth } from '../context/TccWorkAuthContext';
import TecaMotivationalMessage from '../components/TecaMotivationalMessage';
import SiteAnalyticsCard from '../components/SiteAnalyticsCard';


/* =========================================================
   HELPERS
========================================================= */

const money = (value) =>
  new Intl.NumberFormat(
    'en-US',
    {
      style: 'currency',
      currency: 'USD',
    }
  ).format(
    Number(value || 0)
  );


function getStatusLabel(value) {
  const labels = {
    pending: 'Pendiente',
    in_progress: 'En progreso',
    review: 'En revisión',
    completed: 'Completada',
    blocked: 'Bloqueada',
  };

  return labels[value] || value;
}


function getProjectStatusLabel(value) {
  const labels = {
    pending: 'Pendiente',
    planning: 'Planificación',
    active: 'Activo',
    in_progress: 'En progreso',
    paused: 'Pausado',
    completed: 'Completado',
    cancelled: 'Cancelado',
  };

  return labels[value] || value;
}


function getFunctionLabel(value) {
  const labels = {
    planner: 'Planificación',
    designer: 'Diseño UI/UX',
    frontend: 'Front-End',
    backend: 'Backend',
    support: 'Soporte / DevOps',
    marketing: 'Marketing',
    subadmin: 'Subadministración',
  };

  return labels[value] || value;
}


function formatDate(value) {
  if (!value) {
    return 'Sin fecha';
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return 'Sin fecha';
  }

  return new Intl.DateTimeFormat(
    'es-VE',
    {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }
  ).format(date);
}


function formatShortDate(value) {
  if (!value) {
    return {
      day: '--',
      month: '---',
    };
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return {
      day: '--',
      month: '---',
    };
  }

  return {
    day: new Intl.DateTimeFormat(
      'es-VE',
      {
        day: '2-digit',
      }
    ).format(date),

    month: new Intl.DateTimeFormat(
      'es-VE',
      {
        month: 'short',
      }
    )
      .format(date)
      .replace('.', '')
      .toUpperCase(),
  };
}


function isOverdue(
  value,
  status
) {
  if (
    !value ||
    status === 'completed'
  ) {
    return false;
  }

  return (
    new Date(value) <
    new Date()
  );
}


/* =========================================================
   DASHBOARD
========================================================= */

export default function TccWorkDashboard() {
  const navigate =
    useNavigate();

  const { user } =
    useTccWorkAuth();

  const [
    data,
    setData,
  ] =
    useState(null);

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    error,
    setError,
  ] =
    useState('');


  /* =======================================================
     CARGA
  ======================================================= */

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);
      setError('');

      try {
        const response =
          await tccworkApi.dashboard();

        setData(response);
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            'No se pudo cargar el dashboard.'
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);


  /* =======================================================
     DATOS
  ======================================================= */

  const stats =
    data?.stats || {};

  const projects =
    data?.projects || [];

  const upcomingTasks =
    data?.upcoming_tasks || [];

  const isProgrammer =
    user?.role === 'programmer';

  const totalTasks =
    Number(
      stats.total_tasks || 0
    );

  const completedTasks =
    Number(
      stats.completed_tasks || 0
    );


  const taskCompletion =
    useMemo(() => {
      if (totalTasks <= 0) {
        return 0;
      }

      return Math.round(
        (
          completedTasks /
          totalTasks
        ) * 100
      );
    }, [
      totalTasks,
      completedTasks,
    ]);


  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <div
        className="
          flex
          min-h-[420px]
          items-center
          justify-center
        "
      >
        <div className="text-center">

          <div
            className="
              mx-auto
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-[14px]
              border
              border-blue-400/20
              bg-[#121e2e]
              shadow-[0_18px_45px_rgba(0,0,0,.28)]
            "
          >
            <LoaderCircle
              className="
                h-5
                w-5
                animate-spin
                text-blue-400
              "
            />
          </div>

          <p
            className="
              mt-4
              text-[12px]
              font-medium
              text-slate-400
            "
          >
            Cargando dashboard...
          </p>

        </div>
      </div>
    );
  }


  /* =======================================================
     UI
  ======================================================= */

  return (
    <div
      className="
        w-full
        text-slate-100
      "
    >

      {/* =====================================================
          CABECERA
      ===================================================== */}

   <div
  className="
    grid
    gap-5

    lg:grid-cols-[220px_minmax(0,1fr)_auto]
    lg:items-center

    xl:grid-cols-[240px_minmax(0,1fr)_115px]
  "
>
  {/* Encabezado */}
  <div>
    <h1
      className="
        text-[30px]
        font-bold
        tracking-[-0.045em]
        text-white

        sm:text-[33px]
      "
    >
      Dashboard
    </h1>

    <p
      className="
        mt-1.5
        text-[13px]
        leading-5
        text-slate-400
      "
    >
      {isProgrammer
        ? 'Consulta tu trabajo actual, proyectos y próximas entregas.'
        : 'Consulta el estado actual de los proyectos y actividades del equipo.'}
    </p>
  </div>

  {/* Mensaje motivacional */}
  <div className="min-w-0 [&>section]:mb-0">
    <TecaMotivationalMessage />
  </div>

  {/* Acceso al calendario */}
  <button
    type="button"
    onClick={() => navigate('/tccwork/calendario')}
    className="
      inline-flex
      h-10
      w-fit
      items-center
      justify-center
      gap-2
      rounded-[10px]
      border
      border-white/[0.09]
      bg-[#121e2e]
      px-4
      text-[11px]
      font-semibold
      text-slate-200
      shadow-[0_8px_22px_rgba(0,0,0,.18)]
      transition-all
      duration-200

      hover:-translate-y-[1px]
      hover:border-blue-400/30
      hover:bg-[#17263a]
      hover:text-white

      lg:justify-self-end
    "
  >
    <CalendarDays
      strokeWidth={1.8}
      className="h-4 w-4 text-blue-400"
    />

    Calendario
  </button>
</div>


      {/* =====================================================
          ERROR
      ===================================================== */}

      {error && (
        <div
          className="
            mt-5
            flex
            items-start
            gap-3
            rounded-[14px]
            border
            border-red-400/20
            bg-red-500/10
            px-4
            py-3
          "
        >
          <AlertCircle
            className="
              mt-0.5
              h-4
              w-4
              shrink-0
              text-red-400
            "
          />

          <p
            className="
              text-[12px]
              font-medium
              text-red-300
            "
          >
            {error}
          </p>
        </div>
      )}


      {/* =====================================================
          RESUMEN
      ===================================================== */}

      <section
        className="
          mt-6
          overflow-hidden
          rounded-[18px]
          border
          border-white/[0.08]
          bg-[#111b2a]

          shadow-[0_20px_50px_rgba(0,0,0,.20)]
        "
      >

        <div
          className="
            grid
            sm:grid-cols-2
            xl:grid-cols-4
          "
        >

          <SummaryItem
            icon={BriefcaseBusiness}
            label="Proyectos activos"
            value={
              stats.active_projects || 0
            }
            description="Actualmente en ejecución"
            accent="blue"
            onClick={() =>
              navigate(
                '/tccwork/proyectos'
              )
            }
          />

          <SummaryItem
            icon={ListChecks}
            label="Mis actividades"
            value={
              stats.total_tasks || 0
            }
            description="Trabajo asignado"
            accent="cyan"
            onClick={() => {
              if (!user?.id) {
                return;
              }

              navigate(
                `/tccwork/equipo/${user.id}`
              );
            }}
          />

          <SummaryItem
            icon={AlertCircle}
            label="Vencidas"
            value={
              stats.overdue_tasks || 0
            }
            description={
              Number(
                stats.overdue_tasks || 0
              ) > 0
                ? 'Requieren atención'
                : 'No hay retrasos'
            }
            accent={
              Number(
                stats.overdue_tasks || 0
              ) > 0
                ? 'red'
                : 'slate'
            }
            onClick={() =>
              navigate(
                '/tccwork/calendario'
              )
            }
          />

          <SummaryItem
            icon={CircleDollarSign}
            label={
              isProgrammer
                ? 'Pago pendiente'
                : 'Pendiente al equipo'
            }
            value={money(
              stats.team_pending
            )}
            description="Balance pendiente"
            accent="emerald"
            onClick={() =>
              navigate(
                '/tccwork/finanzas'
              )
            }
          />

        </div>

      </section>


      {/* =====================================================
          ESTADO DEL TRABAJO
      ===================================================== */}

      <section
        className="
          mt-6
          overflow-hidden
          rounded-[18px]
          border
          border-white/[0.08]
          bg-[#111b2a]

          shadow-[0_20px_50px_rgba(0,0,0,.20)]
        "
      >

        <div
          className="
            grid
            lg:grid-cols-[1fr_330px]
          "
        >

          {/* ===================================================
              ESTADOS
          =================================================== */}

          <div
            className="
              border-b
              border-white/[0.07]

              lg:border-b-0
              lg:border-r
            "
          >

            {/* HEADER */}
            <div
              className="
                border-b
                border-white/[0.07]
                bg-[#121e2e]
                px-5
                py-4

                sm:px-6
              "
            >

              <h2
                className="
                  text-[15px]
                  font-bold
                  tracking-[-0.02em]
                  text-white
                "
              >
                Estado del trabajo
              </h2>

              <p
                className="
                  mt-1
                  text-[10px]
                  font-medium
                  text-slate-500
                "
              >
                Distribución de las actividades actuales.
              </p>

            </div>


            {/* GRID */}
            <div
              className="
                grid
                gap-4
                bg-[#0b1320]
                p-5

                sm:grid-cols-2
                xl:grid-cols-3
              "
            >

              <WorkStatus
                icon={Clock3}
                label="Pendientes"
                value={
                  stats.pending_tasks || 0
                }
                accent="slate"
              />

              <WorkStatus
                icon={BriefcaseBusiness}
                label="En progreso"
                value={
                  stats.in_progress_tasks || 0
                }
                accent="blue"
              />

              <WorkStatus
                icon={Eye}
                label="En revisión"
                value={
                  stats.review_tasks || 0
                }
                accent="violet"
              />

              <WorkStatus
                icon={AlertCircle}
                label="Bloqueadas"
                value={
                  stats.blocked_tasks || 0
                }
                accent="orange"
              />

              <WorkStatus
                icon={AlertCircle}
                label="Vencidas"
                value={
                  stats.overdue_tasks || 0
                }
                accent={
                  Number(
                    stats.overdue_tasks || 0
                  ) > 0
                    ? 'red'
                    : 'slate'
                }
              />

              <WorkStatus
                icon={CheckCircle2}
                label="Completadas"
                value={
                  stats.completed_tasks || 0
                }
                accent="emerald"
              />

            </div>

          </div>
          


          {/* ===================================================
              PROGRESO
          =================================================== */}

          <div
            className="
              relative
              overflow-hidden
              bg-[#102038]
              p-6
            "
          >

            {/* GLOW */}
            <div
              className="
                pointer-events-none
                absolute
                -right-20
                -top-20
                h-56
                w-56
                rounded-full
                bg-blue-500/15
                blur-[80px]
              "
            />

            <div
              className="
                pointer-events-none
                absolute
                -bottom-20
                -left-20
                h-48
                w-48
                rounded-full
                bg-cyan-500/10
                blur-[80px]
              "
            />


            <div className="relative z-10">

              <div
                className="
                  flex
                  items-end
                  justify-between
                  gap-4
                "
              >

                <div>

                  <p
                    className="
                      text-[11px]
                      font-bold
                      text-slate-200
                    "
                  >
                    Progreso personal
                  </p>

                  <p
                    className="
                      mt-1
                      text-[9px]
                      text-slate-500
                    "
                  >
                    Actividades completadas
                  </p>

                </div>


                <span
                  className="
                    text-[32px]
                    font-bold
                    leading-none
                    tracking-[-0.05em]
                    text-white
                  "
                >
                  {taskCompletion}%
                </span>

              </div>


              {/* BARRA */}
              <div
                className="
                  mt-6
                  h-2
                  overflow-hidden
                  rounded-full
                  bg-white/[0.08]
                "
              >
                <div
                  className="
                    h-full
                    rounded-full
                    bg-gradient-to-r
                    from-blue-600
                    via-blue-400
                    to-cyan-300

                    shadow-[0_0_12px_rgba(59,130,246,.35)]

                    transition-all
                    duration-700
                  "
                  style={{
                    width: `${Math.min(
                      taskCompletion,
                      100
                    )}%`,
                  }}
                />
              </div>


              {/* COMPLETADAS */}
              <div
                className="
                  mt-5
                  rounded-[12px]
                  border
                  border-blue-400/15
                  bg-blue-500/[0.08]
                  px-4
                  py-3.5
                "
              >

                <p
                  className="
                    text-[10px]
                    font-semibold
                    text-blue-300
                  "
                >
                  {completedTasks}{' '}
                  de{' '}
                  {totalTasks}{' '}
                  actividades completadas
                </p>

              </div>


              <div
                className="
                  mt-4
                  grid
                  grid-cols-2
                  gap-3
                "
              >

                <ProgressMiniStat
                  label="Activas"
                  value={
                    Number(
                      stats.pending_tasks || 0
                    ) +
                    Number(
                      stats.in_progress_tasks || 0
                    )
                  }
                />

                <ProgressMiniStat
                  label="Completadas"
                  value={
                    stats.completed_tasks || 0
                  }
                />

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          ANALÍTICAS DEL SITIO WEB
      ===================================================== */}

      <div className="mt-6">
        <SiteAnalyticsCard />
      </div>


      {/* =====================================================
          PRÓXIMAS ENTREGAS
      ===================================================== */}

      <section
        className="
          mt-6
          overflow-hidden
          rounded-[18px]
          border
          border-white/[0.08]
          bg-[#111b2a]

          shadow-[0_20px_50px_rgba(0,0,0,.20)]
        "
      >

        <SectionHeader
          title="Próximas entregas"
          subtitle="Actividades con fechas próximas"
          action="Ver calendario"
          onAction={() =>
            navigate(
              '/tccwork/calendario'
            )
          }
        />


        {upcomingTasks.length === 0 ? (

          <EmptyState
            icon={CalendarDays}
            title="Sin entregas próximas"
            text="No tienes actividades con fecha límite cercana."
          />

        ) : (

          <div
            className="
              divide-y
              divide-white/[0.07]
            "
          >

            {upcomingTasks.map(
              (task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  navigate={navigate}
                />
              )
            )}

          </div>

        )}

      </section>


      {/* =====================================================
          PROYECTOS RECIENTES
      ===================================================== */}

      <section
        className="
          mt-6
          overflow-hidden
          rounded-[18px]
          border
          border-white/[0.08]
          bg-[#111b2a]

          shadow-[0_20px_50px_rgba(0,0,0,.20)]
        "
      >

        <SectionHeader
          title="Proyectos recientes"
          subtitle="Seguimiento de tus proyectos"
          action="Ver todos"
          onAction={() =>
            navigate(
              '/tccwork/proyectos'
            )
          }
        />


        {projects.length === 0 ? (

          <EmptyState
            icon={BriefcaseBusiness}
            title="Sin proyectos"
            text="Todavía no hay proyectos disponibles."
          />

        ) : (

          <div
            className="
              divide-y
              divide-white/[0.07]
            "
          >

            {projects.map(
              (project) => (
                <ProjectRow
                  key={project.id}
                  project={project}
                  navigate={navigate}
                />
              )
            )}

          </div>

        )}

      </section>

    </div>
  );
}


/* =========================================================
   SUMMARY ITEM
========================================================= */

function SummaryItem({
  icon: Icon,
  label,
  value,
  description,
  accent = 'slate',
  onClick,
}) {
  const accents = {
    blue: {
      icon:
        'border-blue-400/20 bg-blue-500/10 text-blue-400',

      strip:
        'bg-blue-500',

      dot:
        'bg-blue-400',

      hover:
        'hover:bg-blue-500/[0.06]',
    },

    cyan: {
      icon:
        'border-cyan-400/20 bg-cyan-400/10 text-cyan-300',

      strip:
        'bg-cyan-400',

      dot:
        'bg-cyan-400',

      hover:
        'hover:bg-cyan-400/[0.05]',
    },

    red: {
      icon:
        'border-red-400/20 bg-red-500/10 text-red-400',

      strip:
        'bg-red-500',

      dot:
        'bg-red-400',

      hover:
        'hover:bg-red-500/[0.05]',
    },

    emerald: {
      icon:
        'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',

      strip:
        'bg-emerald-400',

      dot:
        'bg-emerald-400',

      hover:
        'hover:bg-emerald-400/[0.05]',
    },

    slate: {
      icon:
        'border-slate-500/20 bg-slate-500/10 text-slate-400',

      strip:
        'bg-slate-500',

      dot:
        'bg-slate-500',

      hover:
        'hover:bg-white/[0.025]',
    },
  };


  const current =
    accents[accent] ||
    accents.slate;


  const Wrapper =
    onClick
      ? 'button'
      : 'div';


  return (
    <Wrapper
      {...(
        onClick
          ? {
              type: 'button',
              onClick,
            }
          : {}
      )}
      className={`
        group
        relative
        flex
        min-h-[132px]
        w-full
        items-center
        gap-4
        overflow-hidden
        border-b
        border-white/[0.07]
        bg-[#111b2a]
        px-5
        py-5
        text-left

        transition-all
        duration-200

        sm:px-6
        sm:[&:nth-child(odd)]:border-r

        xl:border-b-0
        xl:border-r
        xl:last:border-r-0

        ${current.hover}

        ${
          onClick
            ? `
                cursor-pointer
                hover:z-10
              `
            : ''
        }
      `}
    >

      {/* ACENTO */}
      <span
        className={`
          absolute
          bottom-0
          left-0
          top-0
          w-[3px]

          ${current.strip}
        `}
      />


      {/* ICON */}
      <div
        className={`
          flex
          h-11
          w-11
          shrink-0
          items-center
          justify-center
          rounded-[11px]
          border

          ${current.icon}
        `}
      >
        <Icon
          strokeWidth={1.9}
          className="
            h-[18px]
            w-[18px]
          "
        />
      </div>


      <div
        className="
          min-w-0
          flex-1
        "
      >

        <div
          className="
            flex
            items-center
            gap-2
          "
        >

          <span
            className={`
              h-1.5
              w-1.5
              shrink-0
              rounded-full

              ${current.dot}
            `}
          />


          <p
            className="
              truncate
              text-[10px]
              font-semibold
              text-slate-400
            "
          >
            {label}
          </p>

        </div>


        <p
          className="
            mt-1.5
            truncate
            text-[25px]
            font-bold
            leading-none
            tracking-[-0.04em]
            text-white
          "
        >
          {value}
        </p>


        <p
          className="
            mt-1.5
            truncate
            text-[9px]
            font-medium
            text-slate-500
          "
        >
          {description}
        </p>

      </div>


      {onClick && (
        <div
          className="
            flex
            h-8
            w-8
            shrink-0
            items-center
            justify-center
            rounded-[8px]
            text-slate-600

            transition-all

            group-hover:bg-white/[0.06]
            group-hover:text-blue-400
          "
        >
          <ArrowRight
            strokeWidth={1.8}
            className="
              h-4
              w-4
              transition-transform

              group-hover:translate-x-0.5
            "
          />
        </div>
      )}

    </Wrapper>
  );
}


/* =========================================================
   WORK STATUS
========================================================= */

function WorkStatus({
  icon: Icon,
  label,
  value,
  accent = 'slate',
}) {
  const accents = {
    slate: {
      icon:
        'border-slate-500/20 bg-slate-500/10 text-slate-400',

      dot:
        'bg-slate-500',
    },

    blue: {
      icon:
        'border-blue-400/20 bg-blue-500/10 text-blue-400',

      dot:
        'bg-blue-400',
    },

    violet: {
      icon:
        'border-violet-400/20 bg-violet-500/10 text-violet-400',

      dot:
        'bg-violet-400',
    },

    orange: {
      icon:
        'border-orange-400/20 bg-orange-500/10 text-orange-400',

      dot:
        'bg-orange-400',
    },

    red: {
      icon:
        'border-red-400/20 bg-red-500/10 text-red-400',

      dot:
        'bg-red-400',
    },

    emerald: {
      icon:
        'border-emerald-400/20 bg-emerald-400/10 text-emerald-400',

      dot:
        'bg-emerald-400',
    },
  };


  const current =
    accents[accent] ||
    accents.slate;


  return (
    <div
      className="
        group
        flex
        min-h-[92px]
        items-center
        gap-3
        rounded-[13px]
        border
        border-white/[0.07]
        bg-[#121c2b]
        px-4
        py-4

        shadow-[0_10px_24px_rgba(0,0,0,.16)]

        transition-all
        duration-200

        hover:-translate-y-[2px]
        hover:border-blue-400/20
        hover:bg-[#152236]
        hover:shadow-[0_16px_30px_rgba(0,0,0,.22)]
      "
    >

      <div
        className={`
          flex
          h-10
          w-10
          shrink-0
          items-center
          justify-center
          rounded-[10px]
          border

          ${current.icon}
        `}
      >
        <Icon
          strokeWidth={1.9}
          className="h-4 w-4"
        />
      </div>


      <div className="min-w-0">

        <p
          className="
            text-[20px]
            font-bold
            leading-none
            tracking-[-0.025em]
            text-white
          "
        >
          {value}
        </p>


        <div
          className="
            mt-1.5
            flex
            items-center
            gap-1.5
          "
        >

          <span
            className={`
              h-1.5
              w-1.5
              shrink-0
              rounded-full

              ${current.dot}
            `}
          />


          <p
            className="
              truncate
              text-[9px]
              font-semibold
              text-slate-400
            "
          >
            {label}
          </p>

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   PROGRESS MINI STAT
========================================================= */

function ProgressMiniStat({
  label,
  value,
}) {
  return (
    <div
      className="
        rounded-[11px]
        border
        border-white/[0.08]
        bg-[#121c2b]
        px-3.5
        py-3

        shadow-[0_8px_20px_rgba(0,0,0,.15)]
      "
    >

      <p
        className="
          text-[19px]
          font-bold
          leading-none
          text-white
        "
      >
        {value}
      </p>

      <p
        className="
          mt-1.5
          text-[9px]
          font-semibold
          text-slate-500
        "
      >
        {label}
      </p>

    </div>
  );
}


/* =========================================================
   SECTION HEADER
========================================================= */

function SectionHeader({
  title,
  subtitle,
  action,
  onAction,
}) {
  return (
    <div
      className="
        flex
        items-center
        justify-between
        gap-4
        border-b
        border-white/[0.07]
        bg-[#121e2e]
        px-5
        py-4

        sm:px-6
      "
    >

      <div>

        <h2
          className="
            text-[14px]
            font-bold
            tracking-[-0.015em]
            text-white
          "
        >
          {title}
        </h2>

        <p
          className="
            mt-1
            text-[9px]
            font-medium
            text-slate-500
          "
        >
          {subtitle}
        </p>

      </div>


      <button
        type="button"
        onClick={onAction}
        className="
          group
          inline-flex
          shrink-0
          items-center
          gap-1.5
          rounded-[8px]
          border
          border-white/[0.08]
          bg-white/[0.04]
          px-2.5
          py-1.5
          text-[9px]
          font-semibold
          text-slate-400

          transition-all

          hover:border-blue-400/20
          hover:bg-blue-500/10
          hover:text-blue-300
        "
      >
        {action}

        <ArrowRight
          strokeWidth={1.8}
          className="
            h-3.5
            w-3.5
            transition-transform

            group-hover:translate-x-0.5
          "
        />
      </button>

    </div>
  );
}


/* =========================================================
   TASK ROW
========================================================= */

function TaskRow({
  task,
  navigate,
}) {
  const project =
    task.project;

  const member =
    task.assigned_user ||
    task.assignedUser;

  const overdue =
    isOverdue(
      task.due_at,
      task.status
    );

  const date =
    formatShortDate(
      task.due_at
    );


  const openProject = () => {
    if (!project?.id) {
      return;
    }

    navigate(
      `/tccwork/proyectos/${project.id}`
    );
  };


  return (
    <article
      role={
        project?.id
          ? 'button'
          : undefined
      }
      tabIndex={
        project?.id
          ? 0
          : undefined
      }
      onClick={openProject}
      onKeyDown={(event) => {
        if (
          project?.id &&
          (
            event.key === 'Enter' ||
            event.key === ' '
          )
        ) {
          event.preventDefault();
          openProject();
        }
      }}
      className={`
        group
        grid
        gap-4
        bg-[#111b2a]
        px-5
        py-4

        transition-all
        duration-200

        sm:grid-cols-[80px_1fr_auto_32px]
        sm:items-center
        sm:px-6

        ${
          project?.id
            ? `
                cursor-pointer
                hover:bg-[#152236]
              `
            : ''
        }
      `}
    >

      {/* FECHA */}
      <div
        className="
          flex
          items-center
          gap-3

          sm:block
        "
      >

        <div
          className={`
            flex
            w-[56px]
            flex-col
            items-center
            justify-center
            rounded-[10px]
            border
            px-2.5
            py-2

            ${
              overdue
                ? `
                    border-red-400/20
                    bg-red-500/10
                  `
                : `
                    border-blue-400/20
                    bg-blue-500/10
                  `
            }
          `}
        >

          <span
            className={`
              text-[15px]
              font-bold
              leading-none

              ${
                overdue
                  ? 'text-red-400'
                  : 'text-blue-300'
              }
            `}
          >
            {date.day}
          </span>

          <span
            className={`
              mt-1
              text-[8px]
              font-bold
              tracking-[0.08em]

              ${
                overdue
                  ? 'text-red-500'
                  : 'text-blue-500'
              }
            `}
          >
            {date.month}
          </span>

        </div>

      </div>


      {/* INFO */}
      <div className="min-w-0">

        <h3
          className="
            truncate
            text-[11px]
            font-bold
            text-slate-100
          "
        >
          {task.title}
        </h3>

        <p
          className="
            mt-1
            truncate
            text-[9px]
            font-medium
            text-slate-400
          "
        >
          {project?.name ||
            'Proyecto'}

          {member?.name
            ? ` · ${member.name}`
            : ''}

          {task.function
            ? ` · ${getFunctionLabel(
                task.function
              )}`
            : ''}
        </p>


        <p
          className="
            mt-1.5
            text-[8px]
            text-slate-500
          "
        >
          {formatDate(
            task.due_at
          )}
        </p>

      </div>


      {/* STATUS */}
      <div>

        <span
          className={`
            inline-flex
            rounded-[7px]
            border
            px-2.5
            py-1
            text-[8px]
            font-bold

            ${
              overdue
                ? `
                    border-red-400/20
                    bg-red-500/10
                    text-red-400
                  `
                : task.status ===
                  'in_progress'
                ? `
                    border-blue-400/20
                    bg-blue-500/10
                    text-blue-300
                  `
                : task.status ===
                  'completed'
                ? `
                    border-emerald-400/20
                    bg-emerald-400/10
                    text-emerald-300
                  `
                : `
                    border-slate-500/20
                    bg-slate-500/10
                    text-slate-400
                  `
            }
          `}
        >
          {overdue
            ? 'Vencida'
            : getStatusLabel(
                task.status
              )}
        </span>

      </div>


      {project?.id && (
        <div
          className="
            hidden
            h-8
            w-8
            items-center
            justify-center
            rounded-[8px]
            border
            border-transparent
            text-slate-600

            transition-all

            group-hover:border-blue-400/20
            group-hover:bg-blue-500/10
            group-hover:text-blue-400

            sm:flex
          "
        >
          <ArrowRight
            strokeWidth={1.8}
            className="
              h-4
              w-4
              transition-transform

              group-hover:translate-x-0.5
            "
          />
        </div>
      )}

    </article>
  );
}


/* =========================================================
   PROJECT ROW
========================================================= */

function ProjectRow({
  project,
  navigate,
}) {
  const progress =
    Math.min(
      Math.max(
        Number(
          project.progress || 0
        ),
        0
      ),
      100
    );


  const openProject = () => {
    navigate(
      `/tccwork/proyectos/${project.id}`
    );
  };


  return (
    <article
      role="button"
      tabIndex={0}
      onClick={openProject}
      onKeyDown={(event) => {
        if (
          event.key === 'Enter' ||
          event.key === ' '
        ) {
          event.preventDefault();
          openProject();
        }
      }}
      className="
        group
        grid
        cursor-pointer
        gap-4
        bg-[#111b2a]
        px-5
        py-4

        transition-all
        duration-200

        hover:bg-[#152236]

        sm:grid-cols-[1.2fr_.65fr_170px_32px]
        sm:items-center
        sm:px-6
      "
    >

      {/* PROYECTO */}
      <div
        className="
          flex
          min-w-0
          items-center
          gap-3
        "
      >

        <div
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-[10px]
            border
            border-blue-400/20
            bg-blue-500/10
            text-blue-400
          "
        >
          <BriefcaseBusiness
            strokeWidth={1.8}
            className="h-4 w-4"
          />
        </div>


        <div className="min-w-0">

          <p
            className="
              truncate
              text-[11px]
              font-bold
              text-slate-100
            "
          >
            {project.name}
          </p>

          <p
            className="
              mt-1
              truncate
              text-[9px]
              font-medium
              text-slate-500
            "
          >
            {project.client_name ||
              'Sin cliente'}
          </p>

        </div>

      </div>


      {/* ESTADO */}
      <div>

        <span
          className="
            inline-flex
            rounded-[7px]
            border
            border-blue-400/20
            bg-blue-500/10
            px-2.5
            py-1
            text-[8px]
            font-bold
            text-blue-300
          "
        >
          {getProjectStatusLabel(
            project.status
          )}
        </span>

      </div>


      {/* PROGRESO */}
      <div>

        <div
          className="
            flex
            items-center
            justify-between
            gap-3
          "
        >
          <span
            className="
              text-[8px]
              font-medium
              text-slate-500
            "
          >
            Progreso del proyecto
          </span>

          <span
            className="
              text-[8px]
              font-bold
              text-slate-300
            "
          >
            {progress}%
          </span>
        </div>


        <div
          className="
            mt-2
            h-1.5
            overflow-hidden
            rounded-full
            bg-white/[0.08]
          "
        >

          <div
            className="
              h-full
              rounded-full
              bg-gradient-to-r
              from-blue-600
              via-blue-400
              to-cyan-300

              transition-all
              duration-500
            "
            style={{
              width:
                `${progress}%`,
            }}
          />

        </div>

      </div>


      <div
        className="
          hidden
          h-8
          w-8
          items-center
          justify-center
          rounded-[8px]
          border
          border-transparent
          text-slate-600

          transition-all

          group-hover:border-blue-400/20
          group-hover:bg-blue-500/10
          group-hover:text-blue-400

          sm:flex
        "
      >
        <ArrowRight
          strokeWidth={1.8}
          className="
            h-4
            w-4
            transition-transform

            group-hover:translate-x-0.5
          "
        />
      </div>

    </article>
  );
}


/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState({
  icon: Icon,
  title,
  text,
}) {
  return (
    <div
      className="
        flex
        min-h-[180px]
        flex-col
        items-center
        justify-center
        bg-[#0b1320]
        px-6
        py-10
        text-center
      "
    >

      <div
        className="
          flex
          h-11
          w-11
          items-center
          justify-center
          rounded-[11px]
          border
          border-blue-400/20
          bg-blue-500/10
          text-blue-400
        "
      >
        <Icon
          strokeWidth={1.8}
          className="
            h-[18px]
            w-[18px]
          "
        />
      </div>


      <h3
        className="
          mt-3
          text-[11px]
          font-bold
          text-slate-200
        "
      >
        {title}
      </h3>


      <p
        className="
          mt-1.5
          max-w-[290px]
          text-[9px]
          leading-5
          text-slate-500
        "
      >
        {text}
      </p>

    </div>
  );
}
