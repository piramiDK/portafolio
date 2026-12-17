import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import { motion } from 'framer-motion';

import {
  BadgeDollarSign,
  CheckCircle2,
  Clock3,
  Coins,
  Crown,
  ReceiptText,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

import { useTccWorkAuth } from '../context/TccWorkAuthContext';
import { tccworkApi } from '../services/tccworkApi';

import SellerLoyaltyCard from '../components/sales/SellerLoyaltyCard';
import SalesAdminPanel from '../components/sales/SalesAdminPanel';


function money(value) {
  return new Intl.NumberFormat(
    'en-US',
    {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }
  ).format(
    Number(value || 0)
  );
}


function statusLabel(status) {
  const labels = {
    pending:
      'Proyecto en ejecución',

    eligible:
      'Finalizado · Pendiente de liquidación',

    paid:
      'Liquidado',
  };

  return (
    labels[status] ||
    status ||
    'Pendiente'
  );
}


function formatDate(value) {
  if (!value) {
    return 'Sin fecha';
  }

  try {
    return new Intl.DateTimeFormat(
      'es-VE',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }
    ).format(
      new Date(value)
    );
  } catch {
    return String(value);
  }
}


export default function Sales() {
  const { user } =
    useTccWorkAuth();

  const isAdmin =
    user?.role === 'admin' ||
    user?.role === 'subadmin';

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState('');

  const [
    overview,
    setOverview,
  ] = useState(null);

  const [
    sellers,
    setSellers,
  ] = useState([]);

  const [
    availableProjects,
    setAvailableProjects,
  ] = useState([]);

  const [
    selectedSellerId,
    setSelectedSellerId,
  ] = useState('');

  const [
    sealing,
    setSealing,
  ] = useState(false);

  const [
    successMessage,
    setSuccessMessage,
  ] = useState('');


  async function loadSales(
    sellerId = ''
  ) {
    setLoading(true);
    setError('');

    try {
      if (isAdmin) {
        const [
          overviewData,
          sellersData,
          projectsData,
        ] = await Promise.all([
          tccworkApi.salesOverview(
            sellerId
              ? {
                  seller_id:
                    sellerId,
                }
              : {}
          ),

          tccworkApi.salesSellers(),

          tccworkApi
            .salesAvailableProjects(),
        ]);

        setOverview(
          overviewData || null
        );

        const sellerList =
          sellersData?.sellers ||
          [];

        setSellers(
          sellerList
        );

        setAvailableProjects(
          projectsData?.projects ||
          []
        );

        if (
          !sellerId &&
          sellerList.length > 0
        ) {
          setSelectedSellerId(
            String(
              sellerList[0].id
            )
          );
        }
      } else {
        const overviewData =
          await tccworkApi
            .salesOverview();

        setOverview(
          overviewData || null
        );
      }
    } catch (err) {
      setError(
        err?.response?.data
          ?.message ||
          'No se pudo cargar el módulo de Ventas.'
      );
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    loadSales();
  }, []);


  useEffect(() => {
    if (
      !isAdmin ||
      !selectedSellerId
    ) {
      return;
    }

    let cancelled = false;

    async function loadSelectedSeller() {
      try {
        const data =
          await tccworkApi
            .salesOverview({
              seller_id:
                selectedSellerId,
            });

        if (!cancelled) {
          setOverview(
            data || null
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.response?.data
              ?.message ||
              'No se pudo cargar el vendedor.'
          );
        }
      }
    }

    loadSelectedSeller();

    return () => {
      cancelled = true;
    };
  }, [
    isAdmin,
    selectedSellerId,
  ]);


  const seller =
    useMemo(
      () => ({
        id:
          overview?.seller?.id ||
          user?.id,

        name:
          overview?.seller?.name ||
          user?.name ||
          'Vendedor Tech Code Craft',

        email:
          overview?.seller?.email ||
          user?.email ||
          '',

        avatar:
          overview?.seller?.avatar ||
          user?.avatar ||
          null,
      }),
      [
        overview,
        user,
      ]
    );


  const cycle =
    overview?.cycle || {
      number: 1,
      confirmed_count: 0,
      total_slots: 10,
      next_position: 1,
    };


  const summary =
    overview?.summary || {
      generated_total: 0,
      pending_total: 0,
      paid_total: 0,
    };


  const projects =
    overview?.projects || [];


  async function handleSeal(
    projectId
  ) {
    if (
      !isAdmin ||
      !selectedSellerId ||
      !projectId ||
      sealing
    ) {
      return;
    }

    setSealing(true);
    setError('');
    setSuccessMessage('');

    try {
      const data =
        await tccworkApi
          .confirmSalesProject({
            seller_id:
              Number(
                selectedSellerId
              ),

            project_id:
              Number(
                projectId
              ),
          });

      setSuccessMessage(
        data?.message ||
          'Cliente/proyecto sellado correctamente.'
      );

      const [
        overviewData,
        projectsData,
      ] = await Promise.all([
        tccworkApi
          .salesOverview({
            seller_id:
              selectedSellerId,
          }),

        tccworkApi
          .salesAvailableProjects(),
      ]);

      setOverview(
        overviewData || null
      );

      setAvailableProjects(
        projectsData?.projects ||
        []
      );
    } catch (err) {
      setError(
        err?.response?.data
          ?.message ||
          'No se pudo sellar el proyecto.'
      );
    } finally {
      setSealing(false);
    }
  }


  if (loading) {
    return (
      <div className="mx-auto flex min-h-[420px] w-full max-w-[1500px] items-center justify-center text-slate-100">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-cyan-300/20 border-t-cyan-300" />

          <p className="mt-3 text-[10px] text-slate-500">
            Cargando módulo de Ventas...
          </p>
        </div>
      </div>
    );
  }


  return (
    <div className="mx-auto w-full max-w-[1500px] text-slate-100">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-[18%] top-[18%] h-[360px] w-[360px] rounded-full bg-cyan-400/[0.035] blur-[120px]" />
        <div className="absolute right-[8%] top-[35%] h-[420px] w-[420px] rounded-full bg-violet-500/[0.035] blur-[140px]" />
      </div>

      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/15 bg-fuchsia-500/[0.06] px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.16em] text-fuchsia-300">
            <Sparkles className="h-3.5 w-3.5" />
            TCC Sales
          </div>

          <h1 className="mt-3 text-[30px] font-black tracking-[-0.045em] text-white sm:text-[34px]">
            Ventas
          </h1>

          <p className="mt-1.5 max-w-3xl text-[11px] leading-5 text-slate-400">
            Fidelización comercial, clientes confirmados, hitos de comisión y liquidaciones del equipo de ventas de Tech Code Craft.
          </p>
        </div>

        {isAdmin && (
          <div className="rounded-[12px] border border-blue-400/15 bg-blue-500/[0.06] px-4 py-3">
            <p className="text-[8px] font-bold uppercase tracking-[0.13em] text-blue-300">
              Vista administrativa
            </p>

            <p className="mt-1 text-[9px] text-slate-500">
              Solo Admin/Subadmin puede sellar clientes confirmados.
            </p>
          </div>
        )}
      </header>


      {error && (
        <div className="mt-5 rounded-[12px] border border-red-400/20 bg-red-500/10 px-4 py-3 text-[9px] font-medium text-red-300">
          {error}
        </div>
      )}


      {successMessage && (
        <div className="mt-5 rounded-[12px] border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-[9px] font-medium text-emerald-300">
          {successMessage}
        </div>
      )}


      {isAdmin && (
        <div className="mt-5">
          <SalesAdminPanel
            sellers={sellers}
            selectedSellerId={
              selectedSellerId
            }
            onSelectSeller={
              setSelectedSellerId
            }
            projects={
              availableProjects
            }
            onSeal={handleSeal}
            sealing={sealing}
          />
        </div>
      )}


      {overview?.seller && (
        <>
          <motion.section
            initial={{
              opacity: 0,
              y: 8,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.35,
            }}
            className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
          >
            <SummaryCard
              icon={Crown}
              label="Ciclo actual"
              value={`#${cycle.number || 1}`}
            />

            <SummaryCard
              icon={CheckCircle2}
              label="Confirmados"
              value={`${cycle.confirmed_count || 0}/10`}
            />

            <SummaryCard
              icon={Coins}
              label="Generado"
              value={money(
                summary.generated_total
              )}
            />

            <SummaryCard
              icon={Clock3}
              label="Pendiente"
              value={money(
                summary.pending_total
              )}
            />

            <SummaryCard
              icon={ReceiptText}
              label="Pagado"
              value={money(
                summary.paid_total
              )}
            />
          </motion.section>


          <motion.div
            initial={{
              opacity: 0,
              y: 12,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.42,
              delay: 0.05,
            }}
            className="mt-5"
          >
            <SellerLoyaltyCard
              seller={seller}
              confirmedCount={
                cycle.confirmed_count ||
                0
              }
              cycleNumber={
                cycle.number ||
                1
              }
              canSeal={false}
            />
          </motion.div>


          <section className="mt-5 overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#101a29]">
            <div className="flex flex-col gap-2 border-b border-white/[0.07] bg-[#0d1725] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-blue-300">
                  Historial comercial
                </p>

                <h2 className="mt-1 text-base font-bold text-white">
                  Proyectos conseguidos
                </h2>
              </div>

              <div className="inline-flex items-center gap-2 text-[9px] text-slate-500">
                <TrendingUp className="h-4 w-4 text-cyan-300" />
                Comisión base 3% · hitos 5% / 8% / 10%
              </div>
            </div>


            {projects.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-[920px] w-full">
                  <thead className="bg-[#0b1420] text-left">
                    <tr className="text-[7px] font-bold uppercase tracking-[0.13em] text-slate-600">
                      <th className="px-5 py-3">
                        Proyecto
                      </th>

                      <th className="px-4 py-3">
                        Cliente
                      </th>

                      <th className="px-4 py-3">
                        Costo proyecto
                      </th>

                      <th className="px-4 py-3">
                        Sello
                      </th>

                      <th className="px-4 py-3">
                        Comisión
                      </th>

                      <th className="px-4 py-3">
                        Monto
                      </th>

                      <th className="px-5 py-3">
                        Estado
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.06]">
                    {projects.map(
                      (project) => (
                        <tr
                          key={
                            project.id
                          }
                          className="text-[10px] text-slate-300"
                        >
                          <td className="px-5 py-4">
                            <p className="font-bold text-white">
                              {
                                project.name
                              }
                            </p>

                            <p className="mt-1 text-[8px] text-slate-600">
                              {formatDate(
                                project.confirmed_at
                              )}
                            </p>
                          </td>

                          <td className="px-4 py-4">
                            {project.client ||
                              '—'}
                          </td>

                          <td className="px-4 py-4 font-semibold text-slate-200">
                            {money(
                              project.amount
                            )}
                          </td>

                          <td className="px-4 py-4">
                            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-2 text-[8px] font-black text-cyan-200">
                              #
                              {
                                project.cycle_position
                              }
                            </span>
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`rounded-full border px-2.5 py-1 text-[8px] font-black ${
                                [
                                  3,
                                  7,
                                  10,
                                ].includes(
                                  Number(
                                    project.cycle_position
                                  )
                                )
                                  ? 'border-amber-300/20 bg-amber-300/[0.07] text-amber-200'
                                  : 'border-blue-400/15 bg-blue-500/[0.06] text-blue-300'
                              }`}
                            >
                              {
                                project.commission_percent
                              }
                              %
                            </span>
                          </td>

                          <td className="px-4 py-4 font-bold text-emerald-300">
                            {money(
                              project.commission_amount
                            )}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full border px-2.5 py-1 text-[8px] font-semibold ${
                                project.status ===
                                'paid'
                                  ? 'border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300'
                                  : project.status ===
                                      'eligible'
                                    ? 'border-amber-300/20 bg-amber-300/[0.07] text-amber-200'
                                    : 'border-blue-400/15 bg-blue-500/[0.06] text-blue-300'
                              }`}
                            >
                              {statusLabel(
                                project.status
                              )}
                            </span>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-5 py-10 text-center">
                <p className="text-[10px] font-semibold text-slate-300">
                  Todavía no hay proyectos confirmados para este vendedor.
                </p>

                <p className="mt-1 text-[8px] text-slate-600">
                  Cuando administración selle el primer proyecto, aparecerá aquí.
                </p>
              </div>
            )}
          </section>
        </>
      )}


      {isAdmin &&
        !overview?.seller && (
          <section className="mt-5 rounded-[18px] border border-white/[0.08] bg-[#0d1725] p-5">
            <p className="text-[10px] font-bold text-white">
              Selecciona un vendedor
            </p>

            <p className="mt-1 text-[9px] leading-5 text-slate-500">
              Elige un vendedor habilitado en el panel administrativo para consultar su tarjeta, ciclo e historial real.
            </p>
          </section>
        )}


      <section className="mt-5 rounded-[18px] border border-white/[0.08] bg-[#0d1725] p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border border-emerald-400/15 bg-emerald-400/[0.07] text-emerald-300">
            <BadgeDollarSign className="h-4 w-4" />
          </div>

          <div>
            <p className="text-[10px] font-bold text-white">
              Regla financiera del módulo
            </p>

            <p className="mt-1 text-[9px] leading-5 text-slate-500">
              El sello confirma la captación comercial y calcula la comisión. El pago real solo se liquida cuando el proyecto finaliza y Admin/Subadmin registra el movimiento correspondiente en Finanzas.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}


function SummaryCard({
  icon: Icon,
  label,
  value,
}) {
  return (
    <motion.article
      whileHover={{
        y: -2,
      }}
      transition={{
        duration: 0.18,
      }}
      className="group relative overflow-hidden rounded-[16px] border border-white/[0.08] bg-[#101a29] p-4"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/35 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-blue-400/15 bg-blue-500/[0.07] text-blue-300">
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <p className="text-[7px] font-bold uppercase tracking-[0.13em] text-slate-600">
            {label}
          </p>

          <p className="mt-1 truncate text-lg font-black tracking-[-0.03em] text-white">
            {value}
          </p>
        </div>
      </div>
    </motion.article>
  );
}