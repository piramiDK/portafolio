import { useState } from 'react';
import {
  Mail,
  MessageCircle,
  Send,
  X,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

import { sendContact } from '../api';
import tecaSuccess from '../assets/teca-success.png';

const initialForm = {
  name: '',
  email: '',
  service: 'Sistema web a medida',
  message: '',
};

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({
    type: '',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);

  function update(event) {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function submit(event) {
    event.preventDefault();

    setLoading(true);
    setStatus({
      type: '',
      message: '',
    });

    setShowAlert(false);

    try {
      const response = await sendContact(form);

      setStatus({
        type: 'success',
        message:
          response?.message ||
          'Solicitud enviada correctamente. Pronto te contactaremos.',
      });

      setShowAlert(true);
      setForm(initialForm);
    } catch (error) {
      setStatus({
        type: 'error',
        message:
          'No se pudo enviar la solicitud. Verifica que el backend esté levantado e intenta nuevamente.',
      });

      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="contacto"
      className="relative overflow-hidden bg-radialblue px-4 py-14 sm:px-5 sm:py-16 lg:px-8 lg:py-20"
    >
      {/* Fondo */}
      <div className="pointer-events-none absolute inset-0 bg-grid bg-[length:42px_42px] opacity-[0.16]" />

      {/* Glows ambientales */}
      <div className="pointer-events-none absolute left-[10%] top-[18%] h-72 w-72 rounded-full bg-cyan-300/[0.06] blur-3xl" />

      <div className="pointer-events-none absolute bottom-[8%] right-[8%] h-72 w-72 rounded-full bg-blue-500/[0.06] blur-3xl" />

      {/* ======================================================
          MODAL DE ESTADO
      ====================================================== */}
      {showAlert && status.message && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-md">
          <div
            className="
              relative
              w-full
              max-w-lg
              overflow-hidden
              rounded-[1.7rem]
              border
              border-cyan-300/20
              bg-[#07112f]
              p-6
              text-center
              shadow-[0_30px_90px_rgba(0,0,0,.55)]
              sm:p-8
            "
          >
            <div className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-cyan-300/12 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-24 right-0 h-52 w-52 rounded-full bg-blue-500/12 blur-3xl" />

            <button
              type="button"
              onClick={() => setShowAlert(false)}
              className="
                absolute
                right-4
                top-4
                z-10
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-full
                border
                border-white/10
                bg-white/[0.04]
                text-slate-300
                transition
                hover:border-cyan-300/30
                hover:bg-cyan-300/[0.08]
                hover:text-white
              "
              aria-label="Cerrar alerta"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative mx-auto mb-3 flex justify-center">
              {status.type === 'success' ? (
                <img
                  src={tecaSuccess}
                  alt="Teca confirmando solicitud enviada"
                  className="h-40 w-40 object-contain drop-shadow-[0_0_22px_rgba(34,211,238,.25)] sm:h-48 sm:w-48"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-400/10 text-amber-300">
                  <AlertTriangle className="h-10 w-10" />
                </div>
              )}
            </div>

            <div
              className={`relative mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
                status.type === 'success'
                  ? 'bg-emerald-400/10 text-emerald-300'
                  : 'bg-amber-400/10 text-amber-300'
              }`}
            >
              {status.type === 'success' ? (
                <CheckCircle2 className="h-7 w-7" />
              ) : (
                <AlertTriangle className="h-7 w-7" />
              )}
            </div>

            <p className="relative font-display text-2xl font-black text-white sm:text-3xl">
              {status.type === 'success'
                ? '¡Solicitud enviada!'
                : 'No se pudo enviar'}
            </p>

            <p className="relative mx-auto mt-3 max-w-md text-sm leading-7 text-slate-400 sm:text-base">
              {status.message}
            </p>

            {status.type === 'success' && (
              <p className="relative mt-3 text-sm font-semibold text-cyan-200">
                Teca ya notificó al equipo de Tech Code Craft.
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowAlert(false)}
              className="
                relative
                mt-6
                w-full
                rounded-xl
                bg-cyan-300
                px-6
                py-3
                font-black
                text-slate-950
                shadow-[0_10px_30px_rgba(34,211,238,.16)]
                transition
                hover:-translate-y-0.5
                hover:bg-cyan-200
              "
            >
              Entendido
            </button>
          </div>
        </div>
      )}

      <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.88fr_1.12fr] lg:items-center lg:gap-14">
        {/* ======================================================
            INFORMACIÓN IZQUIERDA
        ====================================================== */}
        <div className="text-center lg:text-left">
          <p className="mb-3 text-xs font-black uppercase tracking-[.28em] text-cyan-200 sm:text-sm sm:tracking-[.35em]">
            Contacto
          </p>

          <h2 className="font-display text-3xl font-black leading-[1.08] tracking-[-0.025em] text-white sm:text-4xl lg:text-[2.8rem]">
            Cuéntanos qué quieres construir.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-300 sm:text-[1.05rem] sm:leading-8 lg:mx-0">
            Puede ser una página web, un sistema administrativo, una app, un
            inventario, una automatización, una integración o una idea que
            todavía está tomando forma.
          </p>

          {/* Línea decorativa */}
          <div className="mx-auto mt-7 hidden h-px w-24 bg-gradient-to-r from-cyan-300/70 to-transparent lg:mx-0 lg:block" />

          {/* Contactos */}
          <div className="mt-7 space-y-3">
            <a
              href="mailto:techcodecraft.dts@gmail.com"
              className="
                group
                flex
                items-center
                gap-4
                rounded-[1.3rem]
                border
                border-white/[0.08]
                bg-white/[0.04]
                p-4
                text-left
                text-sm
                font-bold
                text-cyan-100
                shadow-[0_12px_35px_rgba(0,0,0,.12)]
                backdrop-blur-xl
                transition
                duration-300
                hover:-translate-y-1
                hover:border-cyan-300/30
                hover:bg-cyan-300/[0.05]
                sm:p-5
                sm:text-base
              "
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/15 bg-cyan-300/[0.06] text-cyan-200 transition group-hover:bg-cyan-300/[0.1]">
                <Mail className="h-5 w-5" />
              </span>

              <span className="break-all">
                techcodecraft.dts@gmail.com
              </span>
            </a>

            <a
              href="https://wa.me/584244469560?text=Hola%2C%20quiero%20solicitar%20informaci%C3%B3n%20sobre%20un%20proyecto%20con%20Tech%20Code%20Craft."
              target="_blank"
              rel="noreferrer"
              className="
                group
                flex
                items-center
                gap-4
                rounded-[1.3rem]
                border
                border-white/[0.08]
                bg-white/[0.04]
                p-4
                text-left
                text-sm
                font-bold
                text-cyan-100
                shadow-[0_12px_35px_rgba(0,0,0,.12)]
                backdrop-blur-xl
                transition
                duration-300
                hover:-translate-y-1
                hover:border-cyan-300/30
                hover:bg-cyan-300/[0.05]
                sm:p-5
                sm:text-base
              "
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/15 bg-cyan-300/[0.06] text-cyan-200 transition group-hover:bg-cyan-300/[0.1]">
                <MessageCircle className="h-5 w-5" />
              </span>

              <span>Conectar por WhatsApp</span>
            </a>
          </div>
        </div>

        {/* ======================================================
            FORMULARIO
        ====================================================== */}
        <form
          onSubmit={submit}
          className="
            relative
            overflow-hidden
            rounded-[1.6rem]
            border
            border-white/[0.09]
            bg-white/[0.05]
            p-5
            shadow-[0_20px_60px_rgba(0,0,0,.25)]
            backdrop-blur-xl
            sm:rounded-[1.8rem]
            sm:p-7
          "
        >
          {/* iluminación interna */}
          <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-cyan-300/[0.05] blur-3xl" />

          <div className="relative">
            {/* Nombre / correo */}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-200">
                  Nombre
                </span>

                <input
                  name="name"
                  value={form.name}
                  onChange={update}
                  required
                  className="
                    w-full
                    rounded-xl
                    border
                    border-white/[0.08]
                    bg-slate-950/60
                    px-4
                    py-3.5
                    text-white
                    outline-none
                    transition
                    placeholder:text-slate-500
                    focus:border-cyan-300/45
                    focus:bg-slate-950/75
                    focus:shadow-[0_0_0_3px_rgba(34,211,238,.06)]
                  "
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-200">
                  Correo
                </span>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={update}
                  required
                  className="
                    w-full
                    rounded-xl
                    border
                    border-white/[0.08]
                    bg-slate-950/60
                    px-4
                    py-3.5
                    text-white
                    outline-none
                    transition
                    placeholder:text-slate-500
                    focus:border-cyan-300/45
                    focus:bg-slate-950/75
                    focus:shadow-[0_0_0_3px_rgba(34,211,238,.06)]
                  "
                />
              </label>
            </div>

            {/* Servicio */}
            <label className="mt-4 block">
              <span className="mb-2 block text-sm font-bold text-slate-200">
                Servicio de interés
              </span>

              <select
                name="service"
                value={form.service}
                onChange={update}
                className="
                  w-full
                  rounded-xl
                  border
                  border-white/[0.08]
                  bg-slate-950/60
                  px-4
                  py-3.5
                  text-white
                  outline-none
                  transition
                  focus:border-cyan-300/45
                  focus:bg-slate-950/75
                  focus:shadow-[0_0_0_3px_rgba(34,211,238,.06)]
                "
              >
                <option>Sistema web a medida</option>
                <option>Página corporativa</option>
                <option>E-commerce / catálogo</option>
                <option>Inventario / facturación</option>
                <option>Automatización o integración</option>
                <option>Soporte / mejora de sistema</option>
              </select>
            </label>

            {/* Mensaje */}
            <label className="mt-4 block">
              <span className="mb-2 block text-sm font-bold text-slate-200">
                Mensaje
              </span>

              <textarea
                name="message"
                value={form.message}
                onChange={update}
                required
                rows="4"
                placeholder="Describe tu idea, problema o sistema que necesitas..."
                className="
                  w-full
                  resize-none
                  rounded-xl
                  border
                  border-white/[0.08]
                  bg-slate-950/60
                  px-4
                  py-3.5
                  text-white
                  outline-none
                  transition
                  placeholder:text-slate-500
                  focus:border-cyan-300/45
                  focus:bg-slate-950/75
                  focus:shadow-[0_0_0_3px_rgba(34,211,238,.06)]
                "
              />
            </label>

            {/* Estado */}
            {status.message && (
              <p
                className={`mt-4 rounded-xl p-4 text-sm font-semibold ${
                  status.type === 'success'
                    ? 'border border-emerald-300/15 bg-emerald-400/[0.05] text-emerald-200'
                    : 'border border-amber-300/15 bg-amber-400/[0.07] text-amber-200'
                }`}
              >
                {status.message}
              </p>
            )}

            {/* Botón */}
            <button
              disabled={loading}
              className="
                mt-5
                inline-flex
                w-full
                items-center
                justify-center
                gap-3
                rounded-xl
                bg-cyan-300
                px-6
                py-3.5
                font-black
                text-slate-950
                shadow-[0_10px_30px_rgba(34,211,238,.16)]
                transition
                duration-300
                hover:-translate-y-0.5
                hover:bg-cyan-200
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {loading ? 'Enviando...' : 'Enviar solicitud'}

              <Send className="h-5 w-5" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}