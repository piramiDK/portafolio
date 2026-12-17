import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  AlertTriangle,
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Eye,
  ListChecks,
  LoaderCircle,
  Search,
  UsersRound,
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';

import { tccworkApi } from '../services/tccworkApi';
import { useTccWorkAuth } from '../context/TccWorkAuthContext';


/* =========================================================
   CONFIG
========================================================= */

const PROJECTS_PER_PAGE = 8;
const TEAM_PER_PAGE = 8;
const OVERDUE_PER_PAGE = 8;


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
    planning: 'Planificación',
    active: 'Activo',
    in_progress: 'En progreso',
    paused: 'Pausado',
    review: 'En revisión',
    blocked: 'Bloqueada',
    completed: 'Completado',
    cancelled: 'Cancelado',
  };

  return labels[value] || value;
}


function formatDate(value) {
  if (!value) {
    return 'Sin fecha';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Sin fecha';
  }

  return new Intl.DateTimeFormat(
    'es-VE',
    {
      dateStyle: 'medium',
      timeStyle: 'short',
    }
  ).format(date);
}


function percent(value) {
  return `${Number(value || 0).toFixed(0)}%`;
}


function getStatusTone(status) {
  const tones = {
    planning:
      'border-violet-400/20 bg-violet-500/10 text-violet-300',

    active:
      'border-blue-400/20 bg-blue-500/10 text-blue-300',

    in_progress:
      'border-blue-400/20 bg-blue-500/10 text-blue-300',

    pending:
      'border-slate-400/20 bg-slate-500/10 text-slate-300',

    paused:
      'border-amber-400/20 bg-amber-500/10 text-amber-300',

    review:
      'border-violet-400/20 bg-violet-500/10 text-violet-300',

    blocked:
      'border-red-400/20 bg-red-500/10 text-red-300',

    completed:
      'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',

    cancelled:
      'border-red-400/20 bg-red-500/10 text-red-300',
  };

  return (
    tones[status] ||
    'border-slate-400/20 bg-slate-500/10 text-slate-300'
  );
}


/* =========================================================
   COMPONENT
========================================================= */

export default function TccWorkReports() {
  const navigate = useNavigate();

  const { user } =
    useTccWorkAuth();

  const [data, setData] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [projectSearch, setProjectSearch] =
    useState('');

  const [teamSearch, setTeamSearch] =
    useState('');

  const [overdueSearch, setOverdueSearch] =
    useState('');

  const [projectPage, setProjectPage] =
    useState(1);

  const [teamPage, setTeamPage] =
    useState(1);

  const [overduePage, setOverduePage] =
    useState(1);


  /* =======================================================
     LOAD
  ======================================================= */

  useEffect(() => {
    async function loadReports() {
      setLoading(true);
      setError('');

      try {
        const response =
          await tccworkApi.reports();

        setData(response);
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            'No se pudieron cargar los reportes.'
        );
      } finally {
        setLoading(false);
      }
    }

    loadReports();
  }, []);


  const summary =
    data?.summary || {};

  const projectsByStatus =
    data?.projects_by_status || {};

  const tasksByStatus =
    data?.tasks_by_status || {};

  const financial =
    data?.financial || {};

  const projects =
    data?.projects || [];

  const overdueTasks =
    data?.overdue_tasks || [];

  const teamWorkload =
    data?.team_workload || [];

  const isProgrammer =
    user?.role === 'programmer';


  const taskCompletionRate =
    useMemo(() => {
      const total =
        Number(
          summary.tasks_total || 0
        );

      if (total <= 0) {
        return 0;
      }

      return Math.round(
        (
          Number(
            summary.tasks_completed || 0
          ) /
          total
        ) * 100
      );
    }, [summary]);


  /* =======================================================
     FILTERS
  ======================================================= */

  const filteredProjects =
    useMemo(() => {
      const term =
        projectSearch
          .trim()
          .toLowerCase();

      if (!term) {
        return projects;
      }

      return projects.filter(
        (project) => {
          const text = [
            project.name,
            project.client_name,
            project.status,
            getStatusLabel(
              project.status
            ),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

          return text.includes(term);
        }
      );
    }, [
      projects,
      projectSearch,
    ]);


  const filteredTeam =
    useMemo(() => {
      const term =
        teamSearch
          .trim()
          .toLowerCase();

      if (!term) {
        return teamWorkload;
      }

      return teamWorkload.filter(
        (member) =>
          [
            member.name,
            member.email,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(term)
      );
    }, [
      teamWorkload,
      teamSearch,
    ]);


  const filteredOverdue =
    useMemo(() => {
      const term =
        overdueSearch
          .trim()
          .toLowerCase();

      if (!term) {
        return overdueTasks;
      }

      return overdueTasks.filter(
        (task) => {
          const member =
            task.assigned_user ||
            task.assignedUser;

          const text = [
            task.title,
            task.project?.name,
            member?.name,
            task.status,
            getStatusLabel(
              task.status
            ),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

          return text.includes(term);
        }
      );
    }, [
      overdueTasks,
      overdueSearch,
    ]);


  /* =======================================================
     PAGINATION
  ======================================================= */

  useEffect(() => {
    setProjectPage(1);
  }, [projectSearch]);

  useEffect(() => {
    setTeamPage(1);
  }, [teamSearch]);

  useEffect(() => {
    setOverduePage(1);
  }, [overdueSearch]);


  const projectTotalPages =
    Math.max(
      1,
      Math.ceil(
        filteredProjects.length /
          PROJECTS_PER_PAGE
      )
    );

  const teamTotalPages =
    Math.max(
      1,
      Math.ceil(
        filteredTeam.length /
          TEAM_PER_PAGE
      )
    );

  const overdueTotalPages =
    Math.max(
      1,
      Math.ceil(
        filteredOverdue.length /
          OVERDUE_PER_PAGE
      )
    );


  const paginatedProjects =
    useMemo(() => {
      const start =
        (
          projectPage - 1
        ) *
        PROJECTS_PER_PAGE;

      return filteredProjects.slice(
        start,
        start +
          PROJECTS_PER_PAGE
      );
    }, [
      filteredProjects,
      projectPage,
    ]);


  const paginatedTeam =
    useMemo(() => {
      const start =
        (
          teamPage - 1
        ) *
        TEAM_PER_PAGE;

      return filteredTeam.slice(
        start,
        start +
          TEAM_PER_PAGE
      );
    }, [
      filteredTeam,
      teamPage,
    ]);


  const paginatedOverdue =
    useMemo(() => {
      const start =
        (
          overduePage - 1
        ) *
        OVERDUE_PER_PAGE;

      return filteredOverdue.slice(
        start,
        start +
          OVERDUE_PER_PAGE
      );
    }, [
      filteredOverdue,
      overduePage,
    ]);


  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <div
        className="
          flex
          min-h-[480px]
          items-center
          justify-center
        "
      >
        <div className="text-center">
          <LoaderCircle
            className="
              mx-auto
              h-8
              w-8
              animate-spin
              text-blue-400
            "
          />

          <p
            className="
              mt-4
              text-[11px]
              font-medium
              text-slate-500
            "
          >
            Cargando reportes...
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
        mx-auto
        w-full
        max-w-[1500px]
        text-slate-100
      "
    >

      {/* =====================================================
          HEADER
      ===================================================== */}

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
          Reportes
        </h1>

        <p
          className="
            mt-1.5
            max-w-3xl
            text-[12px]
            leading-5
            text-slate-400
          "
        >
          {isProgrammer
            ? 'Consulta indicadores de tus proyectos, actividades, avance y pagos.'
            : 'Analiza el avance de proyectos, actividades, carga del equipo y situación financiera.'}
        </p>
      </div>


      {error && (
        <div
          className="
            mt-5
            rounded-[12px]
            border
            border-red-400/20
            bg-red-500/10
            px-4
            py-3
            text-[10px]
            text-red-300
          "
        >
          {error}
        </div>
      )}


      {/* =====================================================
          SUMMARY
      ===================================================== */}

      <section
        className="
          mt-6
          overflow-hidden
          rounded-[18px]
          border
          border-white/[0.08]
          bg-[#111b2a]

          shadow-[0_18px_44px_rgba(0,0,0,.18)]
        "
      >
        <div
          className="
            grid
            sm:grid-cols-2
            xl:grid-cols-3
            2xl:grid-cols-6
          "
        >
          <SummaryItem
            icon={BriefcaseBusiness}
            label="Proyectos"
            value={
              summary.projects_total || 0
            }
            accent="blue"
          />

          <SummaryItem
            icon={ListChecks}
            label="Actividades"
            value={
              summary.tasks_total || 0
            }
            accent="cyan"
          />

          <SummaryItem
            icon={CheckCircle2}
            label="Completadas"
            value={
              summary.tasks_completed || 0
            }
            accent="emerald"
          />

          <SummaryItem
            icon={AlertTriangle}
            label="Vencidas"
            value={
              summary.tasks_overdue || 0
            }
            accent={
              Number(
                summary.tasks_overdue || 0
              ) > 0
                ? 'red'
                : 'slate'
            }
          />

          <SummaryItem
            icon={Clock3}
            label="Avance promedio"
            value={
              percent(
                summary.average_project_progress
              )
            }
            accent="violet"
          />

          <SummaryItem
            icon={CircleDollarSign}
            label={
              isProgrammer
                ? 'Mi pago pendiente'
                : 'Pendiente al equipo'
            }
            value={
              money(
                financial.team_pending
              )
            }
            accent="amber"
          />
        </div>
      </section>


      {/* =====================================================
          STATUS DISTRIBUTION
      ===================================================== */}

      <div
        className="
          mt-6
          grid
          gap-5
          xl:grid-cols-2
        "
      >
        <ReportPanel
          title="Estado de los proyectos"
          subtitle="Distribución actual de los proyectos."
        >
          <div
            className="
              grid
              gap-2
              sm:grid-cols-2
            "
          >
            {Object.entries(
              projectsByStatus
            ).map(
              ([status, value]) => (
                <MetricRow
                  key={status}
                  label={
                    getStatusLabel(
                      status
                    )
                  }
                  value={value}
                  tone={status}
                />
              )
            )}
          </div>
        </ReportPanel>


        <ReportPanel
          title="Estado del trabajo"
          subtitle="Distribución actual de las actividades."
        >
          <div
            className="
              grid
              gap-2
              sm:grid-cols-2
            "
          >
            {Object.entries(
              tasksByStatus
            ).map(
              ([status, value]) => (
                <MetricRow
                  key={status}
                  label={
                    getStatusLabel(
                      status
                    )
                  }
                  value={value}
                  tone={status}
                />
              )
            )}
          </div>


          <div
            className="
              mt-5
              rounded-[12px]
              border
              border-white/[0.07]
              bg-[#0d1726]
              p-4
            "
          >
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
                  text-[9px]
                  font-semibold
                  text-slate-500
                "
              >
                Tasa de finalización
              </span>

              <span
                className="
                  text-[11px]
                  font-bold
                  text-white
                "
              >
                {taskCompletionRate}%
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
                "
                style={{
                  width: `${Math.min(
                    taskCompletionRate,
                    100
                  )}%`,
                }}
              />
            </div>
          </div>
        </ReportPanel>
      </div>


      {/* =====================================================
          PROJECTS DATATABLE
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
          title="Avance por proyecto"
          subtitle="Seguimiento general de progreso, equipo y actividades."
        />

        {projects.length > 0 && (
          <Toolbar
            value={projectSearch}
            onChange={setProjectSearch}
            placeholder="Buscar proyecto, cliente o estado..."
            count={
              filteredProjects.length
            }
            countLabel="proyecto(s)"
          />
        )}


        {projects.length === 0 ? (
          <EmptyState
            icon={BriefcaseBusiness}
            text="No hay proyectos disponibles para este reporte."
          />
        ) : filteredProjects.length === 0 ? (
          <EmptyState
            icon={Search}
            text="No encontramos proyectos con ese criterio."
          />
        ) : (
          <>
            <div
              className="
                hidden
                lg:block
              "
            >
              <table
                className="
                  w-full
                  table-fixed
                  border-collapse
                "
              >
                <thead>
                  <tr
                    className="
                      border-b
                      border-white/[0.08]
                      bg-[#0c1522]
                    "
                  >
                    <TableHead className="w-[28%]">
                      Proyecto
                    </TableHead>

                    <TableHead className="w-[16%]">
                      Estado
                    </TableHead>

                    <TableHead className="w-[12%]">
                      Equipo
                    </TableHead>

                    <TableHead className="w-[14%]">
                      Actividades
                    </TableHead>

                    <TableHead className="w-[14%]">
                      Completadas
                    </TableHead>

                    <TableHead className="w-[12%]">
                      Progreso
                    </TableHead>

                    <TableHead className="w-[4%]">
                      Ver
                    </TableHead>
                  </tr>
                </thead>

                <tbody
                  className="
                    divide-y
                    divide-white/[0.06]
                  "
                >
                  {paginatedProjects.map(
                    (project) => (
                      <ProjectRow
                        key={project.id}
                        project={project}
                        navigate={navigate}
                      />
                    )
                  )}
                </tbody>
              </table>
            </div>


            <div
              className="
                divide-y
                divide-white/[0.07]
                lg:hidden
              "
            >
              {paginatedProjects.map(
                (project) => (
                  <ProjectMobileRow
                    key={project.id}
                    project={project}
                    navigate={navigate}
                  />
                )
              )}
            </div>


            <Pagination
              currentPage={projectPage}
              totalPages={projectTotalPages}
              totalItems={
                filteredProjects.length
              }
              perPage={
                PROJECTS_PER_PAGE
              }
              onPageChange={
                setProjectPage
              }
            />
          </>
        )}
      </section>


      {/* =====================================================
          TEAM DATATABLE
      ===================================================== */}

      {!isProgrammer && (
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
            title="Carga de trabajo por integrante"
            subtitle="Distribución de actividades por estado."
          />

          {teamWorkload.length > 0 && (
            <Toolbar
              value={teamSearch}
              onChange={setTeamSearch}
              placeholder="Buscar integrante o correo..."
              count={
                filteredTeam.length
              }
              countLabel="integrante(s)"
            />
          )}


          {teamWorkload.length === 0 ? (
            <EmptyState
              icon={UsersRound}
              text="Todavía no hay información de carga de trabajo."
            />
          ) : filteredTeam.length === 0 ? (
            <EmptyState
              icon={Search}
              text="No encontramos integrantes con ese criterio."
            />
          ) : (
            <>
              <div
                className="
                  overflow-x-auto
                "
              >
                <table
                  className="
                    w-full
                    min-w-[860px]
                    border-collapse
                  "
                >
                  <thead>
                    <tr
                      className="
                        border-b
                        border-white/[0.08]
                        bg-[#0c1522]
                      "
                    >
                      <TableHead>
                        Integrante
                      </TableHead>

                      <TableHead>
                        Total
                      </TableHead>

                      <TableHead>
                        Pendientes
                      </TableHead>

                      <TableHead>
                        En progreso
                      </TableHead>

                      <TableHead>
                        Revisión
                      </TableHead>

                      <TableHead>
                        Bloqueadas
                      </TableHead>

                      <TableHead>
                        Completadas
                      </TableHead>

                      <TableHead>
                        Acción
                      </TableHead>
                    </tr>
                  </thead>

                  <tbody
                    className="
                      divide-y
                      divide-white/[0.06]
                    "
                  >
                    {paginatedTeam.map(
                      (member) => (
                        <TeamRow
                          key={member.id}
                          member={member}
                          navigate={navigate}
                        />
                      )
                    )}
                  </tbody>
                </table>
              </div>


              <Pagination
                currentPage={teamPage}
                totalPages={teamTotalPages}
                totalItems={
                  filteredTeam.length
                }
                perPage={
                  TEAM_PER_PAGE
                }
                onPageChange={
                  setTeamPage
                }
              />
            </>
          )}
        </section>
      )}


      {/* =====================================================
          OVERDUE DATATABLE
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
          title="Actividades vencidas"
          subtitle="Actividades que requieren atención inmediata."
        />

        {overdueTasks.length > 0 && (
          <Toolbar
            value={overdueSearch}
            onChange={setOverdueSearch}
            placeholder="Buscar actividad, proyecto o integrante..."
            count={
              filteredOverdue.length
            }
            countLabel="actividad(es)"
          />
        )}


        {overdueTasks.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            text="No hay actividades vencidas en este momento."
          />
        ) : filteredOverdue.length === 0 ? (
          <EmptyState
            icon={Search}
            text="No encontramos actividades vencidas con ese criterio."
          />
        ) : (
          <>
            <div
              className="
                hidden
                lg:block
              "
            >
              <table
                className="
                  w-full
                  table-fixed
                  border-collapse
                "
              >
                <thead>
                  <tr
                    className="
                      border-b
                      border-white/[0.08]
                      bg-[#0c1522]
                    "
                  >
                    <TableHead className="w-[28%]">
                      Actividad
                    </TableHead>

                    <TableHead className="w-[22%]">
                      Proyecto
                    </TableHead>

                    {!isProgrammer && (
                      <TableHead className="w-[20%]">
                        Integrante
                      </TableHead>
                    )}

                    <TableHead className="w-[14%]">
                      Estado
                    </TableHead>

                    <TableHead className="w-[14%]">
                      Fecha límite
                    </TableHead>

                    <TableHead className="w-[5%]">
                      Ver
                    </TableHead>
                  </tr>
                </thead>

                <tbody
                  className="
                    divide-y
                    divide-white/[0.06]
                  "
                >
                  {paginatedOverdue.map(
                    (task) => (
                      <OverdueRow
                        key={task.id}
                        task={task}
                        navigate={navigate}
                        showMember={!isProgrammer}
                      />
                    )
                  )}
                </tbody>
              </table>
            </div>


            <div
              className="
                divide-y
                divide-white/[0.07]
                lg:hidden
              "
            >
              {paginatedOverdue.map(
                (task) => (
                  <OverdueMobileRow
                    key={task.id}
                    task={task}
                    navigate={navigate}
                    showMember={!isProgrammer}
                  />
                )
              )}
            </div>


            <Pagination
              currentPage={overduePage}
              totalPages={overdueTotalPages}
              totalItems={
                filteredOverdue.length
              }
              perPage={
                OVERDUE_PER_PAGE
              }
              onPageChange={
                setOverduePage
              }
            />
          </>
        )}
      </section>


      {/* =====================================================
          FINANCIAL SUMMARY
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
          title="Resumen económico"
          subtitle="Indicadores financieros generales."
        />

        <div
          className="
            grid
            sm:grid-cols-2
          "
        >
          <FinancialMetric
            label={
              isProgrammer
                ? 'Valor de mis proyectos'
                : 'Valor total de proyectos'
            }
            value={
              money(
                financial.total_budget
              )
            }
            accent="blue"
          />

          <FinancialMetric
            label={
              isProgrammer
                ? 'Mi pago pendiente'
                : 'Pendiente al equipo'
            }
            value={
              money(
                financial.team_pending
              )
            }
            accent="amber"
          />
        </div>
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
  accent = 'blue',
}) {
  const accents = {
    blue: {
      line: 'bg-blue-500',
      icon:
        'border-blue-400/20 bg-blue-500/10 text-blue-300',
    },

    cyan: {
      line: 'bg-cyan-400',
      icon:
        'border-cyan-400/20 bg-cyan-500/10 text-cyan-300',
    },

    emerald: {
      line: 'bg-emerald-400',
      icon:
        'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',
    },

    red: {
      line: 'bg-red-500',
      icon:
        'border-red-400/20 bg-red-500/10 text-red-300',
    },

    violet: {
      line: 'bg-violet-500',
      icon:
        'border-violet-400/20 bg-violet-500/10 text-violet-300',
    },

    amber: {
      line: 'bg-amber-400',
      icon:
        'border-amber-400/20 bg-amber-500/10 text-amber-300',
    },

    slate: {
      line: 'bg-slate-500',
      icon:
        'border-slate-400/20 bg-slate-500/10 text-slate-400',
    },
  };

  const current =
    accents[accent] ||
    accents.blue;

  return (
    <article
      className="
        relative
        flex
        min-h-[112px]
        items-center
        gap-4
        overflow-hidden
        border-b
        border-white/[0.07]
        bg-[#111b2a]
        px-4
        py-4

        sm:[&:nth-child(odd)]:border-r

        2xl:border-b-0
        2xl:border-r
        2xl:last:border-r-0
      "
    >
      <span
        className={`
          absolute
          bottom-0
          left-0
          top-0
          w-[3px]

          ${current.line}
        `}
      />

      <div
        className={`
          flex
          h-9
          w-9
          shrink-0
          items-center
          justify-center
          rounded-[9px]
          border

          ${current.icon}
        `}
      >
        <Icon
          strokeWidth={1.8}
          className="
            h-4
            w-4
          "
        />
      </div>

      <div className="min-w-0">
        <p
          className="
            truncate
            text-[8px]
            font-semibold
            text-slate-500
          "
        >
          {label}
        </p>

        <p
          className="
            mt-1.5
            truncate
            text-[19px]
            font-bold
            leading-none
            text-white
          "
        >
          {value}
        </p>
      </div>
    </article>
  );
}


/* =========================================================
   REPORT PANEL
========================================================= */

function ReportPanel({
  title,
  subtitle,
  children,
}) {
  return (
    <section
      className="
        overflow-hidden
        rounded-[18px]
        border
        border-white/[0.08]
        bg-[#111b2a]

        shadow-[0_18px_44px_rgba(0,0,0,.18)]
      "
    >
      <SectionHeader
        title={title}
        subtitle={subtitle}
      />

      <div
        className="
          p-5
        "
      >
        {children}
      </div>
    </section>
  );
}


/* =========================================================
   METRIC ROW
========================================================= */

function MetricRow({
  label,
  value,
  tone,
}) {
  return (
    <div
      className="
        flex
        items-center
        justify-between
        gap-4
        rounded-[11px]
        border
        border-white/[0.07]
        bg-[#0d1726]
        px-4
        py-3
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
            rounded-full

            ${
              tone === 'completed'
                ? 'bg-emerald-400'
                : tone === 'blocked' ||
                  tone === 'cancelled'
                ? 'bg-red-400'
                : tone === 'review' ||
                  tone === 'planning'
                ? 'bg-violet-400'
                : tone === 'active' ||
                  tone === 'in_progress'
                ? 'bg-blue-400'
                : tone === 'paused'
                ? 'bg-amber-400'
                : 'bg-slate-500'
            }
          `}
        />

        <span
          className="
            text-[9px]
            font-medium
            text-slate-400
          "
        >
          {label}
        </span>
      </div>

      <span
        className="
          text-[16px]
          font-bold
          text-white
        "
      >
        {value}
      </span>
    </div>
  );
}


/* =========================================================
   SECTION HEADER
========================================================= */

function SectionHeader({
  title,
  subtitle,
}) {
  return (
    <div
      className="
        border-b
        border-white/[0.07]
        bg-[#121e2e]
        px-5
        py-4
      "
    >
      <h2
        className="
          text-[14px]
          font-bold
          text-white
        "
      >
        {title}
      </h2>

      <p
        className="
          mt-1
          text-[9px]
          leading-4
          text-slate-500
        "
      >
        {subtitle}
      </p>
    </div>
  );
}


/* =========================================================
   TOOLBAR
========================================================= */

function Toolbar({
  value,
  onChange,
  placeholder,
  count,
  countLabel,
}) {
  return (
    <div
      className="
        flex
        flex-col
        gap-3
        border-b
        border-white/[0.07]
        bg-[#0f1a2a]
        px-4
        py-4

        lg:flex-row
        lg:items-center
        lg:justify-between
      "
    >
      <div
        className="
          relative
          w-full
          lg:max-w-[430px]
        "
      >
        <div
          className="
            absolute
            left-2
            top-1/2
            z-10
            flex
            h-9
            w-9
            -translate-y-1/2
            items-center
            justify-center
            rounded-[9px]
            border
            border-blue-400/20
            bg-blue-500/10
            text-blue-300
          "
        >
          <Search
            strokeWidth={2.2}
            className="
              h-4
              w-4
            "
          />
        </div>

        <input
          type="text"
          value={value}
          onChange={(event) =>
            onChange(
              event.target.value
            )
          }
          placeholder={placeholder}
          className="
            h-11
            w-full
            rounded-[11px]
            border
            border-white/[0.08]
            bg-[#0b1420]
            pl-14
            pr-4
            text-[10px]
            font-medium
            text-slate-200
            outline-none

            placeholder:text-slate-600

            focus:border-blue-400/30
            focus:ring-4
            focus:ring-blue-500/10
          "
        />
      </div>


      <div
        className="
          inline-flex
          w-fit
          items-center
          gap-2
          rounded-full
          border
          border-white/[0.08]
          bg-white/[0.04]
          px-3
          py-1.5
        "
      >
        <span
          className="
            h-1.5
            w-1.5
            rounded-full
            bg-blue-400
          "
        />

        <span
          className="
            text-[8px]
            text-slate-400
          "
        >
          <strong
            className="
              font-semibold
              text-slate-200
            "
          >
            {count}
          </strong>{' '}
          {countLabel}
        </span>
      </div>
    </div>
  );
}


/* =========================================================
   TABLE
========================================================= */

function TableHead({
  children,
  className = '',
}) {
  return (
    <th
      className={`
        whitespace-nowrap
        px-4
        py-3
        text-left
        text-[8px]
        font-bold
        uppercase
        tracking-[0.08em]
        text-slate-500

        ${className}
      `}
    >
      {children}
    </th>
  );
}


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

  return (
    <tr
      className="
        group
        bg-[#111b2a]

        transition-colors

        hover:bg-[#152338]
      "
    >
      <td className="px-4 py-4">
        <div className="min-w-0">
          <p
            className="
              truncate
              text-[10px]
              font-semibold
              text-slate-100
            "
          >
            {project.name}
          </p>

          <p
            className="
              mt-1
              truncate
              text-[8px]
              text-slate-500
            "
          >
            {project.client_name ||
              'Sin cliente'}
          </p>
        </div>
      </td>

      <td className="px-4 py-4">
        <span
          className={`
            inline-flex
            rounded-[7px]
            border
            px-2.5
            py-1
            text-[8px]
            font-semibold

            ${getStatusTone(
              project.status
            )}
          `}
        >
          {getStatusLabel(
            project.status
          )}
        </span>
      </td>

      <td
        className="
          px-4
          py-4
          text-[9px]
          font-semibold
          text-slate-300
        "
      >
        {project.members_count || 0}
      </td>

      <td
        className="
          px-4
          py-4
          text-[9px]
          font-semibold
          text-slate-300
        "
      >
        {project.tasks_count || 0}
      </td>

      <td
        className="
          px-4
          py-4
          text-[9px]
          font-semibold
          text-emerald-300
        "
      >
        {project.completed_tasks_count || 0}
      </td>

      <td className="px-4 py-4">
        <ProgressBar
          value={progress}
        />
      </td>

      <td className="px-4 py-4">
        <button
          type="button"
          onClick={() =>
            navigate(
              `/tccwork/proyectos/${project.id}`
            )
          }
          className="
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-[8px]
            border
            border-blue-400/20
            bg-blue-500/10
            text-blue-300

            transition

            hover:bg-blue-500/20
            hover:text-white
          "
          title="Ver proyecto"
        >
          <Eye
            strokeWidth={1.8}
            className="
              h-3.5
              w-3.5
            "
          />
        </button>
      </td>
    </tr>
  );
}


function ProjectMobileRow({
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

  return (
    <article
      className="
        bg-[#111b2a]
        p-4
      "
    >
      <div
        className="
          flex
          items-start
          justify-between
          gap-3
        "
      >
        <div className="min-w-0">
          <p
            className="
              truncate
              text-[11px]
              font-semibold
              text-white
            "
          >
            {project.name}
          </p>

          <p
            className="
              mt-1
              truncate
              text-[9px]
              text-slate-500
            "
          >
            {project.client_name ||
              'Sin cliente'}
          </p>
        </div>

        <span
          className={`
            shrink-0
            rounded-[7px]
            border
            px-2.5
            py-1
            text-[8px]
            font-semibold

            ${getStatusTone(
              project.status
            )}
          `}
        >
          {getStatusLabel(
            project.status
          )}
        </span>
      </div>

      <div
        className="
          mt-4
          grid
          grid-cols-3
          gap-2
        "
      >
        <MiniMetric
          label="Equipo"
          value={
            project.members_count || 0
          }
        />

        <MiniMetric
          label="Actividades"
          value={
            project.tasks_count || 0
          }
        />

        <MiniMetric
          label="Completadas"
          value={
            project.completed_tasks_count || 0
          }
        />
      </div>

      <div className="mt-4">
        <ProgressBar
          value={progress}
          fullWidth
        />
      </div>

      <button
        type="button"
        onClick={() =>
          navigate(
            `/tccwork/proyectos/${project.id}`
          )
        }
        className="
          mt-4
          flex
          h-9
          w-full
          items-center
          justify-center
          gap-2
          rounded-[9px]
          border
          border-blue-400/20
          bg-blue-500/10
          text-[9px]
          font-semibold
          text-blue-300
        "
      >
        Ver proyecto

        <ArrowRight
          className="
            h-3.5
            w-3.5
          "
        />
      </button>
    </article>
  );
}


function TeamRow({
  member,
  navigate,
}) {
  return (
    <tr
      className="
        bg-[#111b2a]
        hover:bg-[#152338]
      "
    >
      <td className="px-4 py-4">
        <button
          type="button"
          onClick={() =>
            navigate(
              `/tccwork/equipo/${member.id}`
            )
          }
          className="
            text-left
          "
        >
          <p
            className="
              text-[10px]
              font-semibold
              text-white
              transition
              hover:text-blue-300
            "
          >
            {member.name}
          </p>

          <p
            className="
              mt-1
              text-[8px]
              text-slate-500
            "
          >
            {member.email}
          </p>
        </button>
      </td>

      <NumericCell
        value={
          member.tasks_count || 0
        }
      />

      <NumericCell
        value={
          member.pending_tasks_count || 0
        }
      />

      <NumericCell
        value={
          member.in_progress_tasks_count || 0
        }
        tone="blue"
      />

      <NumericCell
        value={
          member.review_tasks_count || 0
        }
        tone="violet"
      />

      <NumericCell
        value={
          member.blocked_tasks_count || 0
        }
        tone="red"
      />

      <NumericCell
        value={
          member.completed_tasks_count || 0
        }
        tone="emerald"
      />

      <td className="px-4 py-4">
        <button
          type="button"
          onClick={() =>
            navigate(
              `/tccwork/equipo/${member.id}`
            )
          }
          className="
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-[8px]
            border
            border-blue-400/20
            bg-blue-500/10
            text-blue-300

            hover:bg-blue-500/20
            hover:text-white
          "
        >
          <Eye
            className="
              h-3.5
              w-3.5
            "
          />
        </button>
      </td>
    </tr>
  );
}


function OverdueRow({
  task,
  navigate,
  showMember,
}) {
  const project =
    task.project;

  const member =
    task.assigned_user ||
    task.assignedUser;

  return (
    <tr
      className="
        bg-red-500/[0.025]
        hover:bg-red-500/[0.05]
      "
    >
      <td
        className="
          px-4
          py-4
          text-[10px]
          font-semibold
          text-white
        "
      >
        {task.title}
      </td>

      <td
        className="
          px-4
          py-4
          text-[9px]
          text-slate-300
        "
      >
        {project?.name ||
          'Proyecto'}
      </td>

      {showMember && (
        <td
          className="
            px-4
            py-4
            text-[9px]
            text-slate-300
          "
        >
          {member?.name ||
            'Sin asignar'}
        </td>
      )}

      <td className="px-4 py-4">
        <span
          className={`
            inline-flex
            rounded-[7px]
            border
            px-2.5
            py-1
            text-[8px]
            font-semibold

            ${getStatusTone(
              task.status
            )}
          `}
        >
          {getStatusLabel(
            task.status
          )}
        </span>
      </td>

      <td
        className="
          px-4
          py-4
          text-[8px]
          font-semibold
          text-red-300
        "
      >
        {formatDate(
          task.due_at
        )}
      </td>

      <td className="px-4 py-4">
        {project?.id && (
          <button
            type="button"
            onClick={() =>
              navigate(
                `/tccwork/proyectos/${project.id}`
              )
            }
            className="
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded-[8px]
              border
              border-red-400/20
              bg-red-500/10
              text-red-300

              hover:bg-red-500/20
              hover:text-white
            "
          >
            <Eye
              className="
                h-3.5
                w-3.5
              "
            />
          </button>
        )}
      </td>
    </tr>
  );
}


function OverdueMobileRow({
  task,
  navigate,
  showMember,
}) {
  const project =
    task.project;

  const member =
    task.assigned_user ||
    task.assignedUser;

  return (
    <article
      className="
        bg-red-500/[0.025]
        p-4
      "
    >
      <div
        className="
          flex
          items-start
          gap-3
        "
      >
        <div
          className="
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-[9px]
            border
            border-red-400/20
            bg-red-500/10
            text-red-300
          "
        >
          <AlertTriangle
            className="
              h-4
              w-4
            "
          />
        </div>

        <div className="min-w-0 flex-1">
          <p
            className="
              truncate
              text-[11px]
              font-semibold
              text-white
            "
          >
            {task.title}
          </p>

          <p
            className="
              mt-1
              text-[9px]
              text-slate-500
            "
          >
            {project?.name ||
              'Proyecto'}
          </p>

          {showMember &&
            member?.name && (
            <p
              className="
                mt-1
                text-[8px]
                text-slate-500
              "
            >
              {member.name}
            </p>
          )}

          <p
            className="
              mt-2
              text-[8px]
              font-semibold
              text-red-300
            "
          >
            {formatDate(
              task.due_at
            )}
          </p>
        </div>
      </div>

      {project?.id && (
        <button
          type="button"
          onClick={() =>
            navigate(
              `/tccwork/proyectos/${project.id}`
            )
          }
          className="
            mt-4
            flex
            h-9
            w-full
            items-center
            justify-center
            gap-2
            rounded-[9px]
            border
            border-red-400/20
            bg-red-500/10
            text-[9px]
            font-semibold
            text-red-300
          "
        >
          Ver proyecto

          <ArrowRight
            className="
              h-3.5
              w-3.5
            "
          />
        </button>
      )}
    </article>
  );
}


/* =========================================================
   SMALL COMPONENTS
========================================================= */

function ProgressBar({
  value,
  fullWidth = false,
}) {
  return (
    <div
      className={
        fullWidth
          ? 'w-full'
          : 'w-full max-w-[140px]'
      }
    >
      <div
        className="
          flex
          items-center
          justify-between
          gap-2
        "
      >
        <span
          className="
            text-[8px]
            text-slate-500
          "
        >
          Avance
        </span>

        <span
          className="
            text-[8px]
            font-semibold
            text-slate-300
          "
        >
          {value}%
        </span>
      </div>

      <div
        className="
          mt-1.5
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
          "
          style={{
            width:
              `${Math.min(
                value,
                100
              )}%`,
          }}
        />
      </div>
    </div>
  );
}


function MiniMetric({
  label,
  value,
}) {
  return (
    <div
      className="
        rounded-[9px]
        border
        border-white/[0.07]
        bg-[#0d1726]
        px-3
        py-2.5
      "
    >
      <p
        className="
          text-[7px]
          uppercase
          tracking-[0.06em]
          text-slate-600
        "
      >
        {label}
      </p>

      <p
        className="
          mt-1
          text-[14px]
          font-bold
          text-white
        "
      >
        {value}
      </p>
    </div>
  );
}


function NumericCell({
  value,
  tone = 'default',
}) {
  const tones = {
    default:
      'text-slate-300',
    blue:
      'text-blue-300',
    violet:
      'text-violet-300',
    red:
      'text-red-300',
    emerald:
      'text-emerald-300',
  };

  return (
    <td
      className={`
        px-4
        py-4
        text-[9px]
        font-semibold

        ${
          tones[tone] ||
          tones.default
        }
      `}
    >
      {value}
    </td>
  );
}


function FinancialMetric({
  label,
  value,
  accent = 'blue',
}) {
  return (
    <div
      className="
        relative
        overflow-hidden
        border-b
        border-white/[0.07]
        bg-[#111b2a]
        px-5
        py-5

        sm:border-b-0
        sm:border-r
        sm:last:border-r-0
      "
    >
      <span
        className={`
          absolute
          bottom-0
          left-0
          top-0
          w-[3px]

          ${
            accent === 'amber'
              ? 'bg-amber-400'
              : 'bg-blue-500'
          }
        `}
      />

      <p
        className="
          text-[9px]
          font-semibold
          text-slate-500
        "
      >
        {label}
      </p>

      <p
        className="
          mt-2
          text-[24px]
          font-bold
          text-white
        "
      >
        {value}
      </p>
    </div>
  );
}


function EmptyState({
  icon: Icon,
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
        bg-[#0d1623]
        px-5
        text-center
      "
    >
      <Icon
        className="
          h-6
          w-6
          text-slate-600
        "
      />

      <p
        className="
          mt-3
          max-w-md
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


/* =========================================================
   PAGINATION
========================================================= */

function Pagination({
  currentPage,
  totalPages,
  totalItems,
  perPage,
  onPageChange,
}) {
  const start =
    totalItems === 0
      ? 0
      : (
          currentPage - 1
        ) *
          perPage +
        1;

  const end =
    Math.min(
      currentPage *
        perPage,
      totalItems
    );

  return (
    <div
      className="
        flex
        flex-col
        gap-3
        border-t
        border-white/[0.07]
        bg-[#0c1522]
        px-4
        py-3.5

        sm:flex-row
        sm:items-center
        sm:justify-between
      "
    >
      <p
        className="
          text-[8px]
          text-slate-500
        "
      >
        Mostrando{' '}

        <span
          className="
            font-semibold
            text-slate-300
          "
        >
          {start}
        </span>

        {' - '}

        <span
          className="
            font-semibold
            text-slate-300
          "
        >
          {end}
        </span>

        {' de '}

        <span
          className="
            font-semibold
            text-slate-300
          "
        >
          {totalItems}
        </span>
      </p>


      <div
        className="
          flex
          items-center
          gap-1.5
        "
      >
        <button
          type="button"
          disabled={
            currentPage === 1
          }
          onClick={() =>
            onPageChange(
              currentPage - 1
            )
          }
          className="
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-[8px]
            border
            border-white/[0.07]
            bg-white/[0.03]
            text-slate-500

            disabled:opacity-30
          "
        >
          <ChevronLeft
            className="
              h-4
              w-4
            "
          />
        </button>

        <span
          className="
            flex
            h-8
            min-w-8
            items-center
            justify-center
            rounded-[8px]
            border
            border-blue-500
            bg-blue-600
            px-2
            text-[9px]
            font-semibold
            text-white
          "
        >
          {currentPage}
        </span>

        <button
          type="button"
          disabled={
            currentPage ===
            totalPages
          }
          onClick={() =>
            onPageChange(
              currentPage + 1
            )
          }
          className="
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-[8px]
            border
            border-white/[0.07]
            bg-white/[0.03]
            text-slate-500

            disabled:opacity-30
          "
        >
          <ChevronRight
            className="
              h-4
              w-4
            "
          />
        </button>
      </div>
    </div>
  );
}