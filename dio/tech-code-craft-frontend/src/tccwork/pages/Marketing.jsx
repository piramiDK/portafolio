import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  AlertTriangle,
  BadgeDollarSign,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  ClipboardList,
  Edit3,
  Eye,
  LoaderCircle,
  Megaphone,
  Plus,
  RefreshCw,
  Search,
  Printer,
  ReceiptText,
  Trash2,
  UserRound,
  WalletCards,
  X,
} from 'lucide-react';

import { createPortal } from 'react-dom';

import logoIcon from '../../assets/logo.png';
import { tccworkApi } from '../services/tccworkApi';
import { useTccWorkAuth } from '../context/TccWorkAuthContext';


const TASKS_PER_PAGE = 8;


/*
|--------------------------------------------------------------------------
| HELPERS
|--------------------------------------------------------------------------
*/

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
      dateStyle: 'medium',
    }
  ).format(date);
}


function toDateTimeLocal(value) {
  if (!value) {
    return '';
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return '';
  }

  const pad = (number) =>
    String(number)
      .padStart(2, '0');

  return [
    date.getFullYear(),
    '-',
    pad(
      date.getMonth() + 1
    ),
    '-',
    pad(
      date.getDate()
    ),
    'T',
    pad(
      date.getHours()
    ),
    ':',
    pad(
      date.getMinutes()
    ),
  ].join('');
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


function getPaymentStatusLabel(value) {
  const labels = {
    pending: 'Pendiente de aprobación',
    approved: 'Aprobada para pago',
    paid: 'Pagada',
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


function getAssignedUser(task) {
  return (
    task?.assigned_user ||
    task?.assignedUser ||
    null
  );
}



function printSinglePageReceipt(
  receiptElement,
  documentTitle = 'TCC Work'
) {
  if (!receiptElement) {
    return;
  }

  const printWindow = window.open(
    '',
    '_blank',
    'width=980,height=900'
  );

  if (!printWindow) {
    window.alert(
      'El navegador bloqueó la ventana de impresión. Permite las ventanas emergentes para TCC Work e inténtalo nuevamente.'
    );
    return;
  }

  const stylesheetNodes = Array.from(
    document.querySelectorAll(
      'style, link[rel="stylesheet"]'
    )
  )
    .map((node) => node.outerHTML)
    .join('\n');

  printWindow.document.open();

  printWindow.document.write(`
    <!doctype html>
    <html lang="es">
      <head>
        <meta charset="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1"
        />
        <title>${documentTitle}</title>

        ${stylesheetNodes}

        <style>
          @page {
            size: A4 portrait;
            margin: 7mm;
          }

          html,
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
          }

          body {
            width: 196mm;
            min-height: 283mm;
            overflow: visible !important;
          }

          #tcc-print-stage {
            width: 100%;
            margin: 0 auto;
            padding: 0;
            background: #ffffff;
            overflow: visible;
          }

          .tcc-single-page-receipt {
            position: static !important;
            inset: auto !important;
            width: 100% !important;
            max-width: none !important;
            max-height: none !important;
            height: auto !important;
            margin: 0 !important;
            overflow: visible !important;
            border-radius: 14px !important;
            box-shadow: none !important;
            transform: none !important;
            page-break-inside: avoid !important;
            break-inside: avoid-page !important;
          }

          .tcc-single-page-receipt [data-print-scroll] {
            overflow: visible !important;
            max-height: none !important;
          }

          [data-print-hide] {
            display: none !important;
          }

          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          @media print {
            html,
            body,
            #tcc-print-stage {
              width: 196mm !important;
              height: auto !important;
              overflow: visible !important;
            }
          }
        </style>
      </head>

      <body>
        <main id="tcc-print-stage">
          ${receiptElement.outerHTML}
        </main>

        <script>
          (function () {
            function prepareAndPrint() {
              var receipt =
                document.querySelector(
                  '.tcc-single-page-receipt'
                );

              if (!receipt) {
                window.print();
                return;
              }

              var pageWidthPx =
                (196 / 25.4) * 96;

              var pageHeightPx =
                (283 / 25.4) * 96;

              receipt.style.zoom = '1';

              var naturalWidth =
                Math.max(
                  receipt.scrollWidth,
                  receipt.offsetWidth,
                  1
                );

              var naturalHeight =
                Math.max(
                  receipt.scrollHeight,
                  receipt.offsetHeight,
                  1
                );

              var widthScale =
                pageWidthPx / naturalWidth;

              var heightScale =
                pageHeightPx / naturalHeight;

              var scale =
                Math.min(
                  1,
                  widthScale,
                  heightScale
                );

              scale =
                Math.max(
                  0.58,
                  scale - 0.025
                );

              receipt.style.zoom =
                String(scale);

              window.setTimeout(
                function () {
                  window.focus();
                  window.print();

                  window.setTimeout(
                    function () {
                      window.close();
                    },
                    300
                  );
                },
                180
              );
            }

            if (
              document.fonts &&
              document.fonts.ready
            ) {
              document.fonts.ready.then(
                prepareAndPrint
              );
            } else {
              window.setTimeout(
                prepareAndPrint,
                250
              );
            }
          })();
        </script>
      </body>
    </html>
  `);

  printWindow.document.close();
}


/*
|--------------------------------------------------------------------------
| COMPONENT
|--------------------------------------------------------------------------
*/

export default function Marketing() {
  const { user } =
    useTccWorkAuth();

  const canManage =
    user?.role === 'admin' ||
    user?.role === 'subadmin';

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [message, setMessage] =
    useState('');

  const [services, setServices] =
    useState([]);

  const [team, setTeam] =
    useState([]);

  const [tasks, setTasks] =
    useState([]);

  const [fund, setFund] =
    useState({});

  const [search, setSearch] =
    useState('');

  const [statusFilter, setStatusFilter] =
    useState('all');

  const [paymentFilter, setPaymentFilter] =
    useState('all');

  const [currentPage, setCurrentPage] =
    useState(1);

  const [showTaskModal, setShowTaskModal] =
    useState(false);

  const [editingTask, setEditingTask] =
    useState(null);

  const [saving, setSaving] =
    useState(false);

  const [savingId, setSavingId] =
    useState(null);

  const [showPayModal, setShowPayModal] =
    useState(false);

  const [selectedTask, setSelectedTask] =
    useState(null);

  const [paymentNotes, setPaymentNotes] =
    useState('');

  const [showReceiptModal, setShowReceiptModal] =
    useState(false);

  const [receiptTask, setReceiptTask] =
    useState(null);

  const emptyForm = {
    assigned_user_id: '',
    service_key: '',
    title: '',
    description: '',
    agreed_amount: '',
    priority: 'medium',
    status: 'pending',
    progress: '0',
    start_at: '',
    due_at: '',
    notes: '',
  };

  const [form, setForm] =
    useState(emptyForm);

  const [formError, setFormError] =
    useState('');


  /*
  |--------------------------------------------------------------------------
  | LOAD
  |--------------------------------------------------------------------------
  */

  async function loadData() {
    setLoading(true);
    setError('');

    try {
      if (canManage) {
        const [
          marketingData,
          servicesData,
          teamData,
        ] =
          await Promise.all([
            tccworkApi.marketingOverview(),
            tccworkApi.marketingServices(),
            tccworkApi.team(),
          ]);

        setTasks(
          marketingData?.tasks || []
        );

        setFund(
          marketingData?.fund || {}
        );

        setServices(
          servicesData?.services || []
        );

        setTeam(
          (teamData?.users || [])
            .filter(
              (member) =>
                member.status === 'active'
            )
        );
      } else {
        const [
          ownTasks,
          servicesData,
        ] =
          await Promise.all([
            tccworkApi.myMarketingTasks(),
            tccworkApi.marketingServices(),
          ]);

        setTasks(
          ownTasks?.tasks || []
        );

        setServices(
          servicesData?.services || []
        );

        setFund({});
        setTeam([]);
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'No se pudo cargar el módulo de Marketing.'
      );
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canManage]);


  /*
  |--------------------------------------------------------------------------
  | DERIVED
  |--------------------------------------------------------------------------
  */

  const filteredTasks =
    useMemo(() => {
      const term =
        search
          .trim()
          .toLowerCase();

      return tasks.filter(
        (task) => {
          const assignedUser =
            getAssignedUser(task);

          const matchesSearch =
            !term ||
            [
              task.title,
              task.description,
              task.service_name,
              task.service_key,
              assignedUser?.name,
              assignedUser?.email,
              getStatusLabel(
                task.status
              ),
              getPaymentStatusLabel(
                task.payment_status
              ),
            ]
              .filter(Boolean)
              .join(' ')
              .toLowerCase()
              .includes(term);

          const matchesStatus =
            statusFilter === 'all' ||
            task.status === statusFilter;

          const matchesPayment =
            paymentFilter === 'all' ||
            task.payment_status ===
              paymentFilter;

          return (
            matchesSearch &&
            matchesStatus &&
            matchesPayment
          );
        }
      );
    }, [
      tasks,
      search,
      statusFilter,
      paymentFilter,
    ]);


  const totalPages =
    Math.max(
      1,
      Math.ceil(
        filteredTasks.length /
          TASKS_PER_PAGE
      )
    );


  const paginatedTasks =
    useMemo(() => {
      const start =
        (currentPage - 1) *
        TASKS_PER_PAGE;

      return filteredTasks.slice(
        start,
        start + TASKS_PER_PAGE
      );
    }, [
      filteredTasks,
      currentPage,
    ]);


  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    statusFilter,
    paymentFilter,
  ]);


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


  const stats =
    useMemo(() => {
      return {
        total:
          tasks.length,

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

        completed:
          tasks.filter(
            (task) =>
              task.status === 'completed'
          ).length,
      };
    }, [tasks]);


  /*
  |--------------------------------------------------------------------------
  | FORM
  |--------------------------------------------------------------------------
  */

  function openNewTask() {
    const firstService =
      services[0] || null;

    setEditingTask(null);

    setForm({
      ...emptyForm,
      service_key:
        firstService?.key || '',
      agreed_amount:
        firstService?.base_price ?? '',
    });

    setFormError('');
    setMessage('');
    setShowTaskModal(true);
  }


  function openEditTask(task) {
    setEditingTask(task);

    setForm({
      assigned_user_id:
        String(
          task.assigned_user_id || ''
        ),

      service_key:
        task.service_key || '',

      title:
        task.title || '',

      description:
        task.description || '',

      agreed_amount:
        task.agreed_amount ?? '',

      priority:
        task.priority || 'medium',

      status:
        task.status || 'pending',

      progress:
        String(
          task.progress ?? 0
        ),

      start_at:
        toDateTimeLocal(
          task.start_at
        ),

      due_at:
        toDateTimeLocal(
          task.due_at
        ),

      notes:
        task.notes || '',
    });

    setFormError('');
    setMessage('');
    setShowTaskModal(true);
  }


  function closeTaskModal() {
    if (saving) {
      return;
    }

    setShowTaskModal(false);
    setEditingTask(null);
    setFormError('');
  }


  function handleServiceChange(
    serviceKey
  ) {
    const service =
      services.find(
        (item) =>
          item.key === serviceKey
      );

    setForm(
      (current) => ({
        ...current,
        service_key:
          serviceKey,

        agreed_amount:
          service?.base_price ??
          current.agreed_amount,
      })
    );
  }


  function handleStatusChange(
    status
  ) {
    setForm(
      (current) => ({
        ...current,
        status,

        progress:
          status === 'completed'
            ? '100'
            : (
                status === 'cancelled'
                  ? '0'
                  : current.progress
              ),
      })
    );
  }


  async function saveTask(
    event
  ) {
    event.preventDefault();

    setSaving(true);
    setFormError('');
    setMessage('');

    try {
      if (
        !form.assigned_user_id
      ) {
        setFormError(
          'Selecciona el integrante responsable.'
        );
        return;
      }

      if (
        !form.service_key
      ) {
        setFormError(
          'Selecciona un servicio de Marketing.'
        );
        return;
      }

      if (
        !form.title.trim()
      ) {
        setFormError(
          'Indica el título de la actividad.'
        );
        return;
      }

      if (
        Number(
          form.agreed_amount || 0
        ) <= 0
      ) {
        setFormError(
          'El monto acordado debe ser mayor que $0.'
        );
        return;
      }

      const payload = {
        assigned_user_id:
          Number(
            form.assigned_user_id
          ),

        service_key:
          form.service_key,

        title:
          form.title.trim(),

        description:
          form.description
            .trim() || null,

        agreed_amount:
          Number(
            form.agreed_amount
          ),

        priority:
          form.priority,

        status:
          form.status,

        progress:
          form.status ===
          'completed'
            ? 100
            : Number(
                form.progress || 0
              ),

        start_at:
          form.start_at || null,

        due_at:
          form.due_at || null,

        notes:
          form.notes
            .trim() || null,
      };

      let data;

      if (!editingTask) {
        data =
          await tccworkApi
            .createMarketingTask(
              payload
            );
      } else {
        data =
          await tccworkApi
            .updateMarketingTask(
              editingTask.id,
              payload
            );
      }

      setMessage(
        data?.message ||
          (
            editingTask
              ? 'Actividad actualizada correctamente.'
              : 'Actividad creada correctamente.'
          )
      );

      setShowTaskModal(false);
      setEditingTask(null);

      await loadData();
    } catch (err) {
      const response =
        err?.response?.data;

      if (
        response?.errors
      ) {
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
            'No se pudo guardar la actividad.'
        );
      }
    } finally {
      setSaving(false);
    }
  }


  /*
  |--------------------------------------------------------------------------
  | MEMBER UPDATE
  |--------------------------------------------------------------------------
  */

  async function updateOwnTask(
    task,
    status,
    progress
  ) {
    setSavingId(
      task.id
    );

    setMessage('');

    try {
      const data =
        await tccworkApi
          .updateMyMarketingTask(
            task.id,
            {
              status,
              progress:
                status === 'completed'
                  ? 100
                  : Number(
                      progress || 0
                    ),
            }
          );

      setMessage(
        data?.message ||
          'Actividad actualizada correctamente.'
      );

      await loadData();
    } catch (err) {
      setMessage(
        err?.response?.data?.message ||
          'No se pudo actualizar la actividad.'
      );
    } finally {
      setSavingId(null);
    }
  }


  /*
  |--------------------------------------------------------------------------
  | APPROVE
  |--------------------------------------------------------------------------
  */

  async function approveTask(
    task
  ) {
    const confirmed =
      window.confirm(
        `¿Aprobar ${money(
          task.pending_amount
        )} para "${task.title}"?`
      );

    if (!confirmed) {
      return;
    }

    setSavingId(task.id);
    setMessage('');

    try {
      const data =
        await tccworkApi
          .approveMarketingTask(
            task.id
          );

      setMessage(
        data?.message ||
          'Actividad aprobada para pago.'
      );

      await loadData();
    } catch (err) {
      setMessage(
        err?.response?.data?.message ||
          'No se pudo aprobar la actividad.'
      );
    } finally {
      setSavingId(null);
    }
  }


  /*
  |--------------------------------------------------------------------------
  | PAY
  |--------------------------------------------------------------------------
  */

  function openPayment(
    task
  ) {
    setSelectedTask(task);
    setPaymentNotes('');
    setMessage('');
    setShowPayModal(true);
  }


  async function savePayment() {
    if (!selectedTask) {
      return;
    }

    setSavingId(
      selectedTask.id
    );

    setMessage('');

    try {
      const data =
        await tccworkApi
          .payMarketingTask(
            selectedTask.id,
            {
              notes:
                paymentNotes
                  .trim() ||
                null,
            }
          );

      setMessage(
        data?.message ||
          'Pago registrado correctamente.'
      );

      setShowPayModal(false);
      setSelectedTask(null);
      setPaymentNotes('');

      await loadData();
    } catch (err) {
      setMessage(
        err?.response?.data?.message ||
          'No se pudo registrar el pago.'
      );
    } finally {
      setSavingId(null);
    }
  }


  /*
  |--------------------------------------------------------------------------
  | PAYMENT RECEIPT
  |--------------------------------------------------------------------------
  */

  function openReceipt(task) {
    if (
      task.payment_status !==
      'paid'
    ) {
      setMessage(
        'El comprobante estará disponible cuando el pago haya sido registrado.'
      );

      return;
    }

    setReceiptTask(task);
    setShowReceiptModal(true);
    setMessage('');
  }


  /*
  |--------------------------------------------------------------------------
  | DELETE
  |--------------------------------------------------------------------------
  */

  async function deleteTask(
    task
  ) {
    const confirmed =
      window.confirm(
        `¿Eliminar la actividad "${task.title}"?`
      );

    if (!confirmed) {
      return;
    }

    setSavingId(task.id);
    setMessage('');

    try {
      const data =
        await tccworkApi
          .deleteMarketingTask(
            task.id
          );

      setMessage(
        data?.message ||
          'Actividad eliminada correctamente.'
      );

      await loadData();
    } catch (err) {
      setMessage(
        err?.response?.data?.message ||
          'No se pudo eliminar la actividad.'
      );
    } finally {
      setSavingId(null);
    }
  }


  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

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
            Cargando Marketing...
          </p>
        </div>
      </div>
    );
  }


  return (
    <div
      className="
        mx-auto
        w-full
        max-w-[1500px]
        text-slate-100
      "
    >
      {/* HEADER */}

      <div
        className="
          flex
          flex-col
          gap-4
          lg:flex-row
          lg:items-end
          lg:justify-between
        "
      >
        <div>
          <div
            className="
              mb-2
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-blue-400/15
              bg-blue-500/[0.07]
              px-3
              py-1.5
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.16em]
              text-blue-300
            "
          >
            <Megaphone className="h-3.5 w-3.5" />
            Marketing TCC
          </div>

          <h1
            className="
              text-[30px]
              font-bold
              tracking-[-0.045em]
              text-white
              sm:text-[33px]
            "
          >
            Marketing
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
            {canManage
              ? 'Gestiona las actividades internas de Marketing, responsables, pagos y disponibilidad del Fondo Global.'
              : 'Consulta y actualiza las actividades internas de Marketing que tienes asignadas.'}
          </p>
        </div>


        <div
          className="
            flex
            flex-wrap
            gap-2
          "
        >
          <button
            type="button"
            onClick={loadData}
            className="
              inline-flex
              h-10
              items-center
              gap-2
              rounded-[9px]
              border
              border-white/[0.08]
              bg-[#111b2a]
              px-4
              text-[10px]
              font-semibold
              text-slate-300
              transition
              hover:border-blue-400/20
              hover:bg-blue-500/10
              hover:text-blue-300
            "
          >
            <RefreshCw className="h-4 w-4" />
            Actualizar
          </button>

          {canManage && (
            <button
              type="button"
              onClick={openNewTask}
              className="
                inline-flex
                h-10
                items-center
                gap-2
                rounded-[9px]
                bg-blue-500
                px-4
                text-[10px]
                font-bold
                text-white
                transition
                hover:bg-blue-400
              "
            >
              <Plus className="h-4 w-4" />
              Nueva actividad
            </button>
          )}
        </div>
      </div>


      {error && (
        <Message
          type="error"
        >
          {error}
        </Message>
      )}

      {message && (
        <Message>
          {message}
        </Message>
      )}


      {/* FUND */}

      {canManage && (
        <section
          className="
            mt-6
            overflow-hidden
            rounded-[18px]
            border
            border-white/[0.08]
            bg-[#111b2a]
          "
        >
          <div
            className="
              grid
              sm:grid-cols-2
              xl:grid-cols-4
            "
          >
            <Metric
              icon={CircleDollarSign}
              label="Acumulado"
              value={money(
                fund.credits
              )}
            />

            <Metric
              icon={WalletCards}
              label="Saldo real"
              value={money(
                fund.balance
              )}
            />

            <Metric
              icon={BadgeDollarSign}
              label="Comprometido"
              value={money(
                fund.committed
              )}
            />

            <Metric
              icon={CheckCircle2}
              label="Disponible"
              value={money(
                fund.available
              )}
            />
          </div>
        </section>
      )}


      {/* ACTIVITY STATS */}

      <section
        className="
          mt-4
          grid
          gap-3
          sm:grid-cols-2
          xl:grid-cols-4
        "
      >
        <SmallMetric
          label="Total"
          value={stats.total}
        />

        <SmallMetric
          label="Pendientes"
          value={stats.pending}
        />

        <SmallMetric
          label="En progreso"
          value={stats.inProgress}
        />

        <SmallMetric
          label="Completadas"
          value={stats.completed}
        />
      </section>


      {/* TABLE */}

      <section
        className="
          mt-6
          overflow-hidden
          rounded-[18px]
          border
          border-white/[0.08]
          bg-[#111b2a]
        "
      >
        <div
          className="
            flex
            flex-col
            gap-3
            border-b
            border-white/[0.07]
            bg-[#0f1a2a]
            p-4
            lg:flex-row
            lg:items-center
            lg:justify-between
          "
        >
          <div
            className="
              relative
              w-full
              lg:max-w-[440px]
            "
          >
            <Search
              className="
                absolute
                left-4
                top-1/2
                h-4
                w-4
                -translate-y-1/2
                text-slate-500
              "
            />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
              placeholder="Buscar actividad, servicio o responsable..."
              className="
                h-11
                w-full
                rounded-[10px]
                border
                border-white/[0.08]
                bg-[#0b1420]
                pl-11
                pr-4
                text-[10px]
                text-slate-200
                outline-none
                placeholder:text-slate-600
                focus:border-blue-400/30
              "
            />
          </div>


          <div
            className="
              grid
              w-full
              gap-2
              sm:grid-cols-2
              lg:w-auto
            "
          >
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value
                )
              }
              className="
                h-11
                rounded-[10px]
                border
                border-white/[0.08]
                bg-[#0b1420]
                px-3
                text-[10px]
                text-slate-300
                outline-none
              "
            >
              <option value="all">
                Todos los estados
              </option>

              <option value="pending">
                Pendiente
              </option>

              <option value="in_progress">
                En progreso
              </option>

              <option value="review">
                En revisión
              </option>

              <option value="completed">
                Completada
              </option>

              <option value="blocked">
                Bloqueada
              </option>

              <option value="cancelled">
                Cancelada
              </option>
            </select>


            <select
              value={paymentFilter}
              onChange={(event) =>
                setPaymentFilter(
                  event.target.value
                )
              }
              className="
                h-11
                rounded-[10px]
                border
                border-white/[0.08]
                bg-[#0b1420]
                px-3
                text-[10px]
                text-slate-300
                outline-none
              "
            >
              <option value="all">
                Todos los pagos
              </option>

              <option value="pending">
                Pendiente
              </option>

              <option value="approved">
                Aprobada
              </option>

              <option value="paid">
                Pagada
              </option>

              <option value="cancelled">
                Cancelada
              </option>
            </select>
          </div>
        </div>


        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[1120px]">
            <thead
              className="
                border-b
                border-white/[0.07]
                bg-white/[0.015]
              "
            >
              <tr>
                <TableHead>
                  Actividad
                </TableHead>

                <TableHead>
                  Responsable
                </TableHead>

                <TableHead>
                  Estado
                </TableHead>

                <TableHead>
                  Pago
                </TableHead>

                <TableHead>
                  Monto
                </TableHead>

                <TableHead>
                  Fecha límite
                </TableHead>

                <TableHead className="text-right">
                  Acciones
                </TableHead>
              </tr>
            </thead>

            <tbody>
              {paginatedTasks.map(
                (task) => {
                  const assignedUser =
                    getAssignedUser(
                      task
                    );

                  const busy =
                    savingId ===
                    task.id;

                  const canApprove =
                    canManage &&
                    task.status ===
                      'completed' &&
                    task.payment_status ===
                      'pending';

                  const canPay =
                    canManage &&
                    task.payment_status ===
                      'approved' &&
                    Number(
                      task.pending_amount ||
                      0
                    ) > 0;

                  return (
                    <tr
                      key={task.id}
                      className="
                        border-b
                        border-white/[0.05]
                        transition
                        last:border-b-0
                        hover:bg-white/[0.02]
                      "
                    >
                      <TableCell>
                        <div>
                          <p
                            className="
                              max-w-[300px]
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
                            {task.service_name ||
                              'Marketing'}
                            {' · '}
                            {getPriorityLabel(
                              task.priority
                            )}
                          </p>
                        </div>
                      </TableCell>


                      <TableCell>
                        <div
                          className="
                            flex
                            items-center
                            gap-2
                          "
                        >
                          <div
                            className="
                              flex
                              h-8
                              w-8
                              items-center
                              justify-center
                              rounded-[9px]
                              bg-blue-500/10
                              text-blue-300
                            "
                          >
                            <UserRound className="h-4 w-4" />
                          </div>

                          <div>
                            <p
                              className="
                                text-[10px]
                                font-semibold
                                text-slate-200
                              "
                            >
                              {assignedUser?.name ||
                                'Sin responsable'}
                            </p>

                            <p
                              className="
                                mt-0.5
                                text-[8px]
                                text-slate-500
                              "
                            >
                              {assignedUser?.email ||
                                'Sin correo'}
                            </p>
                          </div>
                        </div>
                      </TableCell>


                      <TableCell>
                        <div>
                          <StatusBadge
                            value={task.status}
                          />

                          <p
                            className="
                              mt-1.5
                              text-[8px]
                              text-slate-500
                            "
                          >
                            {Number(
                              task.progress || 0
                            )}% completado
                          </p>
                        </div>
                      </TableCell>


                      <TableCell>
                        <PaymentBadge
                          value={
                            task.payment_status
                          }
                        />
                      </TableCell>


                      <TableCell>
                        <p
                          className="
                            text-[10px]
                            font-bold
                            text-white
                          "
                        >
                          {money(
                            task.agreed_amount
                          )}
                        </p>
                      </TableCell>


                      <TableCell>
                        <div
                          className="
                            inline-flex
                            items-center
                            gap-2
                            text-[9px]
                            text-slate-400
                          "
                        >
                          <CalendarDays className="h-3.5 w-3.5" />

                          {formatDate(
                            task.due_at
                          )}
                        </div>
                      </TableCell>


                      <TableCell>
                        <div
                          className="
                            flex
                            justify-end
                            gap-1.5
                          "
                        >
                          {task.payment_status ===
                            'paid' && (
                            <ActionButton
                              disabled={busy}
                              onClick={() =>
                                openReceipt(
                                  task
                                )
                              }
                              title="Ver comprobante de pago"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </ActionButton>
                          )}

                          {canManage ? (
                            <>
                              {canApprove && (
                                <ActionButton
                                  disabled={busy}
                                  onClick={() =>
                                    approveTask(
                                      task
                                    )
                                  }
                                  title="Aprobar pago"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                </ActionButton>
                              )}

                              {canPay && (
                                <ActionButton
                                  disabled={busy}
                                  onClick={() =>
                                    openPayment(
                                      task
                                    )
                                  }
                                  title="Registrar pago"
                                >
                                  <CircleDollarSign className="h-3.5 w-3.5" />
                                </ActionButton>
                              )}

                              <ActionButton
                                disabled={busy}
                                onClick={() =>
                                  openEditTask(
                                    task
                                  )
                                }
                                title="Editar"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </ActionButton>

                              <ActionButton
                                danger
                                disabled={busy}
                                onClick={() =>
                                  deleteTask(
                                    task
                                  )
                                }
                                title="Eliminar"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </ActionButton>
                            </>
                          ) : (
                            <MemberTaskControls
                              task={task}
                              busy={busy}
                              onSave={
                                updateOwnTask
                              }
                            />
                          )}
                        </div>
                      </TableCell>
                    </tr>
                  );
                }
              )}
            </tbody>
          </table>
        </div>


        {/* MOBILE */}

        <div className="lg:hidden">
          {paginatedTasks.map(
            (task) => {
              const assignedUser =
                getAssignedUser(
                  task
                );

              const busy =
                savingId ===
                task.id;

              return (
                <div
                  key={task.id}
                  className="
                    border-b
                    border-white/[0.06]
                    p-4
                    last:border-b-0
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
                        {task.title}
                      </p>

                      <p
                        className="
                          mt-1
                          text-[9px]
                          text-slate-500
                        "
                      >
                        {task.service_name ||
                          'Marketing'}
                      </p>
                    </div>

                    <StatusBadge
                      value={task.status}
                    />
                  </div>


                  <div
                    className="
                      mt-4
                      grid
                      grid-cols-2
                      gap-3
                    "
                  >
                    <Info
                      label="Responsable"
                      value={
                        assignedUser?.name ||
                        'Sin responsable'
                      }
                    />

                    <Info
                      label="Monto"
                      value={money(
                        task.agreed_amount
                      )}
                    />

                    <Info
                      label="Pago"
                      value={
                        getPaymentStatusLabel(
                          task.payment_status
                        )
                      }
                    />

                    <Info
                      label="Progreso"
                      value={`${Number(
                        task.progress || 0
                      )}%`}
                    />
                  </div>


                  <div
                    className="
                      mt-4
                      flex
                      flex-wrap
                      gap-2
                    "
                  >
                    {task.payment_status ===
                      'paid' && (
                      <SecondaryMiniButton
                        disabled={busy}
                        onClick={() =>
                          openReceipt(
                            task
                          )
                        }
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Eye className="h-3.5 w-3.5" />
                          Comprobante
                        </span>
                      </SecondaryMiniButton>
                    )}

                    {canManage ? (
                      <>
                        {task.status ===
                          'completed' &&
                          task.payment_status ===
                            'pending' && (
                            <PrimaryMiniButton
                              disabled={busy}
                              onClick={() =>
                                approveTask(
                                  task
                                )
                              }
                            >
                              Aprobar
                            </PrimaryMiniButton>
                          )}

                        {task.payment_status ===
                          'approved' && (
                          <PrimaryMiniButton
                            disabled={busy}
                            onClick={() =>
                              openPayment(
                                task
                              )
                            }
                          >
                            Pagar
                          </PrimaryMiniButton>
                        )}

                        <SecondaryMiniButton
                          disabled={busy}
                          onClick={() =>
                            openEditTask(
                              task
                            )
                          }
                        >
                          Editar
                        </SecondaryMiniButton>
                      </>
                    ) : (
                      <MemberTaskControls
                        task={task}
                        busy={busy}
                        onSave={
                          updateOwnTask
                        }
                      />
                    )}
                  </div>
                </div>
              );
            }
          )}
        </div>


        {filteredTasks.length === 0 && (
          <EmptyState />
        )}


        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={
            filteredTasks.length
          }
          onChange={
            setCurrentPage
          }
        />
      </section>


      {/* PAYMENT RECEIPT MODAL */}

      {showReceiptModal &&
        receiptTask &&
        createPortal(
          <MarketingReceiptModal
            task={receiptTask}
            onClose={() => {
              setShowReceiptModal(
                false
              );

              setReceiptTask(null);
            }}
          />,
          document.body
        )}


      {/* TASK MODAL */}

      {showTaskModal &&
        canManage &&
        createPortal(
          <TaskModal
            services={services}
            team={team}
            form={form}
            setForm={setForm}
            editingTask={
              editingTask
            }
            error={formError}
            saving={saving}
            onClose={
              closeTaskModal
            }
            onSubmit={
              saveTask
            }
            onServiceChange={
              handleServiceChange
            }
            onStatusChange={
              handleStatusChange
            }
          />,
          document.body
        )}


      {/* PAYMENT MODAL */}

      {showPayModal &&
        selectedTask &&
        createPortal(
          <PaymentModal
            task={
              selectedTask
            }
            notes={
              paymentNotes
            }
            setNotes={
              setPaymentNotes
            }
            saving={
              savingId ===
              selectedTask.id
            }
            onClose={() => {
              if (
                savingId ===
                selectedTask.id
              ) {
                return;
              }

              setShowPayModal(
                false
              );

              setSelectedTask(
                null
              );
            }}
            onSave={
              savePayment
            }
          />,
          document.body
        )}
    </div>
  );
}


/*
|--------------------------------------------------------------------------
| SUBCOMPONENTS
|--------------------------------------------------------------------------
*/

function Metric({
  icon: Icon,
  label,
  value,
}) {
  return (
    <div
      className="
        border-b
        border-white/[0.06]
        p-4
        last:border-b-0
        sm:border-b-0
        sm:border-r
        sm:last:border-r-0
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
            h-10
            w-10
            items-center
            justify-center
            rounded-[10px]
            bg-blue-500/10
            text-blue-300
          "
        >
          <Icon className="h-4.5 w-4.5" />
        </div>

        <div>
          <p
            className="
              text-[9px]
              font-medium
              uppercase
              tracking-[0.13em]
              text-slate-500
            "
          >
            {label}
          </p>

          <p
            className="
              mt-1
              text-[17px]
              font-bold
              tracking-[-0.03em]
              text-white
            "
          >
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}


function SmallMetric({
  label,
  value,
}) {
  return (
    <div
      className="
        rounded-[14px]
        border
        border-white/[0.07]
        bg-[#111b2a]
        px-4
        py-3
      "
    >
      <p
        className="
          text-[9px]
          uppercase
          tracking-[0.12em]
          text-slate-500
        "
      >
        {label}
      </p>

      <p
        className="
          mt-1
          text-[20px]
          font-bold
          text-white
        "
      >
        {value}
      </p>
    </div>
  );
}


function Message({
  children,
  type = 'success',
}) {
  return (
    <div
      className={`
        mt-4
        flex
        items-start
        gap-2
        rounded-[10px]
        border
        px-4
        py-3
        text-[10px]
        ${
          type === 'error'
            ? 'border-rose-400/20 bg-rose-500/[0.08] text-rose-300'
            : 'border-emerald-400/20 bg-emerald-500/[0.07] text-emerald-300'
        }
      `}
    >
      {type === 'error' ? (
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
      )}

      <span>{children}</span>
    </div>
  );
}


function TableHead({
  children,
  className = '',
}) {
  return (
    <th
      className={`
        px-4
        py-3.5
        text-left
        text-[8px]
        font-semibold
        uppercase
        tracking-[0.13em]
        text-slate-500
        ${className}
      `}
    >
      {children}
    </th>
  );
}


function TableCell({
  children,
}) {
  return (
    <td
      className="
        px-4
        py-4
        align-middle
      "
    >
      {children}
    </td>
  );
}


function StatusBadge({
  value,
}) {
  const classes = {
    pending:
      'border-slate-400/15 bg-slate-400/[0.06] text-slate-400',

    in_progress:
      'border-blue-400/20 bg-blue-500/10 text-blue-300',

    review:
      'border-violet-400/20 bg-violet-500/10 text-violet-300',

    completed:
      'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',

    blocked:
      'border-amber-400/20 bg-amber-500/10 text-amber-300',

    cancelled:
      'border-rose-400/20 bg-rose-500/10 text-rose-300',
  };

  return (
    <span
      className={`
        inline-flex
        rounded-full
        border
        px-2.5
        py-1
        text-[8px]
        font-semibold
        ${classes[value] || classes.pending}
      `}
    >
      {getStatusLabel(value)}
    </span>
  );
}


function PaymentBadge({
  value,
}) {
  const classes = {
    pending:
      'border-amber-400/20 bg-amber-500/[0.08] text-amber-300',

    approved:
      'border-blue-400/20 bg-blue-500/[0.08] text-blue-300',

    paid:
      'border-emerald-400/20 bg-emerald-500/[0.08] text-emerald-300',

    cancelled:
      'border-rose-400/20 bg-rose-500/[0.08] text-rose-300',
  };

  return (
    <span
      className={`
        inline-flex
        rounded-full
        border
        px-2.5
        py-1
        text-[8px]
        font-semibold
        ${classes[value] || classes.pending}
      `}
    >
      {getPaymentStatusLabel(
        value
      )}
    </span>
  );
}


function ActionButton({
  children,
  onClick,
  disabled,
  danger = false,
  title,
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`
        flex
        h-8
        w-8
        items-center
        justify-center
        rounded-[8px]
        border
        transition
        disabled:cursor-not-allowed
        disabled:opacity-40
        ${
          danger
            ? 'border-rose-400/15 bg-rose-500/[0.06] text-rose-300 hover:bg-rose-500/10'
            : 'border-white/[0.08] bg-white/[0.025] text-slate-400 hover:border-blue-400/20 hover:bg-blue-500/10 hover:text-blue-300'
        }
      `}
    >
      {children}
    </button>
  );
}


function MemberTaskControls({
  task,
  busy,
  onSave,
}) {
  const [
    status,
    setStatus,
  ] =
    useState(
      task.status
    );

  const [
    progress,
    setProgress,
  ] =
    useState(
      String(
        task.progress ?? 0
      )
    );

  useEffect(() => {
    setStatus(
      task.status
    );

    setProgress(
      String(
        task.progress ?? 0
      )
    );
  }, [
    task.id,
    task.status,
    task.progress,
  ]);

  return (
    <div
      className="
        flex
        flex-wrap
        items-center
        gap-1.5
      "
    >
      <select
        value={status}
        disabled={busy}
        onChange={(event) => {
          const next =
            event.target.value;

          setStatus(next);

          if (
            next ===
            'completed'
          ) {
            setProgress(
              '100'
            );
          }
        }}
        className="
          h-8
          rounded-[8px]
          border
          border-white/[0.08]
          bg-[#0b1420]
          px-2
          text-[8px]
          text-slate-300
          outline-none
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

        <option value="completed">
          Completada
        </option>

        <option value="blocked">
          Bloqueada
        </option>
      </select>

      <input
        type="number"
        min="0"
        max="100"
        disabled={
          busy ||
          status ===
            'completed'
        }
        value={progress}
        onChange={(event) =>
          setProgress(
            event.target.value
          )
        }
        className="
          h-8
          w-[64px]
          rounded-[8px]
          border
          border-white/[0.08]
          bg-[#0b1420]
          px-2
          text-[8px]
          text-slate-300
          outline-none
        "
      />

      <button
        type="button"
        disabled={busy}
        onClick={() =>
          onSave(
            task,
            status,
            progress
          )
        }
        className="
          h-8
          rounded-[8px]
          bg-blue-500
          px-3
          text-[8px]
          font-bold
          text-white
          disabled:opacity-40
        "
      >
        Guardar
      </button>
    </div>
  );
}


function Info({
  label,
  value,
}) {
  return (
    <div>
      <p
        className="
          text-[8px]
          uppercase
          tracking-[0.1em]
          text-slate-600
        "
      >
        {label}
      </p>

      <p
        className="
          mt-1
          text-[10px]
          font-medium
          text-slate-300
        "
      >
        {value}
      </p>
    </div>
  );
}


function PrimaryMiniButton({
  children,
  onClick,
  disabled,
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="
        h-9
        rounded-[9px]
        bg-blue-500
        px-4
        text-[9px]
        font-bold
        text-white
        disabled:opacity-40
      "
    >
      {children}
    </button>
  );
}


function SecondaryMiniButton({
  children,
  onClick,
  disabled,
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="
        h-9
        rounded-[9px]
        border
        border-white/[0.08]
        bg-white/[0.03]
        px-4
        text-[9px]
        font-semibold
        text-slate-300
        disabled:opacity-40
      "
    >
      {children}
    </button>
  );
}


function EmptyState() {
  return (
    <div
      className="
        flex
        min-h-[240px]
        items-center
        justify-center
        px-6
      "
    >
      <div className="text-center">
        <ClipboardList
          className="
            mx-auto
            h-8
            w-8
            text-slate-700
          "
        />

        <p
          className="
            mt-3
            text-[11px]
            font-semibold
            text-slate-400
          "
        >
          No hay actividades
        </p>

        <p
          className="
            mt-1
            text-[9px]
            text-slate-600
          "
        >
          No existen resultados para los filtros seleccionados.
        </p>
      </div>
    </div>
  );
}


function Pagination({
  currentPage,
  totalPages,
  totalItems,
  onChange,
}) {
  return (
    <div
      className="
        flex
        flex-col
        gap-3
        border-t
        border-white/[0.07]
        px-4
        py-3
        sm:flex-row
        sm:items-center
        sm:justify-between
      "
    >
      <p
        className="
          text-[9px]
          text-slate-500
        "
      >
        {totalItems} resultado
        {totalItems === 1
          ? ''
          : 's'}
      </p>

      <div
        className="
          flex
          items-center
          gap-2
        "
      >
        <button
          type="button"
          disabled={
            currentPage <= 1
          }
          onClick={() =>
            onChange(
              Math.max(
                1,
                currentPage - 1
              )
            )
          }
          className="
            h-8
            rounded-[8px]
            border
            border-white/[0.08]
            bg-white/[0.025]
            px-3
            text-[8px]
            font-semibold
            text-slate-400
            disabled:opacity-30
          "
        >
          Anterior
        </button>

        <span
          className="
            text-[9px]
            text-slate-500
          "
        >
          {currentPage} / {totalPages}
        </span>

        <button
          type="button"
          disabled={
            currentPage >=
            totalPages
          }
          onClick={() =>
            onChange(
              Math.min(
                totalPages,
                currentPage + 1
              )
            )
          }
          className="
            h-8
            rounded-[8px]
            border
            border-white/[0.08]
            bg-white/[0.025]
            px-3
            text-[8px]
            font-semibold
            text-slate-400
            disabled:opacity-30
          "
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}



/*
|--------------------------------------------------------------------------
| MARKETING PAYMENT RECEIPT
|--------------------------------------------------------------------------
*/

function MarketingReceiptModal({
  task,
  onClose,
}) {
  const receiptRef =
    useRef(null);

  const assignedUser =
    getAssignedUser(task);

  const paidAmount =
    Number(
      task.paid_amount ||
      task.agreed_amount ||
      0
    );

  const fundMovements =
    task.fund_movements ||
    task.fundMovements ||
    [];

  const paymentMovement =
    fundMovements.find(
      (movement) =>
        movement.type ===
          'marketing_task_payment' &&
        movement.direction ===
          'debit'
    ) || null;

  const paymentDate =
    task.paid_at ||
    paymentMovement?.created_at ||
    null;

  const paymentNotes =
    paymentMovement?.notes ||
    task.payment_notes ||
    null;

  function printReceipt() {
    printSinglePageReceipt(
      receiptRef.current,
      `Pago de Marketing ${String(
        task.id
      ).padStart(5, '0')} · TCC Work`
    );
  }

  return (
    <div
      className="
        fixed
        inset-0
        z-[10020]
        flex
        items-center
        justify-center
        bg-slate-950/90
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
        ref={receiptRef}
        className="
          tcc-single-page-receipt
          relative
          flex
          max-h-[92dvh]
          w-full
          max-w-[760px]
          flex-col
          overflow-hidden
          rounded-[20px]
          border
          border-white/[0.09]
          bg-[#0f1724]
          shadow-[0_35px_110px_rgba(0,0,0,.65)]
        "
      >
        {/* HEADER CORPORATIVO */}

        <div
          className="
            flex
            shrink-0
            items-center
            justify-between
            gap-4
            border-b
            border-white/[0.07]
            bg-[#111c2b]
            px-5
            py-4
            sm:px-6
          "
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <div
              className="
                flex
                h-12
                w-12
                shrink-0
                items-center
                justify-center
                overflow-hidden
                rounded-[11px]
                border
                border-fuchsia-400/20
                bg-[#091522]
                p-1.5
              "
            >
              <img
                src={logoIcon}
                alt="Tech Code Craft"
                className="
                  h-full
                  w-full
                  object-contain
                  drop-shadow-[0_0_8px_rgba(217,70,239,.22)]
                "
              />
            </div>

            <div className="min-w-0">
              <p
                className="
                  text-[8px]
                  font-bold
                  uppercase
                  tracking-[0.15em]
                  text-fuchsia-300
                "
              >
                Tech Code Craft · TCC Work
              </p>

              <h3
                className="
                  mt-0.5
                  truncate
                  text-[18px]
                  font-bold
                  text-white
                "
              >
                Pago de Marketing #
                {String(task.id).padStart(
                  5,
                  '0'
                )}
              </h3>

              <p
                className="
                  mt-1
                  text-[8px]
                  font-medium
                  text-slate-500
                "
              >
                El Arte de la Tecnología en Códigos
              </p>
            </div>
          </div>

          <button
            data-print-hide
            type="button"
            onClick={onClose}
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
              text-slate-500
              transition
              hover:bg-white/[0.07]
              hover:text-white
            "
          >
            <X className="h-4 w-4" />
          </button>
        </div>


        <div
          data-print-scroll
          className="overflow-y-auto p-5 sm:p-6"
        >

          {/* ACTIVIDAD */}

          <div
            className="
              rounded-[16px]
              border
              border-white/[0.07]
              bg-[#0b1420]
              p-5
            "
          >
            <div
              className="
                flex
                flex-col
                gap-4
                sm:flex-row
                sm:items-start
                sm:justify-between
              "
            >
              <div className="min-w-0">
                <p
                  className="
                    text-[8px]
                    font-bold
                    uppercase
                    tracking-[0.12em]
                    text-slate-600
                  "
                >
                  Actividad de Marketing
                </p>

                <h4
                  className="
                    mt-1.5
                    text-[15px]
                    font-bold
                    text-white
                  "
                >
                  {task.title}
                </h4>

                <p
                  className="
                    mt-1
                    text-[9px]
                    text-slate-500
                  "
                >
                  {task.service_name ||
                    'Servicio de Marketing TCC'}
                </p>
              </div>

              <span
                className="
                  inline-flex
                  w-fit
                  items-center
                  gap-1.5
                  rounded-full
                  border
                  border-emerald-400/20
                  bg-emerald-500/10
                  px-3
                  py-1.5
                  text-[8px]
                  font-bold
                  text-emerald-300
                "
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Pagada
              </span>
            </div>


            <div
              className="
                mt-5
                grid
                gap-4
                sm:grid-cols-2
              "
            >
              <MarketingReceiptField
                label="Responsable"
                value={
                  assignedUser?.name ||
                  'Sin responsable'
                }
              />

              <MarketingReceiptField
                label="Correo"
                value={
                  assignedUser?.email ||
                  'Sin correo'
                }
              />

              <MarketingReceiptField
                label="Servicio"
                value={
                  task.service_name ||
                  task.service_key ||
                  'Marketing TCC'
                }
              />

              <MarketingReceiptField
                label="Fecha de pago"
                value={
                  formatDate(
                    paymentDate
                  )
                }
              />

              <MarketingReceiptField
                label="Fecha de aprobación"
                value={
                  formatDate(
                    task.approved_at
                  )
                }
              />

              <MarketingReceiptField
                label="Prioridad"
                value={
                  getPriorityLabel(
                    task.priority
                  )
                }
              />
            </div>
          </div>


          {/* RESUMEN ECONÓMICO */}

          <div
            className="
              mt-4
              grid
              gap-3
              sm:grid-cols-3
            "
          >
            <MarketingReceiptMoney
              label="Monto acordado"
              value={
                task.agreed_amount
              }
              tone="slate"
            />

            <MarketingReceiptMoney
              label="Monto pagado"
              value={
                paidAmount
              }
              tone="emerald"
            />

            <MarketingReceiptMoney
              label="Saldo pendiente"
              value={
                task.pending_amount
              }
              tone="amber"
            />
          </div>


          {/* FONDO */}

          <div
            className="
              mt-4
              rounded-[16px]
              border
              border-white/[0.07]
              bg-[#0b1420]
              p-4
            "
          >
            <div className="flex items-center gap-2">
              <CircleDollarSign className="h-4 w-4 text-fuchsia-300" />

              <h4
                className="
                  text-[11px]
                  font-bold
                  text-white
                "
              >
                Fondo Global de Marketing TCC
              </h4>
            </div>

            <p
              className="
                mt-2
                text-[9px]
                leading-5
                text-slate-500
              "
            >
              Este pago corresponde a una actividad interna de Marketing
              financiada con el Fondo Global de Marketing de Tech Code Craft.
            </p>

            <div
              className="
                mt-4
                grid
                gap-4
                sm:grid-cols-2
              "
            >
              <MarketingReceiptField
                label="Movimiento"
                value="Pago de actividad de Marketing"
              />

              <MarketingReceiptField
                label="Salida del fondo"
                value={money(
                  paymentMovement?.amount ||
                  paidAmount
                )}
              />
            </div>

            {paymentNotes && (
              <div
                className="
                  mt-4
                  rounded-[10px]
                  border
                  border-white/[0.06]
                  bg-white/[0.025]
                  px-3
                  py-3
                "
              >
                <p
                  className="
                    text-[7px]
                    font-bold
                    uppercase
                    tracking-[0.1em]
                    text-slate-600
                  "
                >
                  Nota del pago
                </p>

                <p
                  className="
                    mt-1
                    text-[9px]
                    leading-5
                    text-slate-400
                  "
                >
                  {paymentNotes}
                </p>
              </div>
            )}
          </div>


          {/* FIRMA CORPORATIVA */}

          <div
            className="
              mt-4
              flex
              flex-col
              gap-3
              rounded-[14px]
              border
              border-white/[0.07]
              bg-[#0b1420]
              px-4
              py-4
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div className="flex items-center gap-3">
              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  overflow-hidden
                  rounded-[9px]
                  border
                  border-fuchsia-400/15
                  bg-[#091522]
                  p-1
                "
              >
                <img
                  src={logoIcon}
                  alt="Tech Code Craft"
                  className="h-full w-full object-contain"
                />
              </div>

              <div>
                <p
                  className="
                    text-[9px]
                    font-bold
                    text-slate-200
                  "
                >
                  Tech Code Craft
                </p>

                <p
                  className="
                    mt-0.5
                    text-[8px]
                    text-slate-500
                  "
                >
                  El Arte de la Tecnología en Códigos
                </p>
              </div>
            </div>

            <p
              className="
                text-[8px]
                text-slate-600
              "
            >
              Documento generado por TCC Work
            </p>
          </div>


          <div
            className="
              mt-4
              rounded-[12px]
              border
              border-fuchsia-400/15
              bg-fuchsia-500/[0.05]
              px-4
              py-3
            "
          >
            <p
              className="
                text-[9px]
                leading-5
                text-slate-400
              "
            >
              Este comprobante valida internamente el pago de la actividad
              dentro de TCC Work. No sustituye una factura fiscal o documento
              tributario.
            </p>
          </div>
        </div>


        <div
          data-print-hide
          className="
            flex
            shrink-0
            items-center
            justify-end
            gap-2
            border-t
            border-white/[0.07]
            bg-[#0d1726]
            px-5
            py-4
            sm:px-6
          "
        >
          <button
            type="button"
            onClick={printReceipt}
            className="
              inline-flex
              h-9
              items-center
              gap-2
              rounded-[9px]
              border
              border-white/[0.08]
              bg-white/[0.03]
              px-3
              text-[9px]
              font-semibold
              text-slate-300
              transition
              hover:border-fuchsia-400/20
              hover:text-fuchsia-300
            "
          >
            <Printer className="h-3.5 w-3.5" />
            Imprimir
          </button>

          <button
            type="button"
            onClick={onClose}
            className="
              h-9
              rounded-[9px]
              bg-fuchsia-600
              px-4
              text-[9px]
              font-semibold
              text-white
              transition
              hover:bg-fuchsia-500
            "
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}


function MarketingReceiptField({
  label,
  value,
}) {
  return (
    <div>
      <p
        className="
          text-[7px]
          font-bold
          uppercase
          tracking-[0.1em]
          text-slate-600
        "
      >
        {label}
      </p>

      <p
        className="
          mt-1.5
          break-words
          text-[9px]
          font-semibold
          text-slate-300
        "
      >
        {value}
      </p>
    </div>
  );
}


function MarketingReceiptMoney({
  label,
  value,
  tone,
}) {
  const tones = {
    slate:
      'border-white/[0.07] bg-[#0b1420] text-white',

    emerald:
      'border-emerald-400/15 bg-emerald-500/[0.05] text-emerald-300',

    amber:
      'border-amber-400/15 bg-amber-500/[0.05] text-amber-300',
  };

  return (
    <div
      className={`
        rounded-[13px]
        border
        p-4
        ${tones[tone] || tones.slate}
      `}
    >
      <p
        className="
          text-[7px]
          font-bold
          uppercase
          tracking-[0.1em]
          text-slate-600
        "
      >
        {label}
      </p>

      <p
        className="
          mt-1.5
          text-[17px]
          font-black
        "
      >
        {money(value)}
      </p>
    </div>
  );
}


/*
|--------------------------------------------------------------------------
| TASK MODAL
|--------------------------------------------------------------------------
*/

function TaskModal({
  services,
  team,
  form,
  setForm,
  editingTask,
  error,
  saving,
  onClose,
  onSubmit,
  onServiceChange,
  onStatusChange,
}) {
  return (
    <div
      className="
        fixed
        inset-0
        z-[9999]
        flex
        items-center
        justify-center
        bg-black/70
        p-4
        backdrop-blur-sm
      "
    >
      <form
        onSubmit={onSubmit}
        className="
          max-h-[92vh]
          w-full
          max-w-[760px]
          overflow-y-auto
          rounded-[18px]
          border
          border-white/[0.09]
          bg-[#101a28]
          shadow-[0_30px_100px_rgba(0,0,0,.5)]
        "
      >
        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-white/[0.07]
            px-5
            py-4
          "
        >
          <div>
            <h2
              className="
                text-[15px]
                font-bold
                text-white
              "
            >
              {editingTask
                ? 'Editar actividad de Marketing'
                : 'Nueva actividad de Marketing'}
            </h2>

            <p
              className="
                mt-1
                text-[9px]
                text-slate-500
              "
            >
              Actividad interna de Tech Code Craft.
            </p>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-[9px]
              border
              border-white/[0.08]
              text-slate-400
              transition
              hover:bg-white/[0.04]
              hover:text-white
            "
          >
            <X className="h-4 w-4" />
          </button>
        </div>


        <div
          className="
            grid
            gap-4
            p-5
            md:grid-cols-2
          "
        >
          <Field
            label="Responsable"
          >
            <select
              value={
                form.assigned_user_id
              }
              onChange={(event) =>
                setForm(
                  (current) => ({
                    ...current,
                    assigned_user_id:
                      event.target.value,
                  })
                )
              }
              className={inputClass}
            >
              <option value="">
                Selecciona un integrante
              </option>

              {team.map(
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
          </Field>


          <Field
            label="Servicio"
          >
            <select
              value={
                form.service_key
              }
              onChange={(event) =>
                onServiceChange(
                  event.target.value
                )
              }
              className={inputClass}
            >
              <option value="">
                Selecciona un servicio
              </option>

              {services.map(
                (service) => (
                  <option
                    key={service.key}
                    value={service.key}
                  >
                    {service.name}
                    {service.base_price !==
                    null
                      ? ` · ${money(
                          service.base_price
                        )}`
                      : ''}
                  </option>
                )
              )}
            </select>
          </Field>


          <Field
            label="Título"
            className="md:col-span-2"
          >
            <input
              type="text"
              value={form.title}
              onChange={(event) =>
                setForm(
                  (current) => ({
                    ...current,
                    title:
                      event.target.value,
                  })
                )
              }
              className={inputClass}
              placeholder="Ej. Reel sobre desarrollo de sistemas"
            />
          </Field>


          <Field
            label="Monto acordado"
          >
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={
                form.agreed_amount
              }
              onChange={(event) =>
                setForm(
                  (current) => ({
                    ...current,
                    agreed_amount:
                      event.target.value,
                  })
                )
              }
              className={inputClass}
              placeholder="0.00"
            />
          </Field>


          <Field
            label="Prioridad"
          >
            <select
              value={form.priority}
              onChange={(event) =>
                setForm(
                  (current) => ({
                    ...current,
                    priority:
                      event.target.value,
                  })
                )
              }
              className={inputClass}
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
          </Field>


          <Field
            label="Estado"
          >
            <select
              value={form.status}
              onChange={(event) =>
                onStatusChange(
                  event.target.value
                )
              }
              className={inputClass}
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

              <option value="completed">
                Completada
              </option>

              <option value="blocked">
                Bloqueada
              </option>

              <option value="cancelled">
                Cancelada
              </option>
            </select>
          </Field>


          <Field
            label="Progreso"
          >
            <input
              type="number"
              min="0"
              max="100"
              value={form.progress}
              disabled={
                form.status ===
                  'completed' ||
                form.status ===
                  'cancelled'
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
              className={inputClass}
            />
          </Field>


          <Field
            label="Inicio"
          >
            <input
              type="datetime-local"
              value={form.start_at}
              onChange={(event) =>
                setForm(
                  (current) => ({
                    ...current,
                    start_at:
                      event.target.value,
                  })
                )
              }
              className={inputClass}
            />
          </Field>


          <Field
            label="Fecha límite"
          >
            <input
              type="datetime-local"
              value={form.due_at}
              onChange={(event) =>
                setForm(
                  (current) => ({
                    ...current,
                    due_at:
                      event.target.value,
                  })
                )
              }
              className={inputClass}
            />
          </Field>


          <Field
            label="Descripción"
            className="md:col-span-2"
          >
            <textarea
              rows="4"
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
              className={`${inputClass} min-h-[110px] py-3`}
              placeholder="Describe el objetivo y alcance de la actividad..."
            />
          </Field>


          <Field
            label="Notas internas"
            className="md:col-span-2"
          >
            <textarea
              rows="3"
              value={form.notes}
              onChange={(event) =>
                setForm(
                  (current) => ({
                    ...current,
                    notes:
                      event.target.value,
                  })
                )
              }
              className={`${inputClass} min-h-[90px] py-3`}
              placeholder="Observaciones internas..."
            />
          </Field>
        </div>


        {error && (
          <div
            className="
              mx-5
              mb-4
              rounded-[9px]
              border
              border-rose-400/20
              bg-rose-500/[0.08]
              px-4
              py-3
              text-[9px]
              text-rose-300
            "
          >
            {error}
          </div>
        )}


        <div
          className="
            flex
            justify-end
            gap-2
            border-t
            border-white/[0.07]
            px-5
            py-4
          "
        >
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="
              h-10
              rounded-[9px]
              border
              border-white/[0.08]
              bg-white/[0.03]
              px-4
              text-[9px]
              font-semibold
              text-slate-300
            "
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={saving}
            className="
              inline-flex
              h-10
              items-center
              gap-2
              rounded-[9px]
              bg-blue-500
              px-5
              text-[9px]
              font-bold
              text-white
              disabled:opacity-50
            "
          >
            {saving && (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            )}

            {editingTask
              ? 'Guardar cambios'
              : 'Crear actividad'}
          </button>
        </div>
      </form>
    </div>
  );
}


function PaymentModal({
  task,
  notes,
  setNotes,
  saving,
  onClose,
  onSave,
}) {
  return (
    <div
      className="
        fixed
        inset-0
        z-[9999]
        flex
        items-center
        justify-center
        bg-black/70
        p-4
        backdrop-blur-sm
      "
    >
      <div
        className="
          w-full
          max-w-[500px]
          rounded-[18px]
          border
          border-white/[0.09]
          bg-[#101a28]
        "
      >
        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-white/[0.07]
            px-5
            py-4
          "
        >
          <div>
            <h2
              className="
                text-[15px]
                font-bold
                text-white
              "
            >
              Registrar pago
            </h2>

            <p
              className="
                mt-1
                text-[9px]
                text-slate-500
              "
            >
              El monto saldrá del Fondo Global de Marketing.
            </p>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-[9px]
              border
              border-white/[0.08]
              text-slate-400
            "
          >
            <X className="h-4 w-4" />
          </button>
        </div>


        <div className="p-5">
          <div
            className="
              rounded-[12px]
              border
              border-white/[0.07]
              bg-[#0b1420]
              p-4
            "
          >
            <p
              className="
                text-[10px]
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
              {task.service_name}
            </p>

            <p
              className="
                mt-3
                text-[22px]
                font-bold
                text-emerald-300
              "
            >
              {money(
                task.pending_amount
              )}
            </p>
          </div>


          <label
            className="
              mt-4
              block
            "
          >
            <span
              className="
                mb-2
                block
                text-[9px]
                font-semibold
                text-slate-400
              "
            >
              Notas del pago
            </span>

            <textarea
              rows="4"
              value={notes}
              onChange={(event) =>
                setNotes(
                  event.target.value
                )
              }
              className={`${inputClass} min-h-[100px] py-3`}
              placeholder="Referencia, observación o detalle del pago..."
            />
          </label>
        </div>


        <div
          className="
            flex
            justify-end
            gap-2
            border-t
            border-white/[0.07]
            px-5
            py-4
          "
        >
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="
              h-10
              rounded-[9px]
              border
              border-white/[0.08]
              px-4
              text-[9px]
              font-semibold
              text-slate-300
            "
          >
            Cancelar
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={onSave}
            className="
              inline-flex
              h-10
              items-center
              gap-2
              rounded-[9px]
              bg-emerald-500
              px-5
              text-[9px]
              font-bold
              text-white
              disabled:opacity-50
            "
          >
            {saving && (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            )}

            Confirmar pago
          </button>
        </div>
      </div>
    </div>
  );
}


function Field({
  label,
  children,
  className = '',
}) {
  return (
    <label
      className={className}
    >
      <span
        className="
          mb-2
          block
          text-[9px]
          font-semibold
          text-slate-400
        "
      >
        {label}
      </span>

      {children}
    </label>
  );
}


const inputClass = `
  h-11
  w-full
  rounded-[10px]
  border
  border-white/[0.08]
  bg-[#0b1420]
  px-3
  text-[10px]
  text-slate-200
  outline-none
  transition
  placeholder:text-slate-600
  focus:border-blue-400/30
  focus:ring-4
  focus:ring-blue-500/[0.07]
`;
