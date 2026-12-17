import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  CreditCard,
  Eye,
  Landmark,
  LoaderCircle,
  ReceiptText,
  RefreshCw,
  Printer,
  Search,
  ShieldCheck,
  UsersRound,
  WalletCards,
  X,
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';

import logoIcon from '../../assets/logo.png';
import { tccworkApi } from '../services/tccworkApi';
import { useTccWorkAuth } from '../context/TccWorkAuthContext';


/* =========================================================
   CONFIG
========================================================= */

const PROJECTS_PER_PAGE = 8;
const SETTLEMENTS_PER_PAGE = 8;
const MARKETING_TASKS_PER_PAGE = 8;
const SALES_COMMISSIONS_PER_PAGE = 8;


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


function getFunctionLabel(value) {
  const labels = {
    planner: 'Planificación',
    designer: 'Diseño UI/UX y Prototipado',
    frontend: 'Front-End',
    backend: 'Backend',
    support: 'Soporte / DevOps',
    marketing: 'Marketing y Publicidad',
    subadmin: 'Subadministración',
    company: 'Empresa',
  };

  return labels[value] || value;
}


function getSettlementAssignment(settlement) {
  return (
    settlement?.assignment ||
    settlement?.project_member_assignment ||
    settlement?.projectMemberAssignment ||
    null
  );
}


function getSettlementBlockTitle(settlement) {
  return (
    getSettlementAssignment(
      settlement
    )?.title ||
    'Asignación general'
  );
}


function getSettlementBlockDescription(settlement) {
  return (
    getSettlementAssignment(
      settlement
    )?.description ||
    ''
  );
}


function getMarketingData(task) {
  return task || null;
}


function getAssignedUser(task) {
  return (
    task?.assigned_user ||
    task?.assignedUser ||
    null
  );
}


function getMarketingPaymentStatusLabel(value) {
  const labels = {
    pending: 'Pendiente',
    approved: 'Aprobada',
    paid: 'Pagada',
    cancelled: 'Cancelada',
  };

  return labels[value] || value;
}


function getMarketingTaskStatusLabel(value) {
  const labels = {
    pending: 'Pendiente',
    in_progress: 'En progreso',
    review: 'En revisión',
    completed: 'Completada',
    blocked: 'Bloqueada',
  };

  return labels[value] || value;
}


function getSalesCommissionStatusLabel(value) {
  const labels = {
    pending: 'Proyecto en ejecución',
    eligible: 'Lista para pagar',
    paid: 'Pagada',
  };

  return labels[value] || value;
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


/* =========================================================
   FINANCE
========================================================= */

export default function TccWorkFinance() {
  const navigate = useNavigate();

  const { user } =
    useTccWorkAuth();

  const isProgrammer =
    user?.role === 'programmer';

  const [overview, setOverview] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [selectedProjectId, setSelectedProjectId] =
    useState('');

  const [detail, setDetail] =
    useState(null);

  const [detailLoading, setDetailLoading] =
    useState(false);

  const [actionMessage, setActionMessage] =
    useState('');

  const [showClientPaymentModal, setShowClientPaymentModal] =
    useState(false);

  const [showTeamPaymentModal, setShowTeamPaymentModal] =
    useState(false);

  const [selectedSettlement, setSelectedSettlement] =
    useState(null);

  const [showSettlementDetailModal, setShowSettlementDetailModal] =
    useState(false);

  const [selectedSettlementDetail, setSelectedSettlementDetail] =
    useState(null);

  const [saving, setSaving] =
    useState(false);

  const [projectSearch, setProjectSearch] =
    useState('');

  const [projectPage, setProjectPage] =
    useState(1);

  const detailSectionRef =
    useRef(null);

  const highlightTimerRef =
    useRef(null);

  const [highlightDetail, setHighlightDetail] =
    useState(false);

  const [clientPaymentForm, setClientPaymentForm] =
    useState({
      amount: '',
      paid_at:
        new Date()
          .toISOString()
          .slice(0, 10),
      method: '',
      reference: '',
      notes: '',
    });

  const [teamPaymentForm, setTeamPaymentForm] =
    useState({
      amount: '',
      paid_at:
        new Date()
          .toISOString()
          .slice(0, 10),
      method: '',
      reference: '',
      notes: '',
    });


  const [marketingTasks, setMarketingTasks] =
    useState([]);

  const [marketingFundSnapshot, setMarketingFundSnapshot] =
    useState({});

  const [marketingSearch, setMarketingSearch] =
    useState('');

  const [marketingStatusFilter, setMarketingStatusFilter] =
    useState('all');

  const [marketingPage, setMarketingPage] =
    useState(1);

  const [marketingSavingId, setMarketingSavingId] =
    useState(null);

  const [showMarketingPaymentModal, setShowMarketingPaymentModal] =
    useState(false);

  const [selectedMarketingTask, setSelectedMarketingTask] =
    useState(null);

  const [marketingPaymentNotes, setMarketingPaymentNotes] =
    useState('');


  /* =======================================================
     SALES COMMISSIONS
  ======================================================= */

  const [salesCommissions, setSalesCommissions] =
    useState([]);

  const [salesSearch, setSalesSearch] =
    useState('');

  const [salesStatusFilter, setSalesStatusFilter] =
    useState('all');

  const [salesPage, setSalesPage] =
    useState(1);

  const [salesSavingId, setSalesSavingId] =
    useState(null);

  const [showSalesPaymentModal, setShowSalesPaymentModal] =
    useState(false);

  const [selectedSalesCommission, setSelectedSalesCommission] =
    useState(null);

  const [showSalesReceiptModal, setShowSalesReceiptModal] =
    useState(false);

  const [salesPaymentForm, setSalesPaymentForm] =
    useState({
      paid_at:
        new Date()
          .toISOString()
          .slice(0, 10),
      payment_method: '',
      payment_reference: '',
      payment_notes: '',
    });


  const [salesNotice, setSalesNotice] =
    useState({
      type: '',
      text: '',
    });


  /* =======================================================
     LOAD
  ======================================================= */

  async function loadOverview() {
    setLoading(true);
    setError('');

    try {
      const [
        data,
        marketingData,
        sellersData,
      ] = await Promise.all([
        tccworkApi.financeOverview(),

        isProgrammer
          ? Promise.resolve({
              tasks: [],
              fund: {},
            })
          : tccworkApi.marketingOverview(),

        isProgrammer
          ? Promise.resolve({
              sellers: [],
            })
          : tccworkApi.salesSellers(),
      ]);

      setOverview(data);

      if (!isProgrammer) {
        setMarketingTasks(
          marketingData?.tasks || []
        );

        setMarketingFundSnapshot(
          marketingData?.fund || {}
        );

        const sellerList =
          sellersData?.sellers || [];

        const sellerOverviews =
          await Promise.all(
            sellerList.map(
              async (seller) => {
                try {
                  return await tccworkApi.salesOverview({
                    seller_id: seller.id,
                  });
                } catch {
                  return null;
                }
              }
            )
          );

        const mergedCommissions =
          sellerOverviews
            .filter(Boolean)
            .flatMap((sellerOverview) =>
              (sellerOverview?.projects || [])
                .map((commission) => ({
                  ...commission,

                  seller: {
                    id:
                      sellerOverview?.seller?.id,

                    name:
                      sellerOverview?.seller?.name,

                    email:
                      sellerOverview?.seller?.email,
                  },
                }))
            );

        setSalesCommissions(
          mergedCommissions
        );
      } else {
        setMarketingTasks([]);
        setMarketingFundSnapshot({});
        setSalesCommissions([]);
      }

      if (
        !isProgrammer &&
        !selectedProjectId &&
        data?.projects?.length
      ) {
        setSelectedProjectId(
          String(
            data.projects[0].id
          )
        );
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'No se pudo cargar el módulo de finanzas.'
      );
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    loadOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        window.clearTimeout(
          highlightTimerRef.current
        );
      }
    };
  }, []);


  useEffect(() => {
    async function loadDetail() {
      if (
        isProgrammer ||
        !selectedProjectId
      ) {
        setDetail(null);
        return;
      }

      setDetailLoading(true);
      setActionMessage('');

      try {
        const data =
          await tccworkApi.finance(
            selectedProjectId
          );

        setDetail(data);
      } catch (err) {
        setActionMessage(
          err?.response?.data?.message ||
            'No se pudo cargar el detalle financiero del proyecto.'
        );

        setDetail(null);
      } finally {
        setDetailLoading(false);
      }
    }

    loadDetail();
  }, [
    selectedProjectId,
    isProgrammer,
  ]);


  const summary =
    overview?.summary || {};

  const projects =
    overview?.projects || [];

  const settlements =
    overview?.settlements || [];


  const marketingFund =
    marketingFundSnapshot || {};

  const marketingCommitted =
    Number(
      marketingFund?.committed || 0
    );

  const marketingAvailable =
    Number(
      marketingFund?.available || 0
    );


  const filteredMarketingTasks =
    useMemo(() => {
      const term =
        marketingSearch
          .trim()
          .toLowerCase();

      return marketingTasks.filter(
        (task) => {
          const detail =
            getMarketingData(task);

          const user =
            getAssignedUser(task);

          const matchesSearch =
            !term ||
            [
              task.title,
              user?.name,
              detail?.service_name,
              detail?.service_key,
              getMarketingTaskStatusLabel(
                task.status
              ),
            ]
              .filter(Boolean)
              .join(' ')
              .toLowerCase()
              .includes(term);

          const matchesStatus =
            marketingStatusFilter ===
              'all' ||
            detail?.payment_status ===
              marketingStatusFilter;

          return (
            matchesSearch &&
            matchesStatus
          );
        }
      );
    }, [
      marketingTasks,
      marketingSearch,
      marketingStatusFilter,
    ]);

  const marketingTotalPages =
    Math.max(
      1,
      Math.ceil(
        filteredMarketingTasks.length /
          MARKETING_TASKS_PER_PAGE
      )
    );

  const paginatedMarketingTasks =
    useMemo(() => {
      const start =
        (marketingPage - 1) *
        MARKETING_TASKS_PER_PAGE;

      return filteredMarketingTasks.slice(
        start,
        start +
          MARKETING_TASKS_PER_PAGE
      );
    }, [
      filteredMarketingTasks,
      marketingPage,
    ]);

  useEffect(() => {
    setMarketingPage(1);
  }, [
    marketingSearch,
    marketingStatusFilter,
  ]);

  useEffect(() => {
    if (
      marketingPage >
      marketingTotalPages
    ) {
      setMarketingPage(
        marketingTotalPages
      );
    }
  }, [
    marketingPage,
    marketingTotalPages,
  ]);


  const filteredSalesCommissions =
    useMemo(() => {
      const term =
        salesSearch
          .trim()
          .toLowerCase();

      return salesCommissions.filter(
        (commission) => {
          const matchesSearch =
            !term ||
            [
              commission?.seller?.name,
              commission?.seller?.email,
              commission?.name,
              commission?.client,
              commission?.project_status,
              getSalesCommissionStatusLabel(
                commission?.status
              ),
            ]
              .filter(Boolean)
              .join(' ')
              .toLowerCase()
              .includes(term);

          const matchesStatus =
            salesStatusFilter === 'all' ||
            commission?.status ===
              salesStatusFilter;

          return (
            matchesSearch &&
            matchesStatus
          );
        }
      );
    }, [
      salesCommissions,
      salesSearch,
      salesStatusFilter,
    ]);


  const salesTotalPages =
    Math.max(
      1,
      Math.ceil(
        filteredSalesCommissions.length /
          SALES_COMMISSIONS_PER_PAGE
      )
    );


  const paginatedSalesCommissions =
    useMemo(() => {
      const start =
        (salesPage - 1) *
        SALES_COMMISSIONS_PER_PAGE;

      return filteredSalesCommissions.slice(
        start,
        start +
          SALES_COMMISSIONS_PER_PAGE
      );
    }, [
      filteredSalesCommissions,
      salesPage,
    ]);


  const salesSummary =
    useMemo(() => {
      const generated =
        salesCommissions.reduce(
          (total, item) =>
            total +
            Number(
              item?.commission_amount || 0
            ),
          0
        );

      const paid =
        salesCommissions.reduce(
          (total, item) =>
            total +
            Number(
              item?.paid_amount || 0
            ),
          0
        );

      const eligible =
        salesCommissions
          .filter(
            (item) =>
              item?.status ===
              'eligible'
          )
          .reduce(
            (total, item) =>
              total +
              Math.max(
                0,
                Number(
                  item?.commission_amount || 0
                ) -
                  Number(
                    item?.paid_amount || 0
                  )
              ),
            0
          );

      return {
        generated,
        paid,
        pending:
          Math.max(
            0,
            generated - paid
          ),
        eligible,
      };
    }, [
      salesCommissions,
    ]);


  useEffect(() => {
    setSalesPage(1);
  }, [
    salesSearch,
    salesStatusFilter,
  ]);


  useEffect(() => {
    if (
      salesPage >
      salesTotalPages
    ) {
      setSalesPage(
        salesTotalPages
      );
    }
  }, [
    salesPage,
    salesTotalPages,
  ]);


  const selectedProject =
    useMemo(() => {
      return projects.find(
        (project) =>
          String(project.id) ===
          String(selectedProjectId)
      );
    }, [
      projects,
      selectedProjectId,
    ]);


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


  const projectTotalPages =
    Math.max(
      1,
      Math.ceil(
        filteredProjects.length /
          PROJECTS_PER_PAGE
      )
    );


  useEffect(() => {
    setProjectPage(1);
  }, [projectSearch]);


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


  /* =======================================================
     ACTIONS
  ======================================================= */

  function manageProjectFinance(projectId) {
    const nextProjectId =
      String(projectId);

    setSelectedProjectId(
      nextProjectId
    );

    setHighlightDetail(false);

    /*
     * Esperamos el siguiente render para que la sección
     * del proyecto seleccionado exista antes de hacer scroll.
     */
    window.setTimeout(() => {
      detailSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });

      setHighlightDetail(true);

      if (highlightTimerRef.current) {
        window.clearTimeout(
          highlightTimerRef.current
        );
      }

      highlightTimerRef.current =
        window.setTimeout(() => {
          setHighlightDetail(false);
        }, 1800);
    }, 120);
  }


  async function refreshAll() {
    await loadOverview();

    if (
      !isProgrammer &&
      selectedProjectId
    ) {
      try {
        const data =
          await tccworkApi.finance(
            selectedProjectId
          );

        setDetail(data);
      } catch {
        // mensaje gestionado en otras acciones
      }
    }
  }


  async function saveClientPayment() {
    if (!selectedProjectId) {
      return;
    }

    setSaving(true);
    setActionMessage('');

    try {
      const data =
        await tccworkApi.registerClientPayment(
          selectedProjectId,
          {
            ...clientPaymentForm,

            amount:
              Number(
                clientPaymentForm.amount
              ),
          }
        );

      setActionMessage(
        data?.message ||
          'Pago registrado correctamente.'
      );

      setShowClientPaymentModal(false);

      setClientPaymentForm({
        amount: '',
        paid_at:
          new Date()
            .toISOString()
            .slice(0, 10),
        method: '',
        reference: '',
        notes: '',
      });

      await refreshAll();

    } catch (err) {
      setActionMessage(
        err?.response?.data?.message ||
          'No se pudo registrar el pago del cliente.'
      );
    } finally {
      setSaving(false);
    }
  }


  async function generateSettlements() {
    if (!selectedProjectId) {
      return;
    }

    setSaving(true);
    setActionMessage('');

    try {
      const data =
        await tccworkApi.generateSettlements(
          selectedProjectId
        );

      setActionMessage(
        data?.message ||
          'Liquidaciones generadas correctamente.'
      );

      await refreshAll();

    } catch (err) {
      setActionMessage(
        err?.response?.data?.message ||
          'No se pudieron generar las liquidaciones.'
      );
    } finally {
      setSaving(false);
    }
  }


  function openSettlementDetail(settlement) {
    setSelectedSettlementDetail(
      settlement
    );

    setShowSettlementDetailModal(
      true
    );
  }


  function openTeamPayment(settlement) {
    setSelectedSettlement(
      settlement
    );

    setTeamPaymentForm({
      amount:
        String(
          settlement.pending_amount ||
          ''
        ),

      paid_at:
        new Date()
          .toISOString()
          .slice(0, 10),

      method: '',
      reference: '',
      notes: '',
    });

    setShowTeamPaymentModal(true);
    setActionMessage('');
  }


  async function saveTeamPayment() {
    if (!selectedSettlement) {
      return;
    }

    setSaving(true);
    setActionMessage('');

    try {
      const data =
        await tccworkApi.registerTeamPayment(
          selectedSettlement.id,
          {
            ...teamPaymentForm,

            amount:
              Number(
                teamPaymentForm.amount
              ),
          }
        );

      setActionMessage(
        data?.message ||
          'Pago registrado correctamente.'
      );

      setShowTeamPaymentModal(false);
      setSelectedSettlement(null);

      await refreshAll();

    } catch (err) {
      setActionMessage(
        err?.response?.data?.message ||
          'No se pudo registrar el pago al integrante.'
      );
    } finally {
      setSaving(false);
    }
  }


  async function approveMarketingTask(task) {
    const detail =
      getMarketingData(task);

    if (
      !detail ||
      task.status !== 'completed'
    ) {
      setActionMessage(
        'La actividad debe estar completada antes de aprobar su pago.'
      );
      return;
    }

    const confirmed =
      window.confirm(
        `¿Aprobar ${money(
          detail.pending_amount
        )} para "${task.title}"? Este monto quedará comprometido dentro del Fondo de Marketing.`
      );

    if (!confirmed) {
      return;
    }

    setMarketingSavingId(
      task.id
    );
    setActionMessage('');

    try {
      const data =
        await tccworkApi.approveMarketingTask(
          task.id
        );

      setActionMessage(
        data?.message ||
          'Actividad de Marketing aprobada para pago.'
      );

      await refreshAll();
    } catch (err) {
      setActionMessage(
        err?.response?.data?.message ||
          'No se pudo aprobar la actividad de Marketing.'
      );
    } finally {
      setMarketingSavingId(null);
    }
  }


  function openMarketingPayment(task) {
    const detail =
      getMarketingData(task);

    if (
      !detail ||
      detail.payment_status !==
        'approved'
    ) {
      setActionMessage(
        'La actividad debe estar aprobada antes de registrar el pago.'
      );
      return;
    }

    setSelectedMarketingTask(
      task
    );

    setMarketingPaymentNotes('');

    setShowMarketingPaymentModal(
      true
    );

    setActionMessage('');
  }


  async function saveMarketingPayment() {
    if (!selectedMarketingTask) {
      return;
    }

    setMarketingSavingId(
      selectedMarketingTask.id
    );

    setActionMessage('');

    try {
      const data =
        await tccworkApi.payMarketingTask(
          selectedMarketingTask.id,
          {
            notes:
              marketingPaymentNotes
                .trim() ||
              null,
          }
        );

      setActionMessage(
        data?.message ||
          'Pago de Marketing registrado correctamente.'
      );

      setShowMarketingPaymentModal(
        false
      );

      setSelectedMarketingTask(
        null
      );

      setMarketingPaymentNotes('');

      await refreshAll();
    } catch (err) {
      setActionMessage(
        err?.response?.data?.message ||
          'No se pudo registrar el pago de Marketing.'
      );
    } finally {
      setMarketingSavingId(null);
    }
  }


  async function verifySalesCommission(
    commission
  ) {
    if (!commission) {
      return;
    }

    setSalesSavingId(
      commission.id
    );

    setSalesNotice({
      type: '',
      text: '',
    });

    try {
      const data =
        await tccworkApi
          .syncSalesCommissionEligibility(
            commission.id
          );

      const updatedCommission = {
        ...commission,
        ...(data?.commission || {}),
        seller:
          commission?.seller ||
          data?.commission?.seller,
        name:
          commission?.name,
        client:
          commission?.client,
        amount:
          commission?.amount,
        commission_percent:
          commission?.commission_percent,
        commission_amount:
          Number(
            data?.commission
              ?.commission_amount ??
            commission?.commission_amount ??
            0
          ),
      };

      setSalesNotice({
        type: 'success',
        text:
          data?.message ||
          'La comisión ya está lista para pagar.',
      });

      await refreshAll();

      /*
       * Si Laravel confirma que el proyecto finalizó,
       * abrimos inmediatamente el modal de pago.
       */
      if (
        updatedCommission.status ===
        'eligible'
      ) {
        setSelectedSalesCommission(
          updatedCommission
        );

        setSalesPaymentForm({
          paid_at:
            new Date()
              .toISOString()
              .slice(0, 10),
          payment_method: '',
          payment_reference: '',
          payment_notes: '',
        });

        setShowSalesPaymentModal(
          true
        );
      }
    } catch (err) {
      setSalesNotice({
        type: 'error',
        text:
          err?.response?.data?.message ||
          'El proyecto todavía no está finalizado. Completa el proyecto antes de liquidar esta comisión.',
      });
    } finally {
      setSalesSavingId(null);
    }
  }


  function openSalesPayment(
    commission
  ) {
    if (
      !commission ||
      commission.status !==
        'eligible'
    ) {
      setSalesNotice({
        type: 'error',
        text:
          'La comisión todavía no está lista para pagar. Primero verifica que el proyecto esté finalizado.',
      });

      return;
    }

    setSelectedSalesCommission(
      commission
    );

    setSalesPaymentForm({
      paid_at:
        new Date()
          .toISOString()
          .slice(0, 10),

      payment_method: '',
      payment_reference: '',
      payment_notes: '',
    });

    setShowSalesPaymentModal(
      true
    );

    setSalesNotice({
      type: '',
      text: '',
    });
  }


  async function saveSalesPayment() {
    if (
      !selectedSalesCommission
    ) {
      return;
    }

    setSalesSavingId(
      selectedSalesCommission.id
    );

    setSalesNotice({
      type: '',
      text: '',
    });

    try {
      const data =
        await tccworkApi
          .paySalesCommission(
            selectedSalesCommission.id,
            {
              ...salesPaymentForm,
            }
          );

      setSalesNotice({
        type: 'success',
        text:
          data?.message ||
          'Comisión del vendedor liquidada correctamente.',
      });

      setShowSalesPaymentModal(
        false
      );

      setSelectedSalesCommission(
        data?.commission || null
      );

      await refreshAll();
    } catch (err) {
      setSalesNotice({
        type: 'error',
        text:
          err?.response?.data?.message ||
          'No se pudo liquidar la comisión del vendedor.',
      });
    } finally {
      setSalesSavingId(null);
    }
  }


  function openSalesReceipt(
    commission
  ) {
    setSelectedSalesCommission(
      commission
    );

    setShowSalesReceiptModal(
      true
    );
  }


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
            Cargando finanzas...
          </p>
        </div>
      </div>
    );
  }


  /* =======================================================
     PROGRAMMER VIEW
  ======================================================= */

  if (isProgrammer) {
    return (
      <ProgrammerFinance
        summary={summary}
        settlements={settlements}
        projects={projects}
        navigate={navigate}
        error={error}
      />
    );
  }


  /* =======================================================
     ADMIN VIEW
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

      <div
        className="
          flex
          flex-col
          gap-5

          lg:flex-row
          lg:items-end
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
            Finanzas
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
            Controla presupuestos, cobros del cliente,
            liquidaciones del equipo, Marketing y comisiones comerciales.
          </p>
        </div>


        <button
          type="button"
          onClick={refreshAll}
          className="
            group
            inline-flex
            h-10
            w-fit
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

            transition-all

            hover:border-blue-400/20
            hover:bg-blue-500/10
            hover:text-blue-300
          "
        >
          <RefreshCw
            strokeWidth={1.8}
            className="
              h-4
              w-4
              transition-transform
              duration-500
              group-hover:rotate-180
            "
          />

          Actualizar
        </button>
      </div>


      {error && (
        <Message type="error">
          {error}
        </Message>
      )}


      {/* =====================================================
          GLOBAL SUMMARY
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
            icon={Landmark}
            label="Presupuesto total"
            value={money(
              summary.budget_total
            )}
            accent="blue"
          />

          <SummaryItem
            icon={CreditCard}
            label="Cobrado a clientes"
            value={money(
              summary.client_paid_total
            )}
            accent="emerald"
          />

          <SummaryItem
            icon={ReceiptText}
            label="Por cobrar"
            value={money(
              summary.client_pending_total
            )}
            accent="amber"
          />

          <SummaryItem
            icon={CheckCircle2}
            label="Pagado al equipo"
            value={money(
              summary.team_paid_total
            )}
            accent="cyan"
          />

          <SummaryItem
            icon={UsersRound}
            label="Pendiente al equipo"
            value={money(
              summary.team_pending_total
            )}
            accent="violet"
          />

          <SummaryItem
            icon={ShieldCheck}
            label="Pagos habilitados"
            value={
              summary.projects_enabled_for_team_payments ||
              0
            }
            accent="slate"
          />
        </div>
      </section>


      {/* =====================================================
          FONDO GLOBAL DE MARKETING
      ===================================================== */}

      <MarketingFundSection
        fund={marketingFund}
        committed={marketingCommitted}
        available={marketingAvailable}
        tasks={paginatedMarketingTasks}
        totalTasks={filteredMarketingTasks.length}
        search={marketingSearch}
        setSearch={setMarketingSearch}
        statusFilter={marketingStatusFilter}
        setStatusFilter={setMarketingStatusFilter}
        currentPage={marketingPage}
        totalPages={marketingTotalPages}
        savingId={marketingSavingId}
        onApprove={approveMarketingTask}
        onPay={openMarketingPayment}
        onPageChange={setMarketingPage}
        navigate={navigate}
      />


      <SalesCommissionSection
        commissions={
          paginatedSalesCommissions
        }
        totalItems={
          filteredSalesCommissions.length
        }
        summary={salesSummary}
        search={salesSearch}
        setSearch={setSalesSearch}
        statusFilter={
          salesStatusFilter
        }
        setStatusFilter={
          setSalesStatusFilter
        }
        currentPage={salesPage}
        totalPages={salesTotalPages}
        savingId={salesSavingId}
        notice={salesNotice}
        onVerify={
          verifySalesCommission
        }
        onPay={
          openSalesPayment
        }
        onReceipt={
          openSalesReceipt
        }
        onPageChange={
          setSalesPage
        }
      />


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
          title="Estado financiero por proyecto"
          subtitle="Selecciona un proyecto para consultar o gestionar su detalle financiero."
        />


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
              lg:max-w-[440px]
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
              value={projectSearch}
              onChange={(event) =>
                setProjectSearch(
                  event.target.value
                )
              }
              placeholder="Buscar proyecto o cliente..."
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


          <select
            value={selectedProjectId}
            onChange={(event) =>
              setSelectedProjectId(
                event.target.value
              )
            }
            className="
              h-11
              w-full
              rounded-[10px]
              border
              border-white/[0.08]
              bg-[#0d1726]
              px-3
              text-[10px]
              text-slate-200
              outline-none

              lg:max-w-[320px]

              focus:border-blue-400/30
              focus:ring-4
              focus:ring-blue-500/10
            "
          >
            <option value="">
              Selecciona un proyecto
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
        </div>


        {projects.length === 0 ? (
          <EmptyState
            text="Todavía no hay proyectos con información financiera."
          />
        ) : filteredProjects.length === 0 ? (
          <EmptyState
            text="No encontramos proyectos con ese criterio."
          />
        ) : (
          <>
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
                    <TableHead className="w-[20%]">
                      Proyecto
                    </TableHead>

                    <TableHead className="w-[15%]">
                      Cliente
                    </TableHead>

                    <TableHead className="w-[13%]">
                      Presupuesto
                    </TableHead>

                    <TableHead className="w-[13%]">
                      Cobrado
                    </TableHead>

                    <TableHead className="w-[13%]">
                      Por cobrar
                    </TableHead>

                    <TableHead className="w-[12%]">
                      Equipo pendiente
                    </TableHead>

                    <TableHead className="w-[14%]">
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
                    (project) => (
                      <ProjectFinanceRow
                        key={project.id}
                        project={project}
                        selected={
                          String(project.id) ===
                          String(selectedProjectId)
                        }
                        onSelect={() =>
                          manageProjectFinance(
                            project.id
                          )
                        }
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
                xl:hidden
              "
            >
              {paginatedProjects.map(
                (project) => (
                  <ProjectFinanceMobile
                    key={project.id}
                    project={project}
                    selected={
                      String(project.id) ===
                      String(selectedProjectId)
                    }
                    onSelect={() =>
                      manageProjectFinance(
                        project.id
                      )
                    }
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
              perPage={PROJECTS_PER_PAGE}
              onPageChange={
                setProjectPage
              }
            />
          </>
        )}
      </section>


      {/* =====================================================
          SELECTED PROJECT DETAIL
      ===================================================== */}

      {selectedProject && (
        <section
          ref={detailSectionRef}
          className={`
            mt-6
            scroll-mt-6
            overflow-hidden
            rounded-[18px]
            border
            bg-[#111b2a]

            shadow-[0_20px_50px_rgba(0,0,0,.20)]

            transition-all
            duration-500

            ${
              highlightDetail
                ? `
                    border-blue-400/40
                    ring-2
                    ring-blue-400/15
                  `
                : `
                    border-white/[0.08]
                  `
            }
          `}
        >
          <div
            className="
              flex
              flex-col
              gap-4
              border-b
              border-white/[0.07]
              bg-[#121e2e]
              px-5
              py-4

              lg:flex-row
              lg:items-center
              lg:justify-between
            "
          >
            <div>
              <h2
                className="
                  text-[14px]
                  font-bold
                  text-white
                "
              >
                {selectedProject.name}
              </h2>

              <p
                className="
                  mt-1
                  text-[9px]
                  text-slate-500
                "
              >
                {selectedProject.client_name ||
                  'Sin cliente'} · Gestión financiera
              </p>

              <div
                className="
                  mt-2
                  inline-flex
                  items-center
                  gap-1.5
                  rounded-full
                  border
                  border-blue-400/15
                  bg-blue-500/[0.06]
                  px-2.5
                  py-1
                  text-[7px]
                  font-semibold
                  text-blue-300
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

                Proyecto seleccionado
              </div>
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
                onClick={() =>
                  setShowClientPaymentModal(
                    true
                  )
                }
                className="
                  h-9
                  rounded-[9px]
                  bg-blue-600
                  px-4
                  text-[9px]
                  font-semibold
                  text-white

                  transition

                  hover:bg-blue-500
                "
              >
                + Registrar pago
              </button>

              <button
                type="button"
                onClick={
                  generateSettlements
                }
                disabled={
                  saving ||
                  !detail?.team_payments_enabled
                }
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

                  hover:border-blue-400/20
                  hover:bg-blue-500/10
                  hover:text-blue-300

                  disabled:cursor-not-allowed
                  disabled:opacity-35
                "
              >
                Generar liquidaciones
              </button>
            </div>
          </div>


          {actionMessage && (
            <Message>
              {actionMessage}
            </Message>
          )}


          {detailLoading ? (
            <div
              className="
                flex
                min-h-[260px]
                items-center
                justify-center
              "
            >
              <LoaderCircle
                className="
                  h-7
                  w-7
                  animate-spin
                  text-blue-400
                "
              />
            </div>
          ) : detail ? (
            <div>
              {/* METRICS */}
              <div
                className="
                  grid
                  border-b
                  border-white/[0.07]

                  sm:grid-cols-2
                  xl:grid-cols-4
                "
              >
                <DetailMetric
                  label="Presupuesto"
                  value={money(
                    detail.budget
                  )}
                />

                <DetailMetric
                  label="Pagado por cliente"
                  value={money(
                    detail.client_paid_total
                  )}
                />

                <DetailMetric
                  label="Saldo del cliente"
                  value={money(
                    detail.client_pending
                  )}
                />

                <DetailMetric
                  label="% cobrado"
                  value={`${Number(
                    detail.client_paid_percentage ||
                      0
                  ).toFixed(2)}%`}
                />
              </div>


              {/* PROGRESS */}
              <div
                className="
                  border-b
                  border-white/[0.07]
                  bg-[#0f1a2a]
                  px-5
                  py-4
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
                    Cobro del proyecto
                  </span>

                  <span
                    className="
                      text-[10px]
                      font-bold
                      text-slate-200
                    "
                  >
                    {Number(
                      detail.client_paid_percentage ||
                        0
                    ).toFixed(2)}
                    %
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
                        Number(
                          detail.client_paid_percentage ||
                            0
                        ),
                        100
                      )}%`,
                    }}
                  />
                </div>
              </div>


              <div
                className="
                  p-5
                "
              >
                <PaymentGate
                  detail={detail}
                />
              </div>


              <div
                className="
                  grid
                  gap-5
                  border-t
                  border-white/[0.07]
                  p-5

                  xl:grid-cols-2
                "
              >
                <ClientPayments
                  payments={
                    detail.client_payments ||
                    []
                  }
                />

                <Distributions
                  distributions={
                    detail.distributions ||
                    []
                  }
                  budget={
                    detail.budget
                  }
                />
              </div>


              <div
                className="
                  border-t
                  border-white/[0.07]
                  p-5
                "
              >
                <Settlements
                  settlements={
                    detail.settlements ||
                    []
                  }
                  enabled={
                    detail.team_payments_enabled
                  }
                  onPay={
                    openTeamPayment
                  }
                  onView={
                    openSettlementDetail
                  }
                />
              </div>
            </div>
          ) : null}
        </section>
      )}


      {/* =====================================================
          MODALS
      ===================================================== */}

      <SettlementDetailModal
        open={
          showSettlementDetailModal
        }
        settlement={
          selectedSettlementDetail
        }
        onClose={() => {
          setShowSettlementDetailModal(
            false
          );

          setSelectedSettlementDetail(
            null
          );
        }}
      />


      <PaymentModal
        open={
          showClientPaymentModal
        }
        title="Registrar pago del cliente"
        form={
          clientPaymentForm
        }
        setForm={
          setClientPaymentForm
        }
        saving={saving}
        onClose={() =>
          setShowClientPaymentModal(
            false
          )
        }
        onSave={
          saveClientPayment
        }
      />


      <PaymentModal
        open={
          showTeamPaymentModal
        }
        title={
          selectedSettlement
            ? `Pagar a ${
                selectedSettlement.user?.name ||
                getFunctionLabel(
                  selectedSettlement.role_key
                )
              }`
            : 'Registrar pago'
        }
        subtitle={
          selectedSettlement
            ? `${
                getFunctionLabel(
                  selectedSettlement.role_key
                )
              } · ${getSettlementBlockTitle(
                selectedSettlement
              )} · Saldo pendiente: ${money(
                selectedSettlement.pending_amount
              )}`
            : ''
        }
        form={
          teamPaymentForm
        }
        setForm={
          setTeamPaymentForm
        }
        saving={saving}
        onClose={() => {
          setShowTeamPaymentModal(
            false
          );

          setSelectedSettlement(
            null
          );
        }}
        onSave={
          saveTeamPayment
        }
      />


      <MarketingPaymentModal
        open={
          showMarketingPaymentModal
        }
        task={
          selectedMarketingTask
        }
        notes={
          marketingPaymentNotes
        }
        setNotes={
          setMarketingPaymentNotes
        }
        saving={
          Boolean(
            selectedMarketingTask &&
              marketingSavingId ===
                selectedMarketingTask.id
          )
        }
        onClose={() => {
          if (marketingSavingId) {
            return;
          }

          setShowMarketingPaymentModal(
            false
          );

          setSelectedMarketingTask(
            null
          );

          setMarketingPaymentNotes('');
        }}
        onSave={
          saveMarketingPayment
        }
      />


      <SalesCommissionPaymentModal
        open={
          showSalesPaymentModal
        }
        commission={
          selectedSalesCommission
        }
        form={
          salesPaymentForm
        }
        setForm={
          setSalesPaymentForm
        }
        saving={
          Boolean(
            selectedSalesCommission &&
              salesSavingId ===
                selectedSalesCommission.id
          )
        }
        onClose={() => {
          if (salesSavingId) {
            return;
          }

          setShowSalesPaymentModal(
            false
          );

          setSelectedSalesCommission(
            null
          );
        }}
        onSave={
          saveSalesPayment
        }
      />


      <SalesCommissionReceiptModal
        open={
          showSalesReceiptModal
        }
        commission={
          selectedSalesCommission
        }
        onClose={() => {
          setShowSalesReceiptModal(
            false
          );

          setSelectedSalesCommission(
            null
          );
        }}
      />
    </div>
  );
}


/* =========================================================
   SALES COMMISSIONS
========================================================= */

function SalesCommissionSection({
  commissions,
  totalItems,
  summary,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  currentPage,
  totalPages,
  savingId,
  notice,
  onVerify,
  onPay,
  onReceipt,
  onPageChange,
}) {
  return (
    <section className="mt-6 overflow-hidden rounded-[18px] border border-white/[0.08] bg-[#111b2a] shadow-[0_20px_50px_rgba(0,0,0,.20)]">
      <div className="flex flex-col gap-4 border-b border-white/[0.07] bg-[#121e2e] px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-fuchsia-400/20 bg-fuchsia-500/10 text-fuchsia-300">
              <CircleDollarSign className="h-4 w-4" />
            </div>

            <div>
              <h2 className="text-[14px] font-bold text-white">
                Comisiones de Ventas
              </h2>

              <p className="mt-0.5 text-[9px] text-slate-500">
                Liquidaciones comerciales generadas por proyectos captados por vendedores.
              </p>
            </div>
          </div>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-fuchsia-400/15 bg-fuchsia-500/[0.06] px-3 py-1.5 text-[8px] font-semibold text-fuchsia-300">
          <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-400 shadow-[0_0_10px_rgba(232,121,249,.55)]" />
          Pago al finalizar el proyecto
        </div>
      </div>

      {notice?.text && (
        <div
          className={`border-b px-5 py-3 ${
            notice.type === 'error'
              ? 'border-red-400/15 bg-red-500/[0.07] text-red-300'
              : 'border-emerald-400/15 bg-emerald-500/[0.07] text-emerald-300'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {notice.type === 'error' ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            )}

            <div>
              <p className="text-[9px] font-bold">
                {notice.type === 'error'
                  ? 'No se puede liquidar todavía'
                  : 'Comisión actualizada'}
              </p>

              <p className="mt-0.5 text-[8px] leading-4 opacity-85">
                {notice.text}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid border-b border-white/[0.07] sm:grid-cols-2 xl:grid-cols-4">
        <MarketingMetric
          label="Generado"
          value={money(
            summary?.generated
          )}
          helper="Comisiones calculadas por captación comercial"
        />

        <MarketingMetric
          label="Pendiente total"
          value={money(
            summary?.pending
          )}
          helper="Monto todavía no liquidado"
        />

        <MarketingMetric
          label="Listo para pagar"
          value={money(
            summary?.eligible
          )}
          helper="Proyectos ya finalizados"
          strong
        />

        <MarketingMetric
          label="Pagado"
          value={money(
            summary?.paid
          )}
          helper="Comisiones comerciales liquidadas"
        />
      </div>

      <div className="flex flex-col gap-3 border-b border-white/[0.07] bg-[#0f1a2a] px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-[440px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value
              )
            }
            placeholder="Buscar vendedor, proyecto o cliente..."
            className="h-10 w-full rounded-[10px] border border-white/[0.08] bg-[#0b1420] pl-10 pr-3 text-[9px] font-medium text-slate-200 outline-none placeholder:text-slate-600 focus:border-fuchsia-400/30 focus:ring-4 focus:ring-fuchsia-500/10"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(
              event.target.value
            )
          }
          className="h-10 rounded-[10px] border border-white/[0.08] bg-[#0b1420] px-3 text-[9px] font-medium text-slate-300 outline-none focus:border-fuchsia-400/30"
        >
          <option value="all">
            Todos los estados
          </option>

          <option value="pending">
            En ejecución
          </option>

          <option value="eligible">
            Listas para pagar
          </option>

          <option value="paid">
            Pagadas
          </option>
        </select>
      </div>

      {commissions.length === 0 ? (
        <EmptyState
          text="No hay comisiones comerciales con este criterio."
        />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-[1120px] w-full border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#0c1522]">
                  <TableHead>
                    Vendedor
                  </TableHead>

                  <TableHead>
                    Proyecto
                  </TableHead>

                  <TableHead>
                    Base
                  </TableHead>

                  <TableHead>
                    Sello
                  </TableHead>

                  <TableHead>
                    Comisión
                  </TableHead>

                  <TableHead>
                    Monto
                  </TableHead>

                  <TableHead>
                    Estado
                  </TableHead>

                  <TableHead className="text-right">
                    Acción
                  </TableHead>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06]">
                {commissions.map(
                  (commission) => (
                    <tr
                      key={
                        commission.id
                      }
                      className="transition hover:bg-white/[0.018]"
                    >
                      <td className="px-4 py-4">
                        <p className="text-[10px] font-bold text-slate-200">
                          {commission?.seller?.name ||
                            'Vendedor'}
                        </p>

                        <p className="mt-1 text-[8px] text-slate-600">
                          {commission?.seller?.email ||
                            '—'}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-[10px] font-bold text-white">
                          {commission?.name ||
                            'Proyecto'}
                        </p>

                        <p className="mt-1 text-[8px] text-slate-600">
                          {commission?.client ||
                            'Cliente sin nombre'}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-[9px] font-semibold text-slate-300">
                        {money(
                          commission?.amount
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-2 text-[8px] font-black text-cyan-200">
                          #
                          {
                            commission?.cycle_position
                          }
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <span className="inline-flex rounded-full border border-fuchsia-400/15 bg-fuchsia-500/[0.06] px-2.5 py-1 text-[8px] font-black text-fuchsia-200">
                          {
                            Number(
                              commission?.commission_percent ||
                                0
                            )
                          }
                          %
                        </span>
                      </td>

                      <td className="px-4 py-4 text-[10px] font-bold text-emerald-300">
                        {money(
                          commission?.commission_amount
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <SalesStatusPill
                          status={
                            commission?.status
                          }
                        />
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          {commission?.status ===
                            'pending' && (
                            <button
                              type="button"
                              disabled={
                                savingId ===
                                commission.id
                              }
                              onClick={() =>
                                onVerify(
                                  commission
                                )
                              }
                              className="h-8 rounded-[8px] border border-white/[0.08] bg-white/[0.03] px-3 text-[8px] font-semibold text-slate-400 transition hover:border-amber-400/20 hover:bg-amber-500/10 hover:text-amber-300 disabled:opacity-40"
                            >
                              {savingId ===
                              commission.id
                                ? 'Verificando...'
                                : 'Verificar y pagar'}
                            </button>
                          )}

                          {commission?.status ===
                            'eligible' && (
                            <button
                              type="button"
                              disabled={
                                savingId ===
                                commission.id
                              }
                              onClick={() =>
                                onPay(
                                  commission
                                )
                              }
                              className="h-8 rounded-[8px] bg-emerald-600 px-3 text-[8px] font-bold text-white transition hover:bg-emerald-500 disabled:opacity-40"
                            >
                              Pagar
                            </button>
                          )}

                          {commission?.status ===
                            'paid' && (
                            <button
                              type="button"
                              onClick={() =>
                                onReceipt(
                                  commission
                                )
                              }
                              className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-white/[0.08] bg-white/[0.03] px-3 text-[8px] font-semibold text-slate-400 transition hover:border-blue-400/20 hover:text-blue-300"
                            >
                              <ReceiptText className="h-3 w-3" />
                              Comprobante
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={
              currentPage
            }
            totalPages={
              totalPages
            }
            totalItems={
              totalItems
            }
            perPage={
              SALES_COMMISSIONS_PER_PAGE
            }
            onPageChange={
              onPageChange
            }
          />
        </>
      )}
    </section>
  );
}


function SalesStatusPill({
  status,
}) {
  const classes = {
    pending:
      'border-blue-400/15 bg-blue-500/[0.06] text-blue-300',

    eligible:
      'border-amber-400/20 bg-amber-500/[0.06] text-amber-300',

    paid:
      'border-emerald-400/20 bg-emerald-500/[0.08] text-emerald-300',
  };

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1.5 text-[8px] font-semibold ${
        classes[status] ||
        'border-white/[0.08] bg-white/[0.03] text-slate-400'
      }`}
    >
      {getSalesCommissionStatusLabel(
        status
      )}
    </span>
  );
}


/* =========================================================
   SALES PAYMENT MODAL
========================================================= */

function SalesCommissionPaymentModal({
  open,
  commission,
  form,
  setForm,
  saving,
  onClose,
  onSave,
}) {
  if (
    !open ||
    !commission
  ) {
    return null;
  }

  function field(
    key,
    value
  ) {
    setForm(
      (current) => ({
        ...current,
        [key]: value,
      })
    );
  }

  const hasRequiredData =
    Boolean(
      form.paid_at
    );

  return createPortal(
    <div
      className="fixed inset-0 z-[10010] flex items-center justify-center bg-slate-950/88 p-4 backdrop-blur-md"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-[720px] overflow-hidden rounded-[18px] border border-white/[0.09] bg-[#0f1724] shadow-[0_35px_110px_rgba(0,0,0,.62)]">
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] bg-[#111c2b] px-5 py-4">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[0.13em] text-fuchsia-300">
              Comisión comercial
            </p>

            <h3 className="mt-1 text-[16px] font-bold text-white">
              Pagar a {
                commission?.seller?.name ||
                'vendedor'
              }
            </h3>

            <p className="mt-1 text-[8px] text-slate-500">
              {
                commission?.name
              } · Comisión: {
                money(
                  commission?.commission_amount
                )
              }
            </p>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-white/[0.08] bg-white/[0.03] text-slate-500 hover:text-white disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <ReceiptMoney
              label="Base del proyecto"
              value={
                commission?.amount
              }
              tone="slate"
            />

            <div className="rounded-[13px] border border-fuchsia-400/15 bg-fuchsia-500/[0.05] p-4">
              <p className="text-[7px] font-bold uppercase tracking-[0.1em] text-slate-600">
                Porcentaje
              </p>

              <p className="mt-1.5 text-[17px] font-black text-fuchsia-300">
                {Number(
                  commission?.commission_percent ||
                    0
                )}%
              </p>
            </div>

            <ReceiptMoney
              label="A pagar"
              value={
                commission?.commission_amount
              }
              tone="emerald"
            />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field
              label="Fecha de pago"
              type="date"
              value={
                form.paid_at
              }
              onChange={(value) =>
                field(
                  'paid_at',
                  value
                )
              }
            />

            <Field
              label="Método"
              value={
                form.payment_method
              }
              placeholder="Transferencia, efectivo..."
              onChange={(value) =>
                field(
                  'payment_method',
                  value
                )
              }
            />

            <Field
              label="Referencia"
              value={
                form.payment_reference
              }
              placeholder="Número o código"
              onChange={(value) =>
                field(
                  'payment_reference',
                  value
                )
              }
            />

            <label className="block">
              <span className="mb-2 block text-[8px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Notas
              </span>

              <textarea
                value={
                  form.payment_notes
                }
                onChange={(event) =>
                  field(
                    'payment_notes',
                    event.target.value
                  )
                }
                rows={3}
                className="w-full resize-none rounded-[10px] border border-white/[0.08] bg-[#0d1726] px-3 py-3 text-[10px] text-slate-200 outline-none focus:border-fuchsia-400/30"
              />
            </label>
          </div>

          <div className="mt-5 rounded-[11px] border border-amber-400/15 bg-amber-500/[0.05] px-4 py-3">
            <p className="text-[8px] leading-4 text-amber-200/80">
              Esta acción liquida el 100% de la comisión comercial. El backend valida nuevamente que el proyecto esté finalizado antes de registrar el pago.
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-white/[0.07] bg-[#0d1726] px-5 py-4">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="h-9 rounded-[9px] border border-white/[0.08] bg-white/[0.03] px-4 text-[9px] font-semibold text-slate-400 disabled:opacity-40"
          >
            Cancelar
          </button>

          <button
            type="button"
            disabled={
              saving ||
              !hasRequiredData
            }
            onClick={onSave}
            className="h-9 rounded-[9px] bg-emerald-600 px-4 text-[9px] font-bold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving
              ? 'Registrando...'
              : `Pagar ${money(
                  commission?.commission_amount
                )}`}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}


/* =========================================================
   SALES RECEIPT
========================================================= */

function SalesCommissionReceiptModal({
  open,
  commission,
  onClose,
}) {
  const receiptRef =
    useRef(null);

  if (
    !open ||
    !commission
  ) {
    return null;
  }

  function printReceipt() {
    printSinglePageReceipt(
      receiptRef.current,
      `Comisión Ventas ${String(
        commission.id
      ).padStart(5, '0')} · TCC Work`
    );
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[10020] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md"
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
        className="tcc-single-page-receipt relative flex max-h-[92dvh] w-full max-w-[780px] flex-col overflow-hidden rounded-[20px] border border-white/[0.09] bg-[#0f1724] shadow-[0_35px_110px_rgba(0,0,0,.65)]"
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.07] bg-[#111c2b] px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[11px] border border-fuchsia-400/20 bg-[#091522] p-1.5">
              <img
                src={logoIcon}
                alt="Tech Code Craft"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-fuchsia-300">
                Tech Code Craft · TCC Sales
              </p>

              <h3 className="mt-0.5 truncate text-[18px] font-bold text-white">
                Comisión #{String(
                  commission.id
                ).padStart(5, '0')}
              </h3>

              <p className="mt-1 text-[8px] font-medium text-slate-500">
                El Arte de la Tecnología en Códigos
              </p>
            </div>
          </div>

          <button
            data-print-hide
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-white/[0.08] bg-white/[0.03] text-slate-500 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          data-print-scroll
          className="overflow-y-auto p-5 sm:p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <ReceiptField
              label="Vendedor"
              value={
                commission?.seller?.name ||
                '—'
              }
            />

            <ReceiptField
              label="Proyecto"
              value={
                commission?.name ||
                '—'
              }
            />

            <ReceiptField
              label="Cliente"
              value={
                commission?.client ||
                '—'
              }
            />

            <ReceiptField
              label="Fecha"
              value={
                formatDate(
                  commission?.paid_at ||
                    commission?.confirmed_at
                )
              }
            />

            <ReceiptField
              label="Sello"
              value={`#${commission?.cycle_position || '—'}`}
            />

            <ReceiptField
              label="Comisión"
              value={`${Number(
                commission?.commission_percent ||
                  0
              )}%`}
            />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <ReceiptMoney
              label="Base"
              value={
                commission?.amount
              }
              tone="slate"
            />

            <ReceiptMoney
              label="Comisión"
              value={
                commission?.commission_amount
              }
              tone="emerald"
            />

            <ReceiptMoney
              label="Pagado"
              value={
                commission?.paid_amount ||
                commission?.commission_amount
              }
              tone="emerald"
            />
          </div>

          <div className="mt-5 rounded-[12px] border border-white/[0.07] bg-[#0b1420] px-4 py-3">
            <p className="text-[9px] leading-5 text-slate-400">
              Este comprobante registra internamente la liquidación de una comisión comercial generada por captación de cliente/proyecto. No sustituye factura fiscal ni comprobante tributario.
            </p>
          </div>
        </div>

        <div
          data-print-hide
          className="flex shrink-0 items-center justify-end gap-2 border-t border-white/[0.07] bg-[#0d1726] px-5 py-4 sm:px-6"
        >
          <button
            type="button"
            onClick={printReceipt}
            className="inline-flex h-9 items-center gap-2 rounded-[9px] border border-white/[0.08] bg-white/[0.03] px-3 text-[9px] font-semibold text-slate-300 transition hover:border-fuchsia-400/20 hover:text-fuchsia-300"
          >
            <Printer className="h-3.5 w-3.5" />
            Imprimir
          </button>

          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-[9px] bg-fuchsia-600 px-4 text-[9px] font-semibold text-white transition hover:bg-fuchsia-500"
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
   MARKETING FUND
========================================================= */

function MarketingFundSection({
  fund,
  committed,
  available,
  tasks,
  totalTasks,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  currentPage,
  totalPages,
  savingId,
  onApprove,
  onPay,
  onPageChange,
}) {
  return (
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
          flex
          flex-col
          gap-4
          border-b
          border-white/[0.07]
          bg-[#121e2e]
          px-5
          py-5

          lg:flex-row
          lg:items-center
          lg:justify-between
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
            <div
              className="
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-[10px]
                border
                border-blue-400/20
                bg-blue-500/10
                text-blue-300
              "
            >
              <CircleDollarSign
                className="
                  h-4
                  w-4
                "
              />
            </div>

            <div>
              <h2
                className="
                  text-[14px]
                  font-bold
                  text-white
                "
              >
                Fondo de Marketing
              </h2>

              <p
                className="
                  mt-0.5
                  text-[9px]
                  text-slate-500
                "
              >
                Pote global financiado con el porcentaje de Marketing de los pagos recibidos.
              </p>
            </div>
          </div>
        </div>

        <div
          className="
            inline-flex
            w-fit
            items-center
            gap-2
            rounded-full
            border
            border-blue-400/15
            bg-blue-500/[0.06]
            px-3
            py-1.5
            text-[8px]
            font-semibold
            text-blue-300
          "
        >
          <span
            className="
              h-1.5
              w-1.5
              rounded-full
              bg-blue-400
              shadow-[0_0_10px_rgba(96,165,250,.55)]
            "
          />

          Fondo compartido · {Number(
            fund?.percentage || 5
          )}% por proyecto
        </div>
      </div>


      <div
        className="
          grid
          border-b
          border-white/[0.07]

          sm:grid-cols-2
          xl:grid-cols-4
        "
      >
        <MarketingMetric
          label="Acumulado"
          value={money(
            fund?.project_contributions ||
              fund?.credits
          )}
          helper="Aportes generados por pagos de clientes"
        />

        <MarketingMetric
          label="Saldo actual"
          value={money(
            fund?.balance
          )}
          helper={`Gastado: ${money(
            fund?.marketing_task_payments ||
              fund?.task_payments
          )}`}
        />

        <MarketingMetric
          label="Comprometido"
          value={money(
            committed
          )}
          helper="Trabajos aprobados pendientes de pago"
        />

        <MarketingMetric
          label="Disponible"
          value={money(
            available
          )}
          helper="Saldo libre para nuevos compromisos"
          strong
        />
      </div>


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
            lg:max-w-[440px]
          "
        >
          <Search
            className="
              pointer-events-none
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
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value
              )
            }
            placeholder="Buscar actividad, servicio o responsable..."
            className="
              h-10
              w-full
              rounded-[10px]
              border
              border-white/[0.08]
              bg-[#0b1420]
              pl-10
              pr-3
              text-[9px]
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
            flex
            flex-col
            gap-2

            sm:flex-row
            sm:items-center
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
              h-10
              rounded-[10px]
              border
              border-white/[0.08]
              bg-[#0b1420]
              px-3
              text-[9px]
              font-medium
              text-slate-300
              outline-none

              focus:border-blue-400/30
            "
          >
            <option value="all">
              Todos los estados
            </option>

            <option value="pending">
              Pendientes
            </option>

            <option value="approved">
              Aprobadas
            </option>

            <option value="paid">
              Pagadas
            </option>

            <option value="cancelled">
              Canceladas
            </option>
          </select>

          <div
            className="
              inline-flex
              h-10
              items-center
              rounded-[10px]
              border
              border-white/[0.07]
              bg-white/[0.03]
              px-3
              text-[8px]
              font-medium
              text-slate-500
            "
          >
            <strong
              className="
                mr-1
                text-slate-300
              "
            >
              {totalTasks}
            </strong>
            trabajo(s)
          </div>
        </div>
      </div>


      {totalTasks === 0 ? (
        <EmptyState
          text="No hay actividades de Marketing que coincidan con el filtro."
        />
      ) : (
        <>
          <div
            className="
              hidden
              overflow-x-auto
              xl:block
            "
          >
            <table
              className="
                w-full
                min-w-[1120px]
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
                  <TableHead className="w-[23%]">
                    Actividad
                  </TableHead>

                  <TableHead className="w-[14%]">
                    Servicio
                  </TableHead>

                  <TableHead className="w-[16%]">
                    Responsable
                  </TableHead>

                  <TableHead className="w-[14%]">
                    Progreso
                  </TableHead>

                  <TableHead className="w-[10%]">
                    Monto
                  </TableHead>

                  <TableHead className="w-[10%]">
                    Estado
                  </TableHead>

                  <TableHead className="w-[13%]">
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
                {tasks.map(
                  (task) => {
                    const detail =
                      getMarketingData(
                        task
                      );

                    const assignedUser =
                      getAssignedUser(
                        task
                      );

                    const canApprove =
                      detail
                        ?.payment_status ===
                        'pending' &&
                      task.status ===
                        'completed';

                    const canPay =
                      detail
                        ?.payment_status ===
                      'approved';

                    return (
                      <tr
                        key={task.id}
                        className="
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
                          <p
                            className="
                              truncate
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
                              text-[8px]
                              text-slate-500
                            "
                          >
                            Trabajo: {getMarketingTaskStatusLabel(
                              task.status
                            )}
                          </p>
                        </td>

                        <td
                          className="
                            px-4
                            py-4
                          "
                        >
                          <span
                            className="
                              inline-flex
                              max-w-full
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
                            <span
                              className="
                                truncate
                              "
                            >
                              {detail
                                ?.service_name ||
                                'Servicio'}
                            </span>
                          </span>
                        </td>

                        <td
                          className="
                            px-4
                            py-4
                            text-[9px]
                            text-slate-300
                          "
                        >
                          {assignedUser
                            ?.name ||
                            'Sin responsable'}
                        </td>

                        <td
                          className="
                            px-4
                            py-4
                            text-[9px]
                            text-slate-400
                          "
                        >
                          {getMarketingTaskStatusLabel(
                            task.status
                          )} · {Number(
                            task.progress || 0
                          )}%
                        </td>

                        <td
                          className="
                            px-4
                            py-4
                            text-[10px]
                            font-bold
                            text-slate-100
                          "
                        >
                          {money(
                            detail
                              ?.agreed_amount
                          )}
                        </td>

                        <td
                          className="
                            px-4
                            py-4
                          "
                        >
                          <MarketingStatusBadge
                            status={
                              detail
                                ?.payment_status
                            }
                          />
                        </td>

                        <td
                          className="
                            px-4
                            py-4
                          "
                        >
                          <div
                            className="
                              flex
                              items-center
                              gap-1.5
                            "
                          >
                            {canApprove && (
                              <button
                                type="button"
                                disabled={
                                  savingId ===
                                  task.id
                                }
                                onClick={() =>
                                  onApprove(
                                    task
                                  )
                                }
                                className="
                                  h-8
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
                                  disabled:cursor-not-allowed
                                  disabled:opacity-40
                                "
                              >
                                {savingId ===
                                task.id
                                  ? 'Procesando...'
                                  : 'Aprobar'}
                              </button>
                            )}

                            {canPay && (
                              <button
                                type="button"
                                disabled={
                                  savingId ===
                                  task.id
                                }
                                onClick={() =>
                                  onPay(
                                    task
                                  )
                                }
                                className="
                                  h-8
                                  rounded-[8px]
                                  bg-emerald-600
                                  px-3
                                  text-[8px]
                                  font-semibold
                                  text-white
                                  transition
                                  hover:bg-emerald-500
                                  disabled:cursor-not-allowed
                                  disabled:opacity-40
                                "
                              >
                                Pagar
                              </button>
                            )}
                            {!canApprove &&
                              !canPay && (
                                <span
                                  className="
                                    inline-flex
                                    h-8
                                    items-center
                                    rounded-[8px]
                                    border
                                    border-white/[0.07]
                                    bg-white/[0.025]
                                    px-3
                                    text-[8px]
                                    font-semibold
                                    text-slate-500
                                  "
                                >
                                  Sin acciones
                                </span>
                              )}
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>


          <div
            className="
              divide-y
              divide-white/[0.07]
              xl:hidden
            "
          >
            {tasks.map(
              (task) => {
                const detail =
                  getMarketingData(
                    task
                  );

                const assignedUser =
                  getAssignedUser(
                    task
                  );

                const canApprove =
                  detail
                    ?.payment_status ===
                    'pending' &&
                  task.status ===
                    'completed';

                const canPay =
                  detail
                    ?.payment_status ===
                  'approved';

                return (
                  <article
                    key={task.id}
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
                          {detail
                            ?.service_name ||
                            'Marketing'} · {getMarketingTaskStatusLabel(
                            task.status
                          )}
                        </p>
                      </div>

                      <MarketingStatusBadge
                        status={
                          detail
                            ?.payment_status
                        }
                      />
                    </div>

                    <div
                      className="
                        mt-4
                        grid
                        grid-cols-2
                        gap-2
                      "
                    >
                      <MiniMoney
                        label="Monto"
                        value={
                          detail
                            ?.agreed_amount
                        }
                      />

                      <div
                        className="
                          rounded-[10px]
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
                            font-semibold
                            uppercase
                            tracking-[0.12em]
                            text-slate-600
                          "
                        >
                          Responsable
                        </p>

                        <p
                          className="
                            mt-1
                            truncate
                            text-[9px]
                            font-semibold
                            text-slate-300
                          "
                        >
                          {assignedUser
                            ?.name ||
                            'Sin responsable'}
                        </p>
                      </div>
                    </div>

                    <div
                      className="
                        mt-3
                        flex
                        gap-2
                      "
                    >
                      {canApprove && (
                        <button
                          type="button"
                          disabled={
                            savingId ===
                            task.id
                          }
                          onClick={() =>
                            onApprove(task)
                          }
                          className="
                            h-9
                            flex-1
                            rounded-[9px]
                            bg-blue-600
                            text-[9px]
                            font-semibold
                            text-white
                            disabled:opacity-40
                          "
                        >
                          Aprobar para pago
                        </button>
                      )}

                      {canPay && (
                        <button
                          type="button"
                          disabled={
                            savingId ===
                            task.id
                          }
                          onClick={() =>
                            onPay(task)
                          }
                          className="
                            h-9
                            flex-1
                            rounded-[9px]
                            bg-emerald-600
                            text-[9px]
                            font-semibold
                            text-white
                            disabled:opacity-40
                          "
                        >
                          Pagar
                        </button>
                      )}
                      {!canApprove &&
                        !canPay && (
                          <div
                            className="
                              flex
                              h-9
                              flex-1
                              items-center
                              justify-center
                              rounded-[9px]
                              border
                              border-white/[0.08]
                              bg-white/[0.03]
                              text-[9px]
                              font-semibold
                              text-slate-500
                            "
                          >
                            Sin acciones pendientes
                          </div>
                        )}
                    </div>
                  </article>
                );
              }
            )}
          </div>


          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalTasks}
            perPage={
              MARKETING_TASKS_PER_PAGE
            }
            onPageChange={
              onPageChange
            }
          />
        </>
      )}
    </section>
  );
}


function MarketingMetric({
  label,
  value,
  helper,
  strong = false,
}) {
  return (
    <div
      className={`
        min-w-0
        border-white/[0.07]
        px-5
        py-4

        [&:not(:last-child)]:border-b
        sm:[&:not(:last-child)]:border-b-0
        sm:[&:not(:last-child)]:border-r

        ${
          strong
            ? 'bg-blue-500/[0.035]'
            : ''
        }
      `}
    >
      <p
        className="
          text-[8px]
          font-semibold
          uppercase
          tracking-[0.15em]
          text-slate-600
        "
      >
        {label}
      </p>

      <p
        className={`
          mt-1.5
          text-[19px]
          font-bold

          ${
            strong
              ? 'text-blue-300'
              : 'text-white'
          }
        `}
      >
        {value}
      </p>

      <p
        className="
          mt-1
          truncate
          text-[8px]
          text-slate-600
        "
      >
        {helper}
      </p>
    </div>
  );
}


function MarketingStatusBadge({
  status,
}) {
  const styles = {
    pending:
      'border-amber-400/20 bg-amber-500/10 text-amber-300',

    approved:
      'border-blue-400/20 bg-blue-500/10 text-blue-300',

    paid:
      'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',

    cancelled:
      'border-red-400/20 bg-red-500/10 text-red-300',
  };

  return (
    <span
      className={`
        inline-flex
        whitespace-nowrap
        rounded-full
        border
        px-2.5
        py-1
        text-[7px]
        font-semibold

        ${
          styles[status] ||
          'border-white/[0.08] bg-white/[0.03] text-slate-400'
        }
      `}
    >
      {getMarketingPaymentStatusLabel(
        status
      )}
    </span>
  );
}


function MarketingPaymentModal({
  open,
  task,
  notes,
  setNotes,
  saving,
  onClose,
  onSave,
}) {
  if (
    !open ||
    !task
  ) {
    return null;
  }

  const detail =
    getMarketingData(
      task
    );

  const user =
    getAssignedUser(
      task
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
        bg-slate-950/80
        p-4
        backdrop-blur-sm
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
          w-full
          max-w-[760px]
          overflow-hidden
          rounded-[18px]
          border
          border-white/[0.09]
          bg-[#111b2a]
          shadow-[0_30px_90px_rgba(0,0,0,.55)]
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
            bg-[#121e2e]
            px-5
            py-4
          "
        >
          <div>
            <p
              className="
                text-[8px]
                font-semibold
                uppercase
                tracking-[0.16em]
                text-emerald-300
              "
            >
              Fondo de Marketing
            </p>

            <h3
              className="
                mt-1
                text-[15px]
                font-bold
                text-white
              "
            >
              Registrar pago de actividad
            </h3>

            <p
              className="
                mt-1
                text-[9px]
                text-slate-500
              "
            >
              Este pago descontará dinero del saldo real del fondo.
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
              bg-white/[0.03]
              text-slate-500
              transition
              hover:text-white
              disabled:opacity-40
            "
          >
            <X
              className="
                h-4
                w-4
              "
            />
          </button>
        </div>


        <div
          className="
            grid
            gap-5
            p-5

            md:grid-cols-[1fr_280px]
          "
        >
          <div>
            <div
              className="
                rounded-[13px]
                border
                border-white/[0.07]
                bg-[#0d1726]
                p-4
              "
            >
              <p
                className="
                  text-[8px]
                  font-semibold
                  uppercase
                  tracking-[0.14em]
                  text-slate-600
                "
              >
                Actividad
              </p>

              <p
                className="
                  mt-2
                  text-[12px]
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
                  leading-5
                  text-slate-500
                "
              >
                {detail
                  ?.service_name ||
                  'Servicio de Marketing'} · {task.project
                  ?.name ||
                  'Proyecto'}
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
                  text-[8px]
                  font-semibold
                  uppercase
                  tracking-[0.12em]
                  text-slate-500
                "
              >
                Nota del pago
              </span>

              <textarea
                value={notes}
                onChange={(event) =>
                  setNotes(
                    event.target.value
                  )
                }
                rows={5}
                placeholder="Referencia interna, detalle del pago o comentario..."
                className="
                  mt-2
                  w-full
                  resize-none
                  rounded-[11px]
                  border
                  border-white/[0.08]
                  bg-[#0b1420]
                  px-3
                  py-3
                  text-[10px]
                  leading-5
                  text-slate-200
                  outline-none
                  placeholder:text-slate-600

                  focus:border-blue-400/30
                  focus:ring-4
                  focus:ring-blue-500/10
                "
              />
            </label>
          </div>


          <div
            className="
              rounded-[13px]
              border
              border-emerald-400/15
              bg-emerald-500/[0.05]
              p-4
            "
          >
            <p
              className="
                text-[8px]
                font-semibold
                uppercase
                tracking-[0.14em]
                text-emerald-300
              "
            >
              Resumen del pago
            </p>

            <p
              className="
                mt-3
                text-[26px]
                font-black
                tracking-[-0.04em]
                text-white
              "
            >
              {money(
                detail?.pending_amount
              )}
            </p>

            <div
              className="
                mt-4
                space-y-3
                border-t
                border-white/[0.07]
                pt-4
              "
            >
              <ModalInfoRow
                label="Responsable"
                value={
                  user?.name ||
                  'Sin responsable'
                }
              />

              <ModalInfoRow
                label="Monto acordado"
                value={money(
                  detail?.agreed_amount
                )}
              />

              <ModalInfoRow
                label="Estado"
                value="Aprobada"
              />
            </div>
          </div>
        </div>


        <div
          className="
            flex
            items-center
            justify-end
            gap-2
            border-t
            border-white/[0.07]
            bg-[#0d1726]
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
              text-slate-400
              transition
              hover:text-white
              disabled:opacity-40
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
              justify-center
              gap-2
              rounded-[9px]
              bg-emerald-600
              px-5
              text-[9px]
              font-semibold
              text-white
              transition
              hover:bg-emerald-500
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            {saving ? (
              <LoaderCircle
                className="
                  h-4
                  w-4
                  animate-spin
                "
              />
            ) : (
              <CreditCard
                className="
                  h-4
                  w-4
                "
              />
            )}

            {saving
              ? 'Registrando...'
              : 'Confirmar pago'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}


function ModalInfoRow({
  label,
  value,
}) {
  return (
    <div>
      <p
        className="
          text-[7px]
          font-semibold
          uppercase
          tracking-[0.12em]
          text-slate-600
        "
      >
        {label}
      </p>

      <p
        className="
          mt-1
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


/* =========================================================
   PROGRAMMER FINANCE
========================================================= */

function ProgrammerFinance({
  summary,
  settlements,
  projects,
  navigate,
  error,
}) {
  const [page, setPage] =
    useState(1);

  const [showSettlementDetailModal, setShowSettlementDetailModal] =
    useState(false);

  const [selectedSettlementDetail, setSelectedSettlementDetail] =
    useState(null);

  function openSettlementDetail(settlement) {
    setSelectedSettlementDetail(
      settlement
    );

    setShowSettlementDetailModal(
      true
    );
  }

  const totalPages =
    Math.max(
      1,
      Math.ceil(
        settlements.length /
          SETTLEMENTS_PER_PAGE
      )
    );

  const paginated =
    useMemo(() => {
      const start =
        (
          page - 1
        ) *
        SETTLEMENTS_PER_PAGE;

      return settlements.slice(
        start,
        start +
          SETTLEMENTS_PER_PAGE
      );
    }, [
      settlements,
      page,
    ]);


  return (
    <div
      className="
        mx-auto
        w-full
        max-w-[1500px]
        text-slate-100
      "
    >
      <h1
        className="
          text-[30px]
          font-bold
          tracking-[-0.045em]
          text-white

          sm:text-[33px]
        "
      >
        Mis pagos
      </h1>

      <p
        className="
          mt-1.5
          max-w-2xl
          text-[12px]
          leading-5
          text-slate-400
        "
      >
        Consulta tus liquidaciones, pagos recibidos y saldos pendientes.
      </p>


      {error && (
        <Message type="error">
          {error}
        </Message>
      )}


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
          <SummaryItem
            icon={ReceiptText}
            label="Liquidaciones"
            value={
              settlements.length
            }
            accent="blue"
          />

          <SummaryItem
            icon={
              CircleDollarSign
            }
            label="Monto asignado"
            value={money(
              summary.gross_total
            )}
            accent="violet"
          />

          <SummaryItem
            icon={
              CheckCircle2
            }
            label="Pagado"
            value={money(
              summary.paid_total
            )}
            accent="emerald"
          />

          <SummaryItem
            icon={WalletCards}
            label="Pendiente"
            value={money(
              summary.pending_total
            )}
            accent="amber"
          />
        </div>
      </section>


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
        <SectionHeader
          title="Mis liquidaciones"
          subtitle="Detalle de montos asignados, pagados y pendientes."
        />

        {settlements.length === 0 ? (
          <EmptyState
            text="Todavía no tienes liquidaciones generadas."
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

                    <TableHead className="w-[17%]">
                      Función
                    </TableHead>

                    <TableHead className="w-[21%]">
                      Bloque
                    </TableHead>

                    <TableHead className="w-[14%]">
                      Asignado
                    </TableHead>

                    <TableHead className="w-[17%]">
                      Pagado
                    </TableHead>

                    <TableHead className="w-[14%]">
                      Pendiente
                    </TableHead>

                    <TableHead className="w-[10%]">
                      Detalle
                    </TableHead>
                  </tr>
                </thead>

                <tbody
                  className="
                    divide-y
                    divide-white/[0.06]
                  "
                >
                  {paginated.map(
                    (settlement) => (
                      <tr
                        key={
                          settlement.id
                        }
                        className="
                          bg-[#111b2a]
                          hover:bg-[#152338]
                        "
                      >
                        <td
                          className="
                            px-4
                            py-4
                            text-[10px]
                            font-semibold
                            text-slate-100
                          "
                        >
                          {settlement.project?.name ||
                            'Proyecto'}
                        </td>

                        <td
                          className="
                            px-4
                            py-4
                            text-[9px]
                            text-blue-300
                          "
                        >
                          {getFunctionLabel(
                            settlement.role_key
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <p className="max-w-[220px] truncate text-[9px] font-semibold text-slate-300">
                            {getSettlementBlockTitle(
                              settlement
                            )}
                          </p>
                        </td>

                        <td
                          className="
                            px-4
                            py-4
                            text-[9px]
                            text-slate-300
                          "
                        >
                          {money(
                            settlement.gross_amount
                          )}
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
                          {money(
                            settlement.paid_amount
                          )}
                        </td>

                        <td
                          className="
                            px-4
                            py-4
                            text-[9px]
                            font-semibold
                            text-amber-300
                          "
                        >
                          {money(
                            settlement.pending_amount
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <button
                            type="button"
                            onClick={() =>
                              openSettlementDetail(
                                settlement
                              )
                            }
                            title="Ver comprobante de liquidación"
                            className="
                              inline-flex
                              h-8
                              items-center
                              gap-1.5
                              rounded-[8px]
                              border
                              border-blue-400/20
                              bg-blue-500/10
                              px-2.5
                              text-[8px]
                              font-semibold
                              text-blue-300
                              transition
                              hover:bg-blue-500/20
                              hover:text-white
                            "
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Ver
                          </button>
                        </td>
                      </tr>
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
              {paginated.map(
                (settlement) => (
                  <article
                    key={
                      settlement.id
                    }
                    className="
                      bg-[#111b2a]
                      p-4
                    "
                  >
                    <p
                      className="
                        text-[11px]
                        font-semibold
                        text-white
                      "
                    >
                      {settlement.project?.name ||
                        'Proyecto'}
                    </p>

                    <p
                      className="
                        mt-1
                        text-[9px]
                        text-blue-300
                      "
                    >
                      {getFunctionLabel(
                        settlement.role_key
                      )}
                    </p>

                    <div className="mt-2 rounded-[8px] border border-white/[0.07] bg-white/[0.025] px-3 py-2">
                      <p className="text-[7px] font-bold uppercase tracking-[0.09em] text-slate-600">
                        Bloque de trabajo
                      </p>

                      <p className="mt-1 text-[9px] font-semibold text-slate-300">
                        {getSettlementBlockTitle(
                          settlement
                        )}
                      </p>
                    </div>

                    <div
                      className="
                        mt-4
                        grid
                        grid-cols-3
                        gap-2
                      "
                    >
                      <MiniMoney
                        label="Asignado"
                        value={
                          settlement.gross_amount
                        }
                      />

                      <MiniMoney
                        label="Pagado"
                        value={
                          settlement.paid_amount
                        }
                      />

                      <MiniMoney
                        label="Pendiente"
                        value={
                          settlement.pending_amount
                        }
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openSettlementDetail(
                          settlement
                        )
                      }
                      className="
                        mt-3
                        inline-flex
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
                      <Eye className="h-3.5 w-3.5" />
                      Ver comprobante
                    </button>
                  </article>
                )
              )}
            </div>


            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={
                settlements.length
              }
              perPage={
                SETTLEMENTS_PER_PAGE
              }
              onPageChange={
                setPage
              }
            />
          </>
        )}
      </section>


      <SettlementDetailModal
        open={
          showSettlementDetailModal
        }
        settlement={
          selectedSettlementDetail
        }
        onClose={() => {
          setShowSettlementDetailModal(
            false
          );

          setSelectedSettlementDetail(
            null
          );
        }}
      />


      {projects.length > 0 && (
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
          <SectionHeader
            title="Mis proyectos"
            subtitle="Accede directamente a los proyectos donde participas."
          />

          <div
            className="
              flex
              flex-wrap
              gap-2
              p-5
            "
          >
            {projects.map(
              (project) => (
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
                    text-slate-400

                    transition

                    hover:border-blue-400/20
                    hover:bg-blue-500/10
                    hover:text-blue-300
                  "
                >
                  {project.name}

                  <ArrowRight
                    className="
                      h-3.5
                      w-3.5
                      transition-transform
                      group-hover:translate-x-0.5
                    "
                  />
                </button>
              )
            )}
          </div>
        </section>
      )}
    </div>
  );
}


/* =========================================================
   PROJECT ROW
========================================================= */

function ProjectFinanceRow({
  project,
  selected,
  onSelect,
  navigate,
}) {
  return (
    <tr
      className={`
        group
        transition-colors

        ${
          selected
            ? 'bg-blue-500/[0.07]'
            : 'bg-[#111b2a] hover:bg-[#152338]'
        }
      `}
    >
      <td className="px-4 py-4">
        <div
          className="
            flex
            items-center
            gap-3
          "
        >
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
                selected
                  ? `
                      border-blue-400/30
                      bg-blue-500/15
                      text-blue-300
                    `
                  : `
                      border-white/[0.08]
                      bg-white/[0.03]
                      text-slate-500
                    `
              }
            `}
          >
            <Landmark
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
                text-[10px]
                font-semibold
                text-slate-100
              "
            >
              {project.name}
            </p>

            <span
              className={`
                mt-1
                inline-flex
                rounded-full
                border
                px-2
                py-0.5
                text-[7px]
                font-semibold

                ${
                  project.team_payments_enabled
                    ? `
                        border-emerald-400/20
                        bg-emerald-500/10
                        text-emerald-300
                      `
                    : `
                        border-amber-400/20
                        bg-amber-500/10
                        text-amber-300
                      `
                }
              `}
            >
              {project.team_payments_enabled
                ? 'Pagos habilitados'
                : 'Pagos bloqueados'}
            </span>
          </div>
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
        {project.client_name ||
          'Sin cliente'}
      </td>

      <MoneyCell
        value={
          project.budget
        }
      />

      <MoneyCell
        value={
          project.client_paid_total
        }
        tone="emerald"
      />

      <MoneyCell
        value={
          project.client_pending
        }
        tone="amber"
      />

      <MoneyCell
        value={
          project.team_pending_total
        }
        tone="violet"
      />

      <td
        className="
          px-4
          py-4
        "
      >
        <div
          className="
            flex
            items-center
            gap-1.5
          "
        >
          <button
            type="button"
            onClick={onSelect}
            className={`
              h-8
              whitespace-nowrap
              rounded-[8px]
              border
              px-3
              text-[8px]
              font-semibold

              transition

              ${
                selected
                  ? `
                      border-blue-500
                      bg-blue-600
                      text-white
                    `
                  : `
                      border-blue-400/20
                      bg-blue-500/10
                      text-blue-300

                      hover:bg-blue-500/20
                    `
              }
            `}
          >
            Gestionar finanzas
          </button>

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
              border-white/[0.08]
              bg-white/[0.03]
              text-slate-500

              transition

              hover:border-blue-400/20
              hover:bg-blue-500/10
              hover:text-blue-300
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
        </div>
      </td>
    </tr>
  );
}


/* =========================================================
   PROJECT MOBILE
========================================================= */

function ProjectFinanceMobile({
  project,
  selected,
  onSelect,
  navigate,
}) {
  return (
    <article
      className={`
        p-4

        ${
          selected
            ? 'bg-blue-500/[0.07]'
            : 'bg-[#111b2a]'
        }
      `}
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
            rounded-full
            border
            px-2
            py-1
            text-[7px]
            font-semibold

            ${
              project.team_payments_enabled
                ? `
                    border-emerald-400/20
                    bg-emerald-500/10
                    text-emerald-300
                  `
                : `
                    border-amber-400/20
                    bg-amber-500/10
                    text-amber-300
                  `
            }
          `}
        >
          {project.team_payments_enabled
            ? 'Pagos habilitados'
            : 'Pagos bloqueados'}
        </span>
      </div>


      <div
        className="
          mt-4
          grid
          grid-cols-2
          gap-2
        "
      >
        <MiniMoney
          label="Presupuesto"
          value={project.budget}
        />

        <MiniMoney
          label="Cobrado"
          value={
            project.client_paid_total
          }
        />

        <MiniMoney
          label="Por cobrar"
          value={
            project.client_pending
          }
        />

        <MiniMoney
          label="Equipo pendiente"
          value={
            project.team_pending_total
          }
        />
      </div>


      <div
        className="
          mt-4
          flex
          gap-2
        "
      >
        <button
          type="button"
          onClick={onSelect}
          className="
            h-9
            flex-1
            rounded-[9px]
            bg-blue-600
            text-[9px]
            font-semibold
            text-white
          "
        >
          Gestionar finanzas
        </button>

        <button
          type="button"
          onClick={() =>
            navigate(
              `/tccwork/proyectos/${project.id}`
            )
          }
          className="
            flex
            h-9
            w-10
            items-center
            justify-center
            rounded-[9px]
            border
            border-white/[0.08]
            bg-white/[0.03]
            text-slate-500
          "
        >
          <Eye
            className="
              h-4
              w-4
            "
          />
        </button>
      </div>
    </article>
  );
}


/* =========================================================
   PAYMENT GATE
========================================================= */

function PaymentGate({
  detail,
}) {
  const enabled =
    detail.team_payments_enabled;

  return (
    <div
      className={`
        rounded-[12px]
        border
        p-4

        ${
          enabled
            ? `
                border-emerald-400/20
                bg-emerald-500/[0.06]
              `
            : `
                border-amber-400/20
                bg-amber-500/[0.06]
              `
        }
      `}
    >
      <div
        className="
          flex
          items-start
          gap-3
        "
      >
        {enabled ? (
          <CheckCircle2
            className="
              mt-0.5
              h-4
              w-4
              shrink-0
              text-emerald-300
            "
          />
        ) : (
          <AlertTriangle
            className="
              mt-0.5
              h-4
              w-4
              shrink-0
              text-amber-300
            "
          />
        )}

        <div>
          <p
            className="
              text-[10px]
              font-semibold
              text-slate-100
            "
          >
            {enabled
              ? 'Pagos al equipo habilitados'
              : 'Pagos al equipo todavía bloqueados'}
          </p>

          <p
            className="
              mt-1
              text-[9px]
              leading-5
              text-slate-500
            "
          >
            Se requiere cliente confirmado,
            proyecto asegurado y al menos{' '}
            {Number(
              detail.payment_gate_percentage ||
                50
            )}
            % cobrado.
          </p>
        </div>
      </div>
    </div>
  );
}


/* =========================================================
   CLIENT PAYMENTS
========================================================= */

function ClientPayments({
  payments,
}) {
  return (
    <div
      className="
        overflow-hidden
        rounded-[14px]
        border
        border-white/[0.07]
        bg-[#0d1726]
      "
    >
      <div
        className="
          border-b
          border-white/[0.07]
          px-4
          py-3
        "
      >
        <h3
          className="
            text-[11px]
            font-semibold
            text-white
          "
        >
          Pagos del cliente
        </h3>
      </div>

      {payments.length === 0 ? (
        <p
          className="
            px-4
            py-8
            text-center
            text-[9px]
            text-slate-500
          "
        >
          No hay pagos registrados.
        </p>
      ) : (
        <div
          className="
            divide-y
            divide-white/[0.06]
          "
        >
          {payments.map(
            (payment) => (
              <div
                key={payment.id}
                className="
                  flex
                  items-center
                  justify-between
                  gap-4
                  px-4
                  py-3
                "
              >
                <div>
                  <p
                    className="
                      text-[10px]
                      font-semibold
                      text-slate-100
                    "
                  >
                    {money(
                      payment.amount
                    )}
                  </p>

                  <p
                    className="
                      mt-1
                      text-[8px]
                      text-slate-500
                    "
                  >
                    {formatDate(
                      payment.paid_at
                    )}
                  </p>
                </div>

                <span
                  className="
                    text-[8px]
                    font-semibold
                    text-blue-300
                  "
                >
                  {payment.method ||
                    'Método no indicado'}
                </span>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}


/* =========================================================
   DISTRIBUTIONS
========================================================= */

function Distributions({
  distributions,
  budget,
}) {
  return (
    <div
      className="
        overflow-hidden
        rounded-[14px]
        border
        border-white/[0.07]
        bg-[#0d1726]
      "
    >
      <div
        className="
          border-b
          border-white/[0.07]
          px-4
          py-3
        "
      >
        <h3
          className="
            text-[11px]
            font-semibold
            text-white
          "
        >
          Distribución
        </h3>
      </div>

      <div
        className="
          divide-y
          divide-white/[0.06]
        "
      >
        {distributions.map(
          (distribution) => {
            const amount =
              (
                Number(
                  budget || 0
                ) *
                Number(
                  distribution.percentage ||
                    0
                )
              ) / 100;

            return (
              <div
                key={
                  distribution.id
                }
                className="
                  flex
                  items-center
                  justify-between
                  gap-4
                  px-4
                  py-3
                "
              >
                <div>
                  <p
                    className="
                      text-[9px]
                      font-semibold
                      text-slate-200
                    "
                  >
                    {distribution.label ||
                      getFunctionLabel(
                        distribution.role_key
                      )}
                  </p>

                  <p
                    className="
                      mt-1
                      text-[8px]
                      text-slate-500
                    "
                  >
                    {Number(
                      distribution.percentage ||
                        0
                    )}
                    %
                  </p>
                </div>

                <span
                  className="
                    text-[9px]
                    font-semibold
                    text-blue-300
                  "
                >
                  {money(amount)}
                </span>
              </div>
            );
          }
        )}
      </div>
    </div>
  );
}


/* =========================================================
   SETTLEMENTS
========================================================= */

function Settlements({
  settlements,
  enabled,
  onPay,
  onView,
}) {
  return (
    <div>
      <div
        className="
          mb-3
        "
      >
        <h3
          className="
            text-[11px]
            font-semibold
            text-white
          "
        >
          Liquidaciones del equipo
        </h3>

        <p
          className="
            mt-1
            text-[8px]
            text-slate-500
          "
        >
          Control de montos asignados y pagos realizados por integrante.
        </p>
      </div>


      {settlements.length === 0 ? (
        <div
          className="
            rounded-[12px]
            border
            border-dashed
            border-white/[0.08]
            bg-[#0d1726]
            p-6
            text-center
            text-[9px]
            text-slate-500
          "
        >
          Todavía no se han generado liquidaciones.
        </div>
      ) : (
        <div
          className="
            overflow-x-auto
            rounded-[14px]
            border
            border-white/[0.07]
          "
        >
          <table
            className="
              w-full
              min-w-[850px]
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
                  Función
                </TableHead>

                <TableHead>
                  Bloque
                </TableHead>

                <TableHead>
                  %
                </TableHead>

                <TableHead>
                  Asignado
                </TableHead>

                <TableHead>
                  Pagado
                </TableHead>

                <TableHead>
                  Pendiente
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
              {settlements.map(
                (settlement) => (
                  <tr
                    key={
                      settlement.id
                    }
                    className="
                      bg-[#111b2a]
                      hover:bg-[#152338]
                    "
                  >
                    <td
                      className="
                        px-4
                        py-4
                        text-[9px]
                        font-semibold
                        text-white
                      "
                    >
                      {settlement.user?.name ||
                        'Sin integrante'}
                    </td>

                    <td
                      className="
                        px-4
                        py-4
                        text-[9px]
                        text-slate-300
                      "
                    >
                      {getFunctionLabel(
                        settlement.role_key
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <div className="min-w-0">
                        <p className="max-w-[220px] truncate text-[9px] font-semibold text-slate-200">
                          {getSettlementBlockTitle(
                            settlement
                          )}
                        </p>

                        {getSettlementBlockDescription(
                          settlement
                        ) && (
                          <p className="mt-1 max-w-[220px] truncate text-[7px] text-slate-600">
                            {getSettlementBlockDescription(
                              settlement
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
                        text-slate-400
                      "
                    >
                      {Number(
                        settlement.percentage ||
                          0
                      )}
                      %
                    </td>

                    <td
                      className="
                        px-4
                        py-4
                        text-[9px]
                        text-slate-300
                      "
                    >
                      {money(
                        settlement.gross_amount
                      )}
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
                      {money(
                        settlement.paid_amount
                      )}
                    </td>

                    <td
                      className="
                        px-4
                        py-4
                        text-[9px]
                        font-semibold
                        text-amber-300
                      "
                    >
                      {money(
                        settlement.pending_amount
                      )}
                    </td>

                    <td
                      className="
                        px-4
                        py-4
                      "
                    >
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onView(
                              settlement
                            )
                          }
                          title="Ver comprobante e historial"
                          className="
                            inline-flex
                            h-8
                            items-center
                            gap-1.5
                            rounded-[8px]
                            border
                            border-white/[0.08]
                            bg-white/[0.03]
                            px-2.5
                            text-[8px]
                            font-semibold
                            text-slate-300
                            transition
                            hover:border-blue-400/20
                            hover:bg-blue-500/10
                            hover:text-blue-300
                          "
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Ver
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onPay(
                              settlement
                            )
                          }
                          disabled={
                            !enabled ||
                            Number(
                              settlement.pending_amount ||
                                0
                            ) <= 0
                          }
                          className="
                            h-8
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

                            disabled:cursor-not-allowed
                            disabled:opacity-35
                          "
                        >
                          Registrar pago
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}



/* =========================================================
   SETTLEMENT DETAIL / INTERNAL RECEIPT
========================================================= */

function getSettlementStatusLabel(status) {
  const labels = {
    eligible: 'Pendiente de pago',
    partial: 'Pago parcial',
    paid: 'Pagada',
  };

  return labels[status] || status || 'Sin estado';
}


function SettlementDetailModal({
  open,
  settlement,
  onClose,
}) {
  const receiptRef =
    useRef(null);

  if (!open || !settlement) {
    return null;
  }

  const payments =
    settlement.payments || [];

  const totalPaid =
    Number(
      settlement.paid_amount || 0
    );

  const pending =
    Number(
      settlement.pending_amount || 0
    );

  const gross =
    Number(
      settlement.gross_amount || 0
    );

  const paid =
    pending <= 0 &&
    gross > 0;

  const assignment =
    getSettlementAssignment(
      settlement
    );

  const blockTitle =
    getSettlementBlockTitle(
      settlement
    );

  const blockDescription =
    getSettlementBlockDescription(
      settlement
    );

  function printReceipt() {
    printSinglePageReceipt(
      receiptRef.current,
      `Liquidación ${String(
        settlement.id
      ).padStart(5, '0')} · TCC Work`
    );
  }

  return createPortal(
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
          max-w-[780px]
          flex-col
          overflow-hidden
          rounded-[20px]
          border
          border-white/[0.09]
          bg-[#0f1724]
          shadow-[0_35px_110px_rgba(0,0,0,.65)]
        "
      >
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
                border-blue-400/20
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
                  drop-shadow-[0_0_8px_rgba(56,189,248,.22)]
                "
              />
            </div>

            <div className="min-w-0">
              <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-blue-400">
                Tech Code Craft · TCC Work
              </p>

              <h3 className="mt-0.5 truncate text-[18px] font-bold text-white">
                Liquidación #{String(settlement.id).padStart(5, '0')}
              </h3>

              <p className="mt-1 text-[8px] font-medium text-slate-500">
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
          <div
            className="
              rounded-[16px]
              border
              border-white/[0.07]
              bg-[#0b1420]
              p-5
            "
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                  Integrante
                </p>

                <p className="mt-1.5 text-[14px] font-bold text-white">
                  {settlement.user?.name || 'Sin integrante'}
                </p>

                {settlement.user?.email && (
                  <p className="mt-1 text-[9px] text-slate-500">
                    {settlement.user.email}
                  </p>
                )}
              </div>

              <span
                className={`
                  inline-flex
                  w-fit
                  rounded-full
                  border
                  px-3
                  py-1.5
                  text-[8px]
                  font-bold

                  ${
                    paid
                      ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300'
                      : totalPaid > 0
                        ? 'border-amber-400/20 bg-amber-500/10 text-amber-300'
                        : 'border-blue-400/20 bg-blue-500/10 text-blue-300'
                  }
                `}
              >
                {getSettlementStatusLabel(
                  settlement.status
                )}
              </span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <ReceiptField
                label="Proyecto"
                value={
                  settlement.project?.name ||
                  'Proyecto'
                }
              />

              <ReceiptField
                label="Función"
                value={
                  getFunctionLabel(
                    settlement.role_key
                  )
                }
              />

              <ReceiptField
                label="Bloque de trabajo"
                value={blockTitle}
              />

              <ReceiptField
                label="Tipo de pago"
                value={
                  assignment?.payment_type ===
                  'percentage'
                    ? `Porcentaje · ${Number(
                        assignment?.percentage || 0
                      )}%`
                    : assignment
                      ? 'Monto fijo'
                      : Number(
                          settlement.percentage || 0
                        ) > 0
                        ? `Porcentaje · ${Number(
                            settlement.percentage || 0
                          )}%`
                        : 'Asignación general'
                }
              />

              <ReceiptField
                label="Fecha de liquidación"
                value={
                  formatDate(
                    settlement.eligible_at ||
                    settlement.created_at
                  )
                }
              />
            </div>
          </div>


          {assignment && (
            <div className="mt-4 rounded-[13px] border border-blue-400/15 bg-blue-500/[0.05] px-4 py-3">
              <p className="text-[7px] font-bold uppercase tracking-[0.1em] text-blue-300">
                Alcance del bloque
              </p>

              <p className="mt-1.5 text-[9px] leading-5 text-slate-400">
                {blockDescription ||
                  'Sin descripción específica registrada para este bloque.'}
              </p>
            </div>
          )}


          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <ReceiptMoney
              label="Monto asignado"
              value={gross}
              tone="slate"
            />

            <ReceiptMoney
              label="Total pagado"
              value={totalPaid}
              tone="emerald"
            />

            <ReceiptMoney
              label="Saldo pendiente"
              value={pending}
              tone="amber"
            />
          </div>


          <div
            className="
              mt-4
              overflow-hidden
              rounded-[16px]
              border
              border-white/[0.07]
              bg-[#0b1420]
            "
          >
            <div className="border-b border-white/[0.07] px-4 py-3.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-[11px] font-bold text-white">
                    Historial de pagos
                  </h4>

                  <p className="mt-1 text-[8px] text-slate-500">
                    Movimientos que componen esta liquidación.
                  </p>
                </div>

                <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[8px] font-semibold text-slate-400">
                  {payments.length} pago(s)
                </span>
              </div>
            </div>

            {payments.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <CircleDollarSign className="mx-auto h-6 w-6 text-slate-700" />

                <p className="mt-2 text-[9px] text-slate-500">
                  Esta liquidación todavía no tiene pagos registrados.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {payments.map(
                  (payment, index) => (
                    <div
                      key={payment.id || index}
                      className="px-4 py-4"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-[10px] font-bold text-white">
                            Pago #{index + 1} · {money(payment.amount)}
                          </p>

                          <p className="mt-1 text-[8px] text-slate-500">
                            {formatDate(payment.paid_at)}
                          </p>
                        </div>

                        <span className="w-fit rounded-full border border-emerald-400/15 bg-emerald-500/[0.07] px-2.5 py-1 text-[8px] font-semibold text-emerald-300">
                          Registrado
                        </span>
                      </div>

                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <ReceiptField
                          label="Método"
                          value={
                            payment.method ||
                            'No indicado'
                          }
                        />

                        <ReceiptField
                          label="Referencia"
                          value={
                            payment.reference ||
                            'Sin referencia'
                          }
                        />
                      </div>

                      {payment.notes && (
                        <div className="mt-3 rounded-[9px] border border-white/[0.06] bg-white/[0.025] px-3 py-2.5">
                          <p className="text-[7px] font-bold uppercase tracking-[0.1em] text-slate-600">
                            Nota
                          </p>

                          <p className="mt-1 text-[9px] leading-5 text-slate-400">
                            {payment.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  )
                )}
              </div>
            )}
          </div>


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
                  border-blue-400/15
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
                <p className="text-[9px] font-bold text-slate-200">
                  Tech Code Craft
                </p>

                <p className="mt-0.5 text-[8px] text-slate-500">
                  El Arte de la Tecnología en Códigos
                </p>
              </div>
            </div>

            <p className="text-[8px] text-slate-600">
              Documento generado por TCC Work
            </p>
          </div>


          <div
            className="
              mt-4
              rounded-[12px]
              border
              border-blue-400/15
              bg-blue-500/[0.05]
              px-4
              py-3
            "
          >
            <p className="text-[9px] leading-5 text-slate-400">
              Este comprobante es un registro interno de TCC Work para validar
              la asignación y los pagos asociados a la liquidación. No sustituye
              una factura fiscal o comprobante tributario.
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
              hover:border-blue-400/20
              hover:text-blue-300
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
              bg-blue-600
              px-4
              text-[9px]
              font-semibold
              text-white
              transition
              hover:bg-blue-500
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


function ReceiptField({
  label,
  value,
}) {
  return (
    <div>
      <p className="text-[7px] font-bold uppercase tracking-[0.1em] text-slate-600">
        {label}
      </p>

      <p className="mt-1.5 break-words text-[9px] font-semibold text-slate-300">
        {value}
      </p>
    </div>
  );
}


function ReceiptMoney({
  label,
  value,
  tone,
}) {
  const tones = {
    slate: 'border-white/[0.07] bg-[#0b1420] text-white',
    emerald: 'border-emerald-400/15 bg-emerald-500/[0.05] text-emerald-300',
    amber: 'border-amber-400/15 bg-amber-500/[0.05] text-amber-300',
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
      <p className="text-[7px] font-bold uppercase tracking-[0.1em] text-slate-600">
        {label}
      </p>

      <p className="mt-1.5 text-[17px] font-black">
        {money(value)}
      </p>
    </div>
  );
}


/* =========================================================
   PAYMENT MODAL
========================================================= */

function PaymentModal({
  open,
  title,
  subtitle = '',
  form,
  setForm,
  saving,
  onClose,
  onSave,
}) {
  if (!open) {
    return null;
  }

  function field(
    key,
    value
  ) {
    setForm(
      (current) => ({
        ...current,
        [key]: value,
      })
    );
  }

  const amount =
    Number(
      form.amount || 0
    );

  const hasRequiredData =
    Boolean(form.amount) &&
    Boolean(form.paid_at);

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
          max-w-[1040px]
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
              <CircleDollarSign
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
                Gestión financiera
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
                {title}
              </h3>

              {subtitle && (
                <p
                  className="
                    mt-1
                    truncate
                    text-[8px]
                    text-slate-500
                  "
                >
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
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
            CUERPO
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
              grid
              gap-5

              lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]
            "
          >
            {/* ==================================================
                IZQUIERDA - DATOS DEL PAGO
            ================================================== */}

            <section
              className="
                rounded-[15px]
                border
                border-white/[0.08]
                bg-[#0b1420]
                p-4

                sm:p-5
              "
            >
              <div
                className="
                  border-b
                  border-white/[0.07]
                  pb-3
                "
              >
                <div
                  className="
                    flex
                    items-center
                    gap-2
                  "
                >
                  <CreditCard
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
                    Datos del pago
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
                  Registra el monto, fecha y medio utilizado para la operación.
                </p>
              </div>

              <div
                className="
                  mt-4
                  space-y-4
                "
              >
                {/* MONTO */}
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
                    Monto
                    <span className="ml-1 text-blue-400">*</span>
                  </span>

                  <div
                    className="
                      flex
                      h-12
                      items-center
                      overflow-hidden
                      rounded-[10px]
                      border
                      border-white/[0.08]
                      bg-[#0f1928]

                      transition

                      focus-within:border-blue-400/35
                      focus-within:ring-4
                      focus-within:ring-blue-500/10
                    "
                  >
                    <div
                      className="
                        flex
                        h-full
                        w-11
                        shrink-0
                        items-center
                        justify-center
                        border-r
                        border-white/[0.07]
                        bg-emerald-500/[0.05]
                        text-emerald-300
                      "
                    >
                      <CircleDollarSign
                        className="
                          h-4
                          w-4
                        "
                      />
                    </div>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={form.amount}
                      onChange={(event) =>
                        field(
                          'amount',
                          event.target.value
                        )
                      }
                      placeholder="0.00"
                      className="
                        min-w-0
                        flex-1
                        bg-transparent
                        px-3.5
                        text-[12px]
                        font-semibold
                        text-white
                        outline-none

                        placeholder:text-slate-600
                      "
                    />

                    <span
                      className="
                        px-3
                        text-[8px]
                        font-bold
                        text-slate-600
                      "
                    >
                      USD
                    </span>
                  </div>
                </label>

                {/* FECHA */}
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
                    Fecha del pago
                    <span className="ml-1 text-blue-400">*</span>
                  </span>

                  <input
                    type="date"
                    required
                    value={form.paid_at}
                    onChange={(event) =>
                      field(
                        'paid_at',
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
                      px-3.5
                      text-[10px]
                      text-slate-200
                      outline-none

                      focus:border-blue-400/35
                      focus:ring-4
                      focus:ring-blue-500/10
                    "
                  />
                </label>

                {/* MÉTODO */}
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
                    Método
                  </span>

                  <div
                    className="
                      flex
                      h-11
                      items-center
                      gap-2.5
                      rounded-[10px]
                      border
                      border-white/[0.08]
                      bg-[#0f1928]
                      px-3.5

                      transition

                      focus-within:border-blue-400/35
                      focus-within:ring-4
                      focus-within:ring-blue-500/10
                    "
                  >
                    <WalletCards
                      className="
                        h-4
                        w-4
                        shrink-0
                        text-slate-500
                      "
                    />

                    <input
                      type="text"
                      value={form.method}
                      onChange={(event) =>
                        field(
                          'method',
                          event.target.value
                        )
                      }
                      placeholder="Transferencia, Zelle, efectivo..."
                      className="
                        min-w-0
                        flex-1
                        bg-transparent
                        text-[10px]
                        text-slate-200
                        outline-none

                        placeholder:text-slate-600
                      "
                    />
                  </div>
                </label>

                {/* REFERENCIA */}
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
                    Referencia
                  </span>

                  <div
                    className="
                      flex
                      h-11
                      items-center
                      gap-2.5
                      rounded-[10px]
                      border
                      border-white/[0.08]
                      bg-[#0f1928]
                      px-3.5

                      transition

                      focus-within:border-blue-400/35
                      focus-within:ring-4
                      focus-within:ring-blue-500/10
                    "
                  >
                    <ReceiptText
                      className="
                        h-4
                        w-4
                        shrink-0
                        text-slate-500
                      "
                    />

                    <input
                      type="text"
                      value={form.reference}
                      onChange={(event) =>
                        field(
                          'reference',
                          event.target.value
                        )
                      }
                      placeholder="Número o código de referencia"
                      className="
                        min-w-0
                        flex-1
                        bg-transparent
                        text-[10px]
                        text-slate-200
                        outline-none

                        placeholder:text-slate-600
                      "
                    />
                  </div>
                </label>
              </div>
            </section>

            {/* ==================================================
                DERECHA - NOTAS Y RESUMEN
            ================================================== */}

            <section
              className="
                flex
                min-h-[420px]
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
                  border-b
                  border-white/[0.07]
                  px-4
                  py-4

                  sm:px-5
                "
              >
                <div
                  className="
                    flex
                    items-center
                    gap-2
                  "
                >
                  <ReceiptText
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
                    Detalle de la operación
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
                  Agrega observaciones útiles y verifica los datos antes de registrar.
                </p>
              </div>

              <div
                className="
                  flex
                  flex-1
                  flex-col
                  p-4

                  sm:p-5
                "
              >
                {/* NOTAS */}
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
                    Notas
                  </span>

                  <textarea
                    value={form.notes}
                    onChange={(event) =>
                      field(
                        'notes',
                        event.target.value
                      )
                    }
                    placeholder="Ej. Pago correspondiente al primer abono del proyecto..."
                    className="
                      min-h-[220px]
                      flex-1
                      resize-none
                      rounded-[11px]
                      border
                      border-white/[0.08]
                      bg-[#0f1928]
                      px-4
                      py-4
                      text-[10px]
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

                {/* RESUMEN */}
                <div
                  className="
                    mt-4
                    rounded-[11px]
                    border
                    border-blue-400/15
                    bg-blue-500/[0.05]
                    p-4
                  "
                >
                  <div
                    className="
                      flex
                      items-center
                      justify-between
                      gap-4
                    "
                  >
                    <div>
                      <p
                        className="
                          text-[8px]
                          font-semibold
                          text-slate-500
                        "
                      >
                        Monto a registrar
                      </p>

                      <p
                        className="
                          mt-1
                          text-[22px]
                          font-bold
                          tracking-[-0.03em]
                          text-white
                        "
                      >
                        {money(amount)}
                      </p>
                    </div>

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
                        border-emerald-400/20
                        bg-emerald-500/10
                        text-emerald-300
                      "
                    >
                      <CircleDollarSign
                        className="
                          h-[18px]
                          w-[18px]
                        "
                      />
                    </div>
                  </div>

                  <div
                    className="
                      mt-4
                      grid
                      grid-cols-2
                      gap-2
                    "
                  >
                    <PaymentSummaryItem
                      label="Fecha"
                      value={
                        form.paid_at
                          ? formatDate(
                              form.paid_at
                            )
                          : 'Sin fecha'
                      }
                    />

                    <PaymentSummaryItem
                      label="Método"
                      value={
                        form.method ||
                        'No indicado'
                      }
                    />

                    <PaymentSummaryItem
                      label="Referencia"
                      value={
                        form.reference ||
                        'No indicada'
                      }
                    />

                    <PaymentSummaryItem
                      label="Estado"
                      value={
                        hasRequiredData
                          ? 'Listo para registrar'
                          : 'Datos pendientes'
                      }
                      tone={
                        hasRequiredData
                          ? 'emerald'
                          : 'slate'
                      }
                    />
                  </div>
                </div>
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
            flex-col-reverse
            gap-2
            border-t
            border-white/[0.07]
            bg-[#0c1522]
            px-5
            py-3.5

            sm:flex-row
            sm:items-center
            sm:justify-end
            sm:px-6
          "
        >
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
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

              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={
              saving ||
              !form.amount ||
              !form.paid_at
            }
            className="
              inline-flex
              h-9
              items-center
              justify-center
              gap-2
              rounded-[9px]
              border
              border-blue-400/20
              bg-blue-600
              px-4
              text-[9px]
              font-semibold
              text-white

              shadow-[0_7px_20px_rgba(37,99,235,.20)]

              transition

              hover:bg-blue-500

              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            {saving ? (
              <LoaderCircle
                className="
                  h-3.5
                  w-3.5
                  animate-spin
                "
              />
            ) : (
              <CircleDollarSign
                className="
                  h-3.5
                  w-3.5
                "
              />
            )}

            {saving
              ? 'Guardando...'
              : 'Registrar pago'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}


function PaymentSummaryItem({
  label,
  value,
  tone = 'slate',
}) {
  const tones = {
    slate:
      'text-slate-300',

    emerald:
      'text-emerald-300',
  };

  return (
    <div
      className="
        min-w-0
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
          font-semibold
          uppercase
          tracking-[0.08em]
          text-slate-600
        "
      >
        {label}
      </p>

      <p
        className={`
          mt-1
          truncate
          text-[8px]
          font-semibold

          ${tones[tone] || tones.slate}
        `}
      >
        {value}
      </p>
    </div>
  );
}


/* =========================================================
   FIELD
========================================================= */

function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder = '',
}) {
  return (
    <label
      className="
        block
      "
    >
      <span
        className="
          mb-2
          block
          text-[8px]
          font-semibold
          uppercase
          tracking-[0.08em]
          text-slate-500
        "
      >
        {label}
      </span>

      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) =>
          onChange(
            event.target.value
          )
        }
        className="
          h-11
          w-full
          rounded-[10px]
          border
          border-white/[0.08]
          bg-[#0d1726]
          px-3
          text-[10px]
          text-slate-200
          outline-none

          placeholder:text-slate-600

          focus:border-blue-400/30
          focus:ring-4
          focus:ring-blue-500/10
        "
      />
    </label>
  );
}


/* =========================================================
   SHARED UI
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

    emerald: {
      line: 'bg-emerald-400',
      icon:
        'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',
    },

    amber: {
      line: 'bg-amber-400',
      icon:
        'border-amber-400/20 bg-amber-500/10 text-amber-300',
    },

    cyan: {
      line: 'bg-cyan-400',
      icon:
        'border-cyan-400/20 bg-cyan-500/10 text-cyan-300',
    },

    violet: {
      line: 'bg-violet-500',
      icon:
        'border-violet-400/20 bg-violet-500/10 text-violet-300',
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

      <div
        className="
          min-w-0
        "
      >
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


function MoneyCell({
  value,
  tone = 'default',
}) {
  const tones = {
    default:
      'text-slate-300',
    emerald:
      'text-emerald-300',
    amber:
      'text-amber-300',
    violet:
      'text-violet-300',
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
      {money(value)}
    </td>
  );
}


function DetailMetric({
  label,
  value,
}) {
  return (
    <div
      className="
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
      <p
        className="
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
          text-[18px]
          font-bold
          text-white
        "
      >
        {value}
      </p>
    </div>
  );
}


function MiniMoney({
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
          font-semibold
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
          truncate
          text-[9px]
          font-semibold
          text-slate-200
        "
      >
        {money(value)}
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
        mx-5
        mt-4
        rounded-[10px]
        border
        px-4
        py-3
        text-[9px]

        ${
          type === 'error'
            ? `
                border-red-400/20
                bg-red-500/10
                text-red-300
              `
            : `
                border-blue-400/15
                bg-blue-500/[0.07]
                text-blue-200
              `
        }
      `}
    >
      {children}
    </div>
  );
}


function EmptyState({
  text,
}) {
  return (
    <div
      className="
        flex
        min-h-[180px]
        items-center
        justify-center
        bg-[#0d1623]
        p-5
        text-center
        text-[9px]
        text-slate-500
      "
    >
      {text}
    </div>
  );
}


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