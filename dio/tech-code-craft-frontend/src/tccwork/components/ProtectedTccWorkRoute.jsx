import { Navigate, useLocation } from 'react-router-dom';
import {
  LoaderCircle,
  ShieldCheck,
} from 'lucide-react';

import { useTccWorkAuth } from '../context/TccWorkAuthContext';


export default function ProtectedTccWorkRoute({
  children,
}) {
  const {
    user,
    ready,
  } = useTccWorkAuth();

  const location = useLocation();


  /*
  |--------------------------------------------------------------------------
  | VALIDANDO SESIÓN
  |--------------------------------------------------------------------------
  */

  if (!ready) {
    return (
      <div
        className="
          relative
          flex
          min-h-[100dvh]
          items-center
          justify-center
          overflow-hidden
          bg-[#e5ecf4]
          px-4
        "
      >

        {/* =====================================================
            FONDO
        ===================================================== */}

        <div
          className="
            pointer-events-none
            absolute
            inset-0
            overflow-hidden
          "
        >

          {/* Luz azul superior */}
          <div
            className="
              absolute
              -left-[160px]
              -top-[180px]
              h-[500px]
              w-[500px]
              rounded-full
              bg-blue-300/25
              blur-[130px]
            "
          />


          {/* Luz cyan derecha */}
          <div
            className="
              absolute
              -right-[180px]
              top-[18%]
              h-[460px]
              w-[460px]
              rounded-full
              bg-cyan-300/18
              blur-[140px]
            "
          />


          {/* Luz inferior */}
          <div
            className="
              absolute
              bottom-[-220px]
              left-[32%]
              h-[500px]
              w-[500px]
              rounded-full
              bg-indigo-300/12
              blur-[150px]
            "
          />


          {/* Textura */}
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


        {/* =====================================================
            LOADER
        ===================================================== */}

        <div
          className="
            relative
            z-10
            w-full
            max-w-[360px]
            overflow-hidden
            rounded-[20px]
            border
            border-slate-300
            bg-white
            shadow-[0_24px_60px_rgba(15,23,42,.16)]
          "
        >

          {/* Franja superior */}
          <div
            className="
              h-[4px]
              w-full
              bg-gradient-to-r
              from-blue-700
              via-blue-500
              to-cyan-400
            "
          />


          <div
            className="
              flex
              flex-col
              items-center
              px-8
              py-9
              text-center
            "
          >

            {/* Icono */}
            <div
              className="
                relative
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-[16px]
                border
                border-blue-200
                bg-blue-50
                shadow-[0_8px_20px_rgba(37,99,235,.10)]
              "
            >

              <ShieldCheck
                strokeWidth={1.8}
                className="
                  h-6
                  w-6
                  text-blue-700
                "
              />


              <div
                className="
                  absolute
                  -bottom-1.5
                  -right-1.5
                  flex
                  h-6
                  w-6
                  items-center
                  justify-center
                  rounded-full
                  border-2
                  border-white
                  bg-[#0b1220]
                "
              >
                <LoaderCircle
                  className="
                    h-3.5
                    w-3.5
                    animate-spin
                    text-cyan-300
                  "
                />
              </div>

            </div>


            {/* Marca */}
            <h1
              className="
                mt-5
                text-[18px]
                font-bold
                tracking-[-0.025em]
                text-slate-950
              "
            >
              TCC Work
            </h1>


            <p
              className="
                mt-1
                text-[11px]
                font-medium
                text-blue-600
              "
            >
              Tech Code Craft
            </p>


            {/* Divisor */}
            <div
              className="
                my-5
                h-px
                w-full
                bg-slate-200
              "
            />


            {/* Mensaje */}
            <p
              className="
                text-[13px]
                font-semibold
                text-slate-800
              "
            >
              Verificando tu acceso
            </p>


            <p
              className="
                mt-1.5
                max-w-[250px]
                text-[11px]
                leading-5
                text-slate-500
              "
            >
              Estamos validando tu sesión para abrir tu espacio de trabajo.
            </p>


            {/* Indicador inferior */}
            <div
              className="
                mt-6
                h-1
                w-full
                overflow-hidden
                rounded-full
                bg-slate-100
              "
            >
              <div
                className="
                  h-full
                  w-[45%]
                  animate-pulse
                  rounded-full
                  bg-gradient-to-r
                  from-blue-600
                  to-cyan-400
                "
              />
            </div>

          </div>

        </div>

      </div>
    );
  }


  /*
  |--------------------------------------------------------------------------
  | SIN SESIÓN
  |--------------------------------------------------------------------------
  */

  if (!user) {
    return (
      <Navigate
        to="/tccwork/login"
        replace
      />
    );
  }


  /*
  |--------------------------------------------------------------------------
  | REGLAS DE ACCESO COMERCIAL
  |--------------------------------------------------------------------------
  */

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

  const pathname =
    location.pathname;

  const isSalesRoute =
    pathname === '/tccwork/ventas' ||
    pathname.startsWith(
      '/tccwork/ventas/'
    );

  const isProfileRoute =
    pathname === '/tccwork/perfil' ||
    pathname.startsWith(
      '/tccwork/perfil/'
    );

  /*
   * Vendedor exclusivo:
   * únicamente puede navegar por Ventas y Perfil.
   */
  if (
    salesOnly &&
    !isSalesRoute &&
    !isProfileRoute
  ) {
    return (
      <Navigate
        to="/tccwork/ventas"
        replace
      />
    );
  }

  /*
   * Usuario sin Ventas:
   * no puede abrir /ventas escribiendo la URL manualmente.
   */
  if (
    isSalesRoute &&
    !salesEnabled
  ) {
    return (
      <Navigate
        to="/tccwork/dashboard"
        replace
      />
    );
  }


  /*
  |--------------------------------------------------------------------------
  | ACCESO PERMITIDO
  |--------------------------------------------------------------------------
  */

  return children;
}