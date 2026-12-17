import { useEffect, useMemo, useState } from 'react';

import {
  AlertTriangle,
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Edit3,
  Eye,
  ListChecks,
  Mail,
  Plus,
  Search,
  Trash2,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react';

import { createPortal } from 'react-dom';

import {
  useNavigate,
  useParams,
} from 'react-router-dom';

import { tccworkApi } from '../services/tccworkApi';
import { useTccWorkAuth } from '../context/TccWorkAuthContext';

const TASKS_PER_PAGE = 8;


/*
|--------------------------------------------------------------------------
| HELPERS
|--------------------------------------------------------------------------
*/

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


function money(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(value || 0));
}


function getMemberWorkBlocks(member) {
  const blocks =
    member?.assignments ||
    member?.work_assignments ||
    [];

  if (Array.isArray(blocks) && blocks.length > 0) {
    return blocks;
  }

  if (!member) {
    return [];
  }

  return [
    {
      id: null,
      title: 'Asignación general',
      description:
        member.responsibilities || '',
      payment_type:
        member.payment_type || 'fixed',
      percentage:
        member.percentage ?? '',
      fixed_amount:
        member.fixed_amount ?? '',
      status: 'active',
      legacy: true,
    },
  ];
}


function getBlockAmount(block, projectBudget = 0) {
  if (
    block?.payment_type ===
    'percentage'
  ) {
    return (
      Number(projectBudget || 0) *
      Number(block?.percentage || 0)
    ) / 100;
  }

  return Number(
    block?.fixed_amount || 0
  );
}


function getMemberAssignedAmount(
  member,
  projectBudget = 0
) {
  return getMemberWorkBlocks(member)
    .filter(
      (block) =>
        block?.status !== 'cancelled'
    )
    .reduce(
      (total, block) =>
        total +
        getBlockAmount(
          block,
          projectBudget
        ),
      0
    );
}


function getTaskWorkBlock(task) {
  return (
    task?.assignment ||
    task?.project_member_assignment ||
    task?.projectMemberAssignment ||
    null
  );
}


function getTaskWorkBlockTitle(task) {
  return (
    getTaskWorkBlock(task)?.title ||
    'Asignación general'
  );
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
    return 'Sin fecha';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Sin fecha';
  }

  return new Intl.DateTimeFormat('es-VE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}


function toDateTimeLocal(value) {
  if (!value) {
    return '';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const pad = (number) =>
    String(number).padStart(2, '0');

  return [
    date.getFullYear(),
    '-',
    pad(date.getMonth() + 1),
    '-',
    pad(date.getDate()),
    'T',
    pad(date.getHours()),
    ':',
    pad(date.getMinutes()),
  ].join('');
}


/*
|--------------------------------------------------------------------------
| RESPONSABILIDADES PREDETERMINADAS
|--------------------------------------------------------------------------
|
| Estas responsabilidades funcionan como plantilla.
|
| Cuando el administrador selecciona una función,
| el sistema carga automáticamente las responsabilidades
| correspondientes.
|
| El texto puede modificarse posteriormente para adaptar
| la responsabilidad al proyecto.
|
*/

const DEFAULT_RESPONSIBILITIES = {
  /*
  |--------------------------------------------------------------------------
  | PLANIFICACIÓN
  |--------------------------------------------------------------------------
  */

  planner: `Realizar el levantamiento y organización de los requerimientos del proyecto.
Definir los módulos, funcionalidades y alcance de la solución.
Organizar las actividades necesarias para el desarrollo del proyecto.
Definir prioridades, dependencias y tiempos de entrega.
Definir junto al equipo los flujos funcionales que debe cubrir el sistema.
Preparar y mantener actualizada la documentación de planificación.
Dar seguimiento al avance general del proyecto.
Coordinar a los responsables de cada área.
Verificar el cumplimiento de las actividades y fechas establecidas.
Informar oportunamente cualquier retraso, bloqueo o cambio que pueda afectar la planificación.`,


  /*
  |--------------------------------------------------------------------------
  | DISEÑO UI/UX Y PROTOTIPADO
  |--------------------------------------------------------------------------
  */

  designer: `Analizar los requerimientos y flujos definidos durante la planificación.
Crear wireframes y definir la estructura visual de las pantallas.
Diseñar el prototipo visual y navegable de la solución.
Definir la experiencia de usuario y distribución de los elementos.
Aplicar la identidad gráfica de la empresa o del cliente.
Definir tipografías, colores, imágenes, iconografía y componentes visuales.
Preparar las interfaces para escritorio, tablet y dispositivos móviles.
Presentar el prototipo para revisión y aprobación.
Realizar los ajustes visuales derivados de las observaciones realizadas.
Preparar y entregar al equipo Front-End los diseños finales necesarios para su implementación.
Verificar que la implementación visual mantenga coherencia con el diseño aprobado.`,


  /*
  |--------------------------------------------------------------------------
  | FRONT-END
  |--------------------------------------------------------------------------
  */

  frontend: `Desarrollar las interfaces y vistas correspondientes al proyecto.
Implementar los diseños y prototipos aprobados por el área de Diseño UI/UX.
Desarrollar interfaces responsive para escritorio, tablet y dispositivos móviles.
Crear componentes reutilizables y mantener una estructura organizada del proyecto.
Conectar las interfaces con los servicios y APIs desarrollados por el Backend.
Implementar formularios, validaciones e interacciones del usuario.
Gestionar estados, navegación y comportamiento de las interfaces.
Realizar pruebas visuales y funcionales en diferentes resoluciones y dispositivos.
Corregir incidencias relacionadas con la experiencia e interacción del usuario.
Mantener el código Front-End organizado, reutilizable, mantenible y escalable.`,


  /*
  |--------------------------------------------------------------------------
  | BACKEND
  |--------------------------------------------------------------------------
  */

  backend: `Diseñar y desarrollar la arquitectura funcional del sistema.
Implementar la lógica de negocio correspondiente al proyecto.
Crear y mantener los servicios y APIs necesarios para las interfaces.
Diseñar, crear y gestionar la estructura de la base de datos.
Implementar reglas de negocio, validaciones y procesamiento de información.
Gestionar autenticación, autorización, permisos y medidas de seguridad.
Desarrollar las integraciones necesarias con servicios externos.
Garantizar el correcto almacenamiento y recuperación de la información.
Realizar pruebas de los servicios y procesos desarrollados.
Documentar los endpoints e integraciones necesarias para el equipo Front-End.
Corregir incidencias relacionadas con la lógica, datos y funcionamiento interno del sistema.`,


  /*
  |--------------------------------------------------------------------------
  | SOPORTE / DEVOPS
  |--------------------------------------------------------------------------
  */

  support: `Preparar y configurar los entornos necesarios para el proyecto.
Configurar los servidores y servicios requeridos para alojar la solución.
Gestionar hosting, dominio, certificados SSL y configuraciones asociadas cuando corresponda.
Preparar los entornos de desarrollo, pruebas y producción.
Realizar los despliegues y configuraciones necesarias para producción.
Configurar variables de entorno y servicios requeridos por la aplicación.
Supervisar la disponibilidad y correcto funcionamiento del entorno.
Apoyar al equipo en la resolución de incidencias técnicas relacionadas con infraestructura.
Realizar mantenimiento técnico cuando sea requerido.
Apoyar en respaldos, actualizaciones y medidas básicas de seguridad del entorno.`,


  /*
  |--------------------------------------------------------------------------
  | SUBADMINISTRACIÓN
  |--------------------------------------------------------------------------
  */

  subadmin: `Apoyar la gestión administrativa y operativa del proyecto.
Dar seguimiento al cumplimiento de actividades y entregas planificadas.
Apoyar la coordinación entre los integrantes del equipo.
Supervisar los registros administrativos relacionados con el proyecto.
Llevar el control de pagos realizados por el cliente.
Gestionar y verificar las liquidaciones correspondientes al equipo.
Registrar los pagos realizados a los integrantes cuando corresponda.
Verificar que los porcentajes y montos asignados estén correctamente registrados.
Mantener actualizada la información financiera y administrativa del proyecto.
Preparar reportes internos de seguimiento cuando sean requeridos.
Informar al administrador sobre pagos pendientes, compromisos y situaciones administrativas relevantes.`,
};


/*
|--------------------------------------------------------------------------
| COMPONENTE
|--------------------------------------------------------------------------
*/

export default function TccWorkProjectDetail() {
  const { id } = useParams();

  const navigate = useNavigate();

  const { user } = useTccWorkAuth();

  const isAdmin =
    user?.role === 'admin';

  const isSubadmin =
    user?.role === 'subadmin';

  const isProgrammer =
    user?.role === 'programmer';

  const canManage =
    isAdmin ||
    isSubadmin;

  const [project, setProject] = useState(null);

  const [finance, setFinance] = useState(null);

  const [team, setTeam] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [successMessage, setSuccessMessage] =
    useState('');

  const [showMemberModal, setShowMemberModal] =
    useState(false);

  const [editingMember, setEditingMember] =
    useState(null);

  const [savingMember, setSavingMember] =
    useState(false);

  const [removingMemberId, setRemovingMemberId] =
    useState(null);

  const [tasks, setTasks] = useState([]);

  const [
    taskAssignableMembers,
    setTaskAssignableMembers,
  ] = useState([]);

  const [tasksLoading, setTasksLoading] =
    useState(true);
  const [tasksError, setTasksError] =
    useState('');
  const [taskSuccess, setTaskSuccess] =
    useState('');
  const [showTaskModal, setShowTaskModal] =
    useState(false);
  const [editingTask, setEditingTask] =
    useState(null);
  const [savingTask, setSavingTask] =
    useState(false);
  const [removingTaskId, setRemovingTaskId] =
    useState(null);

  const [taskSearch, setTaskSearch] = useState('');
  const [taskStatusFilter, setTaskStatusFilter] = useState('all');
  const [taskCurrentPage, setTaskCurrentPage] = useState(1);

  const [showFinalizeModal, setShowFinalizeModal] =
    useState(false);

  const [finalizingProject, setFinalizingProject] =
    useState(false);

  const [finalizeError, setFinalizeError] =
    useState('');

  const [finalizeDate, setFinalizeDate] =
    useState(
      new Date()
        .toISOString()
        .slice(0, 10)
    );


  const [finalizationCheck, setFinalizationCheck] =
    useState(null);

  const [finalizationCheckLoading, setFinalizationCheckLoading] =
    useState(false);

  const [finalizeScopeConfirmed, setFinalizeScopeConfirmed] =
    useState(false);


  /*
  |--------------------------------------------------------------------------
  | FORMULARIO
  |--------------------------------------------------------------------------
  */

  const emptyForm = {
    user_id: '',
    function: 'designer',

    responsibilities:
      DEFAULT_RESPONSIBILITIES.designer,

    assignments: [
      {
        id: null,
        title: '',
        description: '',
        payment_type: 'fixed',
        percentage: '',
        fixed_amount: '',
        status: 'active',
      },
    ],
  };


  const [form, setForm] =
    useState(emptyForm);

  const [formError, setFormError] =
    useState('');

  const emptyTaskForm = {
    assignment_key: '',
    assigned_user_id: '',
    project_member_assignment_id: '',
    function: '',
    title: '',
    description: '',
    priority: 'medium',
    status: 'pending',
    progress: '0',
    start_at: '',
    due_at: '',
    estimated_hours: '',
  };

  const [taskForm, setTaskForm] =
    useState(emptyTaskForm);

  const [taskFormError, setTaskFormError] =
    useState('');


  /*
  |--------------------------------------------------------------------------
  | CARGAR PROYECTO
  |--------------------------------------------------------------------------
  */

  async function loadProject() {
    setLoading(true);

    setError('');

    try {
      const data =
        await tccworkApi.project(id);

      setProject(
        data?.project || null
      );

      setFinance(
        data?.finance || null
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'No se pudo cargar el proyecto.'
      );
    } finally {
      setLoading(false);
    }
  }


  /*
  |--------------------------------------------------------------------------
  | CARGAR EQUIPO GLOBAL
  |--------------------------------------------------------------------------
  */

  async function loadTeam() {
    try {
      const data =
        await tccworkApi.team();

      setTeam(
        (data?.users || []).filter(
          (member) =>
            member.status === 'active'
        )
      );
    } catch {
      setTeam([]);
    }
  }


  async function loadTasks() {
    setTasksLoading(true);
    setTasksError('');

    try {
      const data =
        await tccworkApi.projectTasks(id);

      setTasks(data?.tasks || []);

      setTaskAssignableMembers(
        data?.task_members || []
      );
    } catch (err) {
      setTasks([]);

      setTaskAssignableMembers([]);

      setTasksError(
        err?.response?.data?.message ||
          'No se pudieron cargar las actividades.'
      );
    } finally {
      setTasksLoading(false);
    }
  }

  useEffect(() => {
    loadProject();
    loadTasks();

    if (canManage) {
      loadTeam();
    }
  }, [id, canManage]);


  /*
  |--------------------------------------------------------------------------
  | ASIGNACIONES
  |--------------------------------------------------------------------------
  */

  const assignments = useMemo(() => {
    return (
      project?.members || []
    ).filter(
      (member) =>
        member?.function !==
        'marketing'
    );
  }, [project]);


  /*
  |--------------------------------------------------------------------------
  | PERMISOS OPERATIVOS DE ACTIVIDADES
  |--------------------------------------------------------------------------
  |
  | El rol global puede seguir siendo "programmer".
  | Si dentro de ESTE proyecto tiene la función "planner",
  | actúa como líder operativo del proyecto.
  |
  */

  const isProjectPlanner =
    useMemo(() => {
      return assignments.some(
        (member) =>
          String(member.user_id) ===
            String(user?.id) &&
          member.function ===
            'planner'
      );
    }, [
      assignments,
      user?.id,
    ]);


  const canManageTasks =
    canManage ||
    isProjectPlanner;


  const taskManagementAssignments =
    useMemo(() => {
      /*
       * Admin/Subadmin ya reciben las asignaciones completas
       * mediante el detalle del proyecto.
       *
       * El planner recibe desde TaskController una versión
       * operativa y sanitizada: responsable, función y bloques,
       * sin porcentajes ni montos de pago.
       */
      if (canManage) {
        return assignments;
      }

      if (isProjectPlanner) {
        return taskAssignableMembers;
      }

      return assignments.filter(
        (member) =>
          String(member.user_id) ===
          String(user?.id)
      );
    }, [
      assignments,
      taskAssignableMembers,
      canManage,
      isProjectPlanner,
      user?.id,
    ]);


  /*
  |--------------------------------------------------------------------------
  | TOTALES
  |--------------------------------------------------------------------------
  */

  const assignedPercentage = useMemo(() => {
    return assignments.reduce(
      (total, member) => {
        if (
          member.payment_type !==
          'percentage'
        ) {
          return total;
        }

        return (
          total +
          Number(
            member.percentage || 0
          )
        );
      },
      0
    );
  }, [assignments]);


  const taskStats = useMemo(() => {
    return {
      total: tasks.length,

      pending:
        tasks.filter(
          (task) =>
            task.status === 'pending'
        ).length,

      inProgress:
        tasks.filter(
          (task) =>
            task.status === 'in_progress'
        ).length,

      review:
        tasks.filter(
          (task) =>
            task.status === 'review'
        ).length,

      completed:
        tasks.filter(
          (task) =>
            task.status === 'completed'
        ).length,

      blocked:
        tasks.filter(
          (task) =>
            task.status === 'blocked'
        ).length,
    };
  }, [tasks]);




  const allTasksCompleted =
    taskStats.total > 0 &&
    taskStats.completed ===
      taskStats.total;


  const canFinalizeProject =
    canManage ||
    isProjectPlanner;


  /*
  |--------------------------------------------------------------------------
  | FINALIZAR PROYECTO
  |--------------------------------------------------------------------------
  */

  async function openFinalizeProjectModal() {
    setFinalizeError('');
    setFinalizeScopeConfirmed(false);
    setFinalizationCheck(null);

    setFinalizeDate(
      project?.real_end_date
        ? String(
            project.real_end_date
          ).slice(0, 10)
        : new Date()
            .toISOString()
            .slice(0, 10)
    );

    setShowFinalizeModal(true);
    setFinalizationCheckLoading(true);

    try {
      const data =
        await tccworkApi
          .projectFinalizationCheck(id);

      setFinalizationCheck(
        data?.finalization || null
      );
    } catch (err) {
      setFinalizeError(
        err?.response?.data?.message ||
          'No se pudo validar el alcance del proyecto.'
      );
    } finally {
      setFinalizationCheckLoading(false);
    }
  }


  async function finalizeProject() {
    if (
      !canFinalizeProject ||
      finalizingProject
    ) {
      return;
    }

    if (
      !finalizationCheck?.can_finalize
    ) {
      setFinalizeError(
        'El proyecto todavía tiene actividades o bloques de trabajo pendientes por cubrir.'
      );

      return;
    }

    if (!finalizeScopeConfirmed) {
      setFinalizeError(
        'Debes confirmar que todo el alcance y los entregables del proyecto fueron registrados y completados.'
      );

      return;
    }

    setFinalizingProject(true);
    setFinalizeError('');
    setError('');
    setSuccessMessage('');

    try {
      const data =
        await tccworkApi
          .finalizeProject(
            id,
            {
              real_end_date:
                finalizeDate ||
                null,

              scope_confirmed:
                finalizeScopeConfirmed,
            }
          );

      setSuccessMessage(
        data?.message ||
          'Proyecto finalizado correctamente.'
      );

      setShowFinalizeModal(
        false
      );

      await Promise.all([
        loadProject(),
        loadTasks(),
      ]);
    } catch (err) {
      if (
        err?.response?.data?.finalization
      ) {
        setFinalizationCheck(
          err.response.data.finalization
        );
      }

      setFinalizeError(
        err?.response?.data
          ?.message ||
          'No se pudo finalizar el proyecto.'
      );
    } finally {
      setFinalizingProject(false);
    }
  }


  const filteredTasks = useMemo(() => {
    const term = taskSearch.trim().toLowerCase();

    return tasks.filter((task) => {
      const assignedUser =
        task.assigned_user ||
        task.assignedUser ||
        null;

      const matchesSearch =
        !term ||
        [
          task.title,
          task.description,
          assignedUser?.name,
          getTaskWorkBlock(task)?.title,
          task.function,
          getFunctionLabel(task.function),
          getTaskStatusLabel(task.status),
          getPriorityLabel(task.priority),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(term);

      const matchesStatus =
        taskStatusFilter === 'all' ||
        task.status === taskStatusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tasks, taskSearch, taskStatusFilter]);


  const taskTotalPages = Math.max(
    1,
    Math.ceil(filteredTasks.length / TASKS_PER_PAGE)
  );


  useEffect(() => {
    setTaskCurrentPage(1);
  }, [taskSearch, taskStatusFilter]);


  useEffect(() => {
    if (taskCurrentPage > taskTotalPages) {
      setTaskCurrentPage(taskTotalPages);
    }
  }, [taskCurrentPage, taskTotalPages]);


  const paginatedTasks = useMemo(() => {
    const start =
      (taskCurrentPage - 1) *
      TASKS_PER_PAGE;

    return filteredTasks.slice(
      start,
      start + TASKS_PER_PAGE
    );
  }, [filteredTasks, taskCurrentPage]);


  const taskStartItem =
    filteredTasks.length === 0
      ? 0
      : (taskCurrentPage - 1) * TASKS_PER_PAGE + 1;


  const taskEndItem = Math.min(
    taskCurrentPage * TASKS_PER_PAGE,
    filteredTasks.length
  );


  /*
  |--------------------------------------------------------------------------
  | CAMBIAR FUNCIÓN
  |--------------------------------------------------------------------------
  |
  | Cada vez que se cambia la función se carga automáticamente
  | la plantilla correspondiente de responsabilidades.
  |
  */

  function handleFunctionChange(
    functionValue
  ) {
    setForm((current) => ({
      ...current,

      function:
        functionValue,

      responsibilities:
        DEFAULT_RESPONSIBILITIES[
          functionValue
        ] || '',
    }));
  }


  /*
  |--------------------------------------------------------------------------
  | ABRIR MODAL NUEVO
  |--------------------------------------------------------------------------
  */

  function openNewMemberModal() {
    setEditingMember(null);

    setForm({
      ...emptyForm,

      function: 'designer',

      responsibilities:
        DEFAULT_RESPONSIBILITIES.designer,
    });

    setFormError('');

    setSuccessMessage('');

    setShowMemberModal(true);
  }


  /*
  |--------------------------------------------------------------------------
  | ABRIR MODAL EDITAR
  |--------------------------------------------------------------------------
  */

  function openEditMemberModal(member) {
    setEditingMember(member);

    const memberBlocks =
      getMemberWorkBlocks(member).map(
        (block) => ({
          id:
            block.id || null,

          title:
            block.title ||
            'Asignación general',

          description:
            block.description || '',

          payment_type:
            block.payment_type ||
            'fixed',

          percentage:
            block.percentage ?? '',

          fixed_amount:
            block.fixed_amount ?? '',

          status:
            block.status ||
            'active',
        })
      );

    setForm({
      user_id:
        String(
          member.user_id || ''
        ),

      function:
        member.function ||
        'designer',

      responsibilities:
        member.responsibilities ||
        DEFAULT_RESPONSIBILITIES[
          member.function
        ] ||
        '',

      assignments:
        memberBlocks.length > 0
          ? memberBlocks
          : [
              {
                id: null,
                title: '',
                description: '',
                payment_type:
                  'fixed',
                percentage: '',
                fixed_amount: '',
                status: 'active',
              },
            ],
    });

    setFormError('');

    setSuccessMessage('');

    setShowMemberModal(true);
  }

  /*
  |--------------------------------------------------------------------------
  | CERRAR MODAL
  |--------------------------------------------------------------------------
  */

  function closeMemberModal() {
    if (savingMember) {
      return;
    }

    setShowMemberModal(false);

    setEditingMember(null);

    setFormError('');
  }


  /*
  |--------------------------------------------------------------------------
  | GUARDAR ASIGNACIÓN
  |--------------------------------------------------------------------------
  */

  async function saveMember(event) {
    event.preventDefault();

    setSavingMember(true);

    setFormError('');

    setSuccessMessage('');

    try {
      if (
        form.function ===
        'marketing'
      ) {
        setFormError(
          'Marketing no es una función del proyecto. El 5% pertenece al Fondo Global de Marketing TCC y los integrantes de Marketing cobran por actividades con montos acordados.'
        );

        return;
      }

      if (!editingMember && !form.user_id) {
        setFormError(
          'Selecciona un integrante.'
        );

        return;
      }

      const cleanAssignments =
        (form.assignments || [])
          .map((block) => ({
            id:
              block.id || undefined,

            title:
              String(
                block.title || ''
              ).trim(),

            description:
              String(
                block.description ||
                ''
              ).trim() || null,

            payment_type:
              block.payment_type ||
              'fixed',

            percentage:
              block.payment_type ===
              'percentage'
                ? Number(
                    block.percentage ||
                    0
                  )
                : null,

            fixed_amount:
              block.payment_type ===
              'fixed'
                ? Number(
                    block.fixed_amount ||
                    0
                  )
                : null,

            status:
              block.status ||
              'active',
          }))
          .filter(
            (block) =>
              block.title !== ''
          );

      if (cleanAssignments.length === 0) {
        setFormError(
          'Agrega al menos un bloque de trabajo.'
        );

        return;
      }

      const invalidBlock =
        cleanAssignments.find(
          (block) =>
            (
              block.payment_type ===
                'fixed' &&
              Number(
                block.fixed_amount ||
                0
              ) <= 0
            ) ||
            (
              block.payment_type ===
                'percentage' &&
              Number(
                block.percentage ||
                0
              ) <= 0
            )
        );

      if (invalidBlock) {
        setFormError(
          `Revisa el pago del bloque "${invalidBlock.title}".`
        );

        return;
      }

      const payload = {
        function:
          form.function,

        responsibilities:
          form.responsibilities
            .trim() || null,

        assignments:
          cleanAssignments,
      };


      if (!editingMember) {
        payload.user_id =
          Number(form.user_id);

        await tccworkApi.addProjectMember(
          id,
          payload
        );

        setSuccessMessage(
          'Integrante y bloques de trabajo asignados correctamente.'
        );
      } else {
        await tccworkApi.updateProjectMember(
          id,
          editingMember.id,
          payload
        );

        setSuccessMessage(
          'Asignación y bloques actualizados correctamente.'
        );
      }


      await loadProject();


      setTimeout(() => {
        setShowMemberModal(false);

        setEditingMember(null);

        setForm({
          ...emptyForm,
          assignments:
            emptyForm.assignments.map(
              (block) => ({
                ...block,
              })
            ),
        });

        setSuccessMessage('');
      }, 700);
    } catch (err) {
      const response =
        err?.response?.data;

      if (response?.errors) {
        const firstError =
          Object.values(
            response.errors
          )?.[0]?.[0];

        setFormError(
          firstError ||
            'Revisa los datos ingresados.'
        );
      } else {
        setFormError(
          response?.message ||
            'No se pudo guardar la asignación.'
        );
      }
    } finally {
      setSavingMember(false);
    }
  }

  /*
  |--------------------------------------------------------------------------
  | RETIRAR ASIGNACIÓN
  |--------------------------------------------------------------------------
  */

  async function removeMember(member) {
    const confirmed =
      window.confirm(
        `¿Quieres retirar la función "${getFunctionLabel(
          member.function
        )}" de ${
          member.user?.name ||
          'este integrante'
        }?`
      );


    if (!confirmed) {
      return;
    }


    setRemovingMemberId(
      member.id
    );

    setError('');


    try {
      await tccworkApi.removeProjectMember(
        id,
        member.id
      );

      await loadProject();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'No se pudo retirar la asignación.'
      );
    } finally {
      setRemovingMemberId(null);
    }
  }


  /*
  |--------------------------------------------------------------------------
  | ACTIVIDADES
  |--------------------------------------------------------------------------
  */

  function openNewTaskModal() {
    setEditingTask(null);
    setTaskForm(emptyTaskForm);
    setTaskFormError('');
    setTaskSuccess('');
    setShowTaskModal(true);
  }


  function openEditTaskModal(task) {
    setEditingTask(task);

    setTaskForm({
      assignment_key:
        `${task.assigned_user_id}|${task.function}`,
      assigned_user_id:
        String(task.assigned_user_id || ''),
      project_member_assignment_id:
        String(
          task.project_member_assignment_id ||
          getTaskWorkBlock(task)?.id ||
          ''
        ),
      function:
        task.function || '',
      title:
        task.title || '',
      description:
        task.description || '',
      priority:
        task.priority || 'medium',
      status:
        task.status || 'pending',
      progress:
        String(task.progress ?? 0),
      start_at:
        toDateTimeLocal(task.start_at),
      due_at:
        toDateTimeLocal(task.due_at),
      estimated_hours:
        task.estimated_hours ?? '',
    });

    setTaskFormError('');
    setTaskSuccess('');
    setShowTaskModal(true);
  }


  function closeTaskModal() {
    if (savingTask) {
      return;
    }

    setShowTaskModal(false);
    setEditingTask(null);
    setTaskFormError('');
  }


  function handleTaskAssignmentChange(value) {
    const [
      assignedUserId,
      functionValue,
    ] = value.split('|');

    setTaskForm((current) => ({
      ...current,
      assignment_key: value,
      assigned_user_id:
        assignedUserId || '',
      project_member_assignment_id: '',
      function:
        functionValue || '',
    }));
  }


  function handleTaskStatusChange(status) {
    setTaskForm((current) => ({
      ...current,
      status,
      progress:
        status === 'completed'
          ? '100'
          : current.progress,
    }));
  }


  async function saveTask(event) {
    event.preventDefault();

    setSavingTask(true);
    setTaskFormError('');
    setTaskSuccess('');

    try {
      if (
        !taskForm.assigned_user_id ||
        !taskForm.function
      ) {
        setTaskFormError(
          'Selecciona un responsable y su función dentro del proyecto.'
        );

        return;
      }

      const selectedMember =
        taskManagementAssignments.find(
          (member) =>
            String(member.user_id) ===
              String(
                taskForm.assigned_user_id
              ) &&
            member.function ===
              taskForm.function
        ) || null;

      const realWorkBlocks =
        (
          selectedMember?.assignments ||
          selectedMember?.work_assignments ||
          []
        ).filter(
          (block) =>
            block?.status !==
            'cancelled'
        );

      if (
        realWorkBlocks.length > 0 &&
        !taskForm.project_member_assignment_id
      ) {
        setTaskFormError(
          'Selecciona el bloque de trabajo al que pertenece esta actividad.'
        );

        return;
      }

      const payload = {
        assigned_user_id:
          Number(taskForm.assigned_user_id),

        project_member_assignment_id:
          taskForm.project_member_assignment_id
            ? Number(
                taskForm.project_member_assignment_id
              )
            : null,

        function:
          taskForm.function,

        title:
          taskForm.title.trim(),

        description:
          taskForm.description.trim() ||
          null,

        priority:
          taskForm.priority,

        status:
          taskForm.status,

        progress:
          taskForm.status === 'completed'
            ? 100
            : Number(taskForm.progress || 0),

        start_at:
          taskForm.start_at || null,

        due_at:
          taskForm.due_at || null,

        estimated_hours:
          taskForm.estimated_hours === ''
            ? null
            : Number(
                taskForm.estimated_hours
              )
      };


      if (!editingTask) {
        await tccworkApi.createProjectTask(
          id,
          payload
        );

        setTaskSuccess(
          'Actividad creada correctamente.'
        );
      } else {
        await tccworkApi.updateProjectTask(
          id,
          editingTask.id,
          payload
        );

        setTaskSuccess(
          'Actividad actualizada correctamente.'
        );
      }


      await loadTasks();


      setTimeout(() => {
        setShowTaskModal(false);
        setEditingTask(null);
        setTaskForm(emptyTaskForm);
        setTaskSuccess('');
      }, 700);
    } catch (err) {
      const response =
        err?.response?.data;

      if (response?.errors) {
        const firstError =
          Object.values(
            response.errors
          )?.[0]?.[0];

        setTaskFormError(
          firstError ||
            'Revisa los datos ingresados.'
        );
      } else {
        setTaskFormError(
          response?.message ||
            'No se pudo guardar la actividad.'
        );
      }
    } finally {
      setSavingTask(false);
    }
  }


  async function removeTask(task) {
    const confirmed =
      window.confirm(
        `¿Quieres eliminar la actividad "${task.title}"?`
      );

    if (!confirmed) {
      return;
    }

    setRemovingTaskId(task.id);
    setTasksError('');

    try {
      await tccworkApi.deleteProjectTask(
        id,
        task.id
      );

      await loadTasks();
    } catch (err) {
      setTasksError(
        err?.response?.data?.message ||
          'No se pudo eliminar la actividad.'
      );
    } finally {
      setRemovingTaskId(null);
    }
  }


  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <div className="flex min-h-[450px] items-center justify-center">

        <div className="text-center">

          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-blue-400/20 border-t-blue-400" />

          <p className="mt-4 text-sm text-slate-400">
            Cargando proyecto...
          </p>

        </div>

      </div>
    );
  }


  /*
  |--------------------------------------------------------------------------
  | ERROR
  |--------------------------------------------------------------------------
  */

  if (error && !project) {
    return (
      <div className="mx-auto max-w-4xl">

        <button
          type="button"
          onClick={() =>
            navigate(
              '/tccwork/proyectos'
            )
          }
          className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />

          Volver a proyectos
        </button>


        <div className="mt-8 rounded-[18px] border border-red-400/20 bg-red-400/10 p-6 text-red-200">
          {error}
        </div>

      </div>
    );
  }


  /*
  |--------------------------------------------------------------------------
  | UI
  |--------------------------------------------------------------------------
  */

  return (
    <div className="mx-auto w-full max-w-[1500px]">

      {/* ======================================================
          VOLVER
      ====================================================== */}

      <button
        type="button"
        onClick={() =>
          navigate(
            '/tccwork/proyectos'
          )
        }
        className="flex items-center gap-2 text-sm font-bold text-slate-400 transition hover:text-blue-300"
      >
        <ArrowLeft className="h-4 w-4" />

        Volver a proyectos
      </button>


      {/* ======================================================
          HEADER DEL PROYECTO
      ====================================================== */}

      <section className="relative mt-6 overflow-hidden rounded-[18px] border border-blue-400/15 bg-[#111b2a] p-6 sm:p-8">

        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-500/10 blur-[100px]" />


        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">

          <div className="max-w-3xl">

            <p className="text-xs font-black uppercase tracking-[0.25em] text-blue-400">
              TCC Work · Proyecto
            </p>

            <h1 className="mt-2 text-[28px] font-bold tracking-[-0.045em] text-white sm:text-[34px] lg:text-[38px]">
              {project?.name}
            </h1>

            <p className="mt-3 text-sm leading-7 text-slate-400">
              {project?.description ||
                'Sin descripción registrada.'}
            </p>


            <div className="mt-5 flex flex-wrap gap-2">

              <span className="rounded-full border border-white/[0.08] bg-[#121c2b] px-3 py-1.5 text-xs font-black text-slate-300">
                {project?.status ||
                  'planning'}
              </span>


              {project?.client_confirmed && (
                <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-xs font-black text-emerald-200">
                  Cliente confirmado
                </span>
              )}


              {project?.secured && (
                <span className="rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1.5 text-xs font-black text-blue-300">
                  Proyecto asegurado
                </span>
              )}

            </div>

          </div>


          <div className="w-full max-w-[320px] space-y-3">

            <div className="rounded-[16px] border border-white/[0.08] bg-[#0d1726] px-5 py-4">

              <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                Presupuesto
              </p>

              <p className="mt-1 text-2xl font-black text-white">
                {money(
                  project?.budget
                )}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Cliente:{' '}

                {project?.client_name ||
                  'Sin registrar'}
              </p>

            </div>


            {canFinalizeProject && (
              <>
                {project?.status ===
                'completed' ? (
                  <div className="rounded-[14px] border border-emerald-400/20 bg-emerald-500/[0.07] px-4 py-3">
                    <div className="flex items-center gap-2 text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />

                      <p className="text-[10px] font-black">
                        Proyecto finalizado
                      </p>
                    </div>

                    <p className="mt-1.5 text-[8px] leading-4 text-slate-500">
                      Fecha real:{' '}

                      {formatDate(
                        project?.real_end_date
                      )}
                    </p>
                  </div>
                ) : (
                  <div>
                    <button
                      type="button"
                      onClick={
                        openFinalizeProjectModal
                      }
                      className="
                        inline-flex
                        h-11
                        w-full
                        items-center
                        justify-center
                        gap-2
                        rounded-[11px]
                        border
                        border-emerald-400/20
                        bg-emerald-600
                        px-4
                        text-[10px]
                        font-black
                        text-white
                        transition

                        hover:bg-emerald-500

                        disabled:cursor-not-allowed
                        disabled:border-white/[0.07]
                        disabled:bg-white/[0.03]
                        disabled:text-slate-600
                      "
                    >
                      <CheckCircle2 className="h-4 w-4" />

                      Finalizar proyecto
                    </button>

                    <p className="mt-2 px-1 text-[8px] leading-4 text-slate-500">
                      TCC Work verificará actividades, bloques de trabajo y alcance antes de permitir el cierre.
                    </p>
                  </div>
                )}
              </>
            )}

          </div>

        </div>

      </section>


      {/* ======================================================
          RESUMEN
      ====================================================== */}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <SummaryCard
          label="Integrantes"
          value={
            new Set(
              assignments.map(
                (item) =>
                  item.user_id
              )
            ).size
          }
        />

        {isProgrammer ? (
          <>
            <SummaryCard
              label="Mis actividades"
              value={tasks.length}
            />

            <SummaryCard
              label="Progreso del proyecto"
              value={`${Number(
                project?.progress || 0
              )}%`}
            />

            <SummaryCard
              label="Mis funciones"
              value={
                new Set(
                  assignments
                    .filter(
                      (item) =>
                        String(
                          item.user_id
                        ) ===
                        String(user?.id)
                    )
                    .map(
                      (item) =>
                        item.function
                    )
                    .filter(Boolean)
                ).size
              }
            />
          </>
        ) : (
          <>
            <SummaryCard
              label="Asignaciones"
              value={
                assignments.length
              }
            />

            <SummaryCard
              label="Trabajo asignado"
              value={money(
                assignments.reduce(
                  (total, member) =>
                    total +
                    getMemberAssignedAmount(
                      member,
                      project?.budget || 0
                    ),
                  0
                )
              )}
            />

            <SummaryCard
              label="Pagado por cliente"
              value={money(
                finance?.client_paid_total
              )}
            />
          </>
        )}

      </div>


      {/* ======================================================
          ERROR GENERAL
      ====================================================== */}

      {error && (
        <div className="mt-6 rounded-[12px] border border-red-400/20 bg-red-400/10 px-5 py-4 text-sm text-red-200">
          {error}
        </div>
      )}


      {/* ======================================================
          EQUIPO DEL PROYECTO
      ====================================================== */}

      <section className="mt-7 rounded-[18px] border border-white/[0.08] bg-[#111b2a] p-5 shadow-[0_18px_46px_rgba(0,0,0,.18)] sm:p-6">

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

          <div>

            <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-400">
              Organización
            </p>

            <h2 className="mt-2 text-[20px] font-bold tracking-[-0.025em] text-white sm:text-[22px]">
              Equipo del proyecto
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              {isProgrammer
                ? 'Consulta quién forma parte del proyecto, su función y el progreso general del equipo.'
                : 'Define quién participa, qué función cumple, sus responsabilidades y su participación dentro de este proyecto.'}
            </p>

          </div>


          {canManage && (
            <button
              type="button"
              onClick={
                openNewMemberModal
              }
              className="inline-flex w-fit items-center justify-center gap-2 rounded-[12px] bg-blue-600 px-5 py-3.5 text-sm font-black text-white transition hover:bg-blue-500"
            >
              <Plus className="h-4 w-4" />

              Asignar integrante
            </button>
          )}

        </div>


        {/* SIN EQUIPO */}

        {assignments.length === 0 && (

          <div className="mt-7 flex min-h-[240px] flex-col items-center justify-center rounded-[16px] border border-dashed border-white/[0.08] bg-[#0d1726] px-6 text-center">

            <div className="flex h-14 w-14 items-center justify-center rounded-[12px] border border-blue-400/20 bg-blue-500/10 text-blue-300">

              <UsersRound className="h-7 w-7" />

            </div>

            <h3 className="mt-4 text-lg font-black text-white">
              Aún no hay equipo asignado
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
              Agrega integrantes y define la
              función que cumplirán dentro de este
              proyecto.
            </p>

          </div>

        )}


        {/* ASIGNACIONES */}

        {assignments.length > 0 && (
          <TeamDataTable
          assignments={assignments}
          canManage={canManage}
          authUserId={user?.id}
          removingMemberId={removingMemberId}
          onEdit={openEditMemberModal}
          onRemove={removeMember}
          projectBudget={
            project?.budget || 0
          }
        />
        )}

      </section>


      {/* ======================================================
          ACTIVIDADES DEL PROYECTO
      ====================================================== */}

      <section className="mt-7 overflow-hidden rounded-[18px] border border-white/[0.08] bg-[#111b2a] shadow-[0_18px_46px_rgba(0,0,0,.18)]">

        <div className="flex flex-col gap-5 border-b border-white/[0.07] px-5 py-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between">

          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-400">
              Seguimiento
            </p>

            <h2 className="mt-2 text-[20px] font-bold tracking-[-0.025em] text-white sm:text-[22px]">
              Actividades del proyecto
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Consulta responsables, estados, prioridades, fechas y progreso desde una sola vista.
            </p>

            {isProjectPlanner && !canManage && (
              <span className="mt-3 inline-flex w-fit items-center rounded-full border border-cyan-400/20 bg-cyan-400/[0.07] px-3 py-1.5 text-[9px] font-semibold text-cyan-300">
                Líder de planificación · Gestión de actividades habilitada
              </span>
            )}
          </div>

          {canManageTasks && (
            <button
              type="button"
              onClick={openNewTaskModal}
              disabled={assignments.length === 0}
              className="group inline-flex h-10 w-fit items-center justify-center gap-2 rounded-[10px] border border-blue-400/20 bg-blue-600 px-4 text-[11px] font-semibold text-white shadow-[0_8px_24px_rgba(37,99,235,.18)] transition-all hover:-translate-y-[1px] hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
              Nueva actividad
            </button>
          )}
        </div>


        {assignments.length === 0 && (
          <div className="m-5 rounded-[12px] border border-amber-300/15 bg-amber-300/[0.06] px-5 py-4 text-sm leading-6 text-amber-100 sm:m-6">
            Primero debes asignar al menos un integrante al proyecto antes de crear actividades.
          </div>
        )}


        <div className="grid gap-3 border-b border-white/[0.07] bg-[#0d1726] p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-6">
          <TaskStatCard icon={ListChecks} label="Total" value={taskStats.total} />
          <TaskStatCard icon={Clock3} label="Pendientes" value={taskStats.pending} />
          <TaskStatCard icon={BriefcaseBusiness} label="En progreso" value={taskStats.inProgress} />
          <TaskStatCard icon={Eye} label="En revisión" value={taskStats.review} />
          <TaskStatCard icon={CheckCircle2} label="Completadas" value={taskStats.completed} />
          <TaskStatCard icon={AlertTriangle} label="Bloqueadas" value={taskStats.blocked} />
        </div>


        {tasksError && (
          <div className="m-5 rounded-[12px] border border-red-400/20 bg-red-400/10 px-5 py-4 text-sm text-red-200 sm:m-6">
            {tasksError}
          </div>
        )}


        {tasksLoading && (
          <div className="flex min-h-[240px] items-center justify-center bg-[#0d1726]">
            <div className="text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-blue-400/20 border-t-blue-400" />
              <p className="mt-3 text-sm text-slate-500">Cargando actividades...</p>
            </div>
          </div>
        )}


        {!tasksLoading && tasks.length === 0 && (
          <div className="flex min-h-[260px] flex-col items-center justify-center bg-[#0d1726] px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-[12px] border border-blue-400/20 bg-blue-500/10 text-blue-300">
              <ListChecks className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-lg font-black text-white">No hay actividades registradas</h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
              Crea actividades para organizar el trabajo diario del equipo y controlar sus fechas y avances.
            </p>
          </div>
        )}


        {!tasksLoading && tasks.length > 0 && (
          <>
            {/* TOOLBAR */}
            <div className="flex flex-col gap-3 border-b border-white/[0.07] bg-[#101b2b] px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-[430px]">
                <div className="pointer-events-none absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[9px] bg-blue-500/12 text-blue-300">
                  <Search className="h-4 w-4" strokeWidth={2.3} />
                </div>
                <input
                  type="text"
                  value={taskSearch}
                  onChange={(event) => setTaskSearch(event.target.value)}
                  placeholder="Buscar actividad o responsable..."
                  className="h-11 w-full rounded-[11px] border border-white/[0.08] bg-[#0b1421] pl-13 pr-4 text-[11px] font-medium text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-blue-400/35 focus:ring-4 focus:ring-blue-500/10"
                  style={{ paddingLeft: '3.25rem' }}
                />
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <select
                  value={taskStatusFilter}
                  onChange={(event) => setTaskStatusFilter(event.target.value)}
                  className="h-10 rounded-[10px] border border-white/[0.08] bg-[#0b1421] px-3 text-[10px] font-semibold text-slate-300 outline-none transition focus:border-blue-400/35"
                >
                  <option value="all">Todos los estados</option>
                  <option value="pending">Pendientes</option>
                  <option value="in_progress">En progreso</option>
                  <option value="review">En revisión</option>
                  <option value="completed">Completadas</option>
                  <option value="blocked">Bloqueadas</option>
                </select>

                <div className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-white/[0.07] bg-white/[0.035] px-3 text-[9px] font-medium text-slate-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-[0_0_9px_rgba(96,165,250,.55)]" />
                  <span><strong className="text-slate-300">{filteredTasks.length}</strong> actividad(es)</span>
                </div>
              </div>
            </div>


            {filteredTasks.length === 0 ? (
              <div className="flex min-h-[220px] flex-col items-center justify-center bg-[#0d1726] px-6 text-center">
                <Search className="h-6 w-6 text-slate-600" />
                <p className="mt-3 text-sm font-semibold text-slate-300">No encontramos actividades</p>
                <p className="mt-1 text-xs text-slate-500">Prueba con otro término o cambia el filtro de estado.</p>
              </div>
            ) : (
              <>
                {/* DESKTOP DATATABLE */}
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full min-w-[1050px] border-collapse">
                    <thead>
                      <tr className="border-b border-white/[0.08] bg-[#0b1421]">
                        <TaskTableHead className="w-[24%]">Actividad</TaskTableHead>
                        <TaskTableHead className="w-[16%]">Responsable</TaskTableHead>
                        <TaskTableHead className="w-[17%]">Bloque</TaskTableHead>
                        <TaskTableHead className="w-[12%]">Estado</TaskTableHead>
                        <TaskTableHead className="w-[10%]">Prioridad</TaskTableHead>
                        <TaskTableHead className="w-[12%]">Fecha límite</TaskTableHead>
                        <TaskTableHead className="w-[7%]">Progreso</TaskTableHead>
                        {canManageTasks && <TaskTableHead align="right" className="w-[5%]">Acción</TaskTableHead>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {paginatedTasks.map((task) => (
                        <TaskTableRow
                          key={task.id}
                          task={task}
                          canManage={canManageTasks}
                          removing={removingTaskId === task.id}
                          onEdit={() => openEditTaskModal(task)}
                          onRemove={() => removeTask(task)}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* MOBILE */}
                <div className="divide-y divide-white/[0.07] lg:hidden">
                  {paginatedTasks.map((task) => (
                    <TaskMobileRow
                      key={task.id}
                      task={task}
                      canManage={canManageTasks}
                      removing={removingTaskId === task.id}
                      onEdit={() => openEditTaskModal(task)}
                      onRemove={() => removeTask(task)}
                    />
                  ))}
                </div>

                <TaskPagination
                  currentPage={taskCurrentPage}
                  totalPages={taskTotalPages}
                  startItem={taskStartItem}
                  endItem={taskEndItem}
                  totalItems={filteredTasks.length}
                  onPageChange={setTaskCurrentPage}
                />
              </>
            )}
          </>
        )}

      </section>


      {canManage && (
        <>
      {/* ======================================================
          DISTRIBUCIÓN FINANCIERA DEL PROYECTO
      ====================================================== */}

      <section className="mt-7 rounded-[18px] border border-white/[0.08] bg-[#111b2a] p-5 shadow-[0_18px_46px_rgba(0,0,0,.18)] sm:p-6">

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">

          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-400">
              Finanzas
            </p>

            <h2 className="mt-2 text-[20px] font-bold tracking-[-0.025em] text-white">
              Distribución financiera del proyecto
            </h2>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
              Porcentajes reservados para la operación del proyecto y el Fondo Global de Marketing TCC.
              La información sensible se muestra según el nivel de acceso.
            </p>
          </div>


          {isAdmin && (
            <span className="inline-flex w-fit items-center rounded-full border border-blue-400/15 bg-blue-500/[0.06] px-3 py-1.5 text-[9px] font-semibold text-blue-300">
              Vista financiera completa
            </span>
          )}


          {isSubadmin && (
            <span className="inline-flex w-fit items-center rounded-full border border-amber-400/15 bg-amber-500/[0.06] px-3 py-1.5 text-[9px] font-semibold text-amber-300">
              Vista administrativa limitada
            </span>
          )}

        </div>


        {/*
          IMPORTANTE:
          - Solo ADMIN puede ver la participación de Tech Code Craft.
          - Solo ADMIN puede ver la participación de Subadministración.
          - Marketing NO representa el pago de un integrante.
            Es el 5% reservado para alimentar el Fondo Global de Marketing TCC.
        */}

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">

          {(project?.distributions || [])
            .filter((distribution) => {
              const label = String(
                distribution.label || ''
              ).toLowerCase();

              const key = String(
                distribution.role_key ||
                distribution.function ||
                distribution.key ||
                ''
              ).toLowerCase();

              const isCompanyDistribution =
                label.includes('tech code craft') ||
                label.includes('empresa') ||
                key === 'company' ||
                key === 'tcc' ||
                key === 'tech_code_craft';

              const isSubadminDistribution =
                label.includes('subadministr') ||
                key === 'subadmin';

              /*
               * El administrador principal puede ver la distribución completa.
               */
              if (isAdmin) {
                return true;
              }

              /*
               * Subadministrador e integrantes NO pueden ver:
               * - participación de Tech Code Craft
               * - participación de Subadministración
               */
              return (
                !isCompanyDistribution &&
                !isSubadminDistribution
              );
            })
            .map((distribution) => {
              const label = String(
                distribution.label || ''
              ).toLowerCase();

              const key = String(
                distribution.role_key ||
                distribution.function ||
                distribution.key ||
                ''
              ).toLowerCase();

              const isMarketingFund =
                label.includes('marketing') ||
                key === 'marketing';

              const displayLabel =
                isMarketingFund
                  ? 'Fondo Global de Marketing TCC'
                  : distribution.label;

              return (

                <div
                  key={distribution.id}
                  className={`
                    group
                    relative
                    overflow-hidden
                    rounded-[13px]
                    border
                    p-4
                    transition-all
                    duration-200

                    hover:-translate-y-[1px]

                    ${
                      isMarketingFund
                        ? `
                            border-fuchsia-400/18
                            bg-gradient-to-br
                            from-fuchsia-500/[0.07]
                            via-[#0d1726]
                            to-violet-500/[0.04]

                            hover:border-fuchsia-400/30
                          `
                        : `
                            border-white/[0.08]
                            bg-[#0d1726]

                            hover:border-blue-400/20
                            hover:bg-[#101c2c]
                          `
                    }
                  `}
                >

                  {isMarketingFund && (
                    <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-fuchsia-500/10 blur-3xl" />
                  )}


                  <div className="relative flex items-start justify-between gap-3">

                    <div className="min-w-0">

                      <p
                        className={`
                          truncate
                          text-xs
                          font-bold

                          ${
                            isMarketingFund
                              ? 'text-fuchsia-200'
                              : 'text-slate-400'
                          }
                        `}
                      >
                        {displayLabel}
                      </p>


                      <p className="mt-2 text-xl font-black text-white">
                        {Number(
                          distribution.percentage || 0
                        )}
                        %
                      </p>


                      {isMarketingFund && (
                        <p className="mt-2 max-w-[260px] text-[9px] leading-4 text-slate-500">
                          Reserva del proyecto destinada a financiar las actividades internas de Marketing de Tech Code Craft.
                        </p>
                      )}

                    </div>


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

                        ${
                          isMarketingFund
                            ? `
                                border-fuchsia-400/20
                                bg-fuchsia-500/10
                                text-fuchsia-300
                              `
                            : `
                                border-blue-400/15
                                bg-blue-500/[0.06]
                                text-blue-300
                              `
                        }
                      `}
                    >
                      <CircleDollarSign className="h-4 w-4" />
                    </div>

                  </div>

                </div>

              );
            })}

        </div>


        {!isAdmin && (
          <div className="mt-4 rounded-[11px] border border-white/[0.06] bg-[#0d1726] px-4 py-3">
            <p className="text-[9px] leading-5 text-slate-500">
              Parte de la distribución administrativa es de acceso restringido y se reserva para gastos operativos, inversiones estratégicas y crecimiento de Tech Code Craft.
            </p>
          </div>
        )}

      </section>


        </>
      )}


      {/* ======================================================
          FINALIZAR PROYECTO
      ====================================================== */}

      {showFinalizeModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[12000] flex items-center justify-center bg-slate-950/88 p-4 backdrop-blur-md"
            onMouseDown={(event) => {
              if (
                event.target ===
                event.currentTarget &&
                !finalizingProject
              ) {
                setShowFinalizeModal(
                  false
                );
              }
            }}
          >
            <div className="w-full max-w-[560px] overflow-hidden rounded-[20px] border border-white/[0.09] bg-[#0f1724] shadow-[0_35px_110px_rgba(0,0,0,.65)]">

              <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] bg-[#111c2b] px-5 py-4">
                <div>
                  <p className="text-[8px] font-black uppercase tracking-[0.14em] text-emerald-300">
                    Cierre formal
                  </p>

                  <h3 className="mt-1 text-[17px] font-bold text-white">
                    Finalizar proyecto
                  </h3>

                  <p className="mt-1 text-[9px] text-slate-500">
                    {project?.name}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={
                    finalizingProject
                  }
                  onClick={() =>
                    setShowFinalizeModal(
                      false
                    )
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-white/[0.08] bg-white/[0.03] text-slate-500 transition hover:text-white disabled:opacity-40"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>


              <div className="p-5">

                {finalizationCheckLoading ? (
                  <div className="rounded-[13px] border border-blue-400/15 bg-blue-500/[0.05] px-4 py-5 text-center">
                    <p className="text-[9px] font-semibold text-blue-300">
                      Verificando actividades y bloques de trabajo...
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="rounded-[13px] border border-emerald-400/15 bg-emerald-500/[0.05] p-4">
                        <p className="text-[7px] font-bold uppercase tracking-[0.1em] text-slate-600">
                          Actividades
                        </p>

                        <p className="mt-1.5 text-[18px] font-black text-emerald-300">
                          {finalizationCheck?.tasks?.completed ?? taskStats.completed}/
                          {finalizationCheck?.tasks?.total ?? taskStats.total}
                        </p>

                        <p className="mt-1 text-[7px] text-slate-600">
                          completadas
                        </p>
                      </div>

                      <div className="rounded-[13px] border border-cyan-400/15 bg-cyan-500/[0.05] p-4">
                        <p className="text-[7px] font-bold uppercase tracking-[0.1em] text-slate-600">
                          Bloques cubiertos
                        </p>

                        <p className="mt-1.5 text-[18px] font-black text-cyan-300">
                          {finalizationCheck?.blocks?.covered ?? 0}/
                          {finalizationCheck?.blocks?.total ?? 0}
                        </p>

                        <p className="mt-1 text-[7px] text-slate-600">
                          con actividades
                        </p>
                      </div>

                      <div className={`rounded-[13px] border p-4 ${
                        finalizationCheck?.can_finalize
                          ? 'border-emerald-400/15 bg-emerald-500/[0.05]'
                          : 'border-amber-400/15 bg-amber-500/[0.05]'
                      }`}>
                        <p className="text-[7px] font-bold uppercase tracking-[0.1em] text-slate-600">
                          Estado de cierre
                        </p>

                        <p className={`mt-1.5 text-[12px] font-black ${
                          finalizationCheck?.can_finalize
                            ? 'text-emerald-300'
                            : 'text-amber-300'
                        }`}>
                          {finalizationCheck?.can_finalize
                            ? 'Listo'
                            : 'Pendiente'}
                        </p>

                        <p className="mt-1 text-[7px] text-slate-600">
                          validación de alcance
                        </p>
                      </div>
                    </div>

                    {(finalizationCheck?.blocks?.uncovered?.length > 0 ||
                      finalizationCheck?.blocks?.incomplete?.length > 0) && (
                      <div className="mt-4 rounded-[12px] border border-amber-400/15 bg-amber-500/[0.05] p-4">
                        <div className="flex items-start gap-2.5">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />

                          <div className="min-w-0 flex-1">
                            <p className="text-[9px] font-bold text-amber-200">
                              El alcance todavía no está completamente cubierto
                            </p>

                            {finalizationCheck?.blocks?.uncovered?.length > 0 && (
                              <div className="mt-3">
                                <p className="text-[8px] font-semibold text-slate-400">
                                  Bloques sin ninguna actividad:
                                </p>

                                <div className="mt-2 space-y-1.5">
                                  {finalizationCheck.blocks.uncovered.map((block) => (
                                    <div
                                      key={`uncovered-${block.id}`}
                                      className="rounded-[8px] border border-white/[0.07] bg-black/10 px-3 py-2"
                                    >
                                      <p className="text-[8px] font-bold text-slate-300">
                                        {block.title}
                                      </p>
                                      <p className="mt-0.5 text-[7px] text-slate-600">
                                        {block.member_name || 'Integrante'} · {getFunctionLabel(block.function)}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {finalizationCheck?.blocks?.incomplete?.length > 0 && (
                              <div className="mt-3">
                                <p className="text-[8px] font-semibold text-slate-400">
                                  Bloques con actividades pendientes:
                                </p>

                                <div className="mt-2 space-y-1.5">
                                  {finalizationCheck.blocks.incomplete.map((block) => (
                                    <div
                                      key={`incomplete-${block.id}`}
                                      className="rounded-[8px] border border-white/[0.07] bg-black/10 px-3 py-2"
                                    >
                                      <p className="text-[8px] font-bold text-slate-300">
                                        {block.title}
                                      </p>
                                      <p className="mt-0.5 text-[7px] text-slate-600">
                                        {block.tasks_completed}/{block.tasks_total} actividades completadas
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}


                <label className="mt-5 block">
                  <span className="mb-2 block text-[8px] font-bold uppercase tracking-[0.08em] text-slate-500">
                    Fecha real de finalización
                  </span>

                  <input
                    type="date"
                    value={
                      finalizeDate
                    }
                    onChange={(event) =>
                      setFinalizeDate(
                        event.target.value
                      )
                    }
                    className="h-11 w-full rounded-[10px] border border-white/[0.08] bg-[#0d1726] px-3 text-[10px] text-slate-200 outline-none focus:border-emerald-400/30 focus:ring-4 focus:ring-emerald-500/10"
                  />
                </label>


                <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-[12px] border border-white/[0.08] bg-[#0b1420] px-4 py-3.5">
                  <input
                    type="checkbox"
                    checked={finalizeScopeConfirmed}
                    onChange={(event) =>
                      setFinalizeScopeConfirmed(
                        event.target.checked
                      )
                    }
                    className="mt-0.5 h-4 w-4 accent-emerald-500"
                  />

                  <div>
                    <p className="text-[9px] font-bold text-slate-200">
                      Confirmo que todo el alcance fue registrado
                    </p>

                    <p className="mt-1 text-[8px] leading-4 text-slate-500">
                      Todas las actividades, entregables y bloques de trabajo necesarios para este proyecto fueron registrados y completados. No queda trabajo pendiente fuera del sistema.
                    </p>
                  </div>
                </label>


                <div className="mt-5 rounded-[12px] border border-amber-400/15 bg-amber-500/[0.05] px-4 py-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />

                    <div>
                      <p className="text-[9px] font-bold text-amber-200">
                        Esta acción cierra formalmente el proyecto
                      </p>

                      <p className="mt-1 text-[8px] leading-4 text-slate-500">
                        El estado pasará a Completado, el progreso quedará en 100% y se registrará la fecha real. Las comisiones comerciales podrán pasar a estado listo para pagar.
                      </p>
                    </div>
                  </div>
                </div>


                {finalizeError && (
                  <div className="mt-4 rounded-[10px] border border-red-400/20 bg-red-500/10 px-4 py-3 text-[9px] font-semibold text-red-300">
                    {finalizeError}
                  </div>
                )}

              </div>


              <div className="flex justify-end gap-2 border-t border-white/[0.07] bg-[#0d1726] px-5 py-4">
                <button
                  type="button"
                  disabled={
                    finalizingProject
                  }
                  onClick={() =>
                    setShowFinalizeModal(
                      false
                    )
                  }
                  className="h-9 rounded-[9px] border border-white/[0.08] bg-white/[0.03] px-4 text-[9px] font-semibold text-slate-400 transition hover:text-white disabled:opacity-40"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  disabled={
                    finalizingProject ||
                    finalizationCheckLoading ||
                    !finalizationCheck?.can_finalize ||
                    !finalizeScopeConfirmed ||
                    !finalizeDate
                  }
                  onClick={
                    finalizeProject
                  }
                  className="inline-flex h-9 items-center gap-2 rounded-[9px] bg-emerald-600 px-4 text-[9px] font-black text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />

                  {finalizingProject
                    ? 'Finalizando...'
                    : 'Finalizar proyecto'}
                </button>
              </div>

            </div>
          </div>,
          document.body
        )}


      {/* ======================================================
          MODAL
      ====================================================== */}

      {showMemberModal &&
        canManage && (

        <MemberModal
          form={form}

          setForm={setForm}

          users={team}

          editingMember={
            editingMember
          }

          error={
            formError
          }

          successMessage={
            successMessage
          }

          loading={
            savingMember
          }

          onSubmit={
            saveMember
          }

          onClose={
            closeMemberModal
          }

          onFunctionChange={
            handleFunctionChange
          }

          projectBudget={
            project?.budget || 0
          }
        />

      )}


      {showTaskModal &&
        canManageTasks && (

        <TaskModal
          form={taskForm}
          setForm={setTaskForm}
          assignments={
            taskManagementAssignments
          }
          editingTask={editingTask}
          error={taskFormError}
          successMessage={taskSuccess}
          loading={savingTask}
          onSubmit={saveTask}
          onClose={closeTaskModal}
          onAssignmentChange={
            handleTaskAssignmentChange
          }
          onStatusChange={
            handleTaskStatusChange
          }
        />

      )}

    </div>
  );
}


/*
|--------------------------------------------------------------------------
| SUMMARY CARD
|--------------------------------------------------------------------------
*/

function SummaryCard({
  label,
  value,
}) {
  return (
    <article className="rounded-[16px] border border-white/[0.08] bg-[#121c2b] p-5">

      <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">
        {label}
      </p>

      <p className="mt-3 text-2xl font-black text-white">
        {value}
      </p>

    </article>
  );
}


/*
|--------------------------------------------------------------------------
| AVATAR DEL INTEGRANTE
|--------------------------------------------------------------------------
*/

function ProjectMemberAvatar({
  member,
  className = 'h-10 w-10',
}) {
  const [imageError, setImageError] =
    useState(false);

  useEffect(() => {
    setImageError(false);
  }, [member?.avatar]);

  const hasAvatar =
    Boolean(member?.avatar) &&
    !imageError;

  return (
    <div
      className={`
        ${className}
        shrink-0
        overflow-hidden
        rounded-[10px]
        border
        border-blue-400/20
        bg-blue-500/10
        text-blue-300
      `}
    >
      {hasAvatar ? (
        <img
          src={member.avatar}
          alt={
            member?.name
              ? `Foto de ${member.name}`
              : 'Foto del integrante'
          }
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() =>
            setImageError(true)
          }
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <UserRound className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}


/*
|--------------------------------------------------------------------------
| DATATABLE EQUIPO DEL PROYECTO
|--------------------------------------------------------------------------
*/

function TeamDataTable({
  assignments,
  canManage,
  authUserId,
  removingMemberId,
  onEdit,
  onRemove,
  projectBudget = 0,
}) {
  const [selectedAssignment, setSelectedAssignment] =
    useState(null);

  const groupedMembers =
    useMemo(() => {
      const groups =
        new Map();

      assignments.forEach(
        (assignment) => {
          const userId =
            assignment.user_id ??
            assignment.user?.id ??
            assignment.id;

          const key =
            String(userId);

          if (!groups.has(key)) {
            groups.set(key, {
              user:
                assignment.user ||
                null,
              user_id:
                assignment.user_id ||
                assignment.user?.id ||
                null,
              assignments: [],
              functions: [],
            });
          }

          const group =
            groups.get(key);

          group.assignments.push(
            assignment
          );

          if (
            assignment.function &&
            !group.functions.includes(
              assignment.function
            )
          ) {
            group.functions.push(
              assignment.function
            );
          }
        }
      );

      return Array.from(
        groups.values()
      );
    }, [assignments]);

  function getGroupBlocks(group) {
    return group.assignments.reduce(
      (total, assignment) =>
        total +
        getMemberWorkBlocks(
          assignment
        ).filter(
          (block) =>
            block.status !==
            'cancelled'
        ).length,
      0
    );
  }

  function getGroupAssignedAmount(group) {
    return group.assignments.reduce(
      (total, assignment) =>
        total +
        getMemberAssignedAmount(
          assignment,
          projectBudget
        ),
      0
    );
  }

  return (
    <>
      <div className="mt-7 overflow-hidden rounded-[16px] border border-white/[0.08] bg-[#0d1726]">

        {/* DESKTOP */}
        <div className="hidden lg:block">
          <table className="w-full table-fixed border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#0b1420]">
                <TeamTableHead className="w-[28%]">
                  Integrante
                </TeamTableHead>

                <TeamTableHead className="w-[30%]">
                  Funciones
                </TeamTableHead>

                <TeamTableHead className="w-[12%]">
                  Bloques
                </TeamTableHead>

                {canManage && (
                  <TeamTableHead className="w-[14%]">
                    Total asignado
                  </TeamTableHead>
                )}

                <TeamTableHead
                  className={
                    canManage
                      ? 'w-[16%]'
                      : 'w-[30%]'
                  }
                >
                  Detalle
                </TeamTableHead>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.06]">
              {groupedMembers.map(
                (group) => (
                  <tr
                    key={
                      group.user_id ||
                      group.user?.email
                    }
                    className="group bg-[#111b2a] transition-colors duration-200 hover:bg-[#152338]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <ProjectMemberAvatar
                          member={group.user}
                        />

                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-semibold text-slate-100">
                            {group.user?.name ||
                              'Integrante'}
                          </p>

                          <div className="mt-1 flex min-w-0 items-center gap-1.5 text-[8px] text-slate-500">
                            <Mail className="h-3 w-3 shrink-0" />
                            <span className="truncate">
                              {group.user?.email ||
                                'Sin correo'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {group.assignments.map(
                          (assignment) => (
                            <div
                              key={
                                assignment.id
                              }
                              className="inline-flex items-center overflow-hidden rounded-[8px] border border-blue-400/15 bg-blue-500/[0.07]"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedAssignment(
                                    assignment
                                  )
                                }
                                className="px-2.5 py-1.5 text-[8px] font-semibold text-blue-300 transition hover:bg-blue-500/10 hover:text-white"
                                title="Ver responsabilidades"
                              >
                                {getFunctionLabel(
                                  assignment.function
                                )}
                              </button>

                              {canManage && (
                                <div className="flex items-center border-l border-blue-400/15">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onEdit(
                                        assignment
                                      )
                                    }
                                    className="flex h-7 w-7 items-center justify-center text-slate-500 transition hover:bg-white/[0.05] hover:text-blue-300"
                                    title="Editar función"
                                  >
                                    <Edit3 className="h-3 w-3" />
                                  </button>

                                  <button
                                    type="button"
                                    disabled={
                                      removingMemberId ===
                                      assignment.id
                                    }
                                    onClick={() =>
                                      onRemove(
                                        assignment
                                      )
                                    }
                                    className="flex h-7 w-7 items-center justify-center text-slate-500 transition hover:bg-red-500/10 hover:text-red-300 disabled:opacity-40"
                                    title="Retirar función"
                                  >
                                    {removingMemberId ===
                                    assignment.id ? (
                                      <span className="h-3 w-3 animate-spin rounded-full border-2 border-red-300/20 border-t-red-300" />
                                    ) : (
                                      <Trash2 className="h-3 w-3" />
                                    )}
                                  </button>
                                </div>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-[10px] font-semibold text-slate-300">
                        {getGroupBlocks(
                          group
                        )}
                      </span>

                      <p className="mt-1 text-[8px] text-slate-600">
                        bloque(s)
                      </p>
                    </td>

                    {canManage && (
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-[7px] border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[9px] font-bold text-emerald-300">
                          {money(
                            getGroupAssignedAmount(
                              group
                            )
                          )}
                        </span>
                      </td>
                    )}

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {group.assignments.map(
                          (assignment) => (
                            <button
                              key={
                                `detail-${assignment.id}`
                              }
                              type="button"
                              onClick={() =>
                                setSelectedAssignment(
                                  assignment
                                )
                              }
                              className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-white/[0.08] bg-white/[0.04] px-3 text-[8px] font-semibold text-slate-400 transition hover:border-blue-400/25 hover:bg-blue-500/10 hover:text-blue-300"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              {getFunctionLabel(
                                assignment.function
                              )}
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>

        {/* MOBILE / TABLET */}
        <div className="divide-y divide-white/[0.07] lg:hidden">
          {groupedMembers.map(
            (group) => (
              <article
                key={
                  group.user_id ||
                  group.user?.email
                }
                className="bg-[#111b2a] p-4"
              >
                <div className="flex items-start gap-3">
                  <ProjectMemberAvatar
                    member={group.user}
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold text-white">
                      {group.user?.name ||
                        'Integrante'}
                    </p>

                    <p className="mt-1 truncate text-[9px] text-slate-500">
                      {group.user?.email ||
                        'Sin correo'}
                    </p>
                  </div>

                  {canManage && (
                    <span className="shrink-0 rounded-[7px] border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[9px] font-bold text-emerald-300">
                      {money(
                        getGroupAssignedAmount(
                          group
                        )
                      )}
                    </span>
                  )}
                </div>

                <div className="mt-3 rounded-[10px] border border-white/[0.07] bg-[#0d1726] p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[7px] font-bold uppercase tracking-[0.12em] text-slate-600">
                      Funciones
                    </p>

                    <span className="text-[8px] font-semibold text-slate-500">
                      {group.functions.length}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {group.assignments.map(
                      (assignment) => (
                        <button
                          key={
                            assignment.id
                          }
                          type="button"
                          onClick={() =>
                            setSelectedAssignment(
                              assignment
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-[7px] border border-blue-400/15 bg-blue-500/[0.07] px-2.5 py-1.5 text-[8px] font-semibold text-blue-300"
                        >
                          <Eye className="h-3 w-3" />
                          {getFunctionLabel(
                            assignment.function
                          )}
                        </button>
                      )
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
                    <span className="text-[8px] text-slate-600">
                      Bloques de trabajo
                    </span>

                    <span className="text-[9px] font-semibold text-slate-300">
                      {getGroupBlocks(
                        group
                      )}
                    </span>
                  </div>
                </div>

                {canManage && (
                  <div className="mt-3 space-y-2">
                    {group.assignments.map(
                      (assignment) => (
                        <div
                          key={
                            `manage-${assignment.id}`
                          }
                          className="flex items-center justify-between gap-3 rounded-[9px] border border-white/[0.06] bg-white/[0.025] px-3 py-2"
                        >
                          <span className="truncate text-[8px] font-semibold text-slate-400">
                            {getFunctionLabel(
                              assignment.function
                            )}
                          </span>

                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                onEdit(
                                  assignment
                                )
                              }
                              className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-white/[0.08] bg-white/[0.04] text-slate-400"
                            >
                              <Edit3 className="h-3 w-3" />
                            </button>

                            <button
                              type="button"
                              disabled={
                                removingMemberId ===
                                assignment.id
                              }
                              onClick={() =>
                                onRemove(
                                  assignment
                                )
                              }
                              className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-red-400/15 bg-red-500/[0.05] text-red-300 disabled:opacity-40"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}
              </article>
            )
          )}
        </div>
      </div>

      {selectedAssignment && (
        <ResponsibilitiesModal
          assignment={selectedAssignment}
          projectBudget={projectBudget}
          canViewFinancialDetails={
            canManage ||
            String(
              selectedAssignment?.user_id
            ) ===
              String(authUserId)
          }
          onClose={() =>
            setSelectedAssignment(null)
          }
        />
      )}
    </>
  );
}


function TeamTableHead({
  children,
  align = 'left',
  className = '',
}) {
  const alignments = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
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
        ${alignments[align]}
        ${className}
      `}
    >
      {children}
    </th>
  );
}


/*
|--------------------------------------------------------------------------
| MODAL RESPONSABILIDADES DEL INTEGRANTE
|--------------------------------------------------------------------------
*/

function ResponsibilitiesModal({
  assignment,
  projectBudget = 0,
  canViewFinancialDetails = false,
  onClose,
}) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener(
      'keydown',
      handleKeyDown
    );

    return () =>
      window.removeEventListener(
        'keydown',
        handleKeyDown
      );
  }, [onClose]);

  const participation =
    assignment.payment_type ===
    'percentage'
      ? `${Number(
          assignment.percentage || 0
        )}%`
      : money(
          assignment.fixed_amount
        );

  const responsibilities =
    assignment.responsibilities ||
    'Sin responsabilidades especificadas.';

  const responsibilityItems =
    responsibilities
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);

  const workBlocks =
    getMemberWorkBlocks(
      assignment
    ).filter(
      (block) =>
        block.status !== 'cancelled'
    );

  const totalAssigned =
    getMemberAssignedAmount(
      assignment,
      projectBudget
    );

  return createPortal(
    <div
      className="
        fixed
        inset-0
        z-[9999]
        flex
        items-center
        justify-center
        bg-slate-950/88
        p-4
        backdrop-blur-md
      "
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <div
        className="
          relative
          flex
          max-h-[90dvh]
          w-full
          max-w-[1080px]
          flex-col
          overflow-hidden
          rounded-[18px]
          border
          border-white/[0.09]
          bg-[#0f1724]

          shadow-[0_35px_110px_rgba(0,0,0,.62)]
        "
      >
        {/* ==================================================
            HEADER
        ================================================== */}

        <div
          className="
            flex
            shrink-0
            items-center
            justify-between
            gap-5
            border-b
            border-white/[0.07]
            bg-[#111c2b]
            px-5
            py-4

            sm:px-6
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
            <ProjectMemberAvatar
              member={assignment.user}
              className="h-10 w-10"
            />

            <div className="min-w-0">
              <p
                className="
                  text-[8px]
                  font-bold
                  uppercase
                  tracking-[0.14em]
                  text-blue-400
                "
              >
                Detalle del integrante
              </p>

              <h3
                className="
                  mt-0.5
                  truncate
                  text-[18px]
                  font-bold
                  tracking-[-0.02em]
                  text-white

                  sm:text-[20px]
                "
              >
                {assignment.user?.name ||
                  'Integrante'}
              </h3>

              <p
                className="
                  mt-0.5
                  truncate
                  text-[8px]
                  text-slate-500
                "
              >
                {assignment.user?.email ||
                  'Sin correo registrado'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar responsabilidades"
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-[9px]
              border
              border-white/[0.08]
              bg-white/[0.03]
              text-slate-500

              transition-all

              hover:border-white/[0.14]
              hover:bg-white/[0.07]
              hover:text-white
            "
          >
            <X
              strokeWidth={1.8}
              className="
                h-4
                w-4
              "
            />
          </button>
        </div>


        {/* ==================================================
            BODY
        ================================================== */}

        <div
          className="
            min-h-0
            flex-1
            overflow-y-auto
            p-5

            [scrollbar-color:#334155_transparent]
            [scrollbar-width:thin]

            sm:p-6
          "
        >
          <div
            className="
              mb-5
              rounded-[15px]
              border
              border-white/[0.08]
              bg-[#0b1420]
              p-4
            "
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] font-bold text-white">
                  Bloques de trabajo
                </p>

                <p className="mt-1 text-[8px] text-slate-500">
                  Trabajos independientes asignados a esta función.
                </p>
              </div>

              {canViewFinancialDetails && (
                <div className="rounded-[9px] border border-emerald-400/15 bg-emerald-500/[0.06] px-3 py-2">
                  <p className="text-[7px] font-bold uppercase tracking-[0.1em] text-slate-600">
                    Total asignado
                  </p>

                  <p className="mt-1 text-[12px] font-bold text-emerald-300">
                    {money(totalAssigned)}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 grid gap-2">
              {workBlocks.map(
                (block, index) => (
                  <div
                    key={
                      block.id ||
                      `${block.title}-${index}`
                    }
                    className="
                      grid
                      gap-3
                      rounded-[11px]
                      border
                      border-white/[0.07]
                      bg-[#0f1928]
                      px-3.5
                      py-3

                      sm:grid-cols-[1fr_auto]
                      sm:items-center
                    "
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[9px] font-semibold text-slate-200">
                        {block.title ||
                          `Bloque ${index + 1}`}
                      </p>

                      <p className="mt-1 line-clamp-2 text-[8px] leading-4 text-slate-600">
                        {block.description ||
                          'Sin descripción específica.'}
                      </p>
                    </div>

                    {canViewFinancialDetails && (
                      <div className="text-left sm:text-right">
                        <p className="text-[8px] font-bold text-emerald-300">
                          {block.payment_type ===
                          'percentage'
                            ? `${Number(
                                block.percentage ||
                                  0
                              )}% · ${money(
                                getBlockAmount(
                                  block,
                                  projectBudget
                                )
                              )}`
                            : money(
                                block.fixed_amount
                              )}
                        </p>

                        <p className="mt-1 text-[7px] text-slate-600">
                          {block.payment_type ===
                          'percentage'
                            ? 'Porcentaje'
                            : 'Monto fijo'}
                        </p>
                      </div>
                    )}
                  </div>
                )
              )}
            </div>
          </div>


          <div
            className="
              grid
              gap-5

              lg:grid-cols-[290px_minmax(0,1fr)]
            "
          >
            {/* ==================================================
                IZQUIERDA - RESUMEN
            ================================================== */}

            <aside
              className="
                self-start
                rounded-[15px]
                border
                border-white/[0.08]
                bg-[#0b1420]
                p-4
              "
            >
              <div
                className="
                  flex
                  items-center
                  gap-3
                  border-b
                  border-white/[0.07]
                  pb-4
                "
              >
                <ProjectMemberAvatar
                  member={assignment.user}
                  className="h-11 w-11"
                />

                <div className="min-w-0">
                  <p
                    className="
                      truncate
                      text-[11px]
                      font-semibold
                      text-white
                    "
                  >
                    {assignment.user?.name ||
                      'Integrante'}
                  </p>

                  <p
                    className="
                      mt-0.5
                      truncate
                      text-[8px]
                      text-slate-500
                    "
                  >
                    {getFunctionLabel(
                      assignment.function
                    )}
                  </p>
                </div>
              </div>

              <div
                className="
                  mt-4
                  space-y-3
                "
              >
                <ResponsibilityMeta
                  label="Función"
                  value={getFunctionLabel(
                    assignment.function
                  )}
                  icon={BriefcaseBusiness}
                />

                {!canViewFinancialDetails && (
                  <div className="rounded-[10px] border border-blue-400/15 bg-blue-500/[0.05] px-3 py-2.5">
                    <p className="text-[7px] font-bold uppercase tracking-[0.1em] text-blue-300">
                      Vista operativa
                    </p>

                    <p className="mt-1 text-[7px] leading-4 text-slate-500">
                      Los datos de pagos y participación son privados.
                    </p>
                  </div>
                )}

                {canViewFinancialDetails && (
                  <>
                    <ResponsibilityMeta
                      label="Participación"
                      value={participation}
                      icon={CircleDollarSign}
                      tone="blue"
                    />

                    <ResponsibilityMeta
                      label="Tipo de pago"
                      value={
                        assignment.payment_type ===
                        'percentage'
                          ? 'Porcentaje'
                          : 'Monto fijo'
                      }
                      icon={CircleDollarSign}
                    />
                  </>
                )}
              </div>

              <div
                className="
                  mt-4
                  rounded-[11px]
                  border
                  border-blue-400/15
                  bg-blue-500/[0.05]
                  px-3.5
                  py-3
                "
              >
                <div
                  className="
                    flex
                    items-start
                    gap-2.5
                  "
                >
                  <ListChecks
                    className="
                      mt-0.5
                      h-4
                      w-4
                      shrink-0
                      text-blue-300
                    "
                  />

                  <p
                    className="
                      text-[8px]
                      leading-4
                      text-slate-500
                    "
                  >
                    Estas responsabilidades corresponden únicamente a esta función dentro del proyecto.
                  </p>
                </div>
              </div>
            </aside>


            {/* ==================================================
                DERECHA - RESPONSABILIDADES
            ================================================== */}

            <section
              className="
                overflow-hidden
                rounded-[15px]
                border
                border-white/[0.08]
                bg-[#0b1420]
              "
            >
              <div
                className="
                  flex
                  items-start
                  justify-between
                  gap-4
                  border-b
                  border-white/[0.07]
                  px-4
                  py-4

                  sm:px-5
                "
              >
                <div>
                  <div
                    className="
                      flex
                      items-center
                      gap-2
                    "
                  >
                    <ListChecks
                      className="
                        h-4
                        w-4
                        text-blue-300
                      "
                    />

                    <p
                      className="
                        text-[10px]
                        font-bold
                        text-white
                      "
                    >
                      Responsabilidades asignadas
                    </p>
                  </div>

                  <p
                    className="
                      mt-1
                      text-[8px]
                      leading-4
                      text-slate-500
                    "
                  >
                    Alcance y obligaciones definidas para esta participación.
                  </p>
                </div>

                <span
                  className="
                    shrink-0
                    rounded-full
                    border
                    border-white/[0.07]
                    bg-white/[0.03]
                    px-2.5
                    py-1
                    text-[7px]
                    font-semibold
                    text-slate-500
                  "
                >
                  {responsibilityItems.length}
                  {' '}
                  item(s)
                </span>
              </div>

              <div
                className="
                  max-h-[520px]
                  overflow-y-auto
                  px-4
                  py-4

                  [scrollbar-color:#334155_transparent]
                  [scrollbar-width:thin]

                  sm:px-5
                "
              >
                {responsibilityItems.length > 0 ? (
                  <div
                    className="
                      grid
                      gap-2.5
                    "
                  >
                    {responsibilityItems.map(
                      (
                        responsibility,
                        index
                      ) => (
                        <div
                          key={`${responsibility}-${index}`}
                          className="
                            flex
                            items-start
                            gap-3
                            rounded-[11px]
                            border
                            border-white/[0.06]
                            bg-[#0f1928]
                            px-3.5
                            py-3
                          "
                        >
                          <span
                            className="
                              mt-0.5
                              flex
                              h-5
                              w-5
                              shrink-0
                              items-center
                              justify-center
                              rounded-full
                              border
                              border-blue-400/20
                              bg-blue-500/10
                              text-[7px]
                              font-bold
                              text-blue-300
                            "
                          >
                            {index + 1}
                          </span>

                          <p
                            className="
                              text-[10px]
                              leading-5
                              text-slate-300
                            "
                          >
                            {responsibility}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <div
                    className="
                      flex
                      min-h-[220px]
                      items-center
                      justify-center
                      text-center
                    "
                  >
                    <p
                      className="
                        text-[10px]
                        text-slate-500
                      "
                    >
                      Sin responsabilidades especificadas.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>


        {/* ==================================================
            FOOTER
        ================================================== */}

        <div
          className="
            flex
            shrink-0
            items-center
            justify-end
            border-t
            border-white/[0.07]
            bg-[#0c1522]
            px-5
            py-3.5

            sm:px-6
          "
        >
          <button
            type="button"
            onClick={onClose}
            className="
              inline-flex
              h-9
              items-center
              justify-center
              rounded-[9px]
              border
              border-white/[0.08]
              bg-white/[0.03]
              px-4
              text-[9px]
              font-semibold
              text-slate-400

              transition-all

              hover:bg-white/[0.06]
              hover:text-white
            "
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}


/* =========================================================
   META RESPONSABILIDADES
========================================================= */

function ResponsibilityMeta({
  label,
  value,
  icon: Icon,
  tone = 'default',
}) {
  const valueClass =
    tone === 'blue'
      ? 'text-blue-300'
      : 'text-slate-300';

  return (
    <div
      className="
        flex
        items-center
        gap-3
        rounded-[10px]
        border
        border-white/[0.07]
        bg-[#0f1928]
        px-3
        py-3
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
          rounded-[8px]
          border
          border-white/[0.07]
          bg-white/[0.03]
          text-slate-500
        "
      >
        <Icon
          className="
            h-4
            w-4
          "
        />
      </div>

      <div className="min-w-0">
        <p
          className="
            text-[7px]
            font-bold
            uppercase
            tracking-[0.09em]
            text-slate-600
          "
        >
          {label}
        </p>

        <p
          className={`
            mt-1
            truncate
            text-[9px]
            font-semibold

            ${valueClass}
          `}
        >
          {value}
        </p>
      </div>
    </div>
  );
}


/*
|--------------------------------------------------------------------------
| MODAL ASIGNAR / EDITAR
|--------------------------------------------------------------------------
*/

function MemberModal({
  form,
  setForm,
  users,
  editingMember,
  error,
  successMessage,
  loading,
  onSubmit,
  onClose,
  onFunctionChange,
  projectBudget = 0,
}) {
  const isEditing =
    Boolean(editingMember);

  const selectedUser =
    users.find(
      (member) =>
        String(member.id) ===
        String(form.user_id)
    ) ||
    editingMember?.user ||
    null;

  const responsibilityCount =
    String(
      form.responsibilities || ''
    ).length;

  const activeBlocks =
    (form.assignments || []).filter(
      (block) =>
        block.status !== 'cancelled'
    );

  const blocksTotal =
    activeBlocks.reduce(
      (total, block) =>
        total +
        getBlockAmount(
          block,
          projectBudget
        ),
      0
    );

  function updateBlock(
    index,
    field,
    value
  ) {
    setForm(
      (current) => ({
        ...current,

        assignments:
          (current.assignments || [])
            .map(
              (block, blockIndex) =>
                blockIndex === index
                  ? {
                      ...block,
                      [field]: value,
                    }
                  : block
            ),
      })
    );
  }

  function addBlock() {
    setForm(
      (current) => ({
        ...current,

        assignments: [
          ...(current.assignments || []),
          {
            id: null,
            title: '',
            description: '',
            payment_type: 'fixed',
            percentage: '',
            fixed_amount: '',
            status: 'active',
          },
        ],
      })
    );
  }

  function removeBlock(index) {
    setForm(
      (current) => {
        const currentBlocks =
          current.assignments || [];

        if (currentBlocks.length <= 1) {
          return current;
        }

        return {
          ...current,

          assignments:
            currentBlocks.filter(
              (_, blockIndex) =>
                blockIndex !== index
            ),
        };
      }
    );
  }

  return createPortal(
    <div
      className="
        fixed
        inset-0
        z-[9999]
        flex
        items-center
        justify-center
        overflow-y-auto
        bg-slate-950/90
        p-4
        backdrop-blur-md
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="
          relative
          flex
          max-h-[90dvh]
          w-full
          max-w-[1180px]
          flex-col
          overflow-hidden
          rounded-[18px]
          border
          border-white/[0.09]
          bg-[#0f1724]
          shadow-[0_35px_110px_rgba(0,0,0,.62)]
        "
      >
        {/* ==================================================
            HEADER
        ================================================== */}

        <div
          className="
            flex
            shrink-0
            items-center
            justify-between
            gap-5
            border-b
            border-white/[0.07]
            bg-[#111c2b]
            px-5
            py-4

            sm:px-6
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
                  h-[18px]
                  w-[18px]
                "
              />
            </div>

            <div className="min-w-0">
              <p
                className="
                  text-[8px]
                  font-bold
                  uppercase
                  tracking-[0.14em]
                  text-blue-400
                "
              >
                Equipo del proyecto
              </p>

              <h2
                className="
                  mt-0.5
                  truncate
                  text-[18px]
                  font-bold
                  tracking-[-0.02em]
                  text-white

                  sm:text-[20px]
                "
              >
                {isEditing
                  ? 'Editar asignación'
                  : 'Asignar integrante'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            aria-label="Cerrar"
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-[9px]
              border
              border-white/[0.08]
              bg-white/[0.03]
              text-slate-500
              transition

              hover:border-white/[0.14]
              hover:bg-white/[0.06]
              hover:text-white

              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <X
              strokeWidth={1.8}
              className="
                h-4
                w-4
              "
            />
          </button>
        </div>

        {/* ==================================================
            FORMULARIO HORIZONTAL
        ================================================== */}

        <form
          onSubmit={onSubmit}
          className="
            flex
            min-h-0
            flex-1
            flex-col
          "
        >
          <div
            className="
              min-h-0
              flex-1
              overflow-y-auto
              p-5

              [scrollbar-color:#334155_transparent]
              [scrollbar-width:thin]

              sm:p-6
            "
          >
            <div
              className="
                grid
                gap-5

                lg:grid-cols-[390px_minmax(0,1fr)]
              "
            >
              {/* ==================================================
                  IZQUIERDA: DATOS DE ASIGNACIÓN
              ================================================== */}

              <div
                className="
                  rounded-[15px]
                  border
                  border-white/[0.08]
                  bg-[#0b1420]
                  p-4
                "
              >
                <div
                  className="
                    mb-4
                    border-b
                    border-white/[0.07]
                    pb-3
                  "
                >
                  <p
                    className="
                      text-[10px]
                      font-bold
                      text-white
                    "
                  >
                    Datos de asignación
                  </p>

                  <p
                    className="
                      mt-1
                      text-[8px]
                      leading-4
                      text-slate-500
                    "
                  >
                    Define quién participa, su función y forma de pago.
                  </p>
                </div>

                <div className="space-y-4">
                  {/* INTEGRANTE */}
                  {!isEditing ? (
                    <label className="block">
                      <span
                        className="
                          mb-2
                          block
                          text-[8px]
                          font-bold
                          uppercase
                          tracking-[0.10em]
                          text-slate-500
                        "
                      >
                        Integrante
                      </span>

                      <select
                        required
                        value={form.user_id}
                        onChange={(event) =>
                          setForm(
                            (current) => ({
                              ...current,
                              user_id:
                                event.target.value,
                            })
                          )
                        }
                        className="
                          h-11
                          w-full
                          rounded-[10px]
                          border
                          border-white/[0.08]
                          bg-[#0f1928]
                          px-3
                          text-[10px]
                          text-slate-200
                          outline-none

                          focus:border-blue-400/35
                          focus:ring-4
                          focus:ring-blue-500/10
                        "
                      >
                        <option value="">
                          Selecciona un integrante
                        </option>

                        {users.map(
                          (member) => (
                            <option
                              key={member.id}
                              value={member.id}
                            >
                              {member.name}
                              {' · '}
                              {member.email}
                            </option>
                          )
                        )}
                      </select>
                    </label>
                  ) : (
                    <div>
                      <span
                        className="
                          mb-2
                          block
                          text-[8px]
                          font-bold
                          uppercase
                          tracking-[0.10em]
                          text-slate-500
                        "
                      >
                        Integrante
                      </span>

                      <div
                        className="
                          flex
                          items-center
                          gap-3
                          rounded-[10px]
                          border
                          border-white/[0.08]
                          bg-[#0f1928]
                          px-3
                          py-3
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
                            rounded-[8px]
                            border
                            border-blue-400/20
                            bg-blue-500/10
                            text-blue-300
                          "
                        >
                          <UserRound className="h-4 w-4" />
                        </div>

                        <div className="min-w-0">
                          <p
                            className="
                              truncate
                              text-[10px]
                              font-semibold
                              text-white
                            "
                          >
                            {selectedUser?.name ||
                              'Integrante'}
                          </p>

                          <p
                            className="
                              mt-0.5
                              truncate
                              text-[8px]
                              text-slate-500
                            "
                          >
                            {selectedUser?.email ||
                              'Sin correo'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* FUNCIÓN */}
                  <label className="block">
                    <span
                      className="
                        mb-2
                        block
                        text-[8px]
                        font-bold
                        uppercase
                        tracking-[0.10em]
                        text-slate-500
                      "
                    >
                      Función en este proyecto
                    </span>

                    <select
                      value={form.function}
                      onChange={(event) =>
                        onFunctionChange(
                          event.target.value
                        )
                      }
                      className="
                        h-11
                        w-full
                        rounded-[10px]
                        border
                        border-white/[0.08]
                        bg-[#0f1928]
                        px-3
                        text-[10px]
                        text-slate-200
                        outline-none

                        focus:border-blue-400/35
                        focus:ring-4
                        focus:ring-blue-500/10
                      "
                    >
                      <option value="planner">
                        Planificación
                      </option>

                      <option value="designer">
                        Diseño UI/UX y Prototipado
                      </option>

                      <option value="frontend">
                        Front-End
                      </option>

                      <option value="backend">
                        Backend
                      </option>

                      <option value="support">
                        Soporte / DevOps
                      </option>

                      <option value="subadmin">
                        Subadministración
                      </option>
                    </select>
                  </label>

                  <div className="rounded-[10px] border border-fuchsia-400/15 bg-fuchsia-500/[0.04] px-3.5 py-3">
                    <p className="text-[8px] font-semibold text-fuchsia-200">
                      Marketing se gestiona fuera del proyecto
                    </p>

                    <p className="mt-1 text-[7px] leading-4 text-slate-500">
                      El 5% de Marketing alimenta el Fondo Global de Marketing TCC.
                      No se asigna como porcentaje a un integrante. Los trabajos de
                      Marketing se pagan por actividad y monto acordado desde el
                      módulo de Marketing.
                    </p>
                  </div>

                  {/* RESUMEN DE BLOQUES */}
                  <div
                    className="
                      rounded-[11px]
                      border
                      border-blue-400/15
                      bg-blue-500/[0.05]
                      p-3.5
                    "
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[8px] font-semibold text-slate-300">
                          Bloques de trabajo
                        </p>

                        <p className="mt-1 text-[7px] text-slate-600">
                          Cada bloque puede tener su propio pago.
                        </p>
                      </div>

                      <span className="rounded-full border border-blue-400/15 bg-blue-500/10 px-2.5 py-1 text-[8px] font-bold text-blue-300">
                        {activeBlocks.length}
                      </span>
                    </div>

                    <div className="mt-3 border-t border-white/[0.06] pt-3">
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <p className="text-[7px] font-bold uppercase tracking-[0.1em] text-slate-600">
                            Total asignado
                          </p>

                          <p className="mt-1 text-[18px] font-black text-emerald-300">
                            {money(blocksTotal)}
                          </p>
                        </div>

                        <p className="max-w-[145px] text-right text-[7px] leading-4 text-slate-600">
                          La suma debe respetar el presupuesto reservado para la función.
                        </p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* ==================================================
                  DERECHA: RESPONSABILIDADES
              ================================================== */}

              <div
                className="
                  flex
                  min-h-[520px]
                  flex-col
                  overflow-hidden
                  rounded-[15px]
                  border
                  border-white/[0.08]
                  bg-[#0b1420]
                "
              >
                <div
                  className="
                    flex
                    items-start
                    justify-between
                    gap-4
                    border-b
                    border-white/[0.07]
                    px-4
                    py-4
                  "
                >
                  <div>
                    <div
                      className="
                        flex
                        items-center
                        gap-2
                      "
                    >
                      <ListChecks
                        className="
                          h-4
                          w-4
                          text-blue-300
                        "
                      />

                      <p
                        className="
                          text-[10px]
                          font-bold
                          text-white
                        "
                      >
                        Bloques de trabajo y responsabilidades
                      </p>
                    </div>

                    <p
                      className="
                        mt-1
                        text-[8px]
                        leading-4
                        text-slate-500
                      "
                    >
                      Divide el trabajo en bloques independientes y conserva las responsabilidades generales de la función.
                    </p>
                  </div>

                  <span
                    className="
                      shrink-0
                      rounded-full
                      border
                      border-white/[0.07]
                      bg-white/[0.03]
                      px-2.5
                      py-1
                      text-[7px]
                      font-semibold
                      text-slate-500
                    "
                  >
                    {responsibilityCount}/3000
                  </span>
                </div>

                <div
                  className="
                    border-b
                    border-white/[0.07]
                    bg-[#0d1726]
                    p-4
                  "
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[9px] font-bold text-slate-200">
                        Bloques pagables
                      </p>

                      <p className="mt-1 text-[7px] text-slate-600">
                        Ej.: Pasarela de pago, Backend general, Checkout, Diseño de landing.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={addBlock}
                      className="
                        inline-flex
                        h-8
                        shrink-0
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
                        hover:bg-blue-500/15
                      "
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Agregar bloque
                    </button>
                  </div>

                  <div className="mt-3 max-h-[310px] space-y-3 overflow-y-auto pr-1 [scrollbar-color:#334155_transparent] [scrollbar-width:thin]">
                    {(form.assignments || []).map(
                      (block, index) => (
                        <div
                          key={
                            block.id ||
                            `new-block-${index}`
                          }
                          className="
                            rounded-[11px]
                            border
                            border-white/[0.08]
                            bg-[#0b1420]
                            p-3
                          "
                        >
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-blue-400">
                              Bloque {index + 1}
                            </p>

                            {(form.assignments || []).length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  removeBlock(
                                    index
                                  )
                                }
                                className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-red-400/15 bg-red-500/[0.05] text-red-300 hover:bg-red-500/10"
                                title="Eliminar bloque"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>

                          <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            <label className="sm:col-span-2">
                              <span className="mb-1.5 block text-[7px] font-bold uppercase tracking-[0.09em] text-slate-600">
                                Nombre del bloque
                              </span>

                              <input
                                type="text"
                                maxLength={160}
                                required
                                value={
                                  block.title || ''
                                }
                                onChange={(event) =>
                                  updateBlock(
                                    index,
                                    'title',
                                    event.target.value
                                  )
                                }
                                placeholder="Ej. Pasarela de pago"
                                className="h-9 w-full rounded-[8px] border border-white/[0.08] bg-[#0f1928] px-3 text-[9px] text-slate-200 outline-none placeholder:text-slate-700 focus:border-blue-400/35"
                              />
                            </label>

                            <div>
                              <span className="mb-1.5 block text-[7px] font-bold uppercase tracking-[0.09em] text-slate-600">
                                Tipo de pago
                              </span>

                              <select
                                value={
                                  block.payment_type ||
                                  'fixed'
                                }
                                onChange={(event) =>
                                  updateBlock(
                                    index,
                                    'payment_type',
                                    event.target.value
                                  )
                                }
                                className="h-9 w-full rounded-[8px] border border-white/[0.08] bg-[#0f1928] px-2.5 text-[8px] text-slate-300 outline-none"
                              >
                                <option value="fixed">
                                  Monto fijo
                                </option>

                                <option value="percentage">
                                  Porcentaje
                                </option>
                              </select>
                            </div>

                            <label>
                              <span className="mb-1.5 block text-[7px] font-bold uppercase tracking-[0.09em] text-slate-600">
                                {block.payment_type ===
                                'percentage'
                                  ? 'Porcentaje'
                                  : 'Monto'}
                              </span>

                              <div className="flex h-9 items-center rounded-[8px] border border-white/[0.08] bg-[#0f1928]">
                                <input
                                  type="number"
                                  min="0"
                                  max={
                                    block.payment_type ===
                                    'percentage'
                                      ? '100'
                                      : undefined
                                  }
                                  step="0.01"
                                  required
                                  value={
                                    block.payment_type ===
                                    'percentage'
                                      ? (
                                          block.percentage ??
                                          ''
                                        )
                                      : (
                                          block.fixed_amount ??
                                          ''
                                        )
                                  }
                                  onChange={(event) =>
                                    updateBlock(
                                      index,
                                      block.payment_type ===
                                        'percentage'
                                        ? 'percentage'
                                        : 'fixed_amount',
                                      event.target.value
                                    )
                                  }
                                  className="min-w-0 flex-1 bg-transparent px-3 text-[9px] text-white outline-none"
                                  placeholder="0.00"
                                />

                                <span className="pr-3 text-[8px] font-bold text-slate-600">
                                  {block.payment_type ===
                                  'percentage'
                                    ? '%'
                                    : 'USD'}
                                </span>
                              </div>
                            </label>

                            <label className="sm:col-span-2">
                              <span className="mb-1.5 block text-[7px] font-bold uppercase tracking-[0.09em] text-slate-600">
                                Descripción del alcance
                              </span>

                              <textarea
                                rows={2}
                                maxLength={3000}
                                value={
                                  block.description ||
                                  ''
                                }
                                onChange={(event) =>
                                  updateBlock(
                                    index,
                                    'description',
                                    event.target.value
                                  )
                                }
                                placeholder="Describe qué incluye exactamente este bloque de trabajo..."
                                className="w-full resize-none rounded-[8px] border border-white/[0.08] bg-[#0f1928] px-3 py-2.5 text-[8px] leading-4 text-slate-300 outline-none placeholder:text-slate-700 focus:border-blue-400/35"
                              />
                            </label>
                          </div>

                          <div className="mt-2 flex items-center justify-between rounded-[8px] border border-white/[0.06] bg-white/[0.02] px-3 py-2">
                            <span className="text-[7px] text-slate-600">
                              Valor estimado del bloque
                            </span>

                            <span className="text-[9px] font-bold text-emerald-300">
                              {money(
                                getBlockAmount(
                                  block,
                                  projectBudget
                                )
                              )}
                            </span>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>

                <div className="border-b border-white/[0.07] px-4 py-3">
                  <p className="text-[8px] font-bold text-slate-300">
                    Responsabilidades generales
                  </p>

                  <p className="mt-1 text-[7px] text-slate-600">
                    Plantilla general de la función. Los alcances específicos quedan en cada bloque.
                  </p>
                </div>

                <textarea
                  maxLength={3000}
                  value={form.responsibilities}
                  onChange={(event) =>
                    setForm(
                      (current) => ({
                        ...current,
                        responsibilities:
                          event.target.value,
                      })
                    )
                  }
                  placeholder="Responsabilidades del integrante dentro del proyecto..."
                  className="
                    min-h-[210px]
                    flex-1
                    resize-none
                    bg-transparent
                    px-5
                    py-4
                    text-[11px]
                    leading-6
                    text-slate-200
                    outline-none

                    placeholder:text-slate-600
                  "
                />

                <div
                  className="
                    border-t
                    border-white/[0.07]
                    bg-[#0d1726]
                    px-4
                    py-3
                  "
                >
                  <p
                    className="
                      text-[8px]
                      leading-4
                      text-slate-600
                    "
                  >
                    Estas responsabilidades pertenecen únicamente a esta función dentro de este proyecto.
                  </p>
                </div>
              </div>
            </div>

            {/* ==================================================
                MENSAJES
            ================================================== */}

            {error && (
              <div
                className="
                  mt-5
                  rounded-[11px]
                  border
                  border-red-400/20
                  bg-red-500/10
                  px-4
                  py-3
                  text-[9px]
                  text-red-300
                "
              >
                {error}
              </div>
            )}

            {successMessage && (
              <div
                className="
                  mt-5
                  flex
                  items-center
                  gap-2.5
                  rounded-[11px]
                  border
                  border-emerald-400/20
                  bg-emerald-500/10
                  px-4
                  py-3
                  text-[9px]
                  text-emerald-300
                "
              >
                <CheckCircle2
                  className="
                    h-4
                    w-4
                    shrink-0
                  "
                />

                {successMessage}
              </div>
            )}
          </div>

          {/* ==================================================
              FOOTER
          ================================================== */}

          <div
            className="
              flex
              shrink-0
              items-center
              justify-end
              gap-2
              border-t
              border-white/[0.07]
              bg-[#0c1522]
              px-5
              py-3.5

              sm:px-6
            "
          >
            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="
                h-9
                rounded-[9px]
                border
                border-white/[0.08]
                bg-white/[0.03]
                px-4
                text-[9px]
                font-semibold
                text-slate-400

                transition

                hover:bg-white/[0.06]
                hover:text-white

                disabled:opacity-50
              "
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={loading}
              className="
                inline-flex
                h-9
                items-center
                justify-center
                gap-2
                rounded-[9px]
                bg-blue-600
                px-4
                text-[9px]
                font-semibold
                text-white

                shadow-[0_7px_20px_rgba(37,99,235,.20)]

                transition

                hover:bg-blue-500

                disabled:opacity-50
              "
            >
              {loading ? (
                <span
                  className="
                    h-3.5
                    w-3.5
                    animate-spin
                    rounded-full
                    border-2
                    border-white/25
                    border-t-white
                  "
                />
              ) : isEditing ? (
                <Edit3 className="h-3.5 w-3.5" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}

              {loading
                ? 'Guardando...'
                : isEditing
                  ? 'Guardar cambios'
                  : 'Asignar integrante'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}


/*
|--------------------------------------------------------------------------
| RESUMEN DE ACTIVIDADES
|--------------------------------------------------------------------------
*/

function TaskStatCard({
  icon: Icon,
  label,
  value,
}) {
  return (
    <article className="rounded-[13px] border border-white/[0.08] bg-[#0d1726] p-4">

      <div className="flex items-center justify-between gap-3">

        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/15 bg-blue-600/[0.07] text-blue-300">
          <Icon className="h-4 w-4" />
        </div>

        <span className="text-xl font-black text-white">
          {value}
        </span>

      </div>

      <p className="mt-3 text-xs font-bold text-slate-500">
        {label}
      </p>

    </article>
  );
}


/*
|--------------------------------------------------------------------------
| DATATABLE DE ACTIVIDADES
|--------------------------------------------------------------------------
*/

function TaskTableHead({
  children,
  align = 'left',
  className = '',
}) {
  return (
    <th
      className={`
        whitespace-nowrap px-4 py-3.5 text-[8px] font-bold uppercase
        tracking-[0.09em] text-slate-500
        ${align === 'right' ? 'text-right' : 'text-left'}
        ${className}
      `}
    >
      {children}
    </th>
  );
}


function TaskStatusBadge({ status }) {
  const tones = {
    pending: 'border-slate-400/20 bg-slate-500/10 text-slate-300',
    in_progress: 'border-blue-400/20 bg-blue-500/10 text-blue-300',
    review: 'border-violet-400/20 bg-violet-500/10 text-violet-300',
    completed: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',
    blocked: 'border-red-400/20 bg-red-500/10 text-red-300',
  };

  return (
    <span className={`inline-flex whitespace-nowrap rounded-[7px] border px-2.5 py-1 text-[8px] font-semibold ${tones[status] || tones.pending}`}>
      {getTaskStatusLabel(status)}
    </span>
  );
}


function TaskPriorityBadge({ priority }) {
  const tones = {
    low: 'border-slate-400/15 bg-slate-500/[0.07] text-slate-400',
    medium: 'border-blue-400/15 bg-blue-500/[0.07] text-blue-300',
    high: 'border-amber-400/20 bg-amber-500/10 text-amber-300',
    urgent: 'border-red-400/20 bg-red-500/10 text-red-300',
  };

  return (
    <span className={`inline-flex whitespace-nowrap rounded-[7px] border px-2.5 py-1 text-[8px] font-semibold ${tones[priority] || tones.medium}`}>
      {getPriorityLabel(priority)}
    </span>
  );
}


function TaskProgress({ progress, compact = false }) {
  const safeProgress = Math.min(
    Math.max(Number(progress || 0), 0),
    100
  );

  return (
    <div className={compact ? 'w-full' : 'w-[110px]'}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[8px] font-medium text-slate-500">Avance</span>
        <span className="text-[9px] font-semibold text-slate-300">{safeProgress}%</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-600 via-blue-400 to-cyan-300 transition-all duration-500"
          style={{ width: `${safeProgress}%` }}
        />
      </div>
    </div>
  );
}


function TaskTableRow({
  task,
  canManage,
  removing,
  onEdit,
  onRemove,
}) {
  const assignedUser =
    task.assigned_user ||
    task.assignedUser ||
    null;

  return (
    <tr className="group bg-[#111b2a] transition-colors hover:bg-[#152338]">
      <td className="px-4 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-blue-400/18 bg-blue-500/10 text-blue-300 transition group-hover:bg-blue-500/15">
            <ListChecks className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold text-slate-100 group-hover:text-white">
              {task.title}
            </p>
            <p className="mt-1 max-w-[300px] truncate text-[8px] text-slate-500">
              {task.description || 'Sin descripción registrada.'}
            </p>
          </div>
        </div>
      </td>

      <td className="px-4 py-4">
        <p className="truncate text-[10px] font-semibold text-slate-300">
          {assignedUser?.name || 'Sin responsable'}
        </p>
        <p className="mt-1 truncate text-[8px] text-blue-400">
          {getFunctionLabel(task.function)}
        </p>
      </td>

      <td className="px-4 py-4">
        <div className="min-w-0">
          <p className="truncate text-[9px] font-semibold text-slate-200">
            {getTaskWorkBlockTitle(task)}
          </p>

          {getTaskWorkBlock(task)?.description && (
            <p className="mt-1 max-w-[220px] truncate text-[7px] text-slate-600">
              {getTaskWorkBlock(task).description}
            </p>
          )}
        </div>
      </td>

      <td className="px-4 py-4">
        <TaskStatusBadge status={task.status} />
      </td>

      <td className="px-4 py-4">
        <TaskPriorityBadge priority={task.priority} />
      </td>

      <td className="px-4 py-4">
        <div className="flex items-center gap-2 text-[9px] font-medium text-slate-300">
          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-blue-400" />
          <span className="whitespace-nowrap">{formatDate(task.due_at)}</span>
        </div>
      </td>

      <td className="px-4 py-4">
        <TaskProgress progress={task.progress} />
      </td>

      {canManage && (
        <td className="px-4 py-4 text-right">
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={onEdit}
              title="Editar actividad"
              aria-label="Editar actividad"
              className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-white/[0.08] bg-white/[0.035] text-slate-400 transition hover:border-blue-400/25 hover:bg-blue-500/10 hover:text-blue-300"
            >
              <Edit3 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              disabled={removing}
              onClick={onRemove}
              title="Eliminar actividad"
              aria-label="Eliminar actividad"
              className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-red-400/15 bg-red-500/[0.05] text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </td>
      )}
    </tr>
  );
}


function TaskMobileRow({
  task,
  canManage,
  removing,
  onEdit,
  onRemove,
}) {
  const assignedUser =
    task.assigned_user ||
    task.assignedUser ||
    null;

  return (
    <article className="bg-[#111b2a] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[12px] font-semibold text-white">{task.title}</p>
          <p className="mt-1 truncate text-[9px] text-slate-500">
            {assignedUser?.name || 'Sin responsable'} · {getFunctionLabel(task.function)}
          </p>
        </div>
        <TaskStatusBadge status={task.status} />
      </div>

      <div className="mt-3 rounded-[9px] border border-blue-400/15 bg-blue-500/[0.05] px-3 py-2.5">
        <p className="text-[7px] font-bold uppercase tracking-[0.09em] text-slate-600">
          Bloque de trabajo
        </p>

        <p className="mt-1 text-[9px] font-semibold text-blue-200">
          {getTaskWorkBlockTitle(task)}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <TaskPriorityBadge priority={task.priority} />
        <span className="inline-flex items-center gap-1.5 rounded-[7px] border border-white/[0.07] bg-[#0d1726] px-2.5 py-1 text-[8px] text-slate-400">
          <CalendarDays className="h-3 w-3 text-blue-400" />
          {formatDate(task.due_at)}
        </span>
      </div>

      <div className="mt-4 rounded-[10px] border border-white/[0.07] bg-[#0d1726] p-3">
        <TaskProgress progress={task.progress} compact />
      </div>

      {canManage && (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="flex h-9 flex-1 items-center justify-center gap-2 rounded-[9px] border border-white/[0.08] text-[9px] font-semibold text-slate-300 transition hover:bg-blue-500/10 hover:text-blue-300"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Editar
          </button>
          <button
            type="button"
            disabled={removing}
            onClick={onRemove}
            className="flex h-9 flex-1 items-center justify-center gap-2 rounded-[9px] border border-red-400/15 text-[9px] font-semibold text-red-300 transition hover:bg-red-500/10 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {removing ? 'Eliminando...' : 'Eliminar'}
          </button>
        </div>
      )}
    </article>
  );
}


function TaskPagination({
  currentPage,
  totalPages,
  startItem,
  endItem,
  totalItems,
  onPageChange,
}) {
  const pages = getTaskVisiblePages(
    currentPage,
    totalPages
  );

  return (
    <div className="flex flex-col gap-3 border-t border-white/[0.07] bg-[#0b1421] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <p className="text-[9px] font-medium text-slate-500">
        Mostrando <span className="font-semibold text-slate-300">{startItem}</span>
        {' - '}
        <span className="font-semibold text-slate-300">{endItem}</span>
        {' de '}
        <span className="font-semibold text-slate-300">{totalItems}</span>
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-white/[0.07] bg-white/[0.035] text-slate-500 transition hover:bg-blue-500/10 hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pages.map((page, index) =>
          page === '...' ? (
            <span key={`task-ellipsis-${index}`} className="flex h-8 min-w-8 items-center justify-center text-[9px] text-slate-600">...</span>
          ) : (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className={`flex h-8 min-w-8 items-center justify-center rounded-[8px] border px-2 text-[9px] font-semibold transition ${
                page === currentPage
                  ? 'border-blue-500 bg-blue-600 text-white shadow-[0_4px_12px_rgba(37,99,235,.22)]'
                  : 'border-white/[0.07] bg-white/[0.035] text-slate-400 hover:bg-blue-500/10 hover:text-blue-300'
              }`}
            >
              {page}
            </button>
          )
        )}

        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-white/[0.07] bg-white/[0.035] text-slate-500 transition hover:bg-blue-500/10 hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}


function getTaskVisiblePages(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, '...', totalPages];
  }

  if (currentPage >= totalPages - 3) {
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


/*
|--------------------------------------------------------------------------
| MODAL CREAR / EDITAR ACTIVIDAD
|--------------------------------------------------------------------------
*/

function TaskModal({
  form,
  setForm,
  assignments,
  editingTask,
  error,
  successMessage,
  loading,
  onSubmit,
  onClose,
  onAssignmentChange,
  onStatusChange,
}) {
  const isEditing =
    Boolean(editingTask);

  const selectedAssignment =
    assignments.find(
      (assignment) =>
        `${assignment.user_id}|${assignment.function}` ===
        form.assignment_key
    ) || null;

  const selectedWorkBlocks =
    (
      selectedAssignment?.assignments ||
      selectedAssignment?.work_assignments ||
      []
    ).filter(
      (block) =>
        block?.status !==
        'cancelled'
    );

  const selectedWorkBlock =
    selectedWorkBlocks.find(
      (block) =>
        String(block.id) ===
        String(
          form.project_member_assignment_id
        )
    ) || null;

  const descriptionLength =
    String(
      form.description || ''
    ).length;

  return createPortal(
    <div
      className="
        fixed
        inset-0
        z-[9999]
        flex
        items-center
        justify-center
        bg-slate-950/88
        p-4
        backdrop-blur-md
      "
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <div
        className="
          relative
          flex
          max-h-[92dvh]
          w-full
          max-w-[1180px]
          flex-col
          overflow-hidden
          rounded-[18px]
          border
          border-white/[0.09]
          bg-[#0f1724]

          shadow-[0_35px_110px_rgba(0,0,0,.62)]
        "
      >
        {/* ==================================================
            HEADER
        ================================================== */}

        <div
          className="
            flex
            shrink-0
            items-center
            justify-between
            gap-5
            border-b
            border-white/[0.07]
            bg-[#111c2b]
            px-5
            py-4

            sm:px-6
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
              <ListChecks
                strokeWidth={1.8}
                className="
                  h-[18px]
                  w-[18px]
                "
              />
            </div>

            <div className="min-w-0">
              <p
                className="
                  text-[8px]
                  font-bold
                  uppercase
                  tracking-[0.14em]
                  text-blue-400
                "
              >
                Actividades del proyecto
              </p>

              <h2
                className="
                  mt-0.5
                  truncate
                  text-[18px]
                  font-bold
                  tracking-[-0.02em]
                  text-white

                  sm:text-[20px]
                "
              >
                {isEditing
                  ? 'Editar actividad'
                  : 'Nueva actividad'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            aria-label="Cerrar"
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-[9px]
              border
              border-white/[0.08]
              bg-white/[0.03]
              text-slate-500

              transition

              hover:border-white/[0.14]
              hover:bg-white/[0.06]
              hover:text-white

              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <X
              strokeWidth={1.8}
              className="
                h-4
                w-4
              "
            />
          </button>
        </div>

        {/* ==================================================
            FORMULARIO HORIZONTAL
        ================================================== */}

        <form
          onSubmit={onSubmit}
          className="
            flex
            min-h-0
            flex-1
            flex-col
          "
        >
          <div
            className="
              min-h-0
              flex-1
              overflow-y-auto
              p-5

              [scrollbar-color:#334155_transparent]
              [scrollbar-width:thin]

              sm:p-6
            "
          >
            <div
              className="
                grid
                gap-5

                lg:grid-cols-[390px_minmax(0,1fr)]
              "
            >
              {/* ==================================================
                  IZQUIERDA: DATOS PRINCIPALES
              ================================================== */}

              <div
                className="
                  rounded-[15px]
                  border
                  border-white/[0.08]
                  bg-[#0b1420]
                  p-4
                "
              >
                <div
                  className="
                    mb-4
                    border-b
                    border-white/[0.07]
                    pb-3
                  "
                >
                  <p
                    className="
                      text-[10px]
                      font-bold
                      text-white
                    "
                  >
                    Datos de la actividad
                  </p>

                  <p
                    className="
                      mt-1
                      text-[8px]
                      leading-4
                      text-slate-500
                    "
                  >
                    Define responsable, bloque de trabajo, estado, prioridad y progreso.
                  </p>
                </div>

                <div className="space-y-4">
                  {/* RESPONSABLE */}
                  <label className="block">
                    <span
                      className="
                        mb-2
                        block
                        text-[8px]
                        font-bold
                        uppercase
                        tracking-[0.10em]
                        text-slate-500
                      "
                    >
                      Responsable y función
                    </span>

                    <select
                      required
                      value={
                        form.assignment_key
                      }
                      onChange={(event) =>
                        onAssignmentChange(
                          event.target.value
                        )
                      }
                      className="
                        h-11
                        w-full
                        rounded-[10px]
                        border
                        border-white/[0.08]
                        bg-[#0f1928]
                        px-3
                        text-[10px]
                        text-slate-200
                        outline-none

                        focus:border-blue-400/35
                        focus:ring-4
                        focus:ring-blue-500/10
                      "
                    >
                      <option value="">
                        Selecciona una asignación
                      </option>

                      {assignments.map(
                        (assignment) => (
                          <option
                            key={
                              assignment.id
                            }
                            value={`${assignment.user_id}|${assignment.function}`}
                          >
                            {assignment.user?.name ||
                              'Integrante'}
                            {' · '}
                            {getFunctionLabel(
                              assignment.function
                            )}
                          </option>
                        )
                      )}
                    </select>
                  </label>

                  {/* RESUMEN RESPONSABLE */}
                  {selectedAssignment && (
                    <div
                      className="
                        rounded-[10px]
                        border
                        border-blue-400/15
                        bg-blue-500/[0.05]
                        p-3
                      "
                    >
                      <div
                        className="
                          flex
                          items-center
                          gap-2.5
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
                            rounded-[8px]
                            border
                            border-blue-400/20
                            bg-blue-500/10
                            text-blue-300
                          "
                        >
                          <UserRound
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
                              text-[9px]
                              font-semibold
                              text-white
                            "
                          >
                            {selectedAssignment.user?.name ||
                              'Integrante'}
                          </p>

                          <p
                            className="
                              mt-0.5
                              truncate
                              text-[8px]
                              text-blue-300
                            "
                          >
                            {getFunctionLabel(
                              selectedAssignment.function
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* BLOQUE DE TRABAJO */}
                  {selectedAssignment && (
                    <label className="block">
                      <span
                        className="
                          mb-2
                          block
                          text-[8px]
                          font-bold
                          uppercase
                          tracking-[0.10em]
                          text-slate-500
                        "
                      >
                        Bloque de trabajo
                      </span>

                      {selectedWorkBlocks.length > 0 ? (
                        <>
                          <select
                            required
                            value={
                              form.project_member_assignment_id
                            }
                            onChange={(event) =>
                              setForm(
                                (current) => ({
                                  ...current,
                                  project_member_assignment_id:
                                    event.target.value,
                                })
                              )
                            }
                            className="
                              h-11
                              w-full
                              rounded-[10px]
                              border
                              border-white/[0.08]
                              bg-[#0f1928]
                              px-3
                              text-[10px]
                              text-slate-200
                              outline-none

                              focus:border-blue-400/35
                              focus:ring-4
                              focus:ring-blue-500/10
                            "
                          >
                            <option value="">
                              Selecciona un bloque
                            </option>

                            {selectedWorkBlocks.map(
                              (block) => (
                                <option
                                  key={block.id}
                                  value={block.id}
                                >
                                  {block.title}
                                </option>
                              )
                            )}
                          </select>

                          {selectedWorkBlock && (
                            <div className="mt-2 rounded-[9px] border border-emerald-400/15 bg-emerald-500/[0.05] px-3 py-2.5">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-[8px] font-semibold text-slate-200">
                                    {selectedWorkBlock.title}
                                  </p>

                                  <p className="mt-1 line-clamp-2 text-[7px] leading-4 text-slate-600">
                                    {selectedWorkBlock.description ||
                                      'Sin descripción específica.'}
                                  </p>
                                </div>

                                <span className="shrink-0 text-[8px] font-bold text-emerald-300">
                                  {selectedWorkBlock.payment_type ===
                                  'percentage'
                                    ? `${Number(
                                        selectedWorkBlock.percentage ||
                                          0
                                      )}%`
                                    : money(
                                        selectedWorkBlock.fixed_amount
                                      )}
                                </span>
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="rounded-[9px] border border-white/[0.07] bg-[#0f1928] px-3 py-3">
                          <p className="text-[8px] leading-4 text-slate-500">
                            Esta asignación pertenece a la estructura anterior y no tiene bloques registrados. La actividad se guardará como asignación general.
                          </p>
                        </div>
                      )}
                    </label>
                  )}

                  {/* TÍTULO */}
                  <label className="block">
                    <span
                      className="
                        mb-2
                        block
                        text-[8px]
                        font-bold
                        uppercase
                        tracking-[0.10em]
                        text-slate-500
                      "
                    >
                      Título
                    </span>

                    <input
                      type="text"
                      required
                      maxLength={255}
                      value={
                        form.title
                      }
                      onChange={(event) =>
                        setForm(
                          (current) => ({
                            ...current,
                            title:
                              event.target.value,
                          })
                        )
                      }
                      placeholder="Ej. Crear prototipo del dashboard"
                      className="
                        h-11
                        w-full
                        rounded-[10px]
                        border
                        border-white/[0.08]
                        bg-[#0f1928]
                        px-3
                        text-[10px]
                        text-slate-200
                        outline-none

                        placeholder:text-slate-600

                        focus:border-blue-400/35
                        focus:ring-4
                        focus:ring-blue-500/10
                      "
                    />
                  </label>

                  {/* PRIORIDAD / ESTADO */}
                  <div
                    className="
                      grid
                      grid-cols-2
                      gap-3
                    "
                  >
                    <label className="block">
                      <span
                        className="
                          mb-2
                          block
                          text-[8px]
                          font-bold
                          uppercase
                          tracking-[0.10em]
                          text-slate-500
                        "
                      >
                        Prioridad
                      </span>

                      <select
                        value={
                          form.priority
                        }
                        onChange={(event) =>
                          setForm(
                            (current) => ({
                              ...current,
                              priority:
                                event.target.value,
                            })
                          )
                        }
                        className="
                          h-11
                          w-full
                          rounded-[10px]
                          border
                          border-white/[0.08]
                          bg-[#0f1928]
                          px-3
                          text-[10px]
                          text-slate-200
                          outline-none

                          focus:border-blue-400/35
                          focus:ring-4
                          focus:ring-blue-500/10
                        "
                      >
                        <option value="low">
                          Baja
                        </option>

                        <option value="medium">
                          Media
                        </option>

                        <option value="high">
                          Alta
                        </option>

                        <option value="urgent">
                          Urgente
                        </option>
                      </select>
                    </label>

                    <label className="block">
                      <span
                        className="
                          mb-2
                          block
                          text-[8px]
                          font-bold
                          uppercase
                          tracking-[0.10em]
                          text-slate-500
                        "
                      >
                        Estado
                      </span>

                      <select
                        value={
                          form.status
                        }
                        onChange={(event) =>
                          onStatusChange(
                            event.target.value
                          )
                        }
                        className="
                          h-11
                          w-full
                          rounded-[10px]
                          border
                          border-white/[0.08]
                          bg-[#0f1928]
                          px-3
                          text-[10px]
                          text-slate-200
                          outline-none

                          focus:border-blue-400/35
                          focus:ring-4
                          focus:ring-blue-500/10
                        "
                      >
                        <option value="pending">
                          Pendiente
                        </option>

                        <option value="in_progress">
                          En progreso
                        </option>

                        <option value="review">
                          En revisión
                        </option>

                        <option value="blocked">
                          Bloqueada
                        </option>

                        <option value="completed">
                          Completada
                        </option>
                      </select>
                    </label>
                  </div>

                  {/* PROGRESO / HORAS */}
                  <div
                    className="
                      grid
                      grid-cols-2
                      gap-3
                    "
                  >
                    <label className="block">
                      <span
                        className="
                          mb-2
                          block
                          text-[8px]
                          font-bold
                          uppercase
                          tracking-[0.10em]
                          text-slate-500
                        "
                      >
                        Progreso
                      </span>

                      <div
                        className="
                          flex
                          h-11
                          items-center
                          overflow-hidden
                          rounded-[10px]
                          border
                          border-white/[0.08]
                          bg-[#0f1928]

                          focus-within:border-blue-400/35
                          focus-within:ring-4
                          focus-within:ring-blue-500/10
                        "
                      >
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="1"
                          required
                          disabled={
                            form.status ===
                            'completed'
                          }
                          value={
                            form.progress
                          }
                          onChange={(event) =>
                            setForm(
                              (current) => ({
                                ...current,
                                progress:
                                  event.target.value,
                              })
                            )
                          }
                          className="
                            min-w-0
                            flex-1
                            bg-transparent
                            px-3
                            text-[10px]
                            text-white
                            outline-none

                            disabled:opacity-60
                          "
                        />

                        <span
                          className="
                            px-3
                            text-[10px]
                            font-bold
                            text-blue-300
                          "
                        >
                          %
                        </span>
                      </div>
                    </label>

                    <label className="block">
                      <span
                        className="
                          mb-2
                          block
                          text-[8px]
                          font-bold
                          uppercase
                          tracking-[0.10em]
                          text-slate-500
                        "
                      >
                        Horas estimadas
                      </span>

                      <input
                        type="number"
                        min="0"
                        max="10000"
                        step="1"
                        value={
                          form.estimated_hours
                        }
                        onChange={(event) =>
                          setForm(
                            (current) => ({
                              ...current,
                              estimated_hours:
                                event.target.value,
                            })
                          )
                        }
                        placeholder="Ej. 8"
                        className="
                          h-11
                          w-full
                          rounded-[10px]
                          border
                          border-white/[0.08]
                          bg-[#0f1928]
                          px-3
                          text-[10px]
                          text-slate-200
                          outline-none

                          placeholder:text-slate-600

                          focus:border-blue-400/35
                          focus:ring-4
                          focus:ring-blue-500/10
                        "
                      />
                    </label>
                  </div>

                  {/* RESUMEN */}
                  <div
                    className="
                      rounded-[10px]
                      border
                      border-white/[0.07]
                      bg-[#0d1726]
                      p-3
                    "
                  >
                    <p
                      className="
                        text-[8px]
                        font-semibold
                        text-slate-300
                      "
                    >
                      Resumen
                    </p>

                    <div
                      className="
                        mt-2
                        space-y-1.5
                        text-[8px]
                      "
                    >
                      <div
                        className="
                          flex
                          justify-between
                          gap-3
                        "
                      >
                        <span className="text-slate-600">
                          Estado
                        </span>

                        <span
                          className="
                            font-semibold
                            text-slate-300
                          "
                        >
                          {getTaskStatusLabel(
                            form.status
                          )}
                        </span>
                      </div>

                      <div
                        className="
                          flex
                          justify-between
                          gap-3
                        "
                      >
                        <span className="text-slate-600">
                          Prioridad
                        </span>

                        <span
                          className="
                            font-semibold
                            text-blue-300
                          "
                        >
                          {getPriorityLabel(
                            form.priority
                          )}
                        </span>
                      </div>

                      <div
                        className="
                          flex
                          justify-between
                          gap-3
                        "
                      >
                        <span className="text-slate-600">
                          Avance
                        </span>

                        <span
                          className="
                            font-semibold
                            text-blue-300
                          "
                        >
                          {form.status ===
                          'completed'
                            ? '100%'
                            : `${
                                form.progress ||
                                0
                              }%`}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ==================================================
                  DERECHA: DESCRIPCIÓN + FECHAS
              ================================================== */}

              <div
                className="
                  flex
                  min-h-[520px]
                  flex-col
                  overflow-hidden
                  rounded-[15px]
                  border
                  border-white/[0.08]
                  bg-[#0b1420]
                "
              >
                <div
                  className="
                    flex
                    items-start
                    justify-between
                    gap-4
                    border-b
                    border-white/[0.07]
                    px-4
                    py-4
                  "
                >
                  <div>
                    <div
                      className="
                        flex
                        items-center
                        gap-2
                      "
                    >
                      <ListChecks
                        className="
                          h-4
                          w-4
                          text-blue-300
                        "
                      />

                      <p
                        className="
                          text-[10px]
                          font-bold
                          text-white
                        "
                      >
                        Detalle de la actividad
                      </p>
                    </div>

                    <p
                      className="
                        mt-1
                        text-[8px]
                        leading-4
                        text-slate-500
                      "
                    >
                      Describe el trabajo esperado y define el rango de fechas.
                    </p>
                  </div>

                  <span
                    className="
                      shrink-0
                      rounded-full
                      border
                      border-white/[0.07]
                      bg-white/[0.03]
                      px-2.5
                      py-1
                      text-[7px]
                      font-semibold
                      text-slate-500
                    "
                  >
                    {descriptionLength}/5000
                  </span>
                </div>

                <div
                  className="
                    flex
                    min-h-0
                    flex-1
                    flex-col
                    p-4
                  "
                >

                  <label
                    className="
                      flex
                      min-h-0
                      flex-1
                      flex-col
                    "
                  >
                    <span
                      className="
                        mb-2
                        block
                        text-[8px]
                        font-bold
                        uppercase
                        tracking-[0.10em]
                        text-slate-500
                      "
                    >
                      Descripción
                    </span>

                    <textarea
                      maxLength={5000}
                      value={
                        form.description
                      }
                      onChange={(event) =>
                        setForm(
                          (current) => ({
                            ...current,
                            description:
                              event.target.value,
                          })
                        )
                      }
                      placeholder="Describe qué debe realizarse y cuál es el resultado esperado..."
                      className="
                        min-h-[300px]
                        flex-1
                        resize-none
                        rounded-[11px]
                        border
                        border-white/[0.08]
                        bg-[#0f1928]
                        px-4
                        py-4
                        text-[11px]
                        leading-6
                        text-slate-200
                        outline-none

                        placeholder:text-slate-600

                        focus:border-blue-400/35
                        focus:ring-4
                        focus:ring-blue-500/10
                      "
                    />
                  </label>

                  <div
                    className="
                      mt-4
                      grid
                      gap-3

                      sm:grid-cols-2
                    "
                  >
                    <label className="block">
                      <span
                        className="
                          mb-2
                          block
                          text-[8px]
                          font-bold
                          uppercase
                          tracking-[0.10em]
                          text-slate-500
                        "
                      >
                        Inicio
                      </span>

                      <input
                        type="datetime-local"
                        value={
                          form.start_at
                        }
                        onChange={(event) =>
                          setForm(
                            (current) => ({
                              ...current,
                              start_at:
                                event.target.value,
                            })
                          )
                        }
                        className="
                          h-11
                          w-full
                          rounded-[10px]
                          border
                          border-white/[0.08]
                          bg-[#0f1928]
                          px-3
                          text-[10px]
                          text-slate-200
                          outline-none

                          focus:border-blue-400/35
                          focus:ring-4
                          focus:ring-blue-500/10
                        "
                      />
                    </label>

                    <label className="block">
                      <span
                        className="
                          mb-2
                          block
                          text-[8px]
                          font-bold
                          uppercase
                          tracking-[0.10em]
                          text-slate-500
                        "
                      >
                        Fecha límite
                      </span>

                      <input
                        type="datetime-local"
                        value={
                          form.due_at
                        }
                        onChange={(event) =>
                          setForm(
                            (current) => ({
                              ...current,
                              due_at:
                                event.target.value,
                            })
                          )
                        }
                        className="
                          h-11
                          w-full
                          rounded-[10px]
                          border
                          border-white/[0.08]
                          bg-[#0f1928]
                          px-3
                          text-[10px]
                          text-slate-200
                          outline-none

                          focus:border-blue-400/35
                          focus:ring-4
                          focus:ring-blue-500/10
                        "
                      />
                    </label>
                  </div>

                  <div
                    className="
                      mt-4
                      rounded-[10px]
                      border
                      border-blue-400/15
                      bg-blue-500/[0.05]
                      px-4
                      py-3
                    "
                  >
                    <div
                      className="
                        flex
                        items-start
                        gap-2.5
                      "
                    >
                      <CalendarDays
                        className="
                          mt-0.5
                          h-4
                          w-4
                          shrink-0
                          text-blue-300
                        "
                      />

                      <p
                        className="
                          text-[8px]
                          leading-4
                          text-slate-500
                        "
                      >
                        Usa las fechas para que la actividad aparezca correctamente en el calendario del proyecto y del integrante.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ==================================================
                MENSAJES
            ================================================== */}

            {error && (
              <div
                className="
                  mt-5
                  rounded-[11px]
                  border
                  border-red-400/20
                  bg-red-500/10
                  px-4
                  py-3
                  text-[9px]
                  text-red-300
                "
              >
                {error}
              </div>
            )}

            {successMessage && (
              <div
                className="
                  mt-5
                  flex
                  items-center
                  gap-2.5
                  rounded-[11px]
                  border
                  border-emerald-400/20
                  bg-emerald-500/10
                  px-4
                  py-3
                  text-[9px]
                  text-emerald-300
                "
              >
                <CheckCircle2
                  className="
                    h-4
                    w-4
                    shrink-0
                  "
                />

                {successMessage}
              </div>
            )}
          </div>

          {/* ==================================================
              FOOTER
          ================================================== */}

          <div
            className="
              flex
              shrink-0
              items-center
              justify-end
              gap-2
              border-t
              border-white/[0.07]
              bg-[#0c1522]
              px-5
              py-3.5

              sm:px-6
            "
          >
            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="
                h-9
                rounded-[9px]
                border
                border-white/[0.08]
                bg-white/[0.03]
                px-4
                text-[9px]
                font-semibold
                text-slate-400

                transition

                hover:bg-white/[0.06]
                hover:text-white

                disabled:opacity-50
              "
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={loading}
              className="
                inline-flex
                h-9
                items-center
                justify-center
                gap-2
                rounded-[9px]
                bg-blue-600
                px-4
                text-[9px]
                font-semibold
                text-white

                shadow-[0_7px_20px_rgba(37,99,235,.20)]

                transition

                hover:bg-blue-500

                disabled:opacity-50
              "
            >
              {loading ? (
                <span
                  className="
                    h-3.5
                    w-3.5
                    animate-spin
                    rounded-full
                    border-2
                    border-white/25
                    border-t-white
                  "
                />
              ) : isEditing ? (
                <Edit3
                  className="
                    h-3.5
                    w-3.5
                  "
                />
              ) : (
                <Plus
                  className="
                    h-3.5
                    w-3.5
                  "
                />
              )}

              {loading
                ? 'Guardando...'
                : isEditing
                  ? 'Guardar cambios'
                  : 'Crear actividad'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}