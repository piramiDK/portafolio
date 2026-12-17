import { useRef, useState } from 'react';
import {
  Navigate,
  useNavigate,
} from 'react-router-dom';

import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react';

import { useTccWorkAuth } from '../context/TccWorkAuthContext';
import logoIcon from '../../assets/logo.png';

const OTP_LENGTH = 6;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function TccWorkLogin() {
  const navigate = useNavigate();

  const {
    user,
    login,
    verifyCode,
  } = useTccWorkAuth();

  const [step, setStep] = useState('credentials');

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [verificationId, setVerificationId] = useState(null);
  const [maskedEmail, setMaskedEmail] = useState('');

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpStatus, setOtpStatus] = useState('idle');
  const [activeOtpIndex, setActiveOtpIndex] = useState(null);

  const inputRefs = useRef([]);

  if (user) {
    return (
      <Navigate
        to="/tccwork/dashboard"
        replace
      />
    );
  }

  async function submitCredentials(event) {
    event.preventDefault();

    setError('');
    setLoading(true);

    try {
      const data = await login(
        form.email,
        form.password
      );

      if (!data?.requires_verification) {
        setError(
          'No se pudo iniciar el proceso de verificación.'
        );
        return;
      }

      setVerificationId(data.verification_id);
      setMaskedEmail(data.email || form.email);
      setOtp(Array(OTP_LENGTH).fill(''));
      setOtpStatus('idle');
      setActiveOtpIndex(null);
      setStep('verification');

      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 120);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'No se pudo iniciar sesión.'
      );
    } finally {
      setLoading(false);
    }
  }

  function handleOtpChange(index, value) {
    if (otpStatus !== 'idle') return;

    const digit = value
      .replace(/\D/g, '')
      .slice(-1);

    const updated = [...otp];
    updated[index] = digit;

    setOtp(updated);
    setActiveOtpIndex(index);

    setTimeout(() => {
      setActiveOtpIndex((current) =>
        current === index ? null : current
      );
    }, 240);

    if (
      digit &&
      index < otp.length - 1
    ) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index, event) {
    if (otpStatus !== 'idle') return;

    if (
      event.key === 'Backspace' &&
      !otp[index] &&
      index > 0
    ) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(event) {
    if (otpStatus !== 'idle') return;

    event.preventDefault();

    const pasted = event.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, OTP_LENGTH);

    if (!pasted) return;

    const values = Array(OTP_LENGTH).fill('');

    pasted
      .split('')
      .forEach((digit, index) => {
        values[index] = digit;
      });

    setOtp(values);
    setActiveOtpIndex(pasted.length - 1);

    setTimeout(() => {
      setActiveOtpIndex(null);
    }, 240);

    const focusIndex = Math.min(
      pasted.length,
      OTP_LENGTH - 1
    );

    inputRefs.current[focusIndex]?.focus();
  }

  async function submitOtp(event) {
    event.preventDefault();

    const code = otp.join('');

    if (code.length !== OTP_LENGTH) {
      setError(
        'Ingresa los 6 dígitos del código.'
      );
      return;
    }

    if (!verificationId) {
      setError(
        'La verificación ya no está disponible. Inicia sesión nuevamente.'
      );
      return;
    }

    setError('');
    setLoading(true);
    setOtpStatus('verifying');

    try {
      await sleep(350);

      await verifyCode(
        verificationId,
        code
      );

      setOtpStatus('success');
      await sleep(900);

      navigate(
        '/tccwork/dashboard',
        {
          replace: true,
        }
      );
    } catch (err) {
      const response =
        err?.response?.data;

      let message =
        response?.message ||
        'No se pudo verificar el código.';

      if (
        typeof response?.remaining_attempts ===
        'number'
      ) {
        message += ` Te quedan ${response.remaining_attempts} intento(s).`;
      }

      setOtpStatus('idle');
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  function backToCredentials() {
    setStep('credentials');
    setVerificationId(null);
    setMaskedEmail('');
    setOtp(Array(OTP_LENGTH).fill(''));
    setOtpStatus('idle');
    setActiveOtpIndex(null);
    setError('');
  }

  const otpIsComplete = otp.join('').length === OTP_LENGTH;

  const orbitItems = otp.map((digit, index) => ({
    index,
    digit: digit || '•',
    angle: index * (360 / OTP_LENGTH),
  }));

  return (
    <section
      className="
        relative
        flex
        min-h-[100dvh]
        items-center
        justify-center
        overflow-hidden
        bg-[#050b14]
        px-4
        py-6
      "
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(103,232,249,.018)_1px,transparent_1px),linear-gradient(90deg,rgba(103,232,249,.018)_1px,transparent_1px)] bg-[size:50px_50px]" />
        <div className="absolute left-1/2 top-[-200px] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-cyan-400/[0.06] blur-[140px]" />
      </div>

      <div
        className="
          relative
          w-full
          max-w-[430px]
          rounded-[1.75rem]
          border
          border-white/[0.08]
          bg-[#091321]/95
          px-6
          py-7
          shadow-[0_28px_80px_rgba(0,0,0,.45)]
          backdrop-blur-xl
          sm:px-8
        "
      >
        <div className="pointer-events-none absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-cyan-300/35 to-transparent" />

        <div className="text-center">
          <style>
            {`
              @keyframes tccLogoFloat {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-6px); }
              }

              @keyframes tccLogoGlow {
                0%, 100% { opacity: .25; transform: scale(.92); }
                50% { opacity: .55; transform: scale(1.08); }
              }

              @keyframes tccLogoRing {
                0% { transform: scale(.82); opacity: .35; }
                100% { transform: scale(1.35); opacity: 0; }
              }

              @keyframes otpBoxPop {
                0% { transform: scale(.92); }
                60% { transform: scale(1.08); }
                100% { transform: scale(1); }
              }

              @keyframes otpPanelEnter {
                0% { opacity: 0; transform: translateY(10px) scale(.98); }
                100% { opacity: 1; transform: translateY(0) scale(1); }
              }

              @keyframes otpOrbitSpin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }

              @keyframes otpOrbitPulse {
                0%, 100% { box-shadow: 0 0 0 0 rgba(34,211,238,.08); }
                50% { box-shadow: 0 0 0 14px rgba(34,211,238,0); }
              }

              @keyframes otpDotBlink {
                0%, 100% { opacity: .45; transform: scale(.9); }
                50% { opacity: 1; transform: scale(1.08); }
              }

              @keyframes otpSuccessPop {
                0% { transform: scale(.7); opacity: 0; }
                70% { transform: scale(1.08); opacity: 1; }
                100% { transform: scale(1); opacity: 1; }
              }
            `}
          </style>

          <div
            className="
              group
              relative
              mx-auto
              flex
              h-[100px]
              w-[100px]
              items-center
              justify-center
            "
          >
            <div
              className="
                pointer-events-none
                absolute
                inset-[12px]
                rounded-full
                bg-cyan-400/20
                blur-2xl
              "
              style={{
                animation:
                  'tccLogoGlow 3.5s ease-in-out infinite',
              }}
            />

            <div
              className="
                pointer-events-none
                absolute
                inset-[16px]
                rounded-full
                border
                border-cyan-300/20
              "
              style={{
                animation:
                  'tccLogoRing 3s ease-out infinite',
              }}
            />

            <div
              className="
                relative
                z-10
                transition-transform
                duration-500
                group-hover:scale-110
                group-hover:rotate-[4deg]
              "
              style={{
                animation:
                  'tccLogoFloat 4s ease-in-out infinite',
              }}
            >
              <img
                src={logoIcon}
                alt="Tech Code Craft"
                className="
                  h-[82px]
                  w-[82px]
                  object-contain
                  drop-shadow-[0_0_20px_rgba(34,211,238,.25)]
                  transition-all
                  duration-500
                  group-hover:drop-shadow-[0_0_30px_rgba(34,211,238,.45)]
                  sm:h-[90px]
                  sm:w-[90px]
                "
              />
            </div>

            <span
              className="
                pointer-events-none
                absolute
                bottom-[5px]
                left-1/2
                h-[3px]
                w-8
                -translate-x-1/2
                rounded-full
                bg-cyan-300/40
                blur-[3px]
                transition-all
                duration-500
                group-hover:w-12
                group-hover:bg-cyan-300/70
              "
            />
          </div>

          <h1
            className="
              mt-2
              font-display
              text-3xl
              font-black
              tracking-[-0.02em]
              text-white
              sm:text-[2.15rem]
            "
          >
            TCC Work
          </h1>

          <p
            className="
              mt-1.5
              text-sm
              text-slate-500
            "
          >
            Acceso privado del equipo
          </p>
        </div>

        {step === 'credentials' && (
          <form
            onSubmit={submitCredentials}
            className="mt-7"
          >
            <label className="block">
              <span className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em] text-slate-400">
                Correo
              </span>

              <div
                className="
                  group
                  flex
                  h-[50px]
                  items-center
                  rounded-xl
                  border
                  border-white/[0.08]
                  bg-[#050c17]
                  transition
                  duration-200
                  focus-within:border-cyan-300/40
                  focus-within:shadow-[0_0_0_3px_rgba(34,211,238,.04)]
                "
              >
                <div className="flex h-full w-12 shrink-0 items-center justify-center border-r border-white/[0.07]">
                  <Mail className="h-[18px] w-[18px] text-slate-500 transition group-focus-within:text-cyan-300" />
                </div>

                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                  className="
                    min-w-0
                    flex-1
                    bg-transparent
                    px-4
                    text-sm
                    text-slate-100
                    outline-none
                    placeholder:text-slate-600
                  "
                  placeholder="correo@techcodecraft.com"
                />
              </div>
            </label>

            <label className="mt-4 block">
              <span className="mb-2 block text-[11px] font-black uppercase tracking-[0.14em] text-slate-400">
                Contraseña
              </span>

              <div
                className="
                  group
                  flex
                  h-[50px]
                  items-center
                  rounded-xl
                  border
                  border-white/[0.08]
                  bg-[#050c17]
                  transition
                  duration-200
                  focus-within:border-cyan-300/40
                  focus-within:shadow-[0_0_0_3px_rgba(34,211,238,.04)]
                "
              >
                <div className="flex h-full w-12 shrink-0 items-center justify-center border-r border-white/[0.07]">
                  <LockKeyhole className="h-[18px] w-[18px] text-slate-500 transition group-focus-within:text-cyan-300" />
                </div>

                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      password: event.target.value,
                    }))
                  }
                  className="
                    min-w-0
                    flex-1
                    bg-transparent
                    px-4
                    text-sm
                    text-slate-100
                    outline-none
                    placeholder:text-slate-600
                  "
                  placeholder="••••••••••"
                />
              </div>
            </label>

            {error && (
              <div className="mt-4 rounded-xl border border-red-400/15 bg-red-400/[0.06] px-4 py-3 text-sm leading-6 text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="
                mt-5
                w-full
                rounded-xl
                bg-cyan-300
                px-5
                py-3.5
                text-sm
                font-black
                text-slate-950
                shadow-[0_12px_30px_rgba(34,211,238,.12)]
                transition
                duration-300
                hover:-translate-y-0.5
                hover:bg-cyan-200
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {loading
                ? 'Verificando...'
                : 'Continuar'}
            </button>
          </form>
        )}

        {step === 'verification' && (
          <form
            onSubmit={submitOtp}
            className="mt-7"
          >
            <div className="text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-300/15 bg-cyan-300/[0.05] text-cyan-200">
                {otpStatus === 'success' ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <KeyRound className="h-5 w-5" />
                )}
              </div>

              <h2 className="mt-3 text-lg font-black text-white">
                {otpStatus === 'success'
                  ? 'Acceso verificado'
                  : 'Verifica tu identidad'}
              </h2>

              <p className="mt-1.5 text-sm leading-6 text-slate-400">
                {otpStatus === 'success'
                  ? 'Tu identidad fue confirmada correctamente.'
                  : 'Código enviado a'}
              </p>

              <p className="mt-1 text-sm font-black text-cyan-200">
                {maskedEmail}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {otpStatus === 'verifying'
                  ? 'Estamos validando el código ingresado...'
                  : otpStatus === 'success'
                  ? 'Redirigiendo al panel privado...'
                  : 'Vence en 10 minutos.'}
              </p>
            </div>

            {otpStatus === 'idle' ? (
              <>
                <div
                  className="mt-6 flex justify-center gap-2"
                  onPaste={handlePaste}
                >
                  {otp.map((digit, index) => {
                    const isFilled = Boolean(digit);
                    const isActive = activeOtpIndex === index;

                    return (
                      <input
                        key={index}
                        ref={(element) => {
                          inputRefs.current[index] =
                            element;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(event) =>
                          handleOtpChange(
                            index,
                            event.target.value
                          )
                        }
                        onKeyDown={(event) =>
                          handleOtpKeyDown(
                            index,
                            event
                          )
                        }
                        aria-label={`Dígito ${index + 1}`}
                        className={`
                          h-12
                          w-10
                          rounded-xl
                          border
                          text-center
                          text-lg
                          font-black
                          outline-none
                          transition-all
                          duration-300
                          sm:w-11
                          ${
                            isFilled
                              ? 'border-cyan-300/35 bg-[#071321] text-white shadow-[0_0_18px_rgba(34,211,238,.08)]'
                              : 'border-white/[0.08] bg-[#050c17] text-white'
                          }
                          focus:border-cyan-300/45
                          focus:shadow-[0_0_0_3px_rgba(34,211,238,.04)]
                        `}
                        style={
                          isActive
                            ? {
                                animation:
                                  'otpBoxPop .24s ease-out',
                              }
                            : undefined
                        }
                      />
                    );
                  })}
                </div>

                <p className="mt-3 text-center text-[11px] text-slate-500">
                  Puedes escribir o pegar el código completo.
                </p>
              </>
            ) : (
              <div
                className="mt-6 rounded-[1.4rem] border border-white/[0.06] bg-[#07111e] px-5 py-6"
                style={{
                  animation:
                    'otpPanelEnter .35s ease-out',
                }}
              >
                <div className="flex flex-col items-center justify-center text-center">
                  <div
                    className={`relative flex h-[170px] w-[170px] items-center justify-center rounded-full border ${
                      otpStatus === 'success'
                        ? 'border-emerald-400/30 bg-emerald-400/[0.03]'
                        : 'border-cyan-300/15 bg-cyan-300/[0.03]'
                    }`}
                    style={{
                      animation:
                        otpStatus === 'verifying'
                          ? 'otpOrbitPulse 1.8s ease-in-out infinite'
                          : undefined,
                    }}
                  >
                    {otpStatus === 'verifying' && (
                      <div
                        className="absolute inset-0"
                        style={{
                          animation:
                            'otpOrbitSpin 6s linear infinite',
                        }}
                      >
                        {orbitItems.map((item) => (
                          <div
                            key={item.index}
                            className="absolute left-1/2 top-1/2"
                            style={{
                              transform: `translate(-50%, -50%) rotate(${item.angle}deg) translateY(-58px) rotate(-${item.angle}deg)`,
                            }}
                          >
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-300/30 bg-[#0b1728] text-base font-black text-cyan-200 shadow-[0_0_22px_rgba(34,211,238,.10)]">
                              {item.digit}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div
                      className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border ${
                        otpStatus === 'success'
                          ? 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300'
                          : 'border-cyan-300/20 bg-cyan-300/10 text-cyan-200'
                      }`}
                      style={{
                        animation:
                          otpStatus === 'success'
                            ? 'otpSuccessPop .45s ease-out'
                            : undefined,
                      }}
                    >
                      {otpStatus === 'success' ? (
                        <CheckCircle2 className="h-8 w-8" />
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-cyan-300" style={{ animation: 'otpDotBlink .9s ease-in-out infinite' }} />
                          <span className="h-2.5 w-2.5 rounded-full bg-cyan-300" style={{ animation: 'otpDotBlink .9s ease-in-out .15s infinite' }} />
                          <span className="h-2.5 w-2.5 rounded-full bg-cyan-300" style={{ animation: 'otpDotBlink .9s ease-in-out .3s infinite' }} />
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="mt-4 text-sm font-bold text-white">
                    {otpStatus === 'success'
                      ? 'Verificado correctamente'
                      : 'Comprobando cada dígito del código'}
                  </p>

                  <p className="mt-2 max-w-[280px] text-xs leading-6 text-slate-400">
                    {otpStatus === 'success'
                      ? 'Tu acceso está listo. Enseguida te llevaremos al panel de TCC Work.'
                      : 'Estamos validando tu código de verificación y preparando un acceso seguro a tu cuenta.'}
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl border border-red-400/15 bg-red-400/[0.06] px-4 py-3 text-center text-sm leading-6 text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={
                loading ||
                !otpIsComplete ||
                otpStatus !== 'idle'
              }
              className="
                mt-5
                w-full
                rounded-xl
                bg-cyan-300
                px-5
                py-3.5
                text-sm
                font-black
                text-slate-950
                transition
                hover:-translate-y-0.5
                hover:bg-cyan-200
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >
              {otpStatus === 'success'
                ? 'Acceso concedido'
                : loading
                ? 'Verificando...'
                : 'Verificar acceso'}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={backToCredentials}
              className="
                mt-3
                flex
                w-full
                items-center
                justify-center
                gap-2
                rounded-xl
                border
                border-white/[0.08]
                px-5
                py-3
                text-sm
                font-bold
                text-slate-400
                transition
                hover:bg-white/[0.03]
                hover:text-white
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >
              <ArrowLeft className="h-4 w-4" />
              Volver
            </button>
          </form>
        )}

        <div className="mt-5 flex items-center justify-center gap-2 border-t border-white/[0.07] pt-4 text-center">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-slate-600" />

          <p className="text-[10px] leading-5 text-slate-600 sm:text-[11px]">
            Acceso protegido y exclusivo para el equipo de Tech Code Craft.
          </p>
        </div>
      </div>
    </section>
  );
}
