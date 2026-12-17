import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  AlertTriangle,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Filter,
  ListChecks,
  Megaphone,
  Search,
  Sparkles,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react';

import {
  AnimatePresence,
  motion,
} from 'framer-motion';

import { useNavigate } from 'react-router-dom';

import { tccworkApi } from '../services/tccworkApi';
import { useTccWorkAuth } from '../context/TccWorkAuthContext';


/*
|--------------------------------------------------------------------------
| HELPERS
|--------------------------------------------------------------------------
*/

const WEEK_DAYS = [
  'Lun',
  'Mar',
  'Mié',
  'Jue',
  'Vie',
  'Sáb',
  'Dom',
];


function startOfDay(value) {
  const date =
    value instanceof Date
      ? new Date(value)
      : new Date(value);

  date.setHours(0, 0, 0, 0);

  return date;
}


function endOfDay(value) {
  const date =
    value instanceof Date
      ? new Date(value)
      : new Date(value);

  date.setHours(23, 59, 59, 999);

  return date;
}


function toDateOnly(value) {
  if (!value) {
    return null;
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return null;
  }

  return startOfDay(date);
}


function isSameDay(a, b) {
  if (!a || !b) {
    return false;
  }

  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}


function isBetweenDay(
  day,
  start,
  end
) {
  if (!day || !start || !end) {
    return false;
  }

  const value =
    startOfDay(day).getTime();

  return (
    value >=
      startOfDay(start).getTime() &&
    value <=
      endOfDay(end).getTime()
  );
}


function formatMonthTitle(date) {
  const text =
    new Intl.DateTimeFormat(
      'es-VE',
      {
        month: 'long',
        year: 'numeric',
      }
    ).format(date);

  return (
    text.charAt(0).toUpperCase() +
    text.slice(1)
  );
}


function formatLongDate(date) {
  return new Intl.DateTimeFormat(
    'es-VE',
    {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }
  ).format(date);
}


function formatShortDate(value) {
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


function getStatusLabel(value) {
  const labels = {
    pending: 'Pendiente',
    in_progress: 'En progreso',
    review: 'En revisión',
    completed: 'Completada',
    blocked: 'Bloqueada',
    cancelled: 'Cancelada',
  };

  return labels[value] || value;
}


function getPriorityLabel(value) {
  const labels = {
    low: 'Baja',
    medium: 'Media',
    high: 'Alta',
    urgent: 'Urgente',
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
    subadmin: 'Subadministración',
  };

  return labels[value] || value;
}


function statusClasses(status) {
  const map = {
    pending:
      'border-slate-400/15 bg-slate-400/[0.07] text-slate-300',

    in_progress:
      'border-blue-400/20 bg-blue-500/10 text-blue-300',

    review:
      'border-violet-400/20 bg-violet-500/10 text-violet-300',

    completed:
      'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',

    blocked:
      'border-rose-400/20 bg-rose-500/10 text-rose-300',

    cancelled:
      'border-slate-400/15 bg-slate-400/[0.05] text-slate-500',
  };

  return (
    map[status] ||
    map.pending
  );
}


function getMonthDays(anchorDate) {
  const year =
    anchorDate.getFullYear();

  const month =
    anchorDate.getMonth();

  const first =
    new Date(
      year,
      month,
      1
    );

  const firstWeekDay =
    (first.getDay() + 6) % 7;

  const gridStart =
    new Date(
      year,
      month,
      1 - firstWeekDay
    );

  return Array.from(
    { length: 42 },
    (_, index) => {
      const date =
        new Date(gridStart);

      date.setDate(
        gridStart.getDate() +
          index
      );

      return date;
    }
  );
}



const PROJECT_TONES = [
  {
    bar: 'border-fuchsia-300/25 from-fuchsia-500/25 via-fuchsia-400/20 to-purple-500/20 text-fuchsia-100',
    hover: 'hover:border-fuchsia-300/45 hover:from-fuchsia-500/35 hover:via-fuchsia-400/30 hover:to-purple-500/30',
    dot: 'bg-fuchsia-300 shadow-[0_0_7px_rgba(240,171,252,.8)]',
    badge: 'border-fuchsia-400/15 bg-fuchsia-500/[0.06] text-fuchsia-300',
    icon: 'bg-fuchsia-500/10 text-fuchsia-300',
  },
  {
    bar: 'border-cyan-300/25 from-cyan-500/25 via-cyan-400/20 to-sky-500/20 text-cyan-100',
    hover: 'hover:border-cyan-300/45 hover:from-cyan-500/35 hover:via-cyan-400/30 hover:to-sky-500/30',
    dot: 'bg-cyan-300 shadow-[0_0_7px_rgba(103,232,249,.75)]',
    badge: 'border-cyan-400/15 bg-cyan-500/[0.06] text-cyan-300',
    icon: 'bg-cyan-500/10 text-cyan-300',
  },
  {
    bar: 'border-violet-300/25 from-violet-500/25 via-violet-400/20 to-indigo-500/20 text-violet-100',
    hover: 'hover:border-violet-300/45 hover:from-violet-500/35 hover:via-violet-400/30 hover:to-indigo-500/30',
    dot: 'bg-violet-300 shadow-[0_0_7px_rgba(196,181,253,.75)]',
    badge: 'border-violet-400/15 bg-violet-500/[0.06] text-violet-300',
    icon: 'bg-violet-500/10 text-violet-300',
  },
  {
    bar: 'border-amber-300/25 from-amber-500/25 via-amber-400/20 to-orange-500/20 text-amber-100',
    hover: 'hover:border-amber-300/45 hover:from-amber-500/35 hover:via-amber-400/30 hover:to-orange-500/30',
    dot: 'bg-amber-300 shadow-[0_0_7px_rgba(252,211,77,.75)]',
    badge: 'border-amber-400/15 bg-amber-500/[0.06] text-amber-300',
    icon: 'bg-amber-500/10 text-amber-300',
  },
  {
    bar: 'border-emerald-300/25 from-emerald-500/25 via-emerald-400/20 to-teal-500/20 text-emerald-100',
    hover: 'hover:border-emerald-300/45 hover:from-emerald-500/35 hover:via-emerald-400/30 hover:to-teal-500/30',
    dot: 'bg-emerald-300 shadow-[0_0_7px_rgba(110,231,183,.75)]',
    badge: 'border-emerald-400/15 bg-emerald-500/[0.06] text-emerald-300',
    icon: 'bg-emerald-500/10 text-emerald-300',
  },
];

function getProjectTone(projectId) {
  const numericId =
    Number(projectId || 0);

  const index =
    Number.isFinite(numericId)
      ? Math.abs(numericId) % PROJECT_TONES.length
      : 0;

  return PROJECT_TONES[index];
}


function normalizeProjectTask(task) {
  return {
    ...task,
    source: 'project',
    sourceLabel: 'Proyecto',
    project:
      task.project || null,
    startDate:
      toDateOnly(
        task.start_at
      ),
    dueDate:
      toDateOnly(
        task.due_at
      ),
  };
}


function normalizeMarketingTask(task) {
  return {
    ...task,
    source: 'marketing',
    sourceLabel: 'Marketing TCC',
    project: null,
    function: 'marketing',
    startDate:
      toDateOnly(
        task.start_at
      ),
    dueDate:
      toDateOnly(
        task.due_at
      ),
  };
}


function getAssignedUser(task) {
  return (
    task.assigned_user ||
    task.assignedUser ||
    null
  );
}


/*
|--------------------------------------------------------------------------
| COMPONENT
|--------------------------------------------------------------------------
*/

export default function TccWorkCalendar() {
  const navigate =
    useNavigate();

  const { user } =
    useTccWorkAuth();

  const canViewTeam =
    user?.role === 'admin' ||
    user?.role === 'subadmin';

  const [mode, setMode] =
    useState('mine');

  const [anchorDate, setAnchorDate] =
    useState(
      () => new Date()
    );

  const [selectedDate, setSelectedDate] =
    useState(
      () => startOfDay(
        new Date()
      )
    );

  const [projectTasks, setProjectTasks] =
    useState([]);

  const [marketingTasks, setMarketingTasks] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [search, setSearch] =
    useState('');

  const [selectedUser, setSelectedUser] =
    useState('all');

  const [selectedProject, setSelectedProject] =
    useState('all');

  const [showFilters, setShowFilters] =
    useState(false);


  /*
  |--------------------------------------------------------------------------
  | LOAD DATA
  |--------------------------------------------------------------------------
  */

  async function loadCalendar() {
    setLoading(true);
    setError('');

    try {
      if (
        mode === 'team' &&
        canViewTeam
      ) {
        const [
          taskData,
          marketingData,
        ] =
          await Promise.all([
            tccworkApi.teamTasks(),
            tccworkApi.marketingOverview(),
          ]);

        setProjectTasks(
          (taskData?.tasks || [])
            .map(
              normalizeProjectTask
            )
        );

        setMarketingTasks(
          (marketingData?.tasks || [])
            .map(
              normalizeMarketingTask
            )
        );
      } else {
        const [
          taskData,
          marketingData,
        ] =
          await Promise.all([
            tccworkApi.myTasks(),
            tccworkApi.myMarketingTasks(),
          ]);

        setProjectTasks(
          (taskData?.tasks || [])
            .map(
              normalizeProjectTask
            )
        );

        setMarketingTasks(
          (marketingData?.tasks || [])
            .map(
              normalizeMarketingTask
            )
        );
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'No se pudo cargar el calendario.'
      );

      setProjectTasks([]);
      setMarketingTasks([]);
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    loadCalendar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    mode,
    canViewTeam,
  ]);


  /*
  |--------------------------------------------------------------------------
  | COMBINED DATA
  |--------------------------------------------------------------------------
  */

  const allTasks =
    useMemo(
      () => [
        ...projectTasks,
        ...marketingTasks,
      ],
      [
        projectTasks,
        marketingTasks,
      ]
    );


  const teamMembers =
    useMemo(() => {
      const map =
        new Map();

      allTasks.forEach(
        (task) => {
          const member =
            getAssignedUser(
              task
            );

          if (
            member?.id &&
            !map.has(member.id)
          ) {
            map.set(
              member.id,
              member
            );
          }
        }
      );

      return Array.from(
        map.values()
      ).sort(
        (a, b) =>
          String(
            a.name || ''
          ).localeCompare(
            String(
              b.name || ''
            ),
            'es'
          )
      );
    }, [allTasks]);


  const projects =
    useMemo(() => {
      const map =
        new Map();

      projectTasks.forEach(
        (task) => {
          const project =
            task.project;

          if (
            project?.id &&
            !map.has(project.id)
          ) {
            map.set(
              project.id,
              project
            );
          }
        }
      );

      return Array.from(
        map.values()
      ).sort(
        (a, b) =>
          String(
            a.name || ''
          ).localeCompare(
            String(
              b.name || ''
            ),
            'es'
          )
      );
    }, [projectTasks]);


  /*
  |--------------------------------------------------------------------------
  | FILTERED
  |--------------------------------------------------------------------------
  */

  const visibleTasks =
    useMemo(() => {
      const term =
        search
          .trim()
          .toLowerCase();

      return allTasks.filter(
        (task) => {
          const member =
            getAssignedUser(task);

          const project =
            task.project;

          const matchesUser =
            mode !== 'team' ||
            selectedUser === 'all' ||
            String(
              task.assigned_user_id
            ) ===
              String(
                selectedUser
              );

          const matchesProject =
            selectedProject ===
              'all' ||
            (
              selectedProject ===
                'marketing'
                ? task.source ===
                  'marketing'
                : String(
                    project?.id
                  ) ===
                  String(
                    selectedProject
                  )
            );

          const text = [
            task.title,
            task.description,
            project?.name,
            task.service_name,
            member?.name,
            getFunctionLabel(
              task.function
            ),
            getStatusLabel(
              task.status
            ),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

          const matchesSearch =
            !term ||
            text.includes(term);

          return (
            matchesUser &&
            matchesProject &&
            matchesSearch
          );
        }
      );
    }, [
      allTasks,
      mode,
      selectedUser,
      selectedProject,
      search,
    ]);


  const visibleProjects =
    useMemo(() => {
      const taskProjectIds =
        new Set(
          visibleTasks
            .filter(
              (task) =>
                task.source ===
                'project'
            )
            .map(
              (task) =>
                task.project?.id
            )
            .filter(Boolean)
        );

      return projects.filter(
        (project) =>
          taskProjectIds.has(
            project.id
          )
      );
    }, [
      projects,
      visibleTasks,
    ]);


  /*
  |--------------------------------------------------------------------------
  | MONTH
  |--------------------------------------------------------------------------
  */

  const monthDays =
    useMemo(
      () =>
        getMonthDays(
          anchorDate
        ),
      [anchorDate]
    );


  const today =
    useMemo(
      () =>
        startOfDay(
          new Date()
        ),
      []
    );


  function previousMonth() {
    setAnchorDate(
      (current) =>
        new Date(
          current.getFullYear(),
          current.getMonth() - 1,
          1
        )
    );
  }


  function nextMonth() {
    setAnchorDate(
      (current) =>
        new Date(
          current.getFullYear(),
          current.getMonth() + 1,
          1
        )
    );
  }


  function goToday() {
    const now =
      startOfDay(
        new Date()
      );

    setAnchorDate(
      new Date(
        now.getFullYear(),
        now.getMonth(),
        1
      )
    );

    setSelectedDate(now);
  }


  /*
  |--------------------------------------------------------------------------
  | DAY DATA
  |--------------------------------------------------------------------------
  */

  const selectedDayTasks =
    useMemo(() => {
      return visibleTasks
        .filter(
          (task) => {
            const startMatch =
              task.startDate &&
              isSameDay(
                task.startDate,
                selectedDate
              );

            const dueMatch =
              task.dueDate &&
              isSameDay(
                task.dueDate,
                selectedDate
              );

            return (
              startMatch ||
              dueMatch
            );
          }
        )
        .sort((a, b) => {
          const aTime =
            a.due_at ||
            a.start_at ||
            '';

          const bTime =
            b.due_at ||
            b.start_at ||
            '';

          return String(
            aTime
          ).localeCompare(
            String(
              bTime
            )
          );
        });
    }, [
      visibleTasks,
      selectedDate,
    ]);


  const activeProjectsForSelectedDay =
    useMemo(() => {
      return visibleProjects.filter(
        (project) => {
          const start =
            toDateOnly(
              project.start_date
            );

          const end =
            toDateOnly(
              project.real_end_date ||
                project.planned_end_date
            );

          return isBetweenDay(
            selectedDate,
            start,
            end
          );
        }
      );
    }, [
      visibleProjects,
      selectedDate,
    ]);


  /*
  |--------------------------------------------------------------------------
  | STATS
  |--------------------------------------------------------------------------
  */

  const monthStats =
    useMemo(() => {
      const month =
        anchorDate.getMonth();

      const year =
        anchorDate.getFullYear();

      const inMonth =
        visibleTasks.filter(
          (task) => {
            const candidate =
              task.dueDate ||
              task.startDate;

            return (
              candidate &&
              candidate.getMonth() ===
                month &&
              candidate.getFullYear() ===
                year
            );
          }
        );

      return {
        total:
          inMonth.length,

        pending:
          inMonth.filter(
            (task) =>
              task.status !==
              'completed'
          ).length,

        completed:
          inMonth.filter(
            (task) =>
              task.status ===
              'completed'
          ).length,

        projects:
          visibleProjects.filter(
            (project) => {
              const start =
                toDateOnly(
                  project.start_date
                );

              const end =
                toDateOnly(
                  project.real_end_date ||
                    project.planned_end_date
                );

              return (
                start &&
                end &&
                (
                  start.getMonth() ===
                    month ||
                  end.getMonth() ===
                    month ||
                  isBetweenDay(
                    new Date(
                      year,
                      month,
                      15
                    ),
                    start,
                    end
                  )
                )
              );
            }
          ).length,
      };
    }, [
      visibleTasks,
      visibleProjects,
      anchorDate,
    ]);


  /*
  |--------------------------------------------------------------------------
  | UI
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <div
        className="
          flex
          min-h-[560px]
          items-center
          justify-center
        "
      >
        <motion.div
          initial={{
            opacity: 0,
            y: 8,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="text-center"
        >
          <motion.div
            animate={{
              rotate: 360,
            }}
            transition={{
              repeat: Infinity,
              duration: 1.1,
              ease: 'linear',
            }}
            className="
              mx-auto
              flex
              h-11
              w-11
              items-center
              justify-center
              rounded-[13px]
              border
              border-blue-400/20
              bg-blue-500/10
              text-blue-300
            "
          >
            <CalendarDays className="h-5 w-5" />
          </motion.div>

          <p
            className="
              mt-4
              text-[11px]
              font-medium
              text-slate-500
            "
          >
            Preparando tu calendario...
          </p>
        </motion.div>
      </div>
    );
  }


  return (
    <div
      className="
        mx-auto
        w-full
        max-w-[1380px]
        text-slate-100
      "
    >
      {/* HEADER */}

      <div
        className="
          flex
          flex-col
          gap-3
          xl:flex-row
          xl:items-end
          xl:justify-between
        "
      >
        <div>
          <div
            className="
              mb-1.5
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-fuchsia-400/15
              bg-fuchsia-500/[0.06]
              px-2.5
              py-1
              text-[8px]
              font-semibold
              uppercase
              tracking-[0.14em]
              text-fuchsia-300
            "
          >
            <Sparkles className="h-3.5 w-3.5" />
            Mapa de trabajo
          </div>

          <h1
            className="
              text-[26px]
              font-bold
              tracking-[-0.045em]
              text-white
              sm:text-[29px]
            "
          >
            Calendario
          </h1>

          <p
            className="
              mt-1
              max-w-3xl
              text-[9px]
              leading-4
              text-slate-400
            "
          >
            Visualiza la duración de tus proyectos, fechas de entrega y
            actividades asignadas en un solo mapa mensual.
          </p>
        </div>


        <div
          className="
            flex
            flex-wrap
            items-center
            gap-2
          "
        >
          {canViewTeam && (
            <div
              className="
                inline-flex
                rounded-[10px]
                border
                border-white/[0.08]
                bg-[#0b1420]
                p-1
              "
            >
              <ModeButton
                active={
                  mode === 'mine'
                }
                onClick={() => {
                  setMode('mine');
                  setSelectedUser(
                    'all'
                  );
                }}
              >
                Mi calendario
              </ModeButton>

              <ModeButton
                active={
                  mode === 'team'
                }
                onClick={() =>
                  setMode('team')
                }
              >
                Equipo
              </ModeButton>
            </div>
          )}

          <button
            type="button"
            onClick={() =>
              setShowFilters(
                (current) =>
                  !current
              )
            }
            className="
              inline-flex
              h-9
              items-center
              gap-2
              rounded-[10px]
              border
              border-white/[0.08]
              bg-[#111b2a]
              px-3.5
              text-[9px]
              font-semibold
              text-slate-300
              transition
              hover:border-blue-400/20
              hover:text-blue-300
            "
          >
            <Filter className="h-4 w-4" />
            Filtros
          </button>

          <button
            type="button"
            onClick={goToday}
            className="
              h-9
              rounded-[10px]
              bg-blue-500
              px-3.5
              text-[9px]
              font-bold
              text-white
              transition
              hover:bg-blue-400
            "
          >
            Hoy
          </button>
        </div>
      </div>


      {error && (
        <div
          className="
            mt-5
            flex
            items-start
            gap-2
            rounded-[12px]
            border
            border-rose-400/20
            bg-rose-500/10
            px-4
            py-3
            text-[9px]
            text-rose-300
          "
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}


      {/* FILTERS */}

      <AnimatePresence initial={false}>
        {showFilters && (
          <motion.section
            initial={{
              opacity: 0,
              height: 0,
              y: -6,
            }}
            animate={{
              opacity: 1,
              height: 'auto',
              y: 0,
            }}
            exit={{
              opacity: 0,
              height: 0,
              y: -6,
            }}
            className="overflow-hidden"
          >
            <div
              className="
                mt-5
                grid
                gap-3
                rounded-[16px]
                border
                border-white/[0.08]
                bg-[#111b2a]
                p-3.5
                md:grid-cols-3
              "
            >
              <label>
                <span className={labelClass}>
                  Buscar
                </span>

                <div className="relative">
                  <Search
                    className="
                      absolute
                      left-3.5
                      top-1/2
                      h-4
                      w-4
                      -translate-y-1/2
                      text-slate-600
                    "
                  />

                  <input
                    value={search}
                    onChange={(event) =>
                      setSearch(
                        event.target.value
                      )
                    }
                    placeholder="Actividad, proyecto, integrante..."
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </label>


              {mode === 'team' &&
                canViewTeam && (
                  <label>
                    <span className={labelClass}>
                      Integrante
                    </span>

                    <select
                      value={selectedUser}
                      onChange={(event) =>
                        setSelectedUser(
                          event.target.value
                        )
                      }
                      className={inputClass}
                    >
                      <option value="all">
                        Todos los integrantes
                      </option>

                      {teamMembers.map(
                        (member) => (
                          <option
                            key={member.id}
                            value={member.id}
                          >
                            {member.name}
                          </option>
                        )
                      )}
                    </select>
                  </label>
                )}


              <label>
                <span className={labelClass}>
                  Proyecto / área
                </span>

                <select
                  value={selectedProject}
                  onChange={(event) =>
                    setSelectedProject(
                      event.target.value
                    )
                  }
                  className={inputClass}
                >
                  <option value="all">
                    Todo
                  </option>

                  <option value="marketing">
                    Marketing TCC
                  </option>

                  {projects.map(
                    (project) => (
                      <option
                        key={project.id}
                        value={project.id}
                      >
                        {project.name}
                      </option>
                    )
                  )}
                </select>
              </label>
            </div>
          </motion.section>
        )}
      </AnimatePresence>


      {/* SUMMARY */}

      <section
        className="
          mt-4
          grid
          gap-2.5
          sm:grid-cols-2
          xl:grid-cols-4
        "
      >
        <SummaryCard
          icon={BriefcaseBusiness}
          label="Proyectos visibles"
          value={
            monthStats.projects
          }
        />

        <SummaryCard
          icon={ListChecks}
          label="Actividades del mes"
          value={monthStats.total}
        />

        <SummaryCard
          icon={Clock3}
          label="Pendientes"
          value={monthStats.pending}
        />

        <SummaryCard
          icon={CheckCircle2}
          label="Completadas"
          value={monthStats.completed}
        />
      </section>


      {/* MAIN CALENDAR + AGENDA */}

      <section
        className="
          mt-4
          grid
          gap-3
          xl:grid-cols-[minmax(0,1fr)_310px]
        "
      >
        <div
          className="
            overflow-hidden
            rounded-[18px]
            border
            border-white/[0.08]
            bg-[#101a29]
          "
        >
          {/* MONTH NAV */}

          <div
            className="
              flex
              flex-col
              gap-3
              border-b
              border-white/[0.07]
              bg-[#0d1725]
              px-4
              py-2.5
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div>
              <p
                className="
                  text-[8px]
                  font-semibold
                  uppercase
                  tracking-[0.14em]
                  text-slate-600
                "
              >
                Vista mensual
              </p>

              <h2
                className="
                  mt-0.5
                  text-[16px]
                  font-bold
                  tracking-[-0.025em]
                  text-white
                "
              >
                {formatMonthTitle(
                  anchorDate
                )}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <NavButton
                onClick={previousMonth}
                label="Mes anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </NavButton>

              <NavButton
                onClick={nextMonth}
                label="Mes siguiente"
              >
                <ChevronRight className="h-4 w-4" />
              </NavButton>
            </div>
          </div>


          {/* WEEK HEADER */}

          <div
            className="
              grid
              grid-cols-7
              border-b
              border-white/[0.07]
              bg-[#0b1420]
            "
          >
            {WEEK_DAYS.map(
              (day) => (
                <div
                  key={day}
                  className="
                    px-2
                    py-2.5
                    text-center
                    text-[7px]
                    font-bold
                    uppercase
                    tracking-[0.12em]
                    text-slate-600
                  "
                >
                  {day}
                </div>
              )
            )}
          </div>


          {/* MONTH GRID */}

          <AnimatePresence
            mode="wait"
            initial={false}
          >
            <motion.div
              key={`${anchorDate.getFullYear()}-${anchorDate.getMonth()}`}
              initial={{
                opacity: 0,
                x: 20,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              exit={{
                opacity: 0,
                x: -20,
              }}
              transition={{
                duration: 0.22,
                ease: 'easeOut',
              }}
            >
              {Array.from(
                { length: 6 },
                (_, weekIndex) =>
                  monthDays.slice(
                    weekIndex * 7,
                    weekIndex * 7 + 7
                  )
              ).map((week, weekIndex) => (
                <CalendarWeek
                  key={`${week[0].toISOString()}-${weekIndex}`}
                  week={week}
                  anchorDate={anchorDate}
                  selectedDate={selectedDate}
                  today={today}
                  tasks={visibleTasks}
                  projects={visibleProjects}
                  onSelect={setSelectedDate}
                  navigate={navigate}
                />
              ))}
            </motion.div>
          </AnimatePresence>


          {/* LEGEND */}

          <div
            className="
              flex
              flex-wrap
              gap-x-4
              gap-y-1.5
              border-t
              border-white/[0.07]
              bg-[#0b1420]
              px-4
              py-2.5
            "
          >
            <Legend
              className="bg-fuchsia-400"
              label="Duración de proyectos (color por proyecto)"
            />

            <Legend
              className="bg-blue-400"
              label="Actividad de proyecto"
            />

            <Legend
              className="bg-violet-400"
              label="Marketing TCC"
            />

            <Legend
              className="bg-emerald-400"
              label="Completada"
            />
          </div>
        </div>


        {/* DAY AGENDA */}

        <DayAgenda
          date={selectedDate}
          tasks={selectedDayTasks}
          activeProjects={
            activeProjectsForSelectedDay
          }
          navigate={navigate}
        />
      </section>
    </div>
  );
}


/*
|--------------------------------------------------------------------------
| CALENDAR DAY
|--------------------------------------------------------------------------
*/

function CalendarWeek({
  week,
  anchorDate,
  selectedDate,
  today,
  tasks,
  projects,
  onSelect,
  navigate,
}) {
  const weekStart =
    startOfDay(week[0]);

  const weekEnd =
    endOfDay(week[6]);

  const allSegments =
    projects
      .map((project) => {
        const projectStart =
          toDateOnly(
            project.start_date
          );

        const projectEnd =
          toDateOnly(
            project.real_end_date ||
              project.planned_end_date
          );

        if (
          !projectStart ||
          !projectEnd ||
          projectEnd < weekStart ||
          projectStart > weekEnd
        ) {
          return null;
        }

        let startColumn = 0;
        let endColumn = 6;

        for (
          let index = 0;
          index < week.length;
          index += 1
        ) {
          if (
            isBetweenDay(
              week[index],
              projectStart,
              projectEnd
            )
          ) {
            startColumn = index;
            break;
          }
        }

        for (
          let index = week.length - 1;
          index >= 0;
          index -= 1
        ) {
          if (
            isBetweenDay(
              week[index],
              projectStart,
              projectEnd
            )
          ) {
            endColumn = index;
            break;
          }
        }

        return {
          project,
          projectStart,
          projectEnd,
          startColumn,
          endColumn,
          startsThisWeek:
            projectStart >= weekStart &&
            projectStart <= weekEnd,
          endsThisWeek:
            projectEnd >= weekStart &&
            projectEnd <= weekEnd,
        };
      })
      .filter(Boolean);

  const visibleSegments =
    allSegments.slice(0, 3);

  const hiddenCount =
    Math.max(
      0,
      allSegments.length - 3
    );

  return (
    <div
      className="
        relative
        grid
        grid-cols-7
        border-b
        border-white/[0.055]
        last:border-b-0
      "
    >
      {week.map((day, index) => (
        <CalendarDay
          key={day.toISOString()}
          day={day}
          index={index}
          anchorDate={anchorDate}
          selectedDate={selectedDate}
          today={today}
          tasks={tasks}
          onSelect={onSelect}
        />
      ))}

      {/* CONTINUOUS PROJECT TIMELINES */}
      <div
        className="
          pointer-events-none
          absolute
          inset-x-0
          top-[38px]
          z-20
          h-[56px]
        "
      >
        {visibleSegments.map(
          (segment, laneIndex) => {
            const tone =
              getProjectTone(
                segment.project.id
              );
            const left =
              `${(
                segment.startColumn /
                7
              ) * 100}%`;

            const width =
              `${(
                (
                  segment.endColumn -
                  segment.startColumn +
                  1
                ) /
                7
              ) * 100}%`;

            return (
              <motion.button
                key={
                  segment.project.id
                }
                type="button"
                title={`${segment.project.name} · ${formatShortDate(
                  segment.project.start_date
                )} → ${formatShortDate(
                  segment.project.real_end_date ||
                    segment.project.planned_end_date
                )}`}
                initial={{
                  opacity: 0,
                  scaleX: 0.86,
                }}
                animate={{
                  opacity: 1,
                  scaleX: 1,
                }}
                transition={{
                  duration: 0.28,
                  delay:
                    laneIndex * 0.04,
                  ease: 'easeOut',
                }}
                onClick={() =>
                  navigate(
                    `/tccwork/proyectos/${segment.project.id}`
                  )
                }
                className={`
                  pointer-events-auto
                  absolute
                  h-[16px]
                  overflow-hidden
                  border-y
                  bg-gradient-to-r
                  px-2
                  text-left
                  text-[6.5px]
                  font-bold
                  leading-[14px]
                  tracking-[0.01em]
                  shadow-[0_0_18px_rgba(0,0,0,.08)]
                  transition

                  ${tone.bar}
                  ${tone.hover}

                  ${
                    segment.startsThisWeek
                      ? 'rounded-l-[7px] border-l'
                      : 'rounded-l-none border-l-0'
                  }

                  ${
                    segment.endsThisWeek
                      ? 'rounded-r-[7px] border-r'
                      : 'rounded-r-none border-r-0'
                  }
                `}
                style={{
                  left,
                  width,
                  top:
                    `${laneIndex * 18}px`,
                  transformOrigin:
                    'left center',
                }}
              >
                <span
                  className="
                    flex
                    min-w-0
                    items-center
                    gap-1.5
                  "
                >
                  <span
                    className="
                      h-1.5
                      w-1.5
                      shrink-0
                      rounded-full
                      ${tone.dot}
                    "
                  />

                  <span className="truncate">
                    {segment.project.name}
                    {segment.startsThisWeek
                      ? ' · INICIO'
                      : ''}
                    {segment.endsThisWeek
                      ? ' · FINAL'
                      : ''}
                  </span>
                </span>
              </motion.button>
            );
          }
        )}

        {hiddenCount > 0 && (
          <motion.div
            initial={{
              opacity: 0,
              y: 4,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="
              pointer-events-auto
              absolute
              right-2
              top-[60px]
              rounded-full
              border
              border-white/[0.09]
              bg-[#111b2a]/95
              px-2.5
              py-1
              text-[7px]
              font-bold
              text-slate-300
              shadow-[0_8px_20px_rgba(0,0,0,.2)]
              backdrop-blur
            "
            title={`${hiddenCount} proyecto(s) adicional(es) activo(s) esta semana`}
          >
            +{hiddenCount} proyecto{hiddenCount === 1 ? '' : 's'}
          </motion.div>
        )}
      </div>
    </div>
  );
}


function CalendarDay({
  day,
  index,
  anchorDate,
  selectedDate,
  today,
  tasks,
  onSelect,
}) {
  const currentMonth =
    day.getMonth() ===
      anchorDate.getMonth();

  const selected =
    isSameDay(
      day,
      selectedDate
    );

  const isToday =
    isSameDay(
      day,
      today
    );

  const dayTasks =
    tasks.filter(
      (task) =>
        (
          task.startDate &&
          isSameDay(
            task.startDate,
            day
          )
        ) ||
        (
          task.dueDate &&
          isSameDay(
            task.dueDate,
            day
          )
        )
    );

  return (
    <motion.button
      type="button"
      onClick={() =>
        onSelect(
          startOfDay(day)
        )
      }
      whileHover={{
        backgroundColor:
          'rgba(30, 52, 82, .58)',
      }}
      whileTap={{
        scale: 0.992,
      }}
      className={`
        relative
        min-h-[96px]
        overflow-hidden
        border-r
        border-white/[0.055]
        p-2
        pt-2
        text-left
        outline-none
        transition
        sm:min-h-[104px]
        xl:min-h-[112px]

        ${
          index === 6
            ? 'border-r-0'
            : ''
        }

        ${
          selected
            ? 'bg-blue-500/[0.08] ring-1 ring-inset ring-blue-400/25'
            : 'bg-[#101a29]'
        }

        ${
          currentMonth
            ? ''
            : 'opacity-35'
        }
      `}
    >
      <div
        className="
          relative
          z-30
          flex
          items-start
          justify-between
          gap-1
        "
      >
        <span
          className={`
            flex
            h-6
            min-w-6
            items-center
            justify-center
            rounded-[8px]
            px-1.5
            text-[9px]
            font-bold

            ${
              isToday
                ? 'bg-blue-500 text-white shadow-[0_0_18px_rgba(59,130,246,.22)]'
                : selected
                  ? 'bg-white/[0.08] text-white'
                  : 'text-slate-400'
            }
          `}
        >
          {day.getDate()}
        </span>

        {dayTasks.length > 0 && (
          <motion.span
            initial={{
              scale: 0.7,
              opacity: 0,
            }}
            animate={{
              scale: 1,
              opacity: 1,
            }}
            className="
              flex
              h-6
              min-w-6
              items-center
              justify-center
              rounded-full
              border
              border-blue-400/20
              bg-blue-500/10
              px-1.5
              text-[8px]
              font-bold
              text-blue-300
            "
          >
            {dayTasks.length}
          </motion.span>
        )}
      </div>

      {/* ACTIVITY MARKERS */}
      <div
        className="
          absolute
          bottom-2.5
          left-2.5
          right-2.5
          z-30
          flex
          flex-wrap
          gap-1.5
        "
      >
        {dayTasks
          .slice(0, 5)
          .map(
            (task) => (
              <motion.span
                key={`${task.source}-${task.id}`}
                initial={{
                  opacity: 0,
                  scale: 0.5,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                title={task.title}
                className={`
                  h-1.5
                  w-1.5
                  rounded-full

                  ${
                    task.status ===
                    'completed'
                      ? 'bg-emerald-400'
                      : task.source ===
                          'marketing'
                        ? 'bg-violet-400'
                        : 'bg-blue-400'
                  }
                `}
              />
            )
          )}

        {dayTasks.length > 5 && (
          <span
            className="
              text-[7px]
              font-semibold
              text-slate-500
            "
          >
            +{dayTasks.length - 5}
          </span>
        )}
      </div>
    </motion.button>
  );
}


/*
|--------------------------------------------------------------------------
| DAY AGENDA
|--------------------------------------------------------------------------
*/

function DayAgenda({
  date,
  tasks,
  activeProjects,
  navigate,
}) {
  return (
    <motion.aside
      key={date.toISOString()}
      initial={{
        opacity: 0,
        y: 8,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.2,
      }}
      className="
        overflow-hidden
        rounded-[18px]
        border
        border-white/[0.08]
        bg-[#101a29]
        xl:sticky
        xl:top-[82px]
        2xl:self-start
      "
    >
      <div
        className="
          border-b
          border-white/[0.07]
          bg-[#0d1725]
          p-3.5
        "
      >
        <p
          className="
            text-[8px]
            font-semibold
            uppercase
            tracking-[0.14em]
            text-blue-400
          "
        >
          Recordatorios del día
        </p>

        <h3
          className="
            mt-1.5
            text-[15px]
            font-bold
            capitalize
            text-white
          "
        >
          {formatLongDate(date)}
        </h3>
      </div>


      {activeProjects.length > 0 && (
        <div
          className="
            border-b
            border-white/[0.07]
            p-3.5
          "
        >
          <p className={sectionLabelClass}>
            Proyectos activos ese día
          </p>

          <div className="mt-2 space-y-2">
            {activeProjects.map(
              (project) => {
                const tone =
                  getProjectTone(
                    project.id
                  );

                return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() =>
                    navigate(
                      `/tccwork/proyectos/${project.id}`
                    )
                  }
                  className="
                    group
                    flex
                    w-full
                    items-center
                    gap-3
                    rounded-[11px]
                    border
                    px-3
                    py-2.5
                    text-left
                    transition
                    ${tone.badge}
                  "
                >
                  <div
                    className="
                      flex
                      h-8
                      w-8
                      shrink-0
                      items-center
                      justify-center
                      rounded-[9px]
                      ${tone.icon}
                    "
                  >
                    <BriefcaseBusiness className="h-4 w-4" />
                  </div>

                  <div className="min-w-0">
                    <p
                      className="
                        truncate
                        text-[9px]
                        font-semibold
                        text-slate-200
                      "
                    >
                      {project.name}
                    </p>

                    <p
                      className="
                        mt-0.5
                        text-[8px]
                        text-slate-500
                      "
                    >
                      {formatShortDate(
                        project.start_date
                      )}
                      {' → '}
                      {formatShortDate(
                        project.real_end_date ||
                          project.planned_end_date
                      )}
                    </p>
                  </div>
                </button>
                );
              }
            )}
          </div>
        </div>
      )}


      <div className="p-4">
        <div
          className="
            flex
            items-center
            justify-between
            gap-3
          "
        >
          <p className={sectionLabelClass}>
            Actividades
          </p>

          <span
            className="
              rounded-full
              border
              border-white/[0.08]
              bg-white/[0.03]
              px-2
              py-1
              text-[8px]
              font-semibold
              text-slate-500
            "
          >
            {tasks.length}
          </span>
        </div>


        {tasks.length === 0 ? (
          <div
            className="
              flex
              min-h-[145px]
              items-center
              justify-center
              text-center
            "
          >
            <div>
              <CalendarDays
                className="
                  mx-auto
                  h-7
                  w-7
                  text-slate-700
                "
              />

              <p
                className="
                  mt-3
                  text-[9px]
                  font-semibold
                  text-slate-400
                "
              >
                Día libre
              </p>

              <p
                className="
                  mt-1
                  text-[8px]
                  text-slate-600
                "
              >
                No hay entregas o inicios registrados para esta fecha.
              </p>
            </div>
          </div>
        ) : (
          <div
            className="
              mt-3
              space-y-2.5
            "
          >
            {tasks.map(
              (task) => (
                <AgendaTaskCard
                  key={`${task.source}-${task.id}`}
                  task={task}
                  navigate={navigate}
                  date={date}
                />
              )
            )}
          </div>
        )}
      </div>
    </motion.aside>
  );
}


function AgendaTaskCard({
  task,
  navigate,
  date,
}) {
  const member =
    getAssignedUser(task);

  const isStart =
    task.startDate &&
    isSameDay(
      task.startDate,
      date
    );

  const isDue =
    task.dueDate &&
    isSameDay(
      task.dueDate,
      date
    );

  return (
    <motion.div
      layout
      initial={{
        opacity: 0,
        x: 8,
      }}
      animate={{
        opacity: 1,
        x: 0,
      }}
      className="
        rounded-[12px]
        border
        border-white/[0.07]
        bg-[#0b1420]
        p-3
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
          <div
            className="
              flex
              flex-wrap
              items-center
              gap-1.5
            "
          >
            <span
              className={`
                inline-flex
                items-center
                gap-1
                rounded-full
                border
                px-2
                py-1
                text-[7px]
                font-semibold

                ${
                  task.source ===
                  'marketing'
                    ? 'border-violet-400/20 bg-violet-500/10 text-violet-300'
                    : 'border-blue-400/20 bg-blue-500/10 text-blue-300'
                }
              `}
            >
              {task.source ===
              'marketing' ? (
                <Megaphone className="h-3 w-3" />
              ) : (
                <BriefcaseBusiness className="h-3 w-3" />
              )}

              {task.sourceLabel}
            </span>

            {isStart && (
              <span
                className="
                  text-[7px]
                  font-semibold
                  text-cyan-300
                "
              >
                Inicio
              </span>
            )}

            {isDue && (
              <span
                className="
                  text-[7px]
                  font-semibold
                  text-amber-300
                "
              >
                Entrega
              </span>
            )}
          </div>

          <p
            className="
              mt-2
              text-[9px]
              font-semibold
              leading-4
              text-white
            "
          >
            {task.title}
          </p>

          <p
            className="
              mt-1
              text-[8px]
              text-slate-500
            "
          >
            {task.source ===
            'marketing'
              ? task.service_name ||
                'Marketing TCC'
              : task.project?.name ||
                'Proyecto'}
          </p>
        </div>

        <span
          className={`
            shrink-0
            rounded-full
            border
            px-2
            py-1
            text-[7px]
            font-semibold
            ${statusClasses(
              task.status
            )}
          `}
        >
          {getStatusLabel(
            task.status
          )}
        </span>
      </div>


      <div
        className="
          mt-3
          grid
          grid-cols-2
          gap-2
        "
      >
        <MiniInfo
          label="Responsable"
          value={
            member?.name ||
            'Sin asignar'
          }
        />

        <MiniInfo
          label="Progreso"
          value={`${Number(
            task.progress || 0
          )}%`}
        />

        <MiniInfo
          label="Prioridad"
          value={
            getPriorityLabel(
              task.priority
            )
          }
        />

        <MiniInfo
          label="Área"
          value={
            task.source ===
            'marketing'
              ? 'Marketing'
              : getFunctionLabel(
                  task.function
                )
          }
        />
      </div>


      <div
        className="
          mt-3
          flex
          gap-2
        "
      >
        {task.source ===
          'project' &&
          task.project?.id && (
            <button
              type="button"
              onClick={() =>
                navigate(
                  `/tccwork/proyectos/${task.project.id}`
                )
              }
              className="
                inline-flex
                h-8
                flex-1
                items-center
                justify-center
                gap-2
                rounded-[8px]
                border
                border-white/[0.08]
                bg-white/[0.03]
                text-[8px]
                font-semibold
                text-slate-400
                transition
                hover:border-blue-400/20
                hover:text-blue-300
              "
            >
              <Eye className="h-3.5 w-3.5" />
              Ver proyecto
            </button>
          )}

        {task.source ===
          'marketing' && (
            <button
              type="button"
              onClick={() =>
                navigate(
                  '/tccwork/marketing'
                )
              }
              className="
                inline-flex
                h-8
                flex-1
                items-center
                justify-center
                gap-2
                rounded-[8px]
                border
                border-violet-400/15
                bg-violet-500/[0.06]
                text-[8px]
                font-semibold
                text-violet-300
              "
            >
              <Megaphone className="h-3.5 w-3.5" />
              Ir a Marketing
            </button>
          )}
      </div>
    </motion.div>
  );
}


/*
|--------------------------------------------------------------------------
| SMALL COMPONENTS
|--------------------------------------------------------------------------
*/

function ModeButton({
  active,
  onClick,
  children,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        rounded-[8px]
        px-3.5
        py-2
        text-[9px]
        font-semibold
        transition

        ${
          active
            ? 'bg-blue-500 text-white'
            : 'text-slate-500 hover:bg-white/[0.04] hover:text-slate-200'
        }
      `}
    >
      {children}
    </button>
  );
}


function NavButton({
  onClick,
  children,
  label,
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="
        flex
        h-9
        w-9
        items-center
        justify-center
        rounded-[9px]
        border
        border-white/[0.08]
        bg-white/[0.03]
        text-slate-400
        transition
        hover:border-blue-400/20
        hover:bg-blue-500/10
        hover:text-blue-300
      "
    >
      {children}
    </button>
  );
}


function SummaryCard({
  icon: Icon,
  label,
  value,
}) {
  return (
    <motion.div
      whileHover={{
        y: -2,
      }}
      className="
        rounded-[14px]
        border
        border-white/[0.07]
        bg-[#111b2a]
        p-4
      "
    >
      <div
        className="
          flex
          items-center
          gap-3
        "
      >
        <div
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-[10px]
            bg-blue-500/10
            text-blue-300
          "
        >
          <Icon className="h-4 w-4" />
        </div>

        <div>
          <p
            className="
              text-[8px]
              uppercase
              tracking-[0.11em]
              text-slate-600
            "
          >
            {label}
          </p>

          <p
            className="
              mt-1
              text-[19px]
              font-bold
              text-white
            "
          >
            {value}
          </p>
        </div>
      </div>
    </motion.div>
  );
}


function Legend({
  className,
  label,
}) {
  return (
    <div
      className="
        flex
        items-center
        gap-2
        text-[8px]
        text-slate-500
      "
    >
      <span
        className={`
          h-2
          w-2
          rounded-full
          ${className}
        `}
      />

      {label}
    </div>
  );
}


function MiniInfo({
  label,
  value,
}) {
  return (
    <div>
      <p
        className="
          text-[7px]
          uppercase
          tracking-[0.09em]
          text-slate-600
        "
      >
        {label}
      </p>

      <p
        className="
          mt-1
          truncate
          text-[8px]
          font-medium
          text-slate-300
        "
      >
        {value}
      </p>
    </div>
  );
}


const inputClass = `
  h-10
  w-full
  rounded-[9px]
  border
  border-white/[0.08]
  bg-[#0b1420]
  px-3
  text-[10px]
  text-slate-200
  outline-none
  transition
  focus:border-blue-400/30
  focus:ring-4
  focus:ring-blue-500/[0.07]
`;

const labelClass = `
  mb-2
  block
  text-[8px]
  font-semibold
  uppercase
  tracking-[0.1em]
  text-slate-500
`;

const sectionLabelClass = `
  text-[8px]
  font-semibold
  uppercase
  tracking-[0.12em]
  text-slate-600
`;