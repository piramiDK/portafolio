import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import {
  BadgeDollarSign,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronRight as ArrowRight,
  CircleUserRound,
  Eye,
  KeyRound,
  Mail,
  Plus,
  Search,
  ShieldCheck,
  UserRound,
  UserRoundCheck,
  UserRoundX,
  UsersRound,
  X,
} from 'lucide-react';

import { tccworkApi } from '../services/tccworkApi';
import { useTccWorkAuth } from '../context/TccWorkAuthContext';

const ITEMS_PER_PAGE = 8;

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

function getRoleLabel(role) {
  const labels = {
    admin: 'Administrador',
    subadmin: 'Subadministrador',
    programmer: 'Integrante',
  };

  return labels[role] || role;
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

export default function TccWorkTeam() {
  const navigate = useNavigate();
  const { user: authUser, isAdmin } = useTccWorkAuth();

  const isProgrammer =
    authUser?.role === 'programmer';

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [actionUserId, setActionUserId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [salesAccessUser, setSalesAccessUser] = useState(null);
  const [salesAccessForm, setSalesAccessForm] = useState({
    sales_enabled: false,
    sales_only: false,
  });
  const [savingSalesAccess, setSavingSalesAccess] = useState(false);
  const [salesAccessError, setSalesAccessError] = useState('');

  const initialForm = {
    name: '',
    email: '',
    role: 'programmer',
    status: 'active',
    sales_enabled: false,
    sales_only: false,
    password: '',
    password_confirmation: '',
  };

  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState('');

  async function loadTeam() {
    setLoading(true);
    setError('');

    try {
      const data = await tccworkApi.team();
      setUsers(data?.users || []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'No se pudo cargar el equipo.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTeam();
  }, []);

  const visibleUsers = useMemo(() => {
    if (!isProgrammer) {
      return users;
    }

    const currentMember =
      users.find(
        (member) =>
          String(member.id) ===
          String(authUser?.id)
      );

    const myProjectIds =
      new Set(
        (
          currentMember?.project_memberships ||
          []
        )
          .map(
            (membership) =>
              membership.project?.id
          )
          .filter(Boolean)
          .map(String)
      );

    return users.filter((member) => {
      if (
        String(member.id) ===
        String(authUser?.id)
      ) {
        return true;
      }

      return (
        member.project_memberships ||
        []
      ).some(
        (membership) =>
          membership.project?.id &&
          myProjectIds.has(
            String(
              membership.project.id
            )
          )
      );
    });
  }, [
    users,
    isProgrammer,
    authUser?.id,
  ]);

  const filteredUsers = useMemo(() => {
    const term =
      search.trim().toLowerCase();

    if (!term) {
      return visibleUsers;
    }

    return visibleUsers.filter(
      (member) => {
        const searchableText = [
          member.name,
          member.email,
          member.role,
          member.status,
          member.sales_enabled ? 'ventas vendedor comercial' : '',
          member.sales_only ? 'solo ventas vendedor exclusivo' : '',
          ...(
            member.project_memberships ||
            []
          ).flatMap(
            (membership) => [
              membership.function,
              membership.project?.name,
            ]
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
    visibleUsers,
    search,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const stats = useMemo(() => {
    const active =
      visibleUsers.filter(
        (member) =>
          member.status === 'active'
      ).length;

    const inactive =
      visibleUsers.filter(
        (member) =>
          member.status === 'inactive'
      ).length;

    const projectIds =
      new Set();

    visibleUsers.forEach(
      (member) => {
        (
          member.project_memberships ||
          []
        ).forEach(
          (membership) => {
            if (
              membership.project?.id
            ) {
              projectIds.add(
                membership.project.id
              );
            }
          }
        );
      }
    );

    return {
      total: visibleUsers.length,
      active,
      inactive,
      projects: projectIds.size,
    };
  }, [visibleUsers]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / ITEMS_PER_PAGE)
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredUsers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredUsers, currentPage]);

  const startItem =
    filteredUsers.length === 0
      ? 0
      : (currentPage - 1) * ITEMS_PER_PAGE + 1;

  const endItem = Math.min(
    currentPage * ITEMS_PER_PAGE,
    filteredUsers.length
  );

  function openCreateModal() {
    setForm(initialForm);
    setFormError('');
    setSuccessMessage('');
    setShowCreateModal(true);
  }

  function closeCreateModal() {
    if (creating) return;

    setShowCreateModal(false);
    setFormError('');
  }

  async function createMember(event) {
    event.preventDefault();

    setFormError('');
    setSuccessMessage('');

    if (form.password !== form.password_confirmation) {
      setFormError('Las contraseñas no coinciden.');
      return;
    }

    setCreating(true);

    try {
      const data = await tccworkApi.createTeamMember(form);

      setUsers((current) => [...current, data.user]);
      setSuccessMessage(
        form.sales_only
          ? 'Vendedor creado correctamente.'
          : form.sales_enabled
            ? 'Integrante con acceso a Ventas creado correctamente.'
            : 'Integrante creado correctamente.'
      );
      setForm(initialForm);

      setTimeout(() => {
        setShowCreateModal(false);
        setSuccessMessage('');
      }, 900);
    } catch (err) {
      const response = err?.response?.data;

      if (response?.errors) {
        const firstError = Object.values(response.errors)?.[0]?.[0];

        setFormError(
          firstError || 'Revisa los datos ingresados.'
        );
      } else {
        setFormError(
          response?.message || 'No se pudo crear el integrante.'
        );
      }
    } finally {
      setCreating(false);
    }
  }

  function openSalesAccessModal(member) {
    if (!isAdmin || member.role === 'admin') return;

    setSalesAccessUser(member);
    setSalesAccessForm({
      sales_enabled: Boolean(member.sales_enabled),
      sales_only: Boolean(member.sales_only),
    });
    setSalesAccessError('');
  }

  function closeSalesAccessModal() {
    if (savingSalesAccess) return;

    setSalesAccessUser(null);
    setSalesAccessError('');
  }

  async function saveSalesAccess(event) {
    event.preventDefault();

    if (!salesAccessUser) return;

    setSavingSalesAccess(true);
    setSalesAccessError('');

    try {
      const payload = {
        name: salesAccessUser.name,
        email: salesAccessUser.email,
        role: salesAccessForm.sales_only
          ? 'programmer'
          : salesAccessUser.role,
        status: salesAccessUser.status,
        sales_enabled: Boolean(salesAccessForm.sales_enabled),
        sales_only: Boolean(
          salesAccessForm.sales_enabled &&
          salesAccessForm.sales_only
        ),
      };

      const data = await tccworkApi.updateTeamMember(
        salesAccessUser.id,
        payload
      );

      setUsers((current) =>
        current.map((item) =>
          item.id === salesAccessUser.id
            ? {
                ...item,
                ...(data?.user || {}),
                project_memberships:
                  item.project_memberships || [],
                sales_enabled: Boolean(
                  data?.user?.sales_enabled ??
                    payload.sales_enabled
                ),
                sales_only: Boolean(
                  data?.user?.sales_only ??
                    payload.sales_only
                ),
              }
            : item
        )
      );

      setSuccessMessage(
        payload.sales_enabled
          ? payload.sales_only
            ? 'Acceso actualizado: usuario configurado como vendedor exclusivo.'
            : 'Acceso a Ventas habilitado correctamente.'
          : 'Acceso a Ventas deshabilitado correctamente.'
      );

      setSalesAccessUser(null);

      window.setTimeout(() => {
        setSuccessMessage('');
      }, 2200);
    } catch (err) {
      const response = err?.response?.data;

      if (response?.errors) {
        const firstError =
          Object.values(response.errors)?.[0]?.[0];

        setSalesAccessError(
          firstError ||
            'Revisa la configuración comercial.'
        );
      } else {
        setSalesAccessError(
          response?.message ||
            'No se pudo actualizar el acceso comercial.'
        );
      }
    } finally {
      setSavingSalesAccess(false);
    }
  }


  async function toggleMemberStatus(member) {
    if (!isAdmin || member.role === 'admin') return;

    setActionUserId(member.id);
    setError('');

    try {
      const data = await tccworkApi.toggleTeamMemberStatus(member.id);

      setUsers((current) =>
        current.map((item) =>
          item.id === member.id
            ? {
                ...item,
                status: data.status,
              }
            : item
        )
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'No se pudo cambiar el estado del integrante.'
      );
    } finally {
      setActionUserId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] text-slate-100">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-[30px] font-bold tracking-[-0.045em] text-white sm:text-[33px]">
            {isProgrammer
              ? 'Mi equipo'
              : 'Equipo'}
          </h1>

          <p className="mt-1.5 max-w-2xl text-[12px] leading-5 text-slate-400">
            {isProgrammer
              ? 'Consulta únicamente las personas con las que compartes proyectos.'
              : 'Administra las cuentas del equipo y consulta su participación en los proyectos.'}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openCreateModal}
            className="group inline-flex h-10 w-fit items-center justify-center gap-2 rounded-[10px] border border-blue-400/20 bg-blue-600 px-4 text-[11px] font-semibold text-white shadow-[0_8px_24px_rgba(37,99,235,.20)] transition-all duration-200 hover:-translate-y-[1px] hover:bg-blue-500 hover:shadow-[0_12px_28px_rgba(37,99,235,.28)]"
          >
            <Plus className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
            Nuevo integrante
          </button>
        )}
      </div>

      <section className="mt-6 overflow-hidden rounded-[18px] border border-white/[0.08] bg-[#111b2a] shadow-[0_20px_50px_rgba(0,0,0,.18)]">
        <div className="grid sm:grid-cols-2 xl:grid-cols-4">
          <StatItem
            icon={UsersRound}
            label={
              isProgrammer
                ? 'Mi equipo'
                : 'Integrantes'
            }
            value={stats.total}
            description={
              isProgrammer
                ? 'Personas de tus proyectos'
                : 'Usuarios registrados'
            }
            accent="blue"
          />

          <StatItem
            icon={UserRoundCheck}
            label="Activos"
            value={stats.active}
            description="Con acceso habilitado"
            accent="emerald"
          />

          <StatItem
            icon={UserRoundX}
            label="Inactivos"
            value={stats.inactive}
            description="Acceso deshabilitado"
            accent="red"
          />

          <StatItem
            icon={BriefcaseBusiness}
            label="Proyectos"
            value={stats.projects}
            description="Con integrantes asignados"
            accent="violet"
          />
        </div>
      </section>

      <section className="mt-6 overflow-hidden rounded-[18px] border border-white/[0.08] bg-[#111b2a] shadow-[0_22px_55px_rgba(0,0,0,.22)]">
        <div className="relative overflow-hidden border-b border-white/[0.08] bg-[linear-gradient(135deg,#0b1728_0%,#10233d_55%,#123156_100%)] px-4 py-5 sm:px-5">
          <div className="pointer-events-none absolute -right-16 top-[-50px] h-40 w-40 rounded-full bg-blue-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -left-10 bottom-[-70px] h-32 w-32 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-[520px]">
              <div className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[11px] border border-blue-400/25 bg-blue-500/15 text-blue-300 shadow-[0_0_18px_rgba(59,130,246,.12)]">
                <Search strokeWidth={2.4} className="h-[19px] w-[19px]" />
              </div>

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={
                  isProgrammer
                    ? 'Buscar compañero, proyecto o función...'
                    : 'Buscar integrante, correo, proyecto o función...'
                }
                className="h-14 w-full rounded-[15px] border border-white/[0.09] bg-[#0d1726] pl-16 pr-4 text-[11px] font-medium text-slate-200 outline-none shadow-[0_12px_30px_rgba(0,0,0,.20)] transition-all placeholder:text-slate-600 hover:border-white/[0.13] focus:border-blue-400/40 focus:bg-[#101c2d] focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.05] px-3.5 py-2">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,.65)]" />
              <p className="text-[9px] font-medium text-slate-400">
                <span className="font-semibold text-slate-200">{filteredUsers.length}</span>{' '}
                integrante(s)
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="m-4 rounded-[12px] border border-red-400/20 bg-red-500/10 px-4 py-3 text-[10px] font-medium text-red-300">
            {error}
          </div>
        )}

        {loading && <TeamLoading />}

        {!loading && paginatedUsers.length > 0 && (
          <>
            <div className="hidden lg:block">
              <table className="w-full table-fixed border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-[#0c1522]">
                    <TableHead className="w-[30%]">Integrante</TableHead>
                    <TableHead className="w-[15%]">Acceso</TableHead>
                    <TableHead className="w-[13%]">Estado</TableHead>
                    <TableHead className="w-[10%]" align="center">Proyectos</TableHead>
                    <TableHead className="w-[18%]">Funciones</TableHead>
                   <TableHead align="left" className="w-[15%]">Acción</TableHead>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.06]">
                  {paginatedUsers.map((member) => (
                    <MemberTableRow
                      key={member.id}
                      member={member}
                      currentUser={authUser}
                      isAdmin={isAdmin}
                      actionUserId={actionUserId}
                      onToggleStatus={toggleMemberStatus}
                      onSalesAccess={openSalesAccessModal}
                      onOpen={() => navigate(`/tccwork/equipo/${member.id}`)}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-white/[0.07] lg:hidden">
              {paginatedUsers.map((member) => (
                <MemberMobileRow
                  key={member.id}
                  member={member}
                  currentUser={authUser}
                  isAdmin={isAdmin}
                  actionUserId={actionUserId}
                  onToggleStatus={toggleMemberStatus}
                  onSalesAccess={openSalesAccessModal}
                  onOpen={() => navigate(`/tccwork/equipo/${member.id}`)}
                />
              ))}
            </div>
          </>
        )}

        {!loading && filteredUsers.length === 0 && (
          <EmptyTeam
            search={search}
            canCreate={isAdmin}
            onCreate={openCreateModal}
          />
        )}

        {!loading && filteredUsers.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            startItem={startItem}
            endItem={endItem}
            totalItems={filteredUsers.length}
            onPageChange={setCurrentPage}
          />
        )}
      </section>

      {showCreateModal && isAdmin && (
        <CreateMemberModal
          form={form}
          setForm={setForm}
          error={formError}
          successMessage={successMessage}
          loading={creating}
          onSubmit={createMember}
          onClose={closeCreateModal}
        />
      )}


      {salesAccessUser && isAdmin && (
        <SalesAccessModal
          member={salesAccessUser}
          form={salesAccessForm}
          setForm={setSalesAccessForm}
          error={salesAccessError}
          loading={savingSalesAccess}
          onSubmit={saveSalesAccess}
          onClose={closeSalesAccessModal}
        />
      )}
    </div>
  );
}

function StatItem({
  icon: Icon,
  label,
  value,
  description,
  accent = 'blue',
}) {
  const accents = {
    blue: {
      icon: 'border-blue-400/20 bg-blue-500/10 text-blue-300',
      line: 'bg-blue-500',
      dot: 'bg-blue-400',
    },
    emerald: {
      icon: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
      line: 'bg-emerald-400',
      dot: 'bg-emerald-400',
    },
    red: {
      icon: 'border-red-400/20 bg-red-500/10 text-red-300',
      line: 'bg-red-500',
      dot: 'bg-red-400',
    },
    violet: {
      icon: 'border-violet-400/20 bg-violet-500/10 text-violet-300',
      line: 'bg-violet-500',
      dot: 'bg-violet-400',
    },
  };

  const current = accents[accent] || accents.blue;

  return (
    <article className="relative flex min-h-[120px] items-center gap-4 overflow-hidden border-b border-white/[0.07] bg-[#111b2a] px-5 py-4 transition-colors hover:bg-[#132031] sm:[&:nth-child(odd)]:border-r xl:border-b-0 xl:border-r xl:last:border-r-0">
      <span className={`absolute bottom-0 left-0 top-0 w-[3px] ${current.line}`} />

      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border ${current.icon}`}>
        <Icon strokeWidth={1.8} className="h-[17px] w-[17px]" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={`h-1.5 w-1.5 rounded-full ${current.dot}`} />
          <p className="truncate text-[9px] font-semibold text-slate-400">{label}</p>
        </div>

        <p className="mt-1.5 truncate text-[23px] font-bold leading-none tracking-[-0.04em] text-white">
          {value}
        </p>

        <p className="mt-1.5 truncate text-[8px] text-slate-500">{description}</p>
      </div>
    </article>
  );
}

function TableHead({ children, align = 'left', className = '' }) {
  const alignment = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <th
      className={`whitespace-nowrap px-5 py-3.5 text-[8px] font-bold uppercase tracking-[0.09em] text-slate-500 ${alignment[align]} ${className}`}
    >
      {children}
    </th>
  );
}

function MemberTableRow({
  member,
  currentUser,
  isAdmin,
  actionUserId,
  onToggleStatus,
  onSalesAccess,
  onOpen,
}) {
  const memberships = member.project_memberships || [];
  const isCurrentUser = currentUser?.id === member.id;
  const isMainAdmin = member.role === 'admin';
  const isActive = member.status === 'active';

  const functions = Array.from(
    new Set(
      memberships
        .map((membership) => membership.function)
        .filter(Boolean)
    )
  );

  return (
    <tr className="group bg-[#111b2a] transition-colors duration-200 hover:bg-[#152338]">
      <td className="px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <MemberAvatar member={member} />

          <div className="min-w-0">
            <div className="flex min-w-0 items-center gap-2">
              <p className="truncate text-[11px] font-semibold text-slate-100 group-hover:text-white">
                {member.name}
              </p>

              {isCurrentUser && (
                <span className="shrink-0 rounded-full border border-blue-400/20 bg-blue-500/10 px-2 py-0.5 text-[7px] font-bold uppercase tracking-[0.08em] text-blue-300">
                  Tú
                </span>
              )}
            </div>

            <div className="mt-1 flex min-w-0 items-center gap-1.5 text-[8px] text-slate-500">
              <Mail className="h-3 w-3 shrink-0" />
              <span className="truncate">{member.email}</span>
            </div>
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <div className="flex flex-col items-start gap-1.5">
          <RoleBadge role={member.role} />

          {member.sales_enabled && (
            <SalesAccessBadge
              salesOnly={Boolean(member.sales_only)}
            />
          )}
        </div>
      </td>

      <td className="px-5 py-4">
        <StatusBadge active={isActive} />
      </td>

      <td className="px-5 py-4 text-center">
        <span className="inline-flex min-w-8 items-center justify-center rounded-[8px] border border-white/[0.07] bg-white/[0.04] px-2.5 py-1.5 text-[9px] font-semibold text-slate-300">
          {memberships.length}
        </span>
      </td>

      <td className="px-5 py-4">
        <FunctionsSummary functions={functions} />
      </td>

      <td className="px-3 py-4 text-left">
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpen}
            title="Ver perfil"
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-[8px] border border-blue-400/20 bg-blue-500/10 px-3 text-[8px] font-semibold text-blue-300 transition-all hover:border-blue-400/35 hover:bg-blue-500/20 hover:text-white"
          >
            <Eye className="h-3.5 w-3.5" />
            Ver
          </button>

          {isAdmin && !isMainAdmin && (
            <button
              type="button"
              onClick={() => onSalesAccess(member)}
              title="Configurar acceso a Ventas"
              className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-[8px] border px-2.5 text-[8px] font-semibold transition-all ${
                member.sales_enabled
                  ? member.sales_only
                    ? 'border-fuchsia-400/20 bg-fuchsia-500/[0.08] text-fuchsia-300 hover:bg-fuchsia-500/15'
                    : 'border-cyan-400/20 bg-cyan-500/[0.08] text-cyan-300 hover:bg-cyan-500/15'
                  : 'border-white/[0.07] bg-white/[0.035] text-slate-500 hover:border-cyan-400/20 hover:bg-cyan-500/[0.08] hover:text-cyan-300'
              }`}
            >
              <BadgeDollarSign className="h-3.5 w-3.5" />
              Ventas
            </button>
          )}

          {isAdmin && !isMainAdmin && (
            <button
              type="button"
              disabled={actionUserId === member.id}
              onClick={() => onToggleStatus(member)}
              title={isActive ? 'Desactivar' : 'Activar'}
              className={`flex h-8 w-8 items-center justify-center rounded-[8px] border transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                isActive
                  ? 'border-red-400/15 bg-red-500/[0.06] text-red-300 hover:border-red-400/30 hover:bg-red-500/12'
                  : 'border-emerald-400/15 bg-emerald-400/[0.06] text-emerald-300 hover:border-emerald-400/30 hover:bg-emerald-400/12'
              }`}
            >
              {isActive ? (
                <UserRoundX className="h-3.5 w-3.5" />
              ) : (
                <UserRoundCheck className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

function MemberMobileRow({
  member,
  currentUser,
  isAdmin,
  actionUserId,
  onToggleStatus,
  onSalesAccess,
  onOpen,
}) {
  const memberships = member.project_memberships || [];
  const isCurrentUser = currentUser?.id === member.id;
  const isMainAdmin = member.role === 'admin';
  const isActive = member.status === 'active';

  const functions = Array.from(
    new Set(
      memberships
        .map((membership) => membership.function)
        .filter(Boolean)
    )
  );

  return (
    <article className="bg-[#111b2a] p-4">
      <div className="flex items-center justify-start gap-3">
        <MemberAvatar member={member} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-[12px] font-semibold text-slate-100">{member.name}</p>

            {isCurrentUser && (
              <span className="rounded-full border border-blue-400/20 bg-blue-500/10 px-2 py-0.5 text-[7px] font-bold uppercase text-blue-300">
                Tú
              </span>
            )}
          </div>

          <p className="mt-1 truncate text-[9px] text-slate-500">{member.email}</p>
        </div>

        <StatusBadge active={isActive} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-[10px] border border-white/[0.07] bg-[#0d1726] p-3">
          <p className="text-[8px] font-semibold uppercase tracking-[0.08em] text-slate-600">Acceso</p>

          <div className="mt-2 flex flex-wrap gap-1.5">
            <RoleBadge role={member.role} />

            {member.sales_enabled && (
              <SalesAccessBadge
                salesOnly={Boolean(member.sales_only)}
              />
            )}
          </div>
        </div>

        <div className="rounded-[10px] border border-white/[0.07] bg-[#0d1726] p-3">
          <p className="text-[8px] font-semibold uppercase tracking-[0.08em] text-slate-600">Proyectos</p>
          <p className="mt-2 text-[13px] font-bold text-white">{memberships.length}</p>
        </div>
      </div>

      <div className="mt-3 rounded-[10px] border border-white/[0.07] bg-[#0d1726] p-3">
        <p className="text-[8px] font-semibold uppercase tracking-[0.08em] text-slate-600">Funciones</p>
        <div className="mt-2"><FunctionsSummary functions={functions} /></div>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="flex h-9 flex-1 items-center justify-center gap-2 rounded-[9px] border border-blue-400/20 bg-blue-500/10 text-[9px] font-semibold text-blue-300 transition hover:bg-blue-500/20 hover:text-white"
        >
          Ver perfil
          <ArrowRight className="h-3.5 w-3.5" />
        </button>

        {isAdmin && !isMainAdmin && (
          <button
            type="button"
            onClick={() => onSalesAccess(member)}
            title="Configurar Ventas"
            className={`flex h-9 items-center justify-center gap-1.5 rounded-[9px] border px-3 text-[8px] font-semibold transition ${
              member.sales_enabled
                ? member.sales_only
                  ? 'border-fuchsia-400/20 bg-fuchsia-500/[0.08] text-fuchsia-300'
                  : 'border-cyan-400/20 bg-cyan-500/[0.08] text-cyan-300'
                : 'border-white/[0.07] bg-white/[0.04] text-slate-500'
            }`}
          >
            <BadgeDollarSign className="h-3.5 w-3.5" />
            Ventas
          </button>
        )}

        {isAdmin && !isMainAdmin && (
          <button
            type="button"
            disabled={actionUserId === member.id}
            onClick={() => onToggleStatus(member)}
            className={`flex h-9 w-9 items-center justify-center rounded-[9px] border transition disabled:opacity-40 ${
              isActive
                ? 'border-red-400/15 bg-red-500/[0.06] text-red-300'
                : 'border-emerald-400/15 bg-emerald-400/[0.06] text-emerald-300'
            }`}
          >
            {isActive ? (
              <UserRoundX className="h-4 w-4" />
            ) : (
              <UserRoundCheck className="h-4 w-4" />
            )}
          </button>
        )}
      </div>
    </article>
  );
}

function MemberAvatar({ member }) {
  if (member.avatar) {
    return (
      <img
        src={member.avatar}
        alt={member.name}
        className="h-10 w-10 shrink-0 rounded-[10px] object-cover ring-1 ring-white/10"
      />
    );
  }

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-blue-400/20 bg-blue-500/10 text-[10px] font-bold text-blue-300">
      {getInitials(member.name) || <CircleUserRound className="h-4 w-4" />}
    </div>
  );
}

function RoleBadge({ role }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[7px] border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[8px] font-semibold text-slate-300">
      {role === 'admin' && <ShieldCheck className="h-3 w-3 text-blue-300" />}
      {getRoleLabel(role)}
    </span>
  );
}


function SalesAccessBadge({
  salesOnly = false,
}) {
  return (
    <span
      className={`
        inline-flex
        items-center
        gap-1.5
        rounded-[7px]
        border
        px-2.5
        py-1
        text-[7px]
        font-bold
        uppercase
        tracking-[0.07em]

        ${
          salesOnly
            ? `
                border-fuchsia-400/20
                bg-fuchsia-500/[0.08]
                text-fuchsia-300
              `
            : `
                border-cyan-400/20
                bg-cyan-500/[0.08]
                text-cyan-300
              `
        }
      `}
    >
      <BadgeDollarSign
        className="
          h-3
          w-3
        "
      />

      {salesOnly
        ? 'Solo ventas'
        : 'Vendedor'}
    </span>
  );
}


function StatusBadge({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[7px] border px-2.5 py-1 text-[8px] font-semibold ${
        active
          ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300'
          : 'border-red-400/20 bg-red-500/10 text-red-300'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-400' : 'bg-red-400'}`} />
      {active ? 'Activo' : 'Inactivo'}
    </span>
  );
}

function FunctionsSummary({ functions }) {
  if (!functions.length) {
    return <span className="text-[8px] text-slate-600">Sin asignaciones</span>;
  }

  const visible = functions.slice(0, 2);
  const extra = functions.length - visible.length;

  return (
    <div className="flex min-w-0 flex-wrap gap-1.5">
      {visible.map((item) => (
        <span
          key={item}
          className="inline-flex max-w-[130px] truncate rounded-[6px] border border-blue-400/15 bg-blue-500/[0.07] px-2 py-1 text-[7px] font-semibold text-blue-300"
        >
          {getFunctionLabel(item)}
        </span>
      ))}

      {extra > 0 && (
        <span className="inline-flex rounded-[6px] border border-white/[0.07] bg-white/[0.04] px-2 py-1 text-[7px] font-semibold text-slate-500">
          +{extra}
        </span>
      )}
    </div>
  );
}

function TeamLoading() {
  return (
    <div className="flex min-h-[300px] items-center justify-center bg-[#0d1623]">
      <div className="text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[12px] border border-blue-400/20 bg-blue-500/10">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-400/20 border-t-blue-400" />
        </div>
        <p className="mt-3 text-[10px] font-medium text-slate-500">Cargando equipo...</p>
      </div>
    </div>
  );
}

function EmptyTeam({ search, canCreate, onCreate }) {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center bg-[#0d1623] px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-[12px] border border-blue-400/20 bg-blue-500/10 text-blue-300">
        <UsersRound className="h-5 w-5" />
      </div>

      <h3 className="mt-4 text-[12px] font-semibold text-slate-200">
        {search ? 'No encontramos integrantes' : 'No hay integrantes registrados'}
      </h3>

      <p className="mt-1.5 max-w-[360px] text-[9px] leading-5 text-slate-500">
        {search
          ? 'Prueba con otro nombre, correo, proyecto o función.'
          : 'Registra integrantes para comenzar a organizar el equipo.'}
      </p>

      {canCreate && !search && (
        <button
          type="button"
          onClick={onCreate}
          className="mt-5 inline-flex h-9 items-center gap-2 rounded-[9px] bg-blue-600 px-4 text-[10px] font-semibold text-white transition hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          Crear integrante
        </button>
      )}
    </div>
  );
}

function Pagination({
  currentPage,
  totalPages,
  startItem,
  endItem,
  totalItems,
  onPageChange,
}) {
  const pages = getVisiblePages(currentPage, totalPages);

  return (
    <div className="flex flex-col gap-3 border-t border-white/[0.07] bg-[#0c1522] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <p className="text-[9px] font-medium text-slate-500">
        Mostrando <span className="font-semibold text-slate-300">{startItem}</span>
        {' - '}
        <span className="font-semibold text-slate-300">{endItem}</span>
        {' de '}
        <span className="font-semibold text-slate-300">{totalItems}</span>
      </p>

      <div className="flex items-center gap-1">
        <PaginationArrow
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          direction="left"
        />

        {pages.map((page, index) => {
          if (page === '...') {
            return (
              <span
                key={`ellipsis-${index}`}
                className="flex h-8 min-w-8 items-center justify-center px-1 text-[10px] text-slate-600"
              >
                ...
              </span>
            );
          }

          const active = page === currentPage;

          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className={`flex h-8 min-w-8 items-center justify-center rounded-[8px] border px-2 text-[9px] font-semibold transition-all ${
                active
                  ? 'border-blue-500 bg-blue-600 text-white shadow-[0_4px_12px_rgba(37,99,235,.25)]'
                  : 'border-white/[0.07] bg-white/[0.04] text-slate-400 hover:border-blue-400/20 hover:bg-blue-500/10 hover:text-blue-300'
              }`}
            >
              {page}
            </button>
          );
        })}

        <PaginationArrow
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          direction="right"
        />
      </div>
    </div>
  );
}

function PaginationArrow({ disabled, onClick, direction }) {
  const Icon = direction === 'left' ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-white/[0.07] bg-white/[0.04] text-slate-500 transition-all hover:border-blue-400/20 hover:bg-blue-500/10 hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-30"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

function getVisiblePages(currentPage, totalPages) {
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

function SalesAccessModal({
  member,
  form,
  setForm,
  error,
  loading,
  onSubmit,
  onClose,
}) {
  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/88 p-4 backdrop-blur-md"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <form
        onSubmit={onSubmit}
        className="w-full max-w-[600px] overflow-hidden rounded-[18px] border border-white/[0.09] bg-[#0f1724] shadow-[0_35px_110px_rgba(0,0,0,.62)]"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] bg-[#111c2b] px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <MemberAvatar member={member} />

            <div className="min-w-0">
              <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-cyan-300">
                Acceso comercial
              </p>

              <h2 className="mt-0.5 truncate text-[17px] font-bold text-white">
                {member.name}
              </h2>

              <p className="mt-0.5 truncate text-[8px] text-slate-500">
                {member.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-white/[0.08] bg-white/[0.03] text-slate-500 transition hover:bg-white/[0.07] hover:text-white disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <div className="rounded-[14px] border border-cyan-400/15 bg-[linear-gradient(135deg,rgba(6,182,212,.07),rgba(99,102,241,.04))] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border border-cyan-400/20 bg-cyan-500/10 text-cyan-300">
                <BadgeDollarSign className="h-4 w-4" />
              </div>

              <div>
                <p className="text-[10px] font-bold text-white">
                  Módulo Ventas
                </p>

                <p className="mt-1 text-[8px] leading-4 text-slate-500">
                  Habilita Ventas sin alterar las funciones que el integrante ya tenga dentro de sus proyectos.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  setForm((current) => {
                    const enabled = !current.sales_enabled;

                    return {
                      ...current,
                      sales_enabled: enabled,
                      sales_only: enabled
                        ? current.sales_only
                        : false,
                    };
                  })
                }
                className={`flex w-full items-center justify-between gap-4 rounded-[11px] border px-4 py-3.5 text-left transition ${
                  form.sales_enabled
                    ? 'border-cyan-400/25 bg-cyan-500/[0.09]'
                    : 'border-white/[0.07] bg-[#0d1726] hover:border-white/[0.12]'
                }`}
              >
                <div>
                  <p className={`text-[9px] font-semibold ${
                    form.sales_enabled
                      ? 'text-cyan-200'
                      : 'text-slate-300'
                  }`}>
                    Habilitar módulo Ventas
                  </p>

                  <p className="mt-1 text-[7px] leading-4 text-slate-600">
                    Tendrá acceso a su tarjeta comercial, clientes confirmados y comisiones.
                  </p>
                </div>

                <SwitchVisual
                  active={form.sales_enabled}
                  tone="cyan"
                />
              </button>

              <button
                type="button"
                disabled={!form.sales_enabled}
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    sales_only: !current.sales_only,
                  }))
                }
                className={`flex w-full items-center justify-between gap-4 rounded-[11px] border px-4 py-3.5 text-left transition disabled:cursor-not-allowed disabled:opacity-35 ${
                  form.sales_only
                    ? 'border-fuchsia-400/25 bg-fuchsia-500/[0.08]'
                    : 'border-white/[0.07] bg-[#0d1726]'
                }`}
              >
                <div>
                  <p className={`text-[9px] font-semibold ${
                    form.sales_only
                      ? 'text-fuchsia-200'
                      : 'text-slate-300'
                  }`}>
                    Usuario exclusivamente vendedor
                  </p>

                  <p className="mt-1 text-[7px] leading-4 text-slate-600">
                    Úsalo para vendedores que no trabajan como Planner, Diseño, Front-End, Backend u otra función técnica.
                  </p>
                </div>

                <SwitchVisual
                  active={form.sales_only}
                  tone="fuchsia"
                />
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <CommercialSummary
              label="Rol actual"
              value={getRoleLabel(member.role)}
            />

            <CommercialSummary
              label="Ventas"
              value={
                form.sales_enabled
                  ? 'Habilitado'
                  : 'Sin acceso'
              }
              accent={
                form.sales_enabled
                  ? 'cyan'
                  : 'default'
              }
            />

            <CommercialSummary
              label="Modo"
              value={
                !form.sales_enabled
                  ? '—'
                  : form.sales_only
                    ? 'Solo ventas'
                    : 'Combinado'
              }
              accent={
                form.sales_only
                  ? 'fuchsia'
                  : form.sales_enabled
                    ? 'cyan'
                    : 'default'
              }
            />
          </div>

          {form.sales_only && (
            <div className="mt-4 rounded-[11px] border border-fuchsia-400/15 bg-fuchsia-500/[0.05] px-4 py-3">
              <p className="text-[8px] leading-4 text-fuchsia-200/80">
                Al guardar como vendedor exclusivo, su rol general se manejará como Integrante. Las asignaciones históricas de proyectos no se eliminan automáticamente.
              </p>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-[11px] border border-red-400/20 bg-red-500/10 px-4 py-3 text-[9px] font-medium text-red-300">
              {error}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-white/[0.07] bg-[#0d1623] px-5 py-4">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="h-9 rounded-[9px] border border-white/[0.08] bg-white/[0.03] px-4 text-[9px] font-semibold text-slate-400 transition hover:bg-white/[0.07] hover:text-white disabled:opacity-40"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-[9px] border border-cyan-400/20 bg-cyan-600 px-4 text-[9px] font-bold text-white shadow-[0_8px_24px_rgba(8,145,178,.20)] transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <BadgeDollarSign className="h-3.5 w-3.5" />
            {loading
              ? 'Guardando...'
              : 'Guardar acceso'}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}


function SwitchVisual({
  active,
  tone = 'cyan',
}) {
  const activeClass =
    tone === 'fuchsia'
      ? 'border-fuchsia-300/30 bg-fuchsia-500/25'
      : 'border-cyan-300/30 bg-cyan-500/25';

  const dotClass =
    tone === 'fuchsia'
      ? 'bg-fuchsia-200 shadow-[0_0_10px_rgba(232,121,249,.40)]'
      : 'bg-cyan-200 shadow-[0_0_10px_rgba(103,232,249,.45)]';

  return (
    <span
      className={`relative h-5 w-9 shrink-0 rounded-full border transition ${
        active
          ? activeClass
          : 'border-white/[0.10] bg-white/[0.04]'
      }`}
    >
      <span
        className={`absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full transition-all ${
          active
            ? `left-[18px] ${dotClass}`
            : 'left-[2px] bg-slate-500'
        }`}
      />
    </span>
  );
}


function CommercialSummary({
  label,
  value,
  accent = 'default',
}) {
  const valueClass =
    accent === 'fuchsia'
      ? 'text-fuchsia-300'
      : accent === 'cyan'
        ? 'text-cyan-300'
        : 'text-slate-300';

  return (
    <div className="rounded-[10px] border border-white/[0.07] bg-[#0d1726] p-3">
      <p className="text-[7px] font-bold uppercase tracking-[0.09em] text-slate-600">
        {label}
      </p>

      <p className={`mt-1.5 truncate text-[9px] font-semibold ${valueClass}`}>
        {value}
      </p>
    </div>
  );
}


function CreateMemberModal({
  form,
  setForm,
  error,
  successMessage,
  loading,
  onSubmit,
  onClose,
}) {
  const passwordsMatch =
    Boolean(form.password) &&
    Boolean(form.password_confirmation) &&
    form.password ===
      form.password_confirmation;

  const passwordReady =
    String(form.password || '').length >= 8;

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
              <UserRound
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
                Gestión de equipo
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
                Nuevo integrante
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
            FORMULARIO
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

                lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)]
              "
            >
              {/* ==================================================
                  IZQUIERDA - IDENTIDAD Y ACCESO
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
                    <UserRoundCheck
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
                      Datos del integrante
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
                    Registra su identidad y define el nivel de acceso general.
                  </p>
                </div>

                <div
                  className="
                    mt-4
                    space-y-4
                  "
                >
                  <FormField
                    label="Nombre completo"
                    required
                  >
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
                      <UserRound
                        className="
                          h-4
                          w-4
                          shrink-0
                          text-slate-500
                        "
                      />

                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(event) =>
                          setForm(
                            (current) => ({
                              ...current,
                              name:
                                event.target.value,
                            })
                          )
                        }
                        placeholder="Ej. Gilbert Rodríguez"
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
                  </FormField>

                  <FormField
                    label="Correo"
                    required
                  >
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
                      <Mail
                        className="
                          h-4
                          w-4
                          shrink-0
                          text-slate-500
                        "
                      />

                      <input
                        type="email"
                        required
                        autoComplete="off"
                        value={form.email}
                        onChange={(event) =>
                          setForm(
                            (current) => ({
                              ...current,
                              email:
                                event.target.value,
                            })
                          )
                        }
                        placeholder="correo@ejemplo.com"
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
                  </FormField>

                  <div
                    className="
                      grid
                      gap-3

                      sm:grid-cols-2
                    "
                  >
                    <FormField
                      label="Tipo de acceso"
                      required
                    >
                      <select
                        value={form.role}
                        onChange={(event) =>
                          setForm(
                            (current) => ({
                              ...current,
                              role:
                                event.target.value,
                            })
                          )
                        }
                        className={inputClass}
                      >
                        <option value="programmer">
                          Integrante
                        </option>

                        <option value="subadmin">
                          Subadministrador
                        </option>
                      </select>
                    </FormField>

                    <FormField
                      label="Estado inicial"
                      required
                    >
                      <select
                        value={form.status}
                        onChange={(event) =>
                          setForm(
                            (current) => ({
                              ...current,
                              status:
                                event.target.value,
                            })
                          )
                        }
                        className={inputClass}
                      >
                        <option value="active">
                          Activo
                        </option>

                        <option value="inactive">
                          Inactivo
                        </option>
                      </select>
                    </FormField>
                  </div>

                  {/* ==================================================
                      ACCESO COMERCIAL
                  ================================================== */}

                  <div
                    className="
                      rounded-[13px]
                      border
                      border-cyan-400/15
                      bg-[linear-gradient(135deg,rgba(6,182,212,.07),rgba(99,102,241,.04))]
                      p-4
                    "
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="
                          flex
                          h-9
                          w-9
                          shrink-0
                          items-center
                          justify-center
                          rounded-[10px]
                          border
                          border-cyan-400/20
                          bg-cyan-500/10
                          text-cyan-300
                        "
                      >
                        <BadgeDollarSign
                          className="
                            h-4
                            w-4
                          "
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-[9px] font-bold text-white">
                          Acceso comercial
                        </p>

                        <p className="mt-1 text-[8px] leading-4 text-slate-500">
                          Habilita el módulo Ventas para este usuario sin mezclarlo con sus funciones técnicas.
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setForm(
                            (current) => {
                              const enabled =
                                !current.sales_enabled;

                              return {
                                ...current,
                                sales_enabled:
                                  enabled,
                                sales_only:
                                  enabled
                                    ? current.sales_only
                                    : false,
                              };
                            }
                          )
                        }
                        className={`
                          flex
                          w-full
                          items-center
                          justify-between
                          gap-4
                          rounded-[11px]
                          border
                          px-3.5
                          py-3
                          text-left
                          transition

                          ${
                            form.sales_enabled
                              ? `
                                  border-cyan-400/25
                                  bg-cyan-500/[0.09]
                                `
                              : `
                                  border-white/[0.07]
                                  bg-[#0d1726]
                                  hover:border-white/[0.12]
                                `
                          }
                        `}
                      >
                        <div className="min-w-0">
                          <p
                            className={`
                              text-[8px]
                              font-semibold

                              ${
                                form.sales_enabled
                                  ? 'text-cyan-200'
                                  : 'text-slate-300'
                              }
                            `}
                          >
                            Habilitar módulo Ventas
                          </p>

                          <p className="mt-1 text-[7px] leading-4 text-slate-600">
                            Puede captar clientes y consultar su tarjeta comercial.
                          </p>
                        </div>

                        <span
                          className={`
                            relative
                            h-5
                            w-9
                            shrink-0
                            rounded-full
                            border
                            transition

                            ${
                              form.sales_enabled
                                ? `
                                    border-cyan-300/30
                                    bg-cyan-500/25
                                  `
                                : `
                                    border-white/[0.10]
                                    bg-white/[0.04]
                                  `
                            }
                          `}
                        >
                          <span
                            className={`
                              absolute
                              top-1/2
                              h-3.5
                              w-3.5
                              -translate-y-1/2
                              rounded-full
                              transition-all

                              ${
                                form.sales_enabled
                                  ? `
                                      left-[18px]
                                      bg-cyan-200
                                      shadow-[0_0_10px_rgba(103,232,249,.45)]
                                    `
                                  : `
                                      left-[2px]
                                      bg-slate-500
                                    `
                              }
                            `}
                          />
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={
                          !form.sales_enabled
                        }
                        onClick={() =>
                          setForm(
                            (current) => ({
                              ...current,
                              sales_only:
                                !current.sales_only,
                              role:
                                !current.sales_only
                                  ? 'programmer'
                                  : current.role,
                            })
                          )
                        }
                        className={`
                          flex
                          w-full
                          items-center
                          justify-between
                          gap-4
                          rounded-[11px]
                          border
                          px-3.5
                          py-3
                          text-left
                          transition

                          ${
                            form.sales_only
                              ? `
                                  border-fuchsia-400/25
                                  bg-fuchsia-500/[0.08]
                                `
                              : `
                                  border-white/[0.07]
                                  bg-[#0d1726]
                                `
                          }

                          disabled:cursor-not-allowed
                          disabled:opacity-35
                        `}
                      >
                        <div className="min-w-0">
                          <p
                            className={`
                              text-[8px]
                              font-semibold

                              ${
                                form.sales_only
                                  ? 'text-fuchsia-200'
                                  : 'text-slate-300'
                              }
                            `}
                          >
                            Usuario exclusivamente vendedor
                          </p>

                          <p className="mt-1 text-[7px] leading-4 text-slate-600">
                            Al iniciar sesión solo tendrá acceso al módulo Ventas y a su cuenta.
                          </p>
                        </div>

                        <span
                          className={`
                            relative
                            h-5
                            w-9
                            shrink-0
                            rounded-full
                            border
                            transition

                            ${
                              form.sales_only
                                ? `
                                    border-fuchsia-300/30
                                    bg-fuchsia-500/25
                                  `
                                : `
                                    border-white/[0.10]
                                    bg-white/[0.04]
                                  `
                            }
                          `}
                        >
                          <span
                            className={`
                              absolute
                              top-1/2
                              h-3.5
                              w-3.5
                              -translate-y-1/2
                              rounded-full
                              transition-all

                              ${
                                form.sales_only
                                  ? `
                                      left-[18px]
                                      bg-fuchsia-200
                                      shadow-[0_0_10px_rgba(232,121,249,.40)]
                                    `
                                  : `
                                      left-[2px]
                                      bg-slate-500
                                    `
                              }
                            `}
                          />
                        </span>
                      </button>

                      {form.sales_enabled && (
                        <div
                          className="
                            rounded-[9px]
                            border
                            border-white/[0.06]
                            bg-black/10
                            px-3
                            py-2.5
                          "
                        >
                          <p className="text-[7px] leading-4 text-slate-500">
                            {form.sales_only
                              ? 'Configuración: vendedor puro. No necesita asignación técnica en proyectos.'
                              : 'Configuración: integrante + vendedor. Conserva su acceso y puede trabajar también en Ventas.'}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    className="
                      rounded-[11px]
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
                      <ShieldCheck
                        className="
                          mt-0.5
                          h-4
                          w-4
                          shrink-0
                          text-blue-300
                        "
                      />

                      <div>
                        <p
                          className="
                            text-[8px]
                            font-semibold
                            text-slate-300
                          "
                        >
                          Permisos generales
                        </p>

                        <p
                          className="
                            mt-1
                            text-[8px]
                            leading-4
                            text-slate-500
                          "
                        >
                          Diseño, Front-End, Backend, Planificación y demás funciones se asignan dentro de cada proyecto.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* ==================================================
                  DERECHA - SEGURIDAD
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
                    <KeyRound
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
                      Seguridad de acceso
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
                    Crea una contraseña temporal para el primer acceso.
                  </p>
                </div>

                <div
                  className="
                    mt-4
                    space-y-4
                  "
                >
                  <FormField
                    label="Contraseña temporal"
                    required
                  >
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
                      <KeyRound
                        className="
                          h-4
                          w-4
                          shrink-0
                          text-blue-400
                        "
                      />

                      <input
                        type="password"
                        required
                        autoComplete="new-password"
                        value={form.password}
                        onChange={(event) =>
                          setForm(
                            (current) => ({
                              ...current,
                              password:
                                event.target.value,
                            })
                          )
                        }
                        placeholder="Mínimo 8 caracteres"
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
                  </FormField>

                  <FormField
                    label="Confirmar contraseña"
                    required
                  >
                    <div
                      className={`
                        flex
                        h-11
                        items-center
                        gap-2.5
                        rounded-[10px]
                        border
                        bg-[#0f1928]
                        px-3.5

                        transition

                        focus-within:ring-4

                        ${
                          form.password_confirmation
                            ? passwordsMatch
                              ? `
                                  border-emerald-400/25
                                  focus-within:ring-emerald-500/10
                                `
                              : `
                                  border-red-400/25
                                  focus-within:ring-red-500/10
                                `
                            : `
                                border-white/[0.08]
                                focus-within:border-blue-400/35
                                focus-within:ring-blue-500/10
                              `
                        }
                      `}
                    >
                      <KeyRound
                        className={`
                          h-4
                          w-4
                          shrink-0

                          ${
                            form.password_confirmation
                              ? passwordsMatch
                                ? 'text-emerald-300'
                                : 'text-red-300'
                              : 'text-blue-400'
                          }
                        `}
                      />

                      <input
                        type="password"
                        required
                        autoComplete="new-password"
                        value={
                          form.password_confirmation
                        }
                        onChange={(event) =>
                          setForm(
                            (current) => ({
                              ...current,
                              password_confirmation:
                                event.target.value,
                            })
                          )
                        }
                        placeholder="Repite la contraseña"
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
                  </FormField>

                  <div
                    className="
                      rounded-[11px]
                      border
                      border-white/[0.07]
                      bg-[#0d1726]
                      p-3.5
                    "
                  >
                    <p
                      className="
                        text-[8px]
                        font-semibold
                        text-slate-300
                      "
                    >
                      Requisitos
                    </p>

                    <div
                      className="
                        mt-3
                        space-y-2
                      "
                    >
                      <PasswordCheck
                        ok={passwordReady}
                        text="Mínimo 8 caracteres"
                      />

                      <PasswordCheck
                        ok={
                          /[A-Z]/.test(
                            form.password || ''
                          )
                        }
                        text="Al menos una mayúscula"
                      />

                      <PasswordCheck
                        ok={
                          /[a-z]/.test(
                            form.password || ''
                          )
                        }
                        text="Al menos una minúscula"
                      />

                      <PasswordCheck
                        ok={
                          /\d/.test(
                            form.password || ''
                          )
                        }
                        text="Al menos un número"
                      />

                      <PasswordCheck
                        ok={passwordsMatch}
                        text="Las contraseñas coinciden"
                      />
                    </div>
                  </div>

                  <div
                    className="
                      rounded-[11px]
                      border
                      border-blue-400/15
                      bg-blue-500/[0.05]
                      p-3.5
                    "
                  >
                    <p
                      className="
                        text-[8px]
                        font-semibold
                        text-slate-300
                      "
                    >
                      Resumen de la cuenta
                    </p>

                    <div
                      className="
                        mt-3
                        space-y-2
                        text-[8px]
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
                        <span className="text-slate-600">
                          Acceso
                        </span>

                        <span
                          className="
                            font-semibold
                            text-slate-300
                          "
                        >
                          {getRoleLabel(
                            form.role
                          )}
                        </span>
                      </div>

                      <div
                        className="
                          flex
                          items-center
                          justify-between
                          gap-3
                        "
                      >
                        <span className="text-slate-600">
                          Estado
                        </span>

                        <span
                          className={`
                            font-semibold

                            ${
                              form.status ===
                              'active'
                                ? 'text-emerald-300'
                                : 'text-red-300'
                            }
                          `}
                        >
                          {form.status ===
                          'active'
                            ? 'Activo'
                            : 'Inactivo'}
                        </span>
                      </div>

                      <div
                        className="
                          flex
                          items-center
                          justify-between
                          gap-3
                        "
                      >
                        <span className="text-slate-600">
                          Ventas
                        </span>

                        <span
                          className={`
                            font-semibold

                            ${
                              form.sales_enabled
                                ? form.sales_only
                                  ? 'text-fuchsia-300'
                                  : 'text-cyan-300'
                                : 'text-slate-500'
                            }
                          `}
                        >
                          {!form.sales_enabled
                            ? 'Sin acceso'
                            : form.sales_only
                              ? 'Solo ventas'
                              : 'Habilitado'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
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
                  font-medium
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
                  bg-emerald-400/10
                  px-4
                  py-3
                  text-[9px]
                  font-medium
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
              ) : (
                <Plus
                  className="
                    h-3.5
                    w-3.5
                  "
                />
              )}

              {loading
                ? 'Creando...'
                : 'Crear integrante'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}


function PasswordCheck({
  ok,
  text,
}) {
  return (
    <div
      className="
        flex
        items-center
        gap-2
      "
    >
      <span
        className={`
          flex
          h-4
          w-4
          shrink-0
          items-center
          justify-center
          rounded-full
          border

          ${
            ok
              ? `
                  border-emerald-400/25
                  bg-emerald-500/10
                  text-emerald-300
                `
              : `
                  border-white/[0.08]
                  bg-white/[0.03]
                  text-slate-600
                `
          }
        `}
      >
        {ok && (
          <CheckCircle2
            className="
              h-3
              w-3
            "
          />
        )}
      </span>

      <span
        className={`
          text-[8px]

          ${
            ok
              ? 'text-emerald-300'
              : 'text-slate-500'
          }
        `}
      >
        {text}
      </span>
    </div>
  );
}


const inputClass =
  'h-11 w-full rounded-[10px] border border-white/[0.08] bg-[#0d1726] px-3.5 text-[10px] font-medium text-slate-200 outline-none transition-all placeholder:text-slate-600 hover:border-white/[0.12] focus:border-blue-400/35 focus:bg-[#101c2d] focus:ring-4 focus:ring-blue-500/10';

const inputWrapperClass =
  'flex h-11 items-center gap-2.5 rounded-[10px] border border-white/[0.08] bg-[#0d1726] px-3.5 transition-all hover:border-white/[0.12] focus-within:border-blue-400/35 focus-within:bg-[#101c2d] focus-within:ring-4 focus-within:ring-blue-500/10';

function FormField({ label, required = false, children }) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.08em] text-slate-500">
        {label}
        {required && <span className="text-blue-400">*</span>}
      </span>
      {children}
    </label>
  );
}