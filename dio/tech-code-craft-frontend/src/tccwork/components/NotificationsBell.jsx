import {
  Bell,
  CheckCheck,
  CircleAlert,
  CircleDollarSign,
  ListChecks,
  LoaderCircle,
  X,
} from 'lucide-react';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';

import { tccworkApi } from '../services/tccworkApi';


/* =========================================================
   HELPERS
========================================================= */

const MAX_VISIBLE_NOTIFICATIONS = 5;


function getNotificationIcon(type) {
  if (
    type === 'settlement_created' ||
    type === 'team_payment_registered' ||
    type === 'team_payments_enabled'
  ) {
    return CircleDollarSign;
  }

  if (
    type === 'task_member_status_changed'
  ) {
    return CircleAlert;
  }

  return ListChecks;
}


function getNotificationTone(type) {
  if (
    type === 'settlement_created' ||
    type === 'team_payment_registered' ||
    type === 'team_payments_enabled'
  ) {
    return {
      icon: `
        border-emerald-400/20
        bg-emerald-400/10
        text-emerald-300
      `,

      dot:
        'bg-emerald-400',
    };
  }


  if (
    type === 'task_member_status_changed'
  ) {
    return {
      icon: `
        border-amber-400/20
        bg-amber-400/10
        text-amber-300
      `,

      dot:
        'bg-amber-400',
    };
  }


  return {
    icon: `
      border-blue-400/20
      bg-blue-500/10
      text-blue-300
    `,

    dot:
      'bg-blue-400',
  };
}


function formatDate(value) {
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

  return new Intl.DateTimeFormat(
    'es-VE',
    {
      dateStyle: 'medium',
      timeStyle: 'short',
    }
  ).format(date);
}


/* =========================================================
   COMPONENT
========================================================= */

export default function NotificationsBell() {
  const navigate =
    useNavigate();

  const buttonRef =
    useRef(null);

  const panelRef =
    useRef(null);


  const [
    open,
    setOpen,
  ] =
    useState(false);


  const [
    panelPosition,
    setPanelPosition,
  ] =
    useState({
      top: 72,
      right: 20,
    });


  const [
    notifications,
    setNotifications,
  ] =
    useState([]);


  const [
    unreadCount,
    setUnreadCount,
  ] =
    useState(0);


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


  /* =======================================================
     CARGAR NOTIFICACIONES
  ======================================================= */

  const loadNotifications =
    useCallback(
      async (
        showLoader = false
      ) => {

        if (showLoader) {
          setLoading(true);
        }


        try {
          const data =
            await tccworkApi.notifications();


          setNotifications(
            (
              data?.notifications ||
              []
            ).slice(
              0,
              MAX_VISIBLE_NOTIFICATIONS
            )
          );


          setUnreadCount(
            Number(
              data?.unread_count ||
                0
            )
          );


          setError('');
        } catch (err) {
          setError(
            err?.response?.data?.message ||
              'No se pudieron cargar las notificaciones.'
          );
        } finally {
          if (showLoader) {
            setLoading(false);
          }
        }
      },
      []
    );


  /* =======================================================
     POLLING
  ======================================================= */

  useEffect(() => {
    loadNotifications(true);


    const interval =
      window.setInterval(
        () => {
          loadNotifications(
            false
          );
        },
        60000
      );


    return () =>
      window.clearInterval(
        interval
      );
  }, [
    loadNotifications,
  ]);


  /* =======================================================
     POSICIÓN DEL PANEL
  ======================================================= */

  const updatePanelPosition =
    useCallback(() => {

      const button =
        buttonRef.current;


      if (!button) {
        return;
      }


      const rect =
        button.getBoundingClientRect();


      setPanelPosition({
        top:
          rect.bottom + 12,

        right:
          Math.max(
            14,
            window.innerWidth -
              rect.right
          ),
      });
    }, []);


  useEffect(() => {
    if (!open) {
      return undefined;
    }


    updatePanelPosition();


    window.addEventListener(
      'resize',
      updatePanelPosition
    );


    window.addEventListener(
      'scroll',
      updatePanelPosition,
      true
    );


    return () => {
      window.removeEventListener(
        'resize',
        updatePanelPosition
      );

      window.removeEventListener(
        'scroll',
        updatePanelPosition,
        true
      );
    };
  }, [
    open,
    updatePanelPosition,
  ]);


  /* =======================================================
     CLICK FUERA
  ======================================================= */

  useEffect(() => {
    if (!open) {
      return undefined;
    }


    function handlePointerDown(
      event
    ) {
      const panel =
        panelRef.current;

      const button =
        buttonRef.current;


      if (
        panel?.contains(
          event.target
        ) ||
        button?.contains(
          event.target
        )
      ) {
        return;
      }


      setOpen(false);
    }


    document.addEventListener(
      'mousedown',
      handlePointerDown
    );


    return () => {
      document.removeEventListener(
        'mousedown',
        handlePointerDown
      );
    };
  }, [
    open,
  ]);


  /* =======================================================
     ESC
  ======================================================= */

  useEffect(() => {
    if (!open) {
      return undefined;
    }


    function handleKeyDown(
      event
    ) {
      if (
        event.key === 'Escape'
      ) {
        setOpen(false);
      }
    }


    window.addEventListener(
      'keydown',
      handleKeyDown
    );


    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown
      );
    };
  }, [
    open,
  ]);


  /* =======================================================
     ABRIR NOTIFICACIÓN
  ======================================================= */

  async function openNotification(
    notification
  ) {
    try {

      if (
        !notification.read_at
      ) {
        await tccworkApi.markNotificationRead(
          notification.id
        );


        setNotifications(
          (current) =>
            current.map(
              (item) =>
                item.id ===
                notification.id
                  ? {
                      ...item,

                      read_at:
                        new Date()
                          .toISOString(),
                    }
                  : item
            )
        );


        setUnreadCount(
          (current) =>
            Math.max(
              0,
              current - 1
            )
        );
      }

    } catch {
      /*
       * Aunque falle el marcado
       * permitimos navegación.
       */
    }


    setOpen(false);


    if (
      notification.url
    ) {
      navigate(
        notification.url
      );
    }
  }


  /* =======================================================
     MARCAR TODAS
  ======================================================= */

  async function markAllAsRead() {
    try {

      await tccworkApi.markAllNotificationsRead();


      setNotifications(
        (current) =>
          current.map(
            (item) => ({
              ...item,

              read_at:
                item.read_at ||
                new Date()
                  .toISOString(),
            })
          )
      );


      setUnreadCount(0);

      /*
       * Recargamos para reflejar la limpieza
       * automática aplicada por el backend.
       */
      await loadNotifications(
        false
      );

    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'No se pudieron marcar las notificaciones.'
      );
    }
  }


  /* =======================================================
     TOGGLE
  ======================================================= */

  function toggleNotifications() {
    setOpen(
      (current) => {

        const next =
          !current;


        if (next) {

          requestAnimationFrame(
            () => {
              updatePanelPosition();
            }
          );


          loadNotifications(
            false
          );
        }


        return next;
      }
    );
  }


  /* =======================================================
     PANEL
  ======================================================= */

  const notificationPanel =
    open &&
    typeof document !==
      'undefined'
      ? createPortal(

          <div
            ref={panelRef}
            style={{
              top:
                panelPosition.top,

              right:
                panelPosition.right,
            }}
            className="
              fixed
              z-[99999]
              w-[410px]
              max-w-[calc(100vw-28px)]
              overflow-hidden
              rounded-[18px]
              border
              border-white/[0.08]
              bg-[#0f1724]
              text-white

              shadow-[0_28px_80px_rgba(0,0,0,.48)]
            "
          >

            {/* =================================================
                HEADER
            ================================================= */}

            <div
              className="
                flex
                items-center
                justify-between
                gap-4
                border-b
                border-white/[0.07]
                bg-[#111c2b]
                px-4
                py-4
              "
            >

              <div
                className="
                  min-w-0
                "
              >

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
                      border
                      border-blue-400/20
                      bg-blue-500/10
                      text-blue-300
                    "
                  >
                    <Bell
                      strokeWidth={1.9}
                      className="
                        h-[15px]
                        w-[15px]
                      "
                    />
                  </div>


                  <div>

                    <div
                      className="
                        flex
                        items-center
                        gap-2
                      "
                    >

                      <h3
                        className="
                          text-[14px]
                          font-bold
                          tracking-[-0.015em]
                          text-white
                        "
                      >
                        Notificaciones
                      </h3>


                      {unreadCount >
                        0 && (

                        <span
                          className="
                            inline-flex
                            min-w-[20px]
                            items-center
                            justify-center
                            rounded-full
                            bg-blue-500
                            px-1.5
                            py-0.5
                            text-[8px]
                            font-bold
                            text-white

                            shadow-[0_0_12px_rgba(59,130,246,.35)]
                          "
                        >
                          {unreadCount >
                          99
                            ? '99+'
                            : unreadCount}
                        </span>

                      )}

                    </div>


                    <p
                      className="
                        mt-[2px]
                        text-[9px]
                        font-medium
                        text-slate-500
                      "
                    >
                      Avisos recientes
                    </p>

                  </div>

                </div>

              </div>


              {/* ACCIONES HEADER */}
              <div
                className="
                  flex
                  shrink-0
                  items-center
                  gap-1.5
                "
              >

                {unreadCount >
                  0 && (

                  <button
                    type="button"
                    onClick={
                      markAllAsRead
                    }
                    title="Marcar todas como leídas"
                    aria-label="Marcar todas como leídas"
                    className="
                      group
                      flex
                      h-8
                      w-8
                      items-center
                      justify-center
                      rounded-[9px]
                      border
                      border-white/[0.07]
                      bg-white/[0.04]
                      text-slate-500

                      transition-all
                      duration-200

                      hover:border-blue-400/20
                      hover:bg-blue-500/10
                      hover:text-blue-300
                    "
                  >
                    <CheckCheck
                      strokeWidth={1.8}
                      className="
                        h-[15px]
                        w-[15px]
                      "
                    />
                  </button>

                )}


                <button
                  type="button"
                  onClick={() =>
                    setOpen(false)
                  }
                  title="Cerrar"
                  aria-label="Cerrar"
                  className="
                    flex
                    h-8
                    w-8
                    items-center
                    justify-center
                    rounded-[9px]
                    border
                    border-white/[0.07]
                    bg-white/[0.04]
                    text-slate-500

                    transition-all
                    duration-200

                    hover:border-white/[0.12]
                    hover:bg-white/[0.08]
                    hover:text-white
                  "
                >
                  <X
                    strokeWidth={1.8}
                    className="
                      h-[15px]
                      w-[15px]
                    "
                  />
                </button>

              </div>

            </div>


            {/* =================================================
                CONTENIDO
            ================================================= */}

            <div
              className="
                max-h-[min(430px,calc(100dvh-120px))]
                overflow-y-auto
                bg-[#0c1420]

                [scrollbar-color:#334155_#0c1420]
                [scrollbar-width:thin]
              "
            >

              {/* =================================================
                  LOADING
              ================================================= */}

              {loading ? (

                <div
                  className="
                    flex
                    min-h-[220px]
                    items-center
                    justify-center
                  "
                >

                  <div
                    className="
                      text-center
                    "
                  >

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
                      <LoaderCircle
                        className="
                          h-5
                          w-5
                          animate-spin
                          text-blue-400
                        "
                      />
                    </div>


                    <p
                      className="
                        mt-3
                        text-[9px]
                        font-medium
                        text-slate-500
                      "
                    >
                      Cargando notificaciones...
                    </p>

                  </div>

                </div>

              ) : error ? (

                /* ===============================================
                   ERROR
                =============================================== */

                <div
                  className="
                    m-4
                    rounded-[12px]
                    border
                    border-red-400/20
                    bg-red-500/10
                    p-4
                    text-[11px]
                    font-medium
                    leading-5
                    text-red-300
                  "
                >
                  {error}
                </div>

              ) : notifications.length ===
                0 ? (

                /* ===============================================
                   VACÍO
                =============================================== */

                <div
                  className="
                    flex
                    min-h-[240px]
                    flex-col
                    items-center
                    justify-center
                    px-6
                    py-8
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
                      rounded-[13px]
                      border
                      border-blue-400/15
                      bg-blue-500/[0.08]
                      text-blue-400
                    "
                  >
                    <Bell
                      strokeWidth={1.8}
                      className="
                        h-5
                        w-5
                      "
                    />
                  </div>


                  <p
                    className="
                      mt-4
                      text-[12px]
                      font-semibold
                      text-slate-200
                    "
                  >
                    Sin notificaciones
                  </p>


                  <p
                    className="
                      mt-1.5
                      max-w-[260px]
                      text-[10px]
                      leading-5
                      text-slate-500
                    "
                  >
                    Las novedades de actividades,
                    proyectos y pagos aparecerán aquí.
                  </p>

                </div>

              ) : (

                /* ===============================================
                   NOTIFICACIONES
                =============================================== */

                <div
                  className="
                    space-y-1.5
                    p-2
                  "
                >

                  {notifications.map(
                    (
                      notification
                    ) => {

                      const Icon =
                        getNotificationIcon(
                          notification.type
                        );


                      const tone =
                        getNotificationTone(
                          notification.type
                        );


                      const unread =
                        !notification.read_at;


                      return (
                        <button
                          key={
                            notification.id
                          }
                          type="button"
                          onClick={() =>
                            openNotification(
                              notification
                            )
                          }
                          className={`
                            group
                            relative
                            flex
                            w-full
                            gap-3
                            overflow-hidden
                            rounded-[12px]
                            border
                            px-3.5
                            py-3.5
                            text-left

                            transition-all
                            duration-200

                            ${
                              unread
                                ? `
                                    border-blue-400/15
                                    bg-[#12233a]

                                    hover:border-blue-400/25
                                    hover:bg-[#162a45]
                                  `
                                : `
                                    border-transparent
                                    bg-transparent

                                    hover:border-white/[0.05]
                                    hover:bg-white/[0.035]
                                  `
                            }
                          `}
                        >

                          {/* INDICADOR IZQUIERDO */}
                          {unread && (
                            <span
                              className="
                                absolute
                                bottom-3
                                left-0
                                top-3
                                w-[2px]
                                rounded-r-full
                                bg-blue-400

                                shadow-[0_0_10px_rgba(96,165,250,.50)]
                              "
                            />
                          )}


                          {/* ICON */}
                          <div
                            className={`
                              mt-0.5
                              flex
                              h-10
                              w-10
                              shrink-0
                              items-center
                              justify-center
                              rounded-[10px]
                              border

                              transition-all
                              duration-200

                              ${
                                unread
                                  ? tone.icon
                                  : `
                                      border-white/[0.07]
                                      bg-white/[0.04]
                                      text-slate-500
                                    `
                              }

                              group-hover:scale-[1.04]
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


                          {/* INFORMACIÓN */}
                          <div
                            className="
                              min-w-0
                              flex-1
                            "
                          >

                            <div
                              className="
                                flex
                                items-start
                                gap-2
                              "
                            >

                              <p
                                className={`
                                  min-w-0
                                  flex-1
                                  text-[11px]
                                  leading-[17px]

                                  ${
                                    unread
                                      ? `
                                          font-semibold
                                          text-white
                                        `
                                      : `
                                          font-medium
                                          text-slate-300
                                        `
                                  }
                                `}
                              >
                                {
                                  notification.title
                                }
                              </p>


                              {unread && (
                                <span
                                  className={`
                                    mt-1.5
                                    h-1.5
                                    w-1.5
                                    shrink-0
                                    rounded-full

                                    ${tone.dot}
                                  `}
                                />
                              )}

                            </div>


                            <p
                              className={`
                                mt-1
                                text-[10px]
                                leading-[16px]

                                ${
                                  unread
                                    ? 'text-slate-400'
                                    : 'text-slate-500'
                                }
                              `}
                            >
                              {
                                notification.message
                              }
                            </p>


                            <p
                              className={`
                                mt-1.5
                                text-[8px]
                                font-medium

                                ${
                                  unread
                                    ? 'text-blue-400'
                                    : 'text-slate-600'
                                }
                              `}
                            >
                              {formatDate(
                                notification.created_at
                              )}
                            </p>

                          </div>

                        </button>
                      );
                    }
                  )}

                </div>

              )}

            </div>


            {/* =================================================
                FOOTER
            ================================================= */}

            {!loading &&
              !error &&
              notifications.length > 0 && (
                <div
                  className="
                    flex
                    items-center
                    justify-between
                    gap-3
                    border-t
                    border-white/[0.07]
                    bg-[#0f1826]
                    px-4
                    py-3
                  "
                >
                  <div className="min-w-0">
                    <p
                      className="
                        text-[9px]
                        font-semibold
                        text-slate-400
                      "
                    >
                      Mostrando avisos recientes
                    </p>

                    <p
                      className="
                        mt-0.5
                        text-[8px]
                        leading-4
                        text-slate-600
                      "
                    >
                      Las notificaciones leídas se limpian automáticamente después de unos días.
                    </p>
                  </div>

                  <span
                    className="
                      shrink-0
                      rounded-full
                      border
                      border-white/[0.07]
                      bg-white/[0.035]
                      px-2.5
                      py-1
                      text-[8px]
                      font-semibold
                      text-slate-500
                    "
                  >
                    {notifications.length}/
                    {MAX_VISIBLE_NOTIFICATIONS}
                  </span>
                </div>
              )}

          </div>,

          document.body
        )
      : null;


  /* =========================================================
     CAMPANA
  ========================================================= */

  return (
    <>

      <button
        ref={buttonRef}
        type="button"
        onClick={
          toggleNotifications
        }
        title="Notificaciones"
        aria-label="Notificaciones"
        aria-expanded={open}
        className={`
          group
          relative
          flex
          h-9
          w-9
          items-center
          justify-center
          rounded-[10px]
          border

          transition-all
          duration-200

          ${
            open
              ? `
                  border-blue-400/25
                  bg-blue-500/15
                  text-blue-300

                  shadow-[0_0_18px_rgba(59,130,246,.12)]
                `
              : `
                  border-white/[0.08]
                  bg-white/[0.04]
                  text-slate-400

                  hover:-translate-y-[1px]
                  hover:border-blue-400/20
                  hover:bg-blue-500/10
                  hover:text-blue-300
                `
          }
        `}
      >

        {/* GLOW */}
        <span
          className={`
            pointer-events-none
            absolute
            inset-1
            rounded-full
            bg-blue-500/10
            blur-md

            transition-opacity
            duration-200

            ${
              open
                ? 'opacity-100'
                : `
                    opacity-0
                    group-hover:opacity-100
                  `
            }
          `}
        />


        <Bell
          strokeWidth={
            open
              ? 2
              : 1.8
          }
          className={`
            relative
            z-10
            h-[17px]
            w-[17px]

            transition-all
            duration-200

            ${
              open
                ? `
                    scale-105
                  `
                : `
                    group-hover:scale-110
                    group-hover:-rotate-[6deg]
                  `
            }
          `}
        />


        {/* CONTADOR */}
        {unreadCount > 0 && (
          <span
            className="
              absolute
              -right-1.5
              -top-1.5
              z-20
              flex
              min-h-[17px]
              min-w-[17px]
              items-center
              justify-center
              rounded-full
              border-2
              border-[#09111f]
              bg-blue-500
              px-1
              text-[8px]
              font-bold
              text-white

              shadow-[0_0_10px_rgba(59,130,246,.50)]
            "
          >
            {unreadCount > 99
              ? '99+'
              : unreadCount}
          </span>
        )}

      </button>


      {notificationPanel}

    </>
  );
}