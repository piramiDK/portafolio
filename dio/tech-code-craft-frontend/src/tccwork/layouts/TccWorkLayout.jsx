import {
  useEffect,
  useState,
} from 'react';

import {
  NavLink,
  Outlet,
  useLocation,
} from 'react-router-dom';

import {
  LayoutDashboard,
  BriefcaseBusiness,
  UsersRound,
  CalendarDays,
  ReceiptText,
  Megaphone,
  BadgeDollarSign,
  CircleUserRound,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

import { useTccWorkAuth } from '../context/TccWorkAuthContext';
import NotificationsBell from '../components/NotificationsBell';
import tccLogo from '../../assets/logo.png';


/* =========================================================
   NAVEGACIÓN
========================================================= */

const links = [
  {
    to: '/tccwork/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    to: '/tccwork/proyectos',
    label: 'Proyectos',
    icon: BriefcaseBusiness,
  },
  {
    to: '/tccwork/equipo',
    label: 'Equipo',
    icon: UsersRound,
  },
  {
    to: '/tccwork/calendario',
    label: 'Calendario',
    icon: CalendarDays,
  },
  {
    to: '/tccwork/finanzas',
    label: 'Finanzas',
    icon: ReceiptText,
  },
  {
    to: '/tccwork/marketing',
    label: 'Marketing',
    icon: Megaphone,
  },
  {
    to: '/tccwork/ventas',
    label: 'Ventas',
    icon: BadgeDollarSign,
    sales: true,
  },
  
];


/* =========================================================
   HELPERS
========================================================= */

function getRoleLabel(role) {
  const labels = {
    admin: 'Administrador',
    subadmin: 'Subadministrador',
    programmer: 'Integrante',
  };

  return (
    labels[role] ||
    role ||
    'Usuario'
  );
}


function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) =>
      word
        .charAt(0)
        .toUpperCase()
    )
    .join('');
}


/* =========================================================
   AVATAR
========================================================= */

function UserAvatar({
  user,
  size = 'md',
  dark = false,
}) {
  const sizes = {
    sm: 'h-9 w-9 text-[11px]',
    md: 'h-10 w-10 text-xs',
  };

  const sizeClass =
    sizes[size] ||
    sizes.md;


  if (user?.avatar) {
    return (
      <img
        src={user.avatar}
        alt={
          user?.name ||
          'Usuario'
        }
        className={`
          ${sizeClass}
          shrink-0
          rounded-[10px]
          object-cover

          ${
            dark
              ? `
                  ring-1
                  ring-white/10
                `
              : `
                  ring-1
                  ring-slate-300
                `
          }
        `}
      />
    );
  }


  return (
    <div
      className={`
        ${sizeClass}

        flex
        shrink-0
        items-center
        justify-center
        rounded-[10px]
        border
        font-semibold

        ${
          dark
            ? `
                border-white/10
                bg-white/[0.06]
                text-slate-100
              `
            : `
                border-slate-300
                bg-white
                text-slate-700
                shadow-sm
              `
        }
      `}
    >
      {getInitials(
        user?.name
      ) || (
        <CircleUserRound
          className="h-5 w-5"
        />
      )}
    </div>
  );
}


/* =========================================================
   BRAND
========================================================= */

function Brand({
  homePath = '/tccwork/dashboard',
}) {
  return (
    <NavLink
      to={homePath}
      className="
        group
        flex
        h-16
        shrink-0
        items-center
        px-5
        transition-all
        duration-300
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
        {/* LOGO */}
        <div
          className="
            relative
            flex
            h-12
            w-12
            shrink-0
            items-center
            justify-center
            rounded-[14px]
            bg-transparent
            transition-all
            duration-300

            group-hover:-translate-y-[1px]
            group-hover:scale-[1.04]
          "
        >
          {/* Glow suave */}
          <div
            className="
              absolute
              inset-0
              rounded-[14px]
              bg-blue-500/10
              blur-md
              opacity-70
              transition-all
              duration-300

              group-hover:bg-cyan-400/15
              group-hover:opacity-100
            "
          />

          <img
            src={tccLogo}
            alt="Tech Code Craft"
            className="
              relative
              z-10
              h-[42px]
              w-[42px]
              object-contain
              drop-shadow-[0_0_12px_rgba(34,211,238,.22)]
              transition-all
              duration-300

              group-hover:rotate-[6deg]
              group-hover:scale-110
            "
          />
        </div>

        {/* TEXTO */}
        <div className="min-w-0">
          <div
            className="
              truncate
              text-[15px]
              font-semibold
              tracking-[-0.025em]
              text-white
              transition-colors
              duration-300
              group-hover:text-blue-100
            "
          >
            TCC Work
          </div>

          <div
            className="
              mt-[2px]
              truncate
              text-[10px]
              font-medium
              text-slate-500
              transition-colors
              duration-300
              group-hover:text-slate-400
            "
          >
            Tech Code Craft
          </div>
        </div>
      </div>
    </NavLink>
  );
}


/* =========================================================
   NAVEGACIÓN LATERAL
========================================================= */

function SidebarNavigation({
  onNavigate,
  user,
  salesOnly = false,
  salesEnabled = false,
}) {
  return (
    <nav
      className="
        flex-1
        px-3
        py-5
      "
    >
      <div className="space-y-1.5">

        {links
          .filter((item) => {
            if (salesOnly) {
              return item.sales === true;
            }

            if (
              item.sales &&
              !salesEnabled
            ) {
              return false;
            }

            if (
              user?.role ===
                'programmer' &&
              item.to ===
                '/tccwork/proyectos'
            ) {
              return false;
            }

            return true;
          })
          .map(
          (item) => {

            const Icon =
              item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                className={({
                  isActive,
                }) =>
                  `
                    group
                    relative
                    flex
                    h-12
                    items-center
                    gap-3
                    overflow-hidden
                    rounded-[11px]
                    px-3
                    text-[13px]
                    font-medium

                    transition-all
                    duration-200

                    ${
                      isActive
                        ? `
                            bg-white/[0.09]
                            text-white
                            shadow-[inset_0_0_0_1px_rgba(255,255,255,.035)]
                          `
                        : `
                            text-slate-400
                            hover:bg-white/[0.045]
                            hover:text-slate-100
                          `
                    }
                  `
                }
              >

                {({
                  isActive,
                }) => (
                  <>

                    {/* INDICADOR ACTIVO */}
                    {isActive && (
                      <span
                        className="
                          absolute
                          bottom-2.5
                          left-0
                          top-2.5
                          w-[2px]
                          rounded-r-full
                          bg-blue-400
                          shadow-[0_0_12px_rgba(96,165,250,.70)]
                        "
                      />
                    )}


                    {/* CONTENEDOR DEL ICONO */}
                    <div
                      className={`
                        relative
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-[10px]

                        transition-all
                        duration-200

                        ${
                          isActive
                            ? `
                                bg-blue-500/12
                                text-blue-400
                                shadow-[0_0_18px_rgba(59,130,246,.10)]
                              `
                            : `
                                bg-transparent
                                text-slate-500

                                group-hover:bg-white/[0.05]
                                group-hover:text-blue-300
                                group-hover:shadow-[0_0_16px_rgba(59,130,246,.08)]
                              `
                        }
                      `}
                    >

                      {/* GLOW DEL ACTIVO */}
                      {isActive && (
                        <span
                          className="
                            pointer-events-none
                            absolute
                            inset-1
                            rounded-full
                            bg-blue-400/10
                            blur-md
                          "
                        />
                      )}


                      <Icon
                        strokeWidth={
                          isActive
                            ? 2
                            : 1.8
                        }
                        className={`
                          relative
                          z-10
                          h-[18px]
                          w-[18px]

                          transition-all
                          duration-200

                          ${
                            isActive
                              ? `
                                  scale-[1.05]
                                  text-blue-400
                                `
                              : `
                                  group-hover:scale-110
                                  group-hover:-translate-y-[1px]
                                `
                          }
                        `}
                      />

                    </div>


                    {/* TEXTO */}
                    <span
                      className={`
                        min-w-0
                        flex-1
                        truncate

                        transition-all
                        duration-200

                        ${
                          isActive
                            ? `
                                font-semibold
                                text-white
                              `
                            : `
                                group-hover:translate-x-[1px]
                                group-hover:text-slate-200
                              `
                        }
                      `}
                    >
                      {item.label}
                    </span>


                    {/* PUNTO ACTIVO */}
                    {isActive && (
                      <span
                        className="
                          h-1.5
                          w-1.5
                          shrink-0
                          rounded-full
                          bg-blue-400
                          shadow-[0_0_8px_rgba(96,165,250,.75)]
                        "
                      />
                    )}

                  </>
                )}

              </NavLink>
            );
          }
        )}

      </div>
    </nav>
  );
}


/* =========================================================
   SIDEBAR
========================================================= */

function Sidebar({
  user,
  logout,
  mobile = false,
  onNavigate,
  salesOnly = false,
  salesEnabled = false,
}) {
  return (
    <aside
      className={`
        flex
        h-full
        w-[252px]
        shrink-0
        flex-col
        border-r
        border-white/[0.06]
        bg-[#09111f]
        text-white

        ${
          mobile
            ? ''
            : `
                hidden
                lg:sticky
                lg:top-0
                lg:flex
                lg:h-screen
              `
        }
      `}
    >

      <Brand
        homePath={
          salesOnly
            ? '/tccwork/ventas'
            : '/tccwork/dashboard'
        }
      />


      <div
        className="
          h-px
          bg-white/[0.06]
        "
      />


      <SidebarNavigation
        onNavigate={
          onNavigate
        }
        user={user}
        salesOnly={salesOnly}
        salesEnabled={salesEnabled}
      />

    </aside>
  );
}


/* =========================================================
   LAYOUT
========================================================= */

export default function TccWorkLayout() {
  const {
    user,
    logout,
  } =
    useTccWorkAuth();


  const location =
    useLocation();


  const isAdmin =
    user?.role === 'admin';

  const isSubadmin =
    user?.role === 'subadmin';

  const salesEnabled =
    isAdmin ||
    isSubadmin ||
    Boolean(user?.sales_enabled);

  const salesOnly =
    !isAdmin &&
    !isSubadmin &&
    Boolean(user?.sales_only);


  const [
    mobileMenuOpen,
    setMobileMenuOpen,
  ] =
    useState(false);


  /* =======================================================
     CERRAR DRAWER AL CAMBIAR DE RUTA
  ======================================================= */

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [
    location.pathname,
  ]);


  /* =======================================================
     BLOQUEAR SCROLL
  ======================================================= */

  useEffect(() => {
    if (!mobileMenuOpen) {
      document.body.style.overflow =
        '';

      return;
    }


    document.body.style.overflow =
      'hidden';


    return () => {
      document.body.style.overflow =
        '';
    };
  }, [
    mobileMenuOpen,
  ]);


  /* =======================================================
     UI
  ======================================================= */

  return (
    <div
      className="
        min-h-[100dvh]
         bg-[#0f1724]
        text-slate-900
      "
    >

      <div
        className="
          flex
          min-h-[100dvh]
        "
      >

        {/* =================================================
            SIDEBAR DESKTOP
        ================================================= */}

        <Sidebar
          user={user}
          logout={logout}
          salesOnly={salesOnly}
          salesEnabled={salesEnabled}
        />


        {/* =================================================
            SIDEBAR MOBILE
        ================================================= */}

        {mobileMenuOpen && (
          <div
            className="
              fixed
              inset-0
              z-[80]
              lg:hidden
            "
          >

            {/* OVERLAY */}
            <button
              type="button"
              aria-label="Cerrar menú"
              onClick={() =>
                setMobileMenuOpen(
                  false
                )
              }
              className="
                absolute
                inset-0
                bg-slate-950/60
                backdrop-blur-[3px]
              "
            />


            {/* DRAWER */}
            <div
              className="
                absolute
                bottom-0
                left-0
                top-0
                w-[280px]
                max-w-[86vw]
                shadow-[24px_0_60px_rgba(0,0,0,.30)]
              "
            >

              <Sidebar
                user={user}
                logout={logout}
                mobile
                salesOnly={salesOnly}
                salesEnabled={salesEnabled}
                onNavigate={() =>
                  setMobileMenuOpen(
                    false
                  )
                }
              />


              <button
                type="button"
                aria-label="Cerrar menú"
                onClick={() =>
                  setMobileMenuOpen(
                    false
                  )
                }
                className="
                  absolute
                  right-4
                  top-[14px]
                  flex
                  h-9
                  w-9
                  items-center
                  justify-center
                  rounded-[9px]
                  border
                  border-white/[0.07]
                  bg-white/[0.05]
                  text-slate-400
                  transition-all
                  duration-200

                  hover:bg-white/[0.10]
                  hover:text-white
                "
              >
                <X
                  strokeWidth={1.8}
                  className="
                    h-5
                    w-5
                  "
                />
              </button>

            </div>

          </div>
        )}


        {/* =================================================
            CONTENIDO
        ================================================= */}

        <div
          className="
            flex
            min-w-0
            flex-1
            flex-col
          "
        >

          {/* ===============================================
              TOPBAR
          =============================================== */}

          <header
            className="
              sticky
              top-0
              z-40
              flex
              h-16
              shrink-0
              items-center
              border-b
              border-white/[0.06]
              bg-[#09111f]
              px-4
              shadow-[0_5px_20px_rgba(9,17,31,.16)]
              sm:px-5
              lg:px-6
            "
          >

            {/* =============================================
                MENU MOBILE
            ============================================= */}

            <button
              type="button"
              aria-label="Abrir menú"
              onClick={() =>
                setMobileMenuOpen(
                  true
                )
              }
              className="
                mr-3
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-[9px]
                border
                border-white/[0.08]
                bg-white/[0.05]
                text-slate-300
                transition-all
                duration-200

                hover:bg-white/[0.10]
                hover:text-white

                lg:hidden
              "
            >
              <Menu
                strokeWidth={1.8}
                className="
                  h-[18px]
                  w-[18px]
                "
              />
            </button>


            {/* =============================================
                MARCA MOBILE
            ============================================= */}

            <div
              className="
                flex
                items-center
                gap-2
                lg:hidden
              "
            >
              <span
                className="
                  text-[14px]
                  font-semibold
                  tracking-[-0.02em]
                  text-white
                "
              >
                TCC Work
              </span>
            </div>


            {/* ESPACIADOR */}
            <div className="flex-1" />


            {/* =============================================
                ACCIONES DERECHA
            ============================================= */}

            <div
              className="
                ml-auto
                flex
                items-center
                gap-2
              "
            >

              {/* NOTIFICACIONES */}
              <NotificationsBell />


              {/* DIVISOR */}
              <div
                className="
                  mx-1
                  hidden
                  h-8
                  w-px
                  bg-white/[0.08]
                  sm:block
                "
              />


              {/* ===========================================
                  PERFIL
              =========================================== */}

              <NavLink
                to="/tccwork/perfil"
                className={({
                  isActive,
                }) =>
                  `
                    group
                    flex
                    min-w-0
                    items-center
                    gap-2.5
                    rounded-[11px]
                    px-2
                    py-1
                    transition-all
                    duration-200

                    ${
                      isActive
                        ? `
                            bg-white/[0.08]
                          `
                        : `
                            hover:bg-white/[0.055]
                          `
                    }
                  `
                }
              >

                <UserAvatar
                  user={user}
                  size="sm"
                  dark
                />


                <div
                  className="
                    hidden
                    min-w-0
                    sm:block
                  "
                >

                  <p
                    className="
                      max-w-[170px]
                      truncate
                      text-[12px]
                      font-semibold
                      leading-4
                      text-slate-100
                    "
                  >
                    {user?.name ||
                      'Usuario'}
                  </p>


                  <p
                    className="
                      mt-[1px]
                      max-w-[170px]
                      truncate
                      text-[9px]
                      font-medium
                      leading-4
                      text-slate-500
                    "
                  >
                    {salesOnly
                      ? 'Vendedor'
                      : getRoleLabel(
                          user?.role
                        )}
                  </p>

                </div>

              </NavLink>


              {/* ===========================================
                  SALIR
              =========================================== */}

              <button
                type="button"
                onClick={logout}
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                className="
                  group
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-[9px]
                  border
                  border-white/[0.07]
                  bg-white/[0.04]
                  text-slate-500
                  transition-all
                  duration-200

                  hover:border-red-400/20
                  hover:bg-red-500/10
                  hover:text-red-400

                  focus:outline-none
                  focus:ring-2
                  focus:ring-red-400/20
                "
              >
                <LogOut
                  strokeWidth={1.8}
                  className="
                    h-[16px]
                    w-[16px]
                    transition-transform
                    duration-200
                    group-hover:translate-x-[1px]
                  "
                />
              </button>

            </div>

          </header>


          {/* ===============================================
              ÁREA DE TRABAJO
          =============================================== */}

          <main
            className="
              relative
              min-h-[calc(100dvh-64px)]
              flex-1
              overflow-hidden
              bg-[#0f1724]
            "
          >

            {/* =============================================
                FONDO
            ============================================= */}

            <div
              className="
                pointer-events-none
                absolute
                inset-0
                overflow-hidden
              "
            >

              {/* LUZ SUPERIOR IZQUIERDA */}
              <div
                className="
                  absolute
                  -left-[170px]
                  -top-[170px]
                  h-[500px]
                  w-[500px]
                  rounded-full
                  bg-blue-300/20
                  blur-[130px]
                "
              />


              {/* LUZ DERECHA */}
              <div
                className="
                  absolute
                  -right-[190px]
                  top-[13%]
                  h-[480px]
                  w-[480px]
                  rounded-full
                  bg-cyan-300/14
                  blur-[140px]
                "
              />


              {/* LUZ INFERIOR */}
              <div
                className="
                  absolute
                  bottom-[-220px]
                  left-[30%]
                  h-[500px]
                  w-[500px]
                  rounded-full
                  bg-indigo-300/12
                  blur-[150px]
                "
              />


              {/* VELO */}
              <div
                className="
                  absolute
                  inset-0
                  bg-gradient-to-b
                  from-white/10
                  via-transparent
                  to-slate-200/15
                "
              />


              {/* TEXTURA */}
              <div
                className="
                  absolute
                  inset-0
                  opacity-[0.22]
                "
                style={{
                  backgroundImage: `
                    radial-gradient(
                      circle at 1px 1px,
                      rgba(71,85,105,.18) 1px,
                      transparent 0
                    )
                  `,

                  backgroundSize:
                    '26px 26px',
                }}
              />

            </div>


            {/* =============================================
                CONTENIDO
            ============================================= */}

            <div
              className="
                relative
                z-10
                mx-auto
                w-full
                max-w-[1580px]
                px-4
                py-6

                sm:px-6
                sm:py-7

                lg:px-7
                lg:py-8

                xl:px-8

                2xl:px-9
              "
            >
              <Outlet />
            </div>

          </main>

        </div>

      </div>

    </div>
  );
}