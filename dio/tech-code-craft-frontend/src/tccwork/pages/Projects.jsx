import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
  Search,
  Zap,
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';

import { tccworkApi } from '../services/tccworkApi';
import { useTccWorkAuth } from '../context/TccWorkAuthContext';


/* =========================================================
   CONFIGURACIÓN
========================================================= */

const ITEMS_PER_PAGE = 8;


/* =========================================================
   HELPERS
========================================================= */

function getStatusLabel(status) {
  const labels = {
    planning: 'Planificación',
    active: 'Activo',
    paused: 'Pausado',
    completed: 'Completado',
    cancelled: 'Cancelado',
  };

  return labels[status] || status;
}


function getStatusTone(status) {
  const tones = {
    planning: `
      border-violet-400/20
      bg-violet-500/10
      text-violet-300
    `,

    active: `
      border-blue-400/20
      bg-blue-500/10
      text-blue-300
    `,

    paused: `
      border-amber-400/20
      bg-amber-500/10
      text-amber-300
    `,

    completed: `
      border-emerald-400/20
      bg-emerald-500/10
      text-emerald-300
    `,

    cancelled: `
      border-red-400/20
      bg-red-500/10
      text-red-300
    `,
  };

  return (
    tones[status] ||
    `
      border-slate-400/20
      bg-slate-500/10
      text-slate-300
    `
  );
}


/* =========================================================
   COMPONENTE
========================================================= */

export default function TccWorkProjects() {
  const navigate =
    useNavigate();

  const { user } =
    useTccWorkAuth();


  const isProgrammer =
    user?.role === 'programmer';

  const canCreate =
    user?.role === 'admin' ||
    user?.role === 'subadmin';


  const [
    projects,
    setProjects,
  ] =
    useState([]);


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
    search,
    setSearch,
  ] =
    useState('');


  const [
    currentPage,
    setCurrentPage,
  ] =
    useState(1);


  /* =======================================================
     CARGAR PROYECTOS
  ======================================================= */

  async function loadProjects() {
    setLoading(true);
    setError('');

    try {
      const data =
        await tccworkApi.projects();

      setProjects(
        data?.projects || []
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'No se pudieron cargar los proyectos.'
      );
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    if (isProgrammer) {
      navigate(
        '/tccwork/equipo',
        {
          replace: true,
        }
      );

      return;
    }

    loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isProgrammer,
  ]);


  /* =======================================================
     FILTRAR
  ======================================================= */

  const filteredProjects =
    useMemo(() => {
      const term =
        search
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
            project.description,
            project.status,
            getStatusLabel(
              project.status
            ),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

          return text.includes(
            term
          );
        }
      );
    }, [
      projects,
      search,
    ]);


  /* =======================================================
     RESETEAR PÁGINA AL BUSCAR
  ======================================================= */

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);


  /* =======================================================
     ESTADÍSTICAS
  ======================================================= */

  const stats =
    useMemo(() => {
      const active =
        projects.filter(
          (project) =>
            project.status ===
            'active'
        ).length;

      const planning =
        projects.filter(
          (project) =>
            project.status ===
            'planning'
        ).length;

      const completed =
        projects.filter(
          (project) =>
            project.status ===
            'completed'
        ).length;

      return {
        total:
          projects.length,

        active,

        planning,

        completed,
      };
    }, [projects]);


  /* =======================================================
     PAGINACIÓN
  ======================================================= */

  const totalPages =
    Math.max(
      1,
      Math.ceil(
        filteredProjects.length /
          ITEMS_PER_PAGE
      )
    );


  useEffect(() => {
    if (
      currentPage >
      totalPages
    ) {
      setCurrentPage(
        totalPages
      );
    }
  }, [
    currentPage,
    totalPages,
  ]);


  const paginatedProjects =
    useMemo(() => {
      const start =
        (
          currentPage - 1
        ) *
        ITEMS_PER_PAGE;

      const end =
        start +
        ITEMS_PER_PAGE;

      return filteredProjects.slice(
        start,
        end
      );
    }, [
      filteredProjects,
      currentPage,
    ]);


  const startItem =
    filteredProjects.length === 0
      ? 0
      : (
          currentPage - 1
        ) *
          ITEMS_PER_PAGE +
        1;


  const endItem =
    Math.min(
      currentPage *
        ITEMS_PER_PAGE,
      filteredProjects.length
    );


  /* =======================================================
     UI
  ======================================================= */

  if (isProgrammer) {
    return null;
  }

  return (
    <div
      className="
        w-full
        text-slate-100
      "
    >

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div
        className="
          flex
          flex-col
          gap-5

          lg:flex-row
          lg:items-center
          lg:justify-between
        "
      >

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
            Proyectos
          </h1>


          <p
            className="
              mt-1.5
              max-w-2xl
              text-[13px]
              leading-5
              text-slate-400
            "
          >
            Consulta y administra los
            proyectos registrados en
            Tech Code Craft.
          </p>

        </div>


        {canCreate && (
          <button
            type="button"
            onClick={() =>
              navigate(
                '/tccwork/proyectos/nuevo'
              )
            }
            className="
              group
              inline-flex
              h-10
              w-fit
              items-center
              justify-center
              gap-2
              rounded-[10px]
              border
              border-blue-400/20
              bg-blue-600
              px-4
              text-[11px]
              font-semibold
              text-white

              shadow-[0_8px_24px_rgba(37,99,235,.20)]

              transition-all
              duration-200

              hover:-translate-y-[1px]
              hover:bg-blue-500
              hover:shadow-[0_12px_28px_rgba(37,99,235,.28)]
            "
          >
            <Plus
              strokeWidth={2}
              className="
                h-4
                w-4

                transition-transform
                duration-200

                group-hover:rotate-90
              "
            />

            Nuevo proyecto
          </button>
        )}

      </div>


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

          shadow-[0_20px_50px_rgba(0,0,0,.18)]
        "
      >

        <div
          className="
            grid
            sm:grid-cols-2
            xl:grid-cols-4
          "
        >

          <StatItem
            icon={
              BriefcaseBusiness
            }
            label="Total"
            value={
              stats.total
            }
            description="Proyectos registrados"
            accent="blue"
          />


          <StatItem
            icon={Zap}
            label="Activos"
            value={
              stats.active
            }
            description="Actualmente en ejecución"
            accent="cyan"
          />


          <StatItem
            icon={Clock3}
            label="Planificación"
            value={
              stats.planning
            }
            description="En etapa de planificación"
            accent="violet"
          />


          <StatItem
            icon={CheckCircle2}
            label="Completados"
            value={
              stats.completed
            }
            description="Proyectos finalizados"
            accent="emerald"
          />

        </div>

      </section>


      {/* =====================================================
          DATATABLE
      ===================================================== */}

      <section
        className="
          mt-6
          overflow-hidden
          rounded-[18px]
          border
          border-white/[0.08]
          bg-[#111b2a]

          shadow-[0_22px_55px_rgba(0,0,0,.22)]
        "
      >

        {/* ===================================================
            TOOLBAR
        =================================================== */}

        <div
          className="
            relative
            overflow-hidden
            border-b
            border-white/[0.08]
            bg-[linear-gradient(135deg,#0b1728_0%,#10233d_55%,#123156_100%)]
            px-4
            py-5

            sm:px-5
          "
        >

          {/* GLOW */}
          <div
            className="
              pointer-events-none
              absolute
              -right-16
              top-[-50px]
              h-40
              w-40
              rounded-full
              bg-blue-500/15
              blur-3xl
            "
          />


          <div
            className="
              pointer-events-none
              absolute
              -left-10
              bottom-[-70px]
              h-32
              w-32
              rounded-full
              bg-cyan-400/10
              blur-3xl
            "
          />


          <div
            className="
              relative
              flex
              flex-col
              gap-4

              lg:flex-row
              lg:items-center
              lg:justify-between
            "
          >

            {/* ===============================================
                BUSCADOR
            =============================================== */}

            <div
              className="
                relative
                w-full

                lg:max-w-[520px]
              "
            >

              {/* LUPA */}
              <div
                className="
                  absolute
                  left-2
                  top-1/2
                  z-10
                  flex
                  h-10
                  w-10
                  -translate-y-1/2
                  items-center
                  justify-center
                  rounded-[11px]
                  border
                  border-blue-400/25
                  bg-blue-500/15
                  text-blue-300

                  shadow-[0_0_18px_rgba(59,130,246,.12)]

                  transition-all
                  duration-200
                "
              >
                <Search
                  strokeWidth={2.5}
                  className="
                    h-[19px]
                    w-[19px]
                  "
                />
              </div>


              <input
                type="text"
                value={search}
                onChange={(
                  event
                ) =>
                  setSearch(
                    event.target.value
                  )
                }
                placeholder="Buscar proyecto, cliente o estado..."
                className="
                  h-14
                  w-full
                  rounded-[15px]
                  border
                  border-white/[0.09]
                  bg-[#0d1726]
                  pl-16
                  pr-4
                  text-[11px]
                  font-medium
                  text-slate-200
                  outline-none

                  shadow-[0_12px_30px_rgba(0,0,0,.20)]

                  transition-all

                  placeholder:text-slate-500

                  hover:border-white/[0.13]

                  focus:border-blue-400/40
                  focus:bg-[#101c2d]
                  focus:ring-4
                  focus:ring-blue-500/10
                "
              />

            </div>


            {/* ===============================================
                RESULTADOS
            =============================================== */}

            <div
              className="
                inline-flex
                w-fit
                items-center
                gap-2
                rounded-full
                border
                border-white/[0.08]
                bg-white/[0.05]
                px-3.5
                py-2
              "
            >

              <span
                className="
                  h-1.5
                  w-1.5
                  rounded-full
                  bg-blue-400

                  shadow-[0_0_10px_rgba(96,165,250,.65)]
                "
              />


              <p
                className="
                  text-[9px]
                  font-medium
                  text-slate-400
                "
              >
                <span
                  className="
                    font-semibold
                    text-slate-200
                  "
                >
                  {
                    filteredProjects.length
                  }
                </span>{' '}

                proyecto(s)
              </p>

            </div>

          </div>

        </div>


        {/* ===================================================
            ERROR
        =================================================== */}

        {error && (
          <div
            className="
              m-4
              rounded-[12px]
              border
              border-red-400/20
              bg-red-500/10
              px-4
              py-3
              text-[11px]
              font-medium
              text-red-300
            "
          >
            {error}
          </div>
        )}


        {/* ===================================================
            LOADING
        =================================================== */}

        {loading && (
          <div
            className="
              flex
              min-h-[300px]
              items-center
              justify-center
              bg-[#0d1623]
            "
          >

            <div className="text-center">

              <div
                className="
                  mx-auto
                  flex
                  h-11
                  w-11
                  items-center
                  justify-center
                  rounded-[12px]
                  border
                  border-blue-400/20
                  bg-blue-500/10
                "
              >

                <div
                  className="
                    h-5
                    w-5
                    animate-spin
                    rounded-full
                    border-2
                    border-blue-400/20
                    border-t-blue-400
                  "
                />

              </div>


              <p
                className="
                  mt-3
                  text-[10px]
                  font-medium
                  text-slate-500
                "
              >
                Cargando proyectos...
              </p>

            </div>

          </div>
        )}


        {/* ===================================================
            TABLA DESKTOP
        =================================================== */}

        {!loading &&
          paginatedProjects.length >
            0 && (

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

                {/* ===========================================
                    CABECERA
                =========================================== */}

                <thead>

                  <tr
                    className="
                      border-b
                      border-white/[0.08]
                      bg-[#0c1522]
                    "
                  >

                    <TableHead
                      className="w-[34%]"
                    >
                      Proyecto
                    </TableHead>


                    <TableHead
                      className="w-[21%]"
                    >
                      Cliente
                    </TableHead>


                    <TableHead
                      className="w-[15%]"
                    >
                      Estado
                    </TableHead>


                    <TableHead
                      className="w-[20%]"
                    >
                      Progreso
                    </TableHead>


                    <TableHead
                      align="right"
                      className="w-[10%]"
                    >
                      Acción
                    </TableHead>

                  </tr>

                </thead>


                {/* ===========================================
                    BODY
                =========================================== */}

                <tbody
                  className="
                    divide-y
                    divide-white/[0.06]
                  "
                >

                  {paginatedProjects.map(
                    (project) => (

                      <ProjectTableRow
                        key={
                          project.id
                        }
                        project={
                          project
                        }
                        onOpen={() =>
                          navigate(
                            `/tccwork/proyectos/${project.id}`
                          )
                        }
                      />

                    )
                  )}

                </tbody>

              </table>

            </div>
          )}


        {/* ===================================================
            MOBILE / TABLET
        =================================================== */}

        {!loading &&
          paginatedProjects.length >
            0 && (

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
                    key={
                      project.id
                    }
                    project={
                      project
                    }
                    onOpen={() =>
                      navigate(
                        `/tccwork/proyectos/${project.id}`
                      )
                    }
                  />

                )
              )}

            </div>
          )}


        {/* ===================================================
            VACÍO
        =================================================== */}

        {!loading &&
          filteredProjects.length ===
            0 && (

            <EmptyProjects
              search={search}
              canCreate={
                canCreate
              }
              onCreate={() =>
                navigate(
                  '/tccwork/proyectos/nuevo'
                )
              }
            />

          )}


        {/* ===================================================
            PAGINACIÓN
        =================================================== */}

        {!loading &&
          filteredProjects.length >
            0 && (

            <Pagination
              currentPage={
                currentPage
              }
              totalPages={
                totalPages
              }
              startItem={
                startItem
              }
              endItem={
                endItem
              }
              totalItems={
                filteredProjects.length
              }
              onPageChange={
                setCurrentPage
              }
            />

          )}

      </section>

    </div>
  );
}


/* =========================================================
   STAT ITEM
========================================================= */

function StatItem({
  icon: Icon,
  label,
  value,
  description,
  accent = 'blue',
}) {
  const accents = {
    blue: {
      icon: `
        border-blue-400/20
        bg-blue-500/10
        text-blue-300
      `,

      line:
        'bg-blue-500',

      dot:
        'bg-blue-400',
    },

    cyan: {
      icon: `
        border-cyan-400/20
        bg-cyan-400/10
        text-cyan-300
      `,

      line:
        'bg-cyan-400',

      dot:
        'bg-cyan-400',
    },

    violet: {
      icon: `
        border-violet-400/20
        bg-violet-500/10
        text-violet-300
      `,

      line:
        'bg-violet-500',

      dot:
        'bg-violet-400',
    },

    emerald: {
      icon: `
        border-emerald-400/20
        bg-emerald-400/10
        text-emerald-300
      `,

      line:
        'bg-emerald-400',

      dot:
        'bg-emerald-400',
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
        min-h-[120px]
        items-center
        gap-4
        overflow-hidden
        border-b
        border-white/[0.07]
        bg-[#111b2a]
        px-5
        py-4

        transition-colors

        hover:bg-[#132031]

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
            text-[23px]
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
   TABLE HEAD
========================================================= */

function TableHead({
  children,
  align = 'left',
  className = '',
}) {
  const alignment = {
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
        px-5
        py-3.5
        text-[8px]
        font-bold
        uppercase
        tracking-[0.09em]
        text-slate-500

        ${alignment[align]}

        ${className}
      `}
    >
      {children}
    </th>
  );
}


/* =========================================================
   PROJECT TABLE ROW
========================================================= */

function ProjectTableRow({
  project,
  onOpen,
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

        transition-all
        duration-200

        hover:bg-[#152338]
      "
    >

      {/* =====================================================
          PROYECTO
      ===================================================== */}

      <td
        className="
          px-5
          py-4
        "
      >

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
              text-blue-300

              transition-all
              duration-200

              group-hover:scale-[1.04]
              group-hover:border-blue-400/30
              group-hover:bg-blue-500/15
            "
          >
            <BriefcaseBusiness
              strokeWidth={1.8}
              className="
                h-4
                w-4
              "
            />
          </div>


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

                transition-colors

                group-hover:text-white
              "
            >
              {project.name}
            </p>


            {project.description && (
              <p
                className="
                  mt-1
                  max-w-[330px]
                  truncate
                  text-[8px]
                  text-slate-500
                "
              >
                {
                  project.description
                }
              </p>
            )}

          </div>

        </div>

      </td>


      {/* =====================================================
          CLIENTE
      ===================================================== */}

      <td
        className="
          px-5
          py-4
        "
      >
        <p
          className="
            truncate
            text-[10px]
            font-medium
            text-slate-300
          "
        >
          {project.client_name ||
            'Sin registrar'}
        </p>
      </td>


      {/* =====================================================
          ESTADO
      ===================================================== */}

      <td
        className="
          px-5
          py-4
        "
      >
        <StatusBadge
          status={
            project.status
          }
        />
      </td>


      {/* =====================================================
          PROGRESO
      ===================================================== */}

      <td
        className="
          px-5
          py-4
        "
      >
        <ProgressCell
          progress={
            progress
          }
        />
      </td>


      {/* =====================================================
          ACCIÓN
      ===================================================== */}

      <td
        className="
          px-5
          py-4
          text-right
        "
      >

        <button
          type="button"
          onClick={onOpen}
          className="
            group/button
            inline-flex
            h-8
            items-center
            justify-center
            gap-1.5
            rounded-[8px]
            border
            border-blue-400/20
            bg-blue-500/10
            px-3
            text-[9px]
            font-semibold
            text-blue-300

            transition-all
            duration-200

            hover:border-blue-400/35
            hover:bg-blue-500/20
            hover:text-white
          "
        >
          Ver

          <ArrowRight
            strokeWidth={1.8}
            className="
              h-3.5
              w-3.5

              transition-transform
              duration-200

              group-hover/button:translate-x-1
            "
          />
        </button>

      </td>

    </tr>
  );
}


/* =========================================================
   MOBILE ROW
========================================================= */

function ProjectMobileRow({
  project,
  onOpen,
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

      {/* HEADER */}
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
              text-blue-300
            "
          >
            <BriefcaseBusiness
              strokeWidth={1.8}
              className="
                h-4
                w-4
              "
            />
          </div>


          <div
            className="
              min-w-0
            "
          >

            <p
              className="
                truncate
                text-[12px]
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
                text-[9px]
                text-slate-500
              "
            >
              {project.client_name ||
                'Sin cliente'}
            </p>

          </div>

        </div>


        <StatusBadge
          status={
            project.status
          }
        />

      </div>


      {/* PROGRESO */}
      <div
        className="
          mt-4
          rounded-[11px]
          border
          border-white/[0.07]
          bg-[#0d1726]
          p-3
        "
      >

        <ProgressCell
          progress={
            progress
          }
          fullWidth
        />

      </div>


      {/* VER */}
      <button
        type="button"
        onClick={onOpen}
        className="
          group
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
          text-[10px]
          font-semibold
          text-blue-300

          transition-all

          hover:bg-blue-500/20
          hover:text-white
        "
      >
        Ver proyecto

        <ArrowRight
          strokeWidth={1.8}
          className="
            h-3.5
            w-3.5

            transition-transform

            group-hover:translate-x-1
          "
        />
      </button>

    </article>
  );
}


/* =========================================================
   STATUS
========================================================= */

function StatusBadge({
  status,
}) {
  return (
    <span
      className={`
        inline-flex
        whitespace-nowrap
        rounded-[7px]
        border
        px-2.5
        py-1
        text-[8px]
        font-semibold

        ${getStatusTone(
          status
        )}
      `}
    >
      {getStatusLabel(
        status
      )}
    </span>
  );
}


/* =========================================================
   PROGRESO
========================================================= */

function ProgressCell({
  progress,
  fullWidth = false,
}) {
  return (
    <div
      className={
        fullWidth
          ? 'w-full'
          : 'w-full max-w-[180px]'
      }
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
            text-[8px]
            font-medium
            text-slate-500
          "
        >
          Avance
        </span>


        <span
          className="
            text-[9px]
            font-semibold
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

            shadow-[0_0_10px_rgba(59,130,246,.28)]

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
  );
}


/* =========================================================
   PAGINATION
========================================================= */

function Pagination({
  currentPage,
  totalPages,
  startItem,
  endItem,
  totalItems,
  onPageChange,
}) {
  const pages =
    getVisiblePages(
      currentPage,
      totalPages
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

      {/* INFO */}
      <p
        className="
          text-[9px]
          font-medium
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
          {startItem}
        </span>

        {' - '}

        <span
          className="
            font-semibold
            text-slate-300
          "
        >
          {endItem}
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


      {/* CONTROLES */}
      <div
        className="
          flex
          items-center
          gap-1
        "
      >

        <PaginationArrow
          disabled={
            currentPage === 1
          }
          onClick={() =>
            onPageChange(
              currentPage - 1
            )
          }
          direction="left"
        />


        {pages.map(
          (
            page,
            index
          ) => {

            if (
              page === '...'
            ) {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="
                    flex
                    h-8
                    min-w-8
                    items-center
                    justify-center
                    px-1
                    text-[10px]
                    text-slate-600
                  "
                >
                  ...
                </span>
              );
            }


            const active =
              page ===
              currentPage;


            return (
              <button
                key={page}
                type="button"
                onClick={() =>
                  onPageChange(
                    page
                  )
                }
                className={`
                  flex
                  h-8
                  min-w-8
                  items-center
                  justify-center
                  rounded-[8px]
                  border
                  px-2
                  text-[9px]
                  font-semibold

                  transition-all

                  ${
                    active
                      ? `
                          border-blue-500
                          bg-blue-600
                          text-white

                          shadow-[0_4px_12px_rgba(37,99,235,.25)]
                        `
                      : `
                          border-white/[0.07]
                          bg-white/[0.04]
                          text-slate-400

                          hover:border-blue-400/20
                          hover:bg-blue-500/10
                          hover:text-blue-300
                        `
                  }
                `}
              >
                {page}
              </button>
            );
          }
        )}


        <PaginationArrow
          disabled={
            currentPage ===
            totalPages
          }
          onClick={() =>
            onPageChange(
              currentPage + 1
            )
          }
          direction="right"
        />

      </div>

    </div>
  );
}


/* =========================================================
   PAGINATION ARROW
========================================================= */

function PaginationArrow({
  disabled,
  onClick,
  direction,
}) {
  const Icon =
    direction === 'left'
      ? ChevronLeft
      : ChevronRight;


  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="
        flex
        h-8
        w-8
        items-center
        justify-center
        rounded-[8px]
        border
        border-white/[0.07]
        bg-white/[0.04]
        text-slate-500

        transition-all

        hover:border-blue-400/20
        hover:bg-blue-500/10
        hover:text-blue-300

        disabled:cursor-not-allowed
        disabled:opacity-30
      "
    >
      <Icon
        strokeWidth={1.8}
        className="
          h-4
          w-4
        "
      />
    </button>
  );
}


/* =========================================================
   VISIBLE PAGES
========================================================= */

function getVisiblePages(
  currentPage,
  totalPages
) {
  if (totalPages <= 7) {
    return Array.from(
      {
        length:
          totalPages,
      },
      (
        _,
        index
      ) =>
        index + 1
    );
  }


  if (
    currentPage <= 4
  ) {
    return [
      1,
      2,
      3,
      4,
      5,
      '...',
      totalPages,
    ];
  }


  if (
    currentPage >=
    totalPages - 3
  ) {
    return [
      1,
      '...',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }


  return [
    1,
    '...',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    '...',
    totalPages,
  ];
}


/* =========================================================
   EMPTY
========================================================= */

function EmptyProjects({
  search,
  canCreate,
  onCreate,
}) {
  return (
    <div
      className="
        flex
        min-h-[300px]
        flex-col
        items-center
        justify-center
        bg-[#0d1623]
        px-6
        py-10
        text-center
      "
    >

      <div
        className="
          flex
          h-12
          w-12
          items-center
          justify-center
          rounded-[12px]
          border
          border-blue-400/20
          bg-blue-500/10
          text-blue-300
        "
      >
        <BriefcaseBusiness
          strokeWidth={1.8}
          className="
            h-5
            w-5
          "
        />
      </div>


      <h3
        className="
          mt-4
          text-[12px]
          font-semibold
          text-slate-200
        "
      >
        {search
          ? 'No encontramos proyectos'
          : 'No hay proyectos registrados'}
      </h3>


      <p
        className="
          mt-1.5
          max-w-[360px]
          text-[9px]
          leading-5
          text-slate-500
        "
      >
        {search
          ? 'Prueba con otro nombre, cliente o estado.'
          : 'Cuando registres proyectos aparecerán organizados en esta lista.'}
      </p>


      {canCreate &&
        !search && (

          <button
            type="button"
            onClick={onCreate}
            className="
              mt-5
              inline-flex
              h-9
              items-center
              gap-2
              rounded-[9px]
              bg-blue-600
              px-4
              text-[10px]
              font-semibold
              text-white

              transition-all

              hover:bg-blue-500
            "
          >
            <Plus
              strokeWidth={1.8}
              className="
                h-4
                w-4
              "
            />

            Crear proyecto
          </button>

        )}

    </div>
  );
}