import {
  useMemo,
  useState,
} from 'react';

import {
  BadgeDollarSign,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  UserRoundCheck,
} from 'lucide-react';

const PAGE_SIZE = 8;

function sellerTypeLabel(seller) {
  return seller.sales_only
    ? 'Solo vendedor'
    : 'Acceso combinado';
}

export default function SalesAdminPanel({
  sellers = [],
  selectedSellerId = '',
  onSelectSeller,
  projects = [],
  onSeal,
  sealing = false,
}) {
  const [search, setSearch] = useState('');
  const [accessFilter, setAccessFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const selectedSeller = sellers.find(
    (seller) =>
      String(seller.id) === String(selectedSellerId)
  );

  const filteredSellers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sellers.filter((seller) => {
      const matchesSearch =
        !query ||
        [
          seller.name,
          seller.email,
          sellerTypeLabel(seller),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(query);

      const matchesAccess =
        accessFilter === 'all'
          ? true
          : accessFilter === 'sales_only'
            ? Boolean(seller.sales_only)
            : !Boolean(seller.sales_only);

      return matchesSearch && matchesAccess;
    });
  }, [sellers, search, accessFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSellers.length / PAGE_SIZE)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedSellers = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;

    return filteredSellers.slice(
      start,
      start + PAGE_SIZE
    );
  }, [filteredSellers, safePage]);

  function handleSearchChange(event) {
    setSearch(event.target.value);
    setCurrentPage(1);
  }

  function handleAccessFilter(value) {
    setAccessFilter(value);
    setCurrentPage(1);
  }

  return (
    <section className="overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#101a29]">
      <div className="flex flex-col gap-4 border-b border-white/[0.07] bg-[#0d1725] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-blue-300">
            <ShieldCheck className="h-4 w-4" />
            <p className="text-[8px] font-bold uppercase tracking-[0.14em]">
              Administración comercial
            </p>
          </div>

          <h3 className="mt-1.5 text-base font-bold text-white">
            Gestión de vendedores
          </h3>

          <p className="mt-1 text-[9px] text-slate-500">
            Consulta vendedores, revisa su acceso comercial y selecciona uno para gestionar sus proyectos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MetricPill label="Habilitados" value={sellers.length} />
          <MetricPill
            label="Solo ventas"
            value={sellers.filter((seller) => Boolean(seller.sales_only)).length}
          />
          <MetricPill
            label="Combinados"
            value={sellers.filter((seller) => !Boolean(seller.sales_only)).length}
          />
        </div>
      </div>

      <div className="border-b border-white/[0.06] px-5 py-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full xl:max-w-[420px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
            <input
              value={search}
              onChange={handleSearchChange}
              placeholder="Buscar por nombre o correo..."
              className="h-10 w-full rounded-[10px] border border-white/[0.08] bg-[#0a1421] pl-9 pr-3 text-[9px] text-slate-200 outline-none transition placeholder:text-slate-700 focus:border-cyan-400/25 focus:bg-[#0b1725]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="mr-1 hidden items-center gap-1.5 text-[8px] font-semibold text-slate-600 sm:flex">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Tipo
            </div>

            <FilterButton
              active={accessFilter === 'all'}
              label="Todos"
              onClick={() => handleAccessFilter('all')}
            />

            <FilterButton
              active={accessFilter === 'sales_only'}
              label="Solo vendedor"
              onClick={() => handleAccessFilter('sales_only')}
            />

            <FilterButton
              active={accessFilter === 'combined'}
              label="Combinado"
              onClick={() => handleAccessFilter('combined')}
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[900px] w-full">
          <thead className="bg-[#0b1420]">
            <tr className="text-left text-[7px] font-bold uppercase tracking-[0.13em] text-slate-600">
              <th className="px-5 py-3">Vendedor</th>
              <th className="px-4 py-3">Tipo de acceso</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Módulo</th>
              <th className="px-5 py-3 text-right">Acción</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/[0.06]">
            {paginatedSellers.length > 0 ? (
              paginatedSellers.map((seller) => {
                const active =
                  String(seller.id) === String(selectedSellerId);

                return (
                  <tr
                    key={seller.id}
                    className={
                      active
                        ? 'bg-cyan-500/[0.055]'
                        : 'transition hover:bg-white/[0.018]'
                    }
                  >
                    <td className="px-5 py-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border ${
                            active
                              ? 'border-cyan-400/20 bg-cyan-500/[0.08] text-cyan-300'
                              : 'border-blue-400/15 bg-blue-500/[0.07] text-blue-300'
                          }`}
                        >
                          <UserRoundCheck className="h-4 w-4" />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-bold text-slate-200">
                            {seller.name}
                          </p>
                          <p className="mt-0.5 truncate text-[8px] text-slate-600">
                            {seller.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <StatusPill
                        icon={BadgeDollarSign}
                        label={sellerTypeLabel(seller)}
                        active={Boolean(seller.sales_only)}
                        neutral={!seller.sales_only}
                      />
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1.5 text-[8px] font-semibold ${
                          seller.status === 'inactive'
                            ? 'border-red-400/15 bg-red-500/[0.05] text-red-300'
                            : 'border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300'
                        }`}
                      >
                        {seller.status === 'inactive'
                          ? 'Inactivo'
                          : 'Activo'}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <StatusPill
                        icon={Store}
                        label="Ventas habilitado"
                        active
                      />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            onSelectSeller?.(String(seller.id))
                          }
                          className={`inline-flex h-9 items-center justify-center gap-2 rounded-[9px] border px-3.5 text-[8px] font-bold transition ${
                            active
                              ? 'border-cyan-400/25 bg-cyan-500/[0.10] text-cyan-200'
                              : 'border-white/[0.08] bg-white/[0.035] text-slate-400 hover:border-cyan-400/20 hover:bg-cyan-500/[0.07] hover:text-cyan-300'
                          }`}
                        >
                          <UserRoundCheck className="h-3.5 w-3.5" />
                          {active ? 'Seleccionado' : 'Ver vendedor'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center">
                  <p className="text-[10px] font-semibold text-slate-300">
                    No se encontraron vendedores
                  </p>
                  <p className="mt-1 text-[8px] text-slate-600">
                    Ajusta la búsqueda o el filtro seleccionado.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-white/[0.06] bg-[#0d1725] px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[8px] text-slate-600">
          Mostrando{' '}
          <span className="font-semibold text-slate-400">
            {filteredSellers.length === 0
              ? 0
              : (safePage - 1) * PAGE_SIZE + 1}
          </span>
          {' '}–{' '}
          <span className="font-semibold text-slate-400">
            {Math.min(
              safePage * PAGE_SIZE,
              filteredSellers.length
            )}
          </span>
          {' '}de{' '}
          <span className="font-semibold text-slate-300">
            {filteredSellers.length}
          </span>
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() =>
              setCurrentPage((current) =>
                Math.max(1, current - 1)
              )
            }
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-white/[0.08] bg-white/[0.035] text-slate-500 transition hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <span className="min-w-[74px] text-center text-[8px] font-semibold text-slate-500">
            Página <span className="text-slate-300">{safePage}</span>
            {' '}de{' '}
            <span className="text-slate-300">{totalPages}</span>
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() =>
              setCurrentPage((current) =>
                Math.min(totalPages, current + 1)
              )
            }
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-white/[0.08] bg-white/[0.035] text-slate-500 transition hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="border-t border-white/[0.07]">
        <div className="flex flex-col gap-2 border-b border-white/[0.06] bg-[#0b1420] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[7px] font-bold uppercase tracking-[0.13em] text-slate-600">
              Proyectos disponibles
            </p>

            <p className="mt-1 text-[10px] font-semibold text-slate-300">
              {selectedSeller
                ? `Asignar proyecto a ${selectedSeller.name}`
                : 'Selecciona un vendedor para gestionar proyectos'}
            </p>
          </div>

          {selectedSeller && (
            <StatusPill
              icon={BadgeDollarSign}
              label={sellerTypeLabel(selectedSeller)}
              active={Boolean(selectedSeller.sales_only)}
              neutral={!selectedSeller.sales_only}
            />
          )}
        </div>

        {!selectedSeller ? (
          <div className="px-5 py-10 text-center">
            <p className="text-[10px] font-semibold text-slate-300">
              Selecciona un vendedor
            </p>
            <p className="mt-1 text-[8px] text-slate-600">
              Luego podrás sellar uno de los proyectos disponibles.
            </p>
          </div>
        ) : projects.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-[760px] w-full">
              <thead className="bg-[#0a1320]">
                <tr className="text-left text-[7px] font-bold uppercase tracking-[0.13em] text-slate-600">
                  <th className="px-5 py-3">Proyecto</th>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Presupuesto</th>
                  <th className="px-4 py-3">Progreso</th>
                  <th className="px-5 py-3 text-right">Acción</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06]">
                {projects.map((project) => (
                  <tr
                    key={project.id}
                    className="transition hover:bg-white/[0.018]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-violet-400/15 bg-violet-500/[0.07] text-violet-300">
                          <FolderKanban className="h-4 w-4" />
                        </div>

                        <p className="truncate text-[10px] font-bold text-slate-200">
                          {project.name}
                        </p>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-[9px] text-slate-400">
                      {project.client_name || 'Cliente sin nombre'}
                    </td>

                    <td className="px-4 py-4 text-[9px] font-semibold text-slate-300">
                      ${Number(project.budget || 0).toFixed(2)}
                    </td>

                    <td className="px-4 py-4">
                      <span className="text-[9px] font-semibold text-slate-300">
                        {Number(project.progress || 0)}%
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={sealing}
                          onClick={() => onSeal?.(project.id)}
                          className="inline-flex h-9 items-center justify-center gap-2 rounded-[9px] border border-cyan-400/20 bg-cyan-600 px-3.5 text-[8px] font-bold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {sealing ? 'Sellando...' : 'Sellar'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-10 text-center">
            <p className="text-[10px] font-semibold text-slate-300">
              No hay proyectos disponibles
            </p>
            <p className="mt-1 text-[8px] text-slate-600">
              Todos los proyectos con presupuesto válido ya fueron sellados o todavía no cumplen condiciones.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function MetricPill({ label, value }) {
  return (
    <div className="rounded-[10px] border border-white/[0.08] bg-white/[0.035] px-3 py-2">
      <p className="text-[7px] font-bold uppercase tracking-[0.11em] text-slate-600">
        {label}
      </p>
      <p className="mt-0.5 text-[10px] font-black text-slate-300">
        {value}
      </p>
    </div>
  );
}

function FilterButton({
  label,
  active,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-8 rounded-[8px] border px-3 text-[8px] font-semibold transition ${
        active
          ? 'border-cyan-400/20 bg-cyan-500/[0.08] text-cyan-300'
          : 'border-white/[0.07] bg-white/[0.025] text-slate-500 hover:bg-white/[0.05] hover:text-slate-300'
      }`}
    >
      {label}
    </button>
  );
}

function StatusPill({
  icon: Icon,
  label,
  active,
  neutral = false,
}) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[8px] font-semibold ${
        neutral
          ? 'border-white/[0.07] bg-white/[0.025] text-slate-600'
          : active
            ? 'border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300'
            : 'border-white/[0.08] bg-white/[0.035] text-slate-400'
      }`}
    >
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}
