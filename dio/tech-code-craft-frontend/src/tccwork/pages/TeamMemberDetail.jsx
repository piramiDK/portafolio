import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  Clock3,
  Eye,
  ListChecks,
  Mail,
  Search,
  ShieldCheck,
  UserRoundCheck,
} from 'lucide-react';

import {
  useNavigate,
  useParams,
} from 'react-router-dom';

import { tccworkApi } from '../services/tccworkApi';
import { useTccWorkAuth } from '../context/TccWorkAuthContext';


/* =========================================================
   CONFIGURACIÓN
========================================================= */

const PROJECTS_PER_PAGE = 6;
const TASKS_PER_PAGE = 8;


/* =========================================================
   HELPERS
========================================================= */

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) =>
      word.charAt(0).toUpperCase()
    )
    .join('');
}


function getRoleLabel(role) {
  const roles = {
    admin: 'Administrador',
    subadmin: 'Subadministrador',
    programmer: 'Integrante',
  };

  return roles[role] || role;
}


function getFunctionLabel(value) {
  const labels = {
    planner: 'Planificación',
    designer: 'Diseño UI/UX y Prototipado',
    frontend: 'Front-End',
    backend: 'Backend',
    support: 'Soporte / DevOps',
    subadmin: 'Subadministración',
  };

  return labels[value] || value;
}


function getTaskStatusLabel(value) {
  const labels = {
    pending: 'Pendiente',
    in_progress: 'En progreso',
    review: 'En revisión',
    completed: 'Completada',
    blocked: 'Bloqueada',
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


function formatDate(value) {
  if (!value) {
    return 'Sin fecha límite';
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return 'Sin fecha límite';
  }

  return new Intl.DateTimeFormat(
    'es-VE',
    {
      dateStyle: 'medium',
      timeStyle: 'short',
    }
  ).format(date);
}


function getStatusTone(status) {
  const tones = {
    pending:
      'border-slate-400/20 bg-slate-500/10 text-slate-300',

    in_progress:
      'border-blue-400/20 bg-blue-500/10 text-blue-300',

    review:
      'border-violet-400/20 bg-violet-500/10 text-violet-300',

    completed:
      'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',

    blocked:
      'border-red-400/20 bg-red-500/10 text-red-300',
  };

  return (
    tones[status] ||
    'border-slate-400/20 bg-slate-500/10 text-slate-300'
  );
}


function getPriorityTone(priority) {
  const tones = {
    low:
      'border-slate-400/20 bg-slate-500/10 text-slate-300',

    medium:
      'border-blue-400/20 bg-blue-500/10 text-blue-300',

    high:
      'border-amber-400/20 bg-amber-500/10 text-amber-300',

    urgent:
      'border-red-400/20 bg-red-500/10 text-red-300',
  };

  return (
    tones[priority] ||
    'border-slate-400/20 bg-slate-500/10 text-slate-300'
  );
}


/* =========================================================
   COMPONENTE
========================================================= */

export default function TccWorkTeamMemberDetail() {
  const { id } =
    useParams();

  const navigate =
    useNavigate();

  const { user: authUser } =
    useTccWorkAuth();

  const isProgrammer =
    authUser?.role ===
    'programmer';

  const isOwnProfile =
    String(authUser?.id) ===
    String(id);

  const canViewTasks =
    !isProgrammer ||
    isOwnProfile;

  const [
    member,
    setMember,
  ] =
    useState(null);

  const [
    ownMember,
    setOwnMember,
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

  const [
    projectSearch,
    setProjectSearch,
  ] =
    useState('');

  const [
    taskSearch,
    setTaskSearch,
  ] =
    useState('');

  const [
    projectPage,
    setProjectPage,
  ] =
    useState(1);

  const [
    taskPage,
    setTaskPage,
  ] =
    useState(1);


  /* =======================================================
     CARGAR USUARIO
  ======================================================= */

  useEffect(() => {
    async function loadMember() {
      setLoading(true);
      setError('');

      try {
        const data =
          await tccworkApi.teamMember(
            id
          );

        setMember(
          data?.user || null
        );

        if (
          isProgrammer &&
          !isOwnProfile &&
          authUser?.id
        ) {
          const ownData =
            await tccworkApi.teamMember(
              authUser.id
            );

          setOwnMember(
            ownData?.user || null
          );
        } else {
          setOwnMember(
            data?.user || null
          );
        }
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            'No se pudo cargar el integrante.'
        );
      } finally {
        setLoading(false);
      }
    }

    loadMember();
  }, [
    id,
    authUser?.id,
    isProgrammer,
    isOwnProfile,
  ]);


  /* =======================================================
     ASIGNACIONES
  ======================================================= */

  const memberships =
    useMemo(() => {
      const targetMemberships =
        (
          member?.project_memberships ||
          []
        ).filter(
          (membership) =>
            membership.function !==
            'marketing'
        );

      if (
        !isProgrammer ||
        isOwnProfile
      ) {
        return targetMemberships;
      }

      const myProjectIds =
        new Set(
          (
            ownMember
              ?.project_memberships ||
            []
          )
            .filter(
              (membership) =>
                membership.function !==
                'marketing'
            )
            .map(
              (membership) =>
                membership.project?.id
            )
            .filter(Boolean)
            .map(String)
        );

      return targetMemberships.filter(
        (membership) =>
          membership.project?.id &&
          myProjectIds.has(
            String(
              membership.project.id
            )
          )
      );
    }, [
      member,
      ownMember,
      isProgrammer,
      isOwnProfile,
    ]);


  const groupedProjects =
    useMemo(() => {
      const groups =
        new Map();

      memberships.forEach(
        (membership) => {
          const project =
            membership.project;

          if (!project?.id) {
            return;
          }

          const key =
            String(project.id);

          if (!groups.has(key)) {
            groups.set(key, {
              project,
              memberships: [],
              functions: [],
              memberProgress: Number(
                membership.member_progress ?? 0
              ),
              memberTasksTotal: Number(
                membership.member_tasks_total ?? 0
              ),
              memberTasksCompleted: Number(
                membership.member_tasks_completed ?? 0
              ),
            });
          }

          const group =
            groups.get(key);

          group.memberships.push(
            membership
          );

          if (
            membership.function &&
            !group.functions.includes(
              membership.function
            )
          ) {
            group.functions.push(
              membership.function
            );
          }
        }
      );

      return Array.from(
        groups.values()
      );
    }, [memberships]);


  const filteredProjects =
    useMemo(() => {
      const term =
        projectSearch
          .trim()
          .toLowerCase();

      if (!term) {
        return groupedProjects;
      }

      return groupedProjects.filter(
        (group) => {
          const searchableText = [
            group.project?.name,
            group.project?.status,
            ...group.functions.map(
              (functionKey) =>
                getFunctionLabel(
                  functionKey
                )
            ),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

          return searchableText.includes(
            term
          );
        }
      );
    }, [
      groupedProjects,
      projectSearch,
    ]);


  /* =======================================================
     ACTIVIDADES
  ======================================================= */

  const tasks =
    useMemo(() => {
      if (!canViewTasks) {
        return [];
      }

      return (
        member?.assigned_tasks ||
        []
      );
    }, [
      member,
      canViewTasks,
    ]);


  const filteredTasks =
    useMemo(() => {
      const term =
        taskSearch
          .trim()
          .toLowerCase();

      if (!term) {
        return tasks;
      }

      return tasks.filter(
        (task) => {
          const text = [
            task.title,
            task.description,
            task.project?.name,
            task.function,
            getFunctionLabel(
              task.function
            ),
            task.status,
            getTaskStatusLabel(
              task.status
            ),
            task.priority,
            getPriorityLabel(
              task.priority
            ),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

          return text.includes(term);
        }
      );
    }, [
      tasks,
      taskSearch,
    ]);


  const taskStats =
    useMemo(() => {
      return {
        total:
          tasks.length,

        pending:
          tasks.filter(
            (task) =>
              task.status ===
              'pending'
          ).length,

        inProgress:
          tasks.filter(
            (task) =>
              task.status ===
              'in_progress'
          ).length,

        review:
          tasks.filter(
            (task) =>
              task.status ===
              'review'
          ).length,

        completed:
          tasks.filter(
            (task) =>
              task.status ===
              'completed'
          ).length,

        blocked:
          tasks.filter(
            (task) =>
              task.status ===
              'blocked'
          ).length,
      };
    }, [tasks]);


  const upcomingTasks =
    useMemo(() => {
      return tasks.filter(
        (task) =>
          task.status !==
          'completed'
      ).length;
    }, [tasks]);


  /* =======================================================
     PAGINACIÓN
  ======================================================= */

  const projectTotalPages =
    Math.max(
      1,
      Math.ceil(
        filteredProjects.length /
          PROJECTS_PER_PAGE
      )
    );

  const taskTotalPages =
    Math.max(
      1,
      Math.ceil(
        filteredTasks.length /
          TASKS_PER_PAGE
      )
    );


  useEffect(() => {
    setProjectPage(1);
  }, [projectSearch]);


  useEffect(() => {
    setTaskPage(1);
  }, [taskSearch]);


  useEffect(() => {
    if (
      projectPage >
      projectTotalPages
    ) {
      setProjectPage(
        projectTotalPages
      );
    }
  }, [
    projectPage,
    projectTotalPages,
  ]);


  useEffect(() => {
    if (
      taskPage >
      taskTotalPages
    ) {
      setTaskPage(
        taskTotalPages
      );
    }
  }, [
    taskPage,
    taskTotalPages,
  ]);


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


  const paginatedTasks =
    useMemo(() => {
      const start =
        (
          taskPage - 1
        ) *
        TASKS_PER_PAGE;

      return filteredTasks.slice(
        start,
        start +
          TASKS_PER_PAGE
      );
    }, [
      filteredTasks,
      taskPage,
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
              h-10
              w-10
              animate-spin
              rounded-full
              border-2
              border-blue-400/20
              border-t-blue-400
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
            Cargando perfil...
          </p>

        </div>
      </div>
    );
  }


  /* =======================================================
     ERROR
  ======================================================= */

  if (
    error ||
    !member
  ) {
    return (
      <div
        className="
          mx-auto
          max-w-3xl
        "
      >

        <button
          type="button"
          onClick={() =>
            navigate(
              '/tccwork/equipo'
            )
          }
          className="
            group
            flex
            items-center
            gap-2
            text-[11px]
            font-semibold
            text-slate-500

            transition

            hover:text-blue-300
          "
        >
          <ArrowLeft
            strokeWidth={1.8}
            className="
              h-4
              w-4

              transition-transform

              group-hover:-translate-x-1
            "
          />

          Volver al equipo
        </button>


        <div
          className="
            mt-6
            rounded-[14px]
            border
            border-red-400/20
            bg-red-500/10
            p-5
            text-[11px]
            font-medium
            text-red-300
          "
        >
          {error ||
            'No encontramos este integrante.'}
        </div>

      </div>
    );
  }


  /* =======================================================
     DATOS VISUALES
  ======================================================= */

  const isActive =
    member.status === 'active';

  const isAdmin =
    member.role === 'admin';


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
          VOLVER
      ===================================================== */}

      <button
        type="button"
        onClick={() =>
          navigate(
            '/tccwork/equipo'
          )
        }
        className="
          group
          flex
          items-center
          gap-2
          text-[11px]
          font-semibold
          text-slate-500

          transition

          hover:text-blue-300
        "
      >
        <ArrowLeft
          strokeWidth={1.8}
          className="
            h-4
            w-4

            transition-transform

            group-hover:-translate-x-1
          "
        />

        Volver al equipo
      </button>


      {/* =====================================================
          PERFIL
      ===================================================== */}

      <section
        className="
          relative
          mt-5
          overflow-hidden
          rounded-[18px]
          border
          border-white/[0.08]
          bg-[#111b2a]
          p-5

          shadow-[0_20px_50px_rgba(0,0,0,.20)]

          sm:p-6
        "
      >

        <div
          className="
            pointer-events-none
            absolute
            -right-24
            -top-24
            h-64
            w-64
            rounded-full
            bg-blue-500/10
            blur-[100px]
          "
        />


        <div
          className="
            relative
            flex
            flex-col
            gap-5

            lg:flex-row
            lg:items-center
            lg:justify-between
          "
        >

          <div
            className="
              flex
              flex-col
              gap-4

              sm:flex-row
              sm:items-center
            "
          >

            {/* AVATAR */}
            {member.avatar ? (
              <img
                src={member.avatar}
                alt={member.name}
                className="
                  h-20
                  w-20
                  rounded-[16px]
                  object-cover
                  ring-1
                  ring-white/10
                "
              />
            ) : (
              <div
                className="
                  flex
                  h-20
                  w-20
                  shrink-0
                  items-center
                  justify-center
                  rounded-[16px]
                  border
                  border-blue-400/20
                  bg-blue-500/10
                  text-xl
                  font-bold
                  text-blue-300
                "
              >
                {getInitials(
                  member.name
                ) || (
                  <CircleUserRound
                    className="
                      h-8
                      w-8
                    "
                  />
                )}
              </div>
            )}


            {/* INFO */}
            <div className="min-w-0">

              <div
                className="
                  flex
                  flex-wrap
                  items-center
                  gap-2
                "
              >

                <h1
                  className="
                    truncate
                    text-[25px]
                    font-bold
                    tracking-[-0.04em]
                    text-white

                    sm:text-[29px]
                  "
                >
                  {member.name}
                </h1>


                {isAdmin && (
                  <span
                    className="
                      inline-flex
                      items-center
                      gap-1.5
                      rounded-full
                      border
                      border-blue-400/20
                      bg-blue-500/10
                      px-2.5
                      py-1
                      text-[8px]
                      font-semibold
                      text-blue-300
                    "
                  >
                    <ShieldCheck
                      strokeWidth={1.8}
                      className="
                        h-3
                        w-3
                      "
                    />

                    Administrador
                  </span>
                )}

              </div>


              <div
                className="
                  mt-2
                  flex
                  items-center
                  gap-2
                  text-[10px]
                  text-slate-400
                "
              >
                <Mail
                  strokeWidth={1.8}
                  className="
                    h-3.5
                    w-3.5
                  "
                />

                <span
                  className="
                    truncate
                  "
                >
                  {member.email}
                </span>
              </div>


              <div
                className="
                  mt-3
                  flex
                  flex-wrap
                  gap-2
                "
              >

                <span
                  className="
                    inline-flex
                    items-center
                    rounded-[7px]
                    border
                    border-white/[0.08]
                    bg-white/[0.04]
                    px-2.5
                    py-1
                    text-[8px]
                    font-semibold
                    text-slate-300
                  "
                >
                  {getRoleLabel(
                    member.role
                  )}
                </span>


                <span
                  className={`
                    inline-flex
                    items-center
                    gap-1.5
                    rounded-[7px]
                    border
                    px-2.5
                    py-1
                    text-[8px]
                    font-semibold

                    ${
                      isActive
                        ? `
                            border-emerald-400/20
                            bg-emerald-500/10
                            text-emerald-300
                          `
                        : `
                            border-red-400/20
                            bg-red-500/10
                            text-red-300
                          `
                    }
                  `}
                >
                  <span
                    className={`
                      h-1.5
                      w-1.5
                      rounded-full

                      ${
                        isActive
                          ? 'bg-emerald-400'
                          : 'bg-red-400'
                      }
                    `}
                  />

                  {isActive
                    ? 'Activo'
                    : 'Inactivo'}
                </span>

              </div>

            </div>

          </div>


          {/* FOTO */}
          <button
            type="button"
            disabled
            className="
              hidden
              h-9
              items-center
              justify-center
              rounded-[9px]
              border
              border-white/[0.07]
              bg-white/[0.03]
              px-3
              text-[9px]
              font-semibold
              text-slate-600
              opacity-60

              lg:inline-flex
            "
          >
            Cambiar foto
          </button>

        </div>

      </section>


      {/* =====================================================
          RESUMEN
      ===================================================== */}

      <section
        className="
          mt-5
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
            xl:grid-cols-4
          "
        >

          <SummaryItem
            icon={
              BriefcaseBusiness
            }
            label="Proyectos"
            value={
              groupedProjects.length
            }
            description="Proyectos en los que participa"
            accent="blue"
          />


          <SummaryItem
            icon={
              UserRoundCheck
            }
            label="Estado"
            value={
              isActive
                ? 'Activo'
                : 'Inactivo'
            }
            description="Acceso del integrante"
            accent={
              isActive
                ? 'emerald'
                : 'red'
            }
          />


          <SummaryItem
            icon={ListChecks}
            label="Actividades"
            value={
              tasks.length
            }
            description="Trabajo asignado"
            accent="cyan"
          />


          <SummaryItem
            icon={CalendarDays}
            label="Pendientes"
            value={
              upcomingTasks
            }
            description="Actividades por completar"
            accent="violet"
          />

        </div>

      </section>


      {/* =====================================================
          PROYECTOS ASIGNADOS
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

        <SectionTitle
          title="Proyectos asignados"
          subtitle="Proyectos compartidos, funciones asignadas y progreso general."
        />


        {/* BUSCADOR */}
        {groupedProjects.length > 0 && (
          <Toolbar
            value={
              projectSearch
            }
            onChange={
              setProjectSearch
            }
            placeholder="Buscar proyecto o función..."
            count={
              filteredProjects.length
            }
            countLabel="proyecto(s)"
          />
        )}


        {groupedProjects.length === 0 ? (
          <EmptyState
            icon={
              BriefcaseBusiness
            }
            title="Sin proyectos asignados"
            text="Cuando este integrante participe en un proyecto aparecerá aquí."
          />
        ) : filteredProjects.length ===
          0 ? (
          <EmptyState
            icon={Search}
            title="Sin resultados"
            text="No encontramos proyectos con ese criterio."
          />
        ) : (
          <>
            {/* DESKTOP */}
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
                    <TableHead className="w-[32%]">
                      Proyecto
                    </TableHead>

                    <TableHead className="w-[36%]">
                      Funciones
                    </TableHead>

                    <TableHead className="w-[20%]">
                      Progreso
                    </TableHead>

                    <TableHead
                      align="left"
                      className="w-[12%]"
                    >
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
                  {paginatedProjects.map(
                    (projectGroup) => (
                      <ProjectAssignmentRow
                        key={
                          projectGroup.project?.id
                        }
                        projectGroup={
                          projectGroup
                        }
                        navigate={
                          navigate
                        }
                        canOpenProject={true}
                      />
                    )
                  )}
                </tbody>
              </table>
            </div>


            {/* MOBILE */}
            <div
              className="
                divide-y
                divide-white/[0.07]

                lg:hidden
              "
            >
              {paginatedProjects.map(
                (projectGroup) => (
                  <ProjectAssignmentMobile
                    key={
                      projectGroup.project?.id
                    }
                    projectGroup={
                      projectGroup
                    }
                    navigate={
                      navigate
                    }
                    canOpenProject={true}
                  />
                )
              )}
            </div>


            <Pagination
              currentPage={
                projectPage
              }
              totalPages={
                projectTotalPages
              }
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
          ACTIVIDADES
      ===================================================== */}

      {canViewTasks ? (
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

        <SectionTitle
          title="Actividades asignadas"
          subtitle="Trabajo asignado al integrante en todos sus proyectos."
        />


        {/* ESTADÍSTICAS */}
        <div
          className="
            grid
            border-b
            border-white/[0.07]

            sm:grid-cols-2
            xl:grid-cols-6
          "
        >
          <TaskStat
            label="Total"
            value={
              taskStats.total
            }
          />

          <TaskStat
            label="Pendientes"
            value={
              taskStats.pending
            }
          />

          <TaskStat
            label="En progreso"
            value={
              taskStats.inProgress
            }
          />

          <TaskStat
            label="En revisión"
            value={
              taskStats.review
            }
          />

          <TaskStat
            label="Completadas"
            value={
              taskStats.completed
            }
          />

          <TaskStat
            label="Bloqueadas"
            value={
              taskStats.blocked
            }
          />
        </div>


        {tasks.length > 0 && (
          <Toolbar
            value={
              taskSearch
            }
            onChange={
              setTaskSearch
            }
            placeholder="Buscar actividad, proyecto, estado o prioridad..."
            count={
              filteredTasks.length
            }
            countLabel="actividad(es)"
          />
        )}


        {tasks.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Sin actividades asignadas"
            text="Cuando este integrante reciba una actividad aparecerá aquí."
          />
        ) : filteredTasks.length ===
          0 ? (
          <EmptyState
            icon={Search}
            title="Sin resultados"
            text="No encontramos actividades con ese criterio."
          />
        ) : (
          <>
            {/* DESKTOP */}
            <div
              className="
                hidden
                xl:block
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
                    <TableHead className="w-[25%]">
                      Actividad
                    </TableHead>

                    <TableHead className="w-[18%]">
                      Proyecto
                    </TableHead>

                    <TableHead className="w-[13%]">
                      Estado
                    </TableHead>

                    <TableHead className="w-[12%]">
                      Prioridad
                    </TableHead>

                    <TableHead className="w-[17%]">
                      Fecha límite
                    </TableHead>

                    <TableHead className="w-[10%]">
                      Progreso
                    </TableHead>

                    <TableHead
                      align="left"
                      className="w-[5%]"
                    >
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
                  {paginatedTasks.map(
                    (task) => (
                      <TaskRow
                        key={
                          task.id
                        }
                        task={task}
                        navigate={
                          navigate
                        }
                      />
                    )
                  )}
                </tbody>
              </table>
            </div>


            {/* MOBILE/TABLET */}
            <div
              className="
                divide-y
                divide-white/[0.07]

                xl:hidden
              "
            >
              {paginatedTasks.map(
                (task) => (
                  <TaskMobileRow
                    key={
                      task.id
                    }
                    task={task}
                    navigate={
                      navigate
                    }
                  />
                )
              )}
            </div>


            <Pagination
              currentPage={
                taskPage
              }
              totalPages={
                taskTotalPages
              }
              totalItems={
                filteredTasks.length
              }
              perPage={
                TASKS_PER_PAGE
              }
              onPageChange={
                setTaskPage
              }
            />
          </>
        )}

      </section>
      ) : (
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
          <SectionTitle
            title="Actividades privadas"
            subtitle="Cada integrante solo puede consultar el detalle de sus propias actividades."
          />

          <div className="p-6">
            <div
              className="
                rounded-[12px]
                border
                border-blue-400/15
                bg-blue-500/[0.05]
                px-4
                py-4
                text-[9px]
                leading-5
                text-slate-400
              "
            >
              Puedes ver los proyectos que compartes con este compañero y su función dentro del equipo, pero sus actividades individuales no están disponibles.
            </div>
          </div>
        </section>
      )}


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
  accent = 'blue',
}) {
  const accents = {
    blue: {
      line:
        'bg-blue-500',

      icon:
        'border-blue-400/20 bg-blue-500/10 text-blue-300',

      dot:
        'bg-blue-400',
    },

    emerald: {
      line:
        'bg-emerald-400',

      icon:
        'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',

      dot:
        'bg-emerald-400',
    },

    red: {
      line:
        'bg-red-500',

      icon:
        'border-red-400/20 bg-red-500/10 text-red-300',

      dot:
        'bg-red-400',
    },

    cyan: {
      line:
        'bg-cyan-400',

      icon:
        'border-cyan-400/20 bg-cyan-500/10 text-cyan-300',

      dot:
        'bg-cyan-400',
    },

    violet: {
      line:
        'bg-violet-500',

      icon:
        'border-violet-400/20 bg-violet-500/10 text-violet-300',

      dot:
        'bg-violet-400',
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
        px-5
        py-4

        sm:[&:nth-child(odd)]:border-r

        xl:border-b-0
        xl:border-r
        xl:last:border-r-0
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
          strokeWidth={1.8}
          className="
            h-[17px]
            w-[17px]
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

        <p
          className="
            mt-1.5
            truncate
            text-[22px]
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
            text-[8px]
            text-slate-500
          "
        >
          {description}
        </p>
      </div>
    </article>
  );
}


/* =========================================================
   SECTION TITLE
========================================================= */

function SectionTitle({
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

        sm:px-6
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

        sm:px-5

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
          onChange={(
            event
          ) =>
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

            transition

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
            font-medium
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
   TABLE HEAD
========================================================= */

function TableHead({
  children,
  align = 'left',
  className = '',
}) {
  const alignments = {
    left:
      'text-left',
    center:
      'text-center',
    right:
      'text-right',
  };

  return (
    <th
      className={`
        whitespace-nowrap
        px-4
        py-3
        text-[8px]
        font-bold
        uppercase
        tracking-[0.08em]
        text-slate-500

        ${alignments[align]}
        ${className}
      `}
    >
      {children}
    </th>
  );
}


/* =========================================================
   PROJECT ASSIGNMENT ROW
========================================================= */

function ProjectAssignmentRow({
  projectGroup,
  navigate,
  canOpenProject = true,
}) {
  const project =
    projectGroup.project;

  const functions =
    projectGroup.functions || [];

  const progress =
    Math.min(
      Math.max(
        Number(
          projectGroup.memberProgress ?? 0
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
        <div className="flex items-center gap-3">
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
              border-blue-400/20
              bg-blue-500/10
              text-blue-300
            "
          >
            <BriefcaseBusiness
              strokeWidth={1.8}
              className="h-4 w-4"
            />
          </div>

          <div className="min-w-0">
            <p className="truncate text-[10px] font-semibold text-slate-200">
              {project?.name ||
                'Proyecto'}
            </p>

            <p className="mt-1 text-[8px] text-slate-600">
              {functions.length === 1
                ? '1 función asignada'
                : `${functions.length} funciones asignadas`}
            </p>
          </div>
        </div>
      </td>

      <td className="px-4 py-4">
        <div className="flex flex-wrap gap-1.5">
          {functions.map(
            (functionKey) => (
              <span
                key={functionKey}
                className="
                  inline-flex
                  rounded-[7px]
                  border
                  border-blue-400/15
                  bg-blue-500/[0.07]
                  px-2.5
                  py-1
                  text-[8px]
                  font-semibold
                  text-blue-300
                "
              >
                {getFunctionLabel(
                  functionKey
                )}
              </span>
            )
          )}
        </div>
      </td>

      <td className="px-4 py-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[7px] font-medium text-slate-600">
              Avance personal
            </span>

            <span className="text-[8px] font-bold text-slate-300">
              {progress}%
            </span>
          </div>

          <ProgressBar
            value={progress}
          />

          <p className="text-[7px] text-slate-600">
            {projectGroup.memberTasksCompleted || 0} de{' '}
            {projectGroup.memberTasksTotal || 0} actividades completadas
          </p>
        </div>
      </td>

      <td className="px-4 py-4 text-left">
        {project?.id &&
          canOpenProject && (
          <button
            type="button"
            onClick={() =>
              navigate(
                `/tccwork/proyectos/${project.id}`
              )
            }
            className="
              group/button
              inline-flex
              h-8
              items-center
              gap-1.5
              rounded-[8px]
              border
              border-blue-400/20
              bg-blue-500/10
              px-3
              text-[8px]
              font-semibold
              text-blue-300
              transition
              hover:bg-blue-500/20
              hover:text-white
            "
          >
            Ver

            <ArrowRight
              strokeWidth={1.8}
              className="h-3.5 w-3.5 transition-transform group-hover/button:translate-x-0.5"
            />
          </button>
        )}
      </td>
    </tr>
  );
}


/* =========================================================
   PROJECT MOBILE
========================================================= */

function ProjectAssignmentMobile({
  projectGroup,
  navigate,
  canOpenProject = true,
}) {
  const project =
    projectGroup.project;

  const functions =
    projectGroup.functions || [];

  const progress =
    Math.min(
      Math.max(
        Number(
          projectGroup.memberProgress ?? 0
        ),
        0
      ),
      100
    );

  return (
    <article className="bg-[#111b2a] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-semibold text-slate-100">
            {project?.name ||
              'Proyecto'}
          </p>

          <p className="mt-1 text-[8px] text-slate-600">
            {functions.length === 1
              ? '1 función asignada'
              : `${functions.length} funciones asignadas`}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {functions.map(
          (functionKey) => (
            <span
              key={functionKey}
              className="
                inline-flex
                rounded-[7px]
                border
                border-blue-400/15
                bg-blue-500/[0.07]
                px-2.5
                py-1
                text-[8px]
                font-semibold
                text-blue-300
              "
            >
              {getFunctionLabel(
                functionKey
              )}
            </span>
          )
        )}
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <span className="text-[7px] font-medium text-slate-600">
            Avance personal
          </span>

          <span className="text-[8px] font-bold text-slate-300">
            {progress}%
          </span>
        </div>

        <ProgressBar
          value={progress}
          fullWidth
        />

        <p className="mt-1.5 text-[7px] text-slate-600">
          {projectGroup.memberTasksCompleted || 0} de{' '}
          {projectGroup.memberTasksTotal || 0} actividades completadas
        </p>
      </div>

      {project?.id &&
        canOpenProject && (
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
            transition
            hover:bg-blue-500/20
            hover:text-white
          "
        >
          Ver proyecto

          <ArrowRight
            strokeWidth={1.8}
            className="h-3.5 w-3.5"
          />
        </button>
      )}
    </article>
  );
}


/* =========================================================
   TASK STAT
========================================================= */

function TaskStat({
  label,
  value,
}) {
  return (
    <div
      className="
        flex
        items-center
        justify-between
        border-b
        border-white/[0.07]
        bg-[#111b2a]
        px-4
        py-3.5

        sm:[&:nth-child(odd)]:border-r

        xl:border-b-0
        xl:border-r
        xl:last:border-r-0
      "
    >
      <span
        className="
          text-[8px]
          font-semibold
          text-slate-500
        "
      >
        {label}
      </span>

      <span
        className="
          text-[18px]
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
   TASK ROW
========================================================= */

function TaskRow({
  task,
  navigate,
}) {
  const progress =
    Math.min(
      Math.max(
        Number(
          task.progress || 0
        ),
        0
      ),
      100
    );

  const project =
    task.project;

  return (
    <tr
      className="
        group
        bg-[#111b2a]

        transition-colors

        hover:bg-[#152338]
      "
    >
      <td
        className="
          px-4
          py-4
        "
      >
        <div
          className="
            min-w-0
          "
        >
          <p
            className="
              truncate
              text-[10px]
              font-semibold
              text-slate-100
            "
          >
            {task.title}
          </p>

          {task.function && (
            <p
              className="
                mt-1
                truncate
                text-[8px]
                text-blue-300
              "
            >
              {getFunctionLabel(
                task.function
              )}
            </p>
          )}
        </div>
      </td>

      <td
        className="
          px-4
          py-4
          text-[9px]
          text-slate-300
        "
      >
        <span
          className="
            block
            truncate
          "
        >
          {project?.name ||
            'Proyecto'}
        </span>
      </td>

      <td
        className="
          px-4
          py-4
        "
      >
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
          {getTaskStatusLabel(
            task.status
          )}
        </span>
      </td>

      <td
        className="
          px-4
          py-4
        "
      >
        <span
          className={`
            inline-flex
            rounded-[7px]
            border
            px-2.5
            py-1
            text-[8px]
            font-semibold

            ${getPriorityTone(
              task.priority
            )}
          `}
        >
          {getPriorityLabel(
            task.priority
          )}
        </span>
      </td>

      <td
        className="
          px-4
          py-4
          text-[8px]
          font-medium
          text-slate-400
        "
      >
        {formatDate(
          task.due_at
        )}
      </td>

      <td
        className="
          px-4
          py-4
        "
      >
        <ProgressBar
          value={progress}
        />
      </td>

      <td
        className="
          px-4
          py-4
          text-left
        "
      >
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
        )}
      </td>
    </tr>
  );
}


/* =========================================================
   TASK MOBILE
========================================================= */

function TaskMobileRow({
  task,
  navigate,
}) {
  const progress =
    Math.min(
      Math.max(
        Number(
          task.progress || 0
        ),
        0
      ),
      100
    );

  const project =
    task.project;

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
        <div
          className="
            min-w-0
          "
        >
          <p
            className="
              truncate
              text-[11px]
              font-semibold
              text-slate-100
            "
          >
            {task.title}
          </p>

          <p
            className="
              mt-1
              truncate
              text-[9px]
              text-slate-500
            "
          >
            {project?.name ||
              'Proyecto'}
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
              task.status
            )}
          `}
        >
          {getTaskStatusLabel(
            task.status
          )}
        </span>
      </div>

      <div
        className="
          mt-3
          flex
          flex-wrap
          items-center
          gap-2
        "
      >
        <span
          className={`
            rounded-[7px]
            border
            px-2.5
            py-1
            text-[8px]
            font-semibold

            ${getPriorityTone(
              task.priority
            )}
          `}
        >
          {getPriorityLabel(
            task.priority
          )}
        </span>

        <span
          className="
            text-[8px]
            text-slate-500
          "
        >
          {formatDate(
            task.due_at
          )}
        </span>
      </div>

      <div
        className="
          mt-4
        "
      >
        <ProgressBar
          value={progress}
          fullWidth
        />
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
            border-blue-400/20
            bg-blue-500/10
            text-[9px]
            font-semibold
            text-blue-300
          "
        >
          Ver proyecto

          <ArrowRight
            strokeWidth={1.8}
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
   PROGRESS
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
          : 'w-full max-w-[150px]'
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

            transition-all
            duration-500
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
        sm:px-5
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

            transition

            hover:border-blue-400/20
            hover:bg-blue-500/10
            hover:text-blue-300

            disabled:cursor-not-allowed
            disabled:opacity-30
          "
        >
          <ChevronLeft
            strokeWidth={1.8}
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

            transition

            hover:border-blue-400/20
            hover:bg-blue-500/10
            hover:text-blue-300

            disabled:cursor-not-allowed
            disabled:opacity-30
          "
        >
          <ChevronRight
            strokeWidth={1.8}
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


/* =========================================================
   EMPTY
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
        min-h-[210px]
        flex-col
        items-center
        justify-center
        bg-[#0d1623]
        px-6
        py-8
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
          text-blue-300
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
          mt-4
          text-[11px]
          font-semibold
          text-slate-200
        "
      >
        {title}
      </h3>

      <p
        className="
          mt-1.5
          max-w-sm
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