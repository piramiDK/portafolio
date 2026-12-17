import {
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  Camera,
  CheckCircle2,
  CircleUserRound,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Mail,
  Save,
  ShieldCheck,
  UserRound,
} from 'lucide-react';

import { tccworkApi } from '../services/tccworkApi';
import { useTccWorkAuth } from '../context/TccWorkAuthContext';


function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) =>
      word.charAt(0).toUpperCase()
    )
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


export default function TccWorkProfile() {
  const {
    user,
    updateAuthUser,
  } = useTccWorkAuth();

  const fileInputRef =
    useRef(null);

  const [profileForm, setProfileForm] =
    useState({
      name: user?.name || '',
      email: user?.email || '',
    });

  const [passwordForm, setPasswordForm] =
    useState({
      current_password: '',
      password: '',
      password_confirmation: '',
    });

  const [profileMessage, setProfileMessage] =
    useState('');

  const [profileError, setProfileError] =
    useState('');

  const [passwordMessage, setPasswordMessage] =
    useState('');

  const [passwordError, setPasswordError] =
    useState('');

  const [avatarMessage, setAvatarMessage] =
    useState('');

  const [avatarError, setAvatarError] =
    useState('');

  const [savingProfile, setSavingProfile] =
    useState(false);

  const [savingPassword, setSavingPassword] =
    useState(false);

  const [savingAvatar, setSavingAvatar] =
    useState(false);

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);


  const initials =
    useMemo(
      () =>
        getInitials(
          user?.name
        ),
      [user?.name]
    );


  function updateProfileField(
    key,
    value
  ) {
    setProfileForm(
      (current) => ({
        ...current,
        [key]: value,
      })
    );
  }


  function updatePasswordField(
    key,
    value
  ) {
    setPasswordForm(
      (current) => ({
        ...current,
        [key]: value,
      })
    );
  }


  async function saveProfile(
    event
  ) {
    event.preventDefault();

    setSavingProfile(true);
    setProfileMessage('');
    setProfileError('');

    try {
      const data =
        await tccworkApi.updateProfile(
          profileForm
        );

      if (data?.user) {
        updateAuthUser(
          data.user
        );
      }

      setProfileMessage(
        data?.message ||
          'Perfil actualizado correctamente.'
      );
    } catch (err) {
      const validationErrors =
        err?.response?.data?.errors;

      const firstValidation =
        validationErrors
          ? Object.values(
              validationErrors
            )?.[0]?.[0]
          : null;

      setProfileError(
        firstValidation ||
          err?.response?.data?.message ||
          'No se pudo actualizar el perfil.'
      );
    } finally {
      setSavingProfile(false);
    }
  }


  async function changePassword(
    event
  ) {
    event.preventDefault();

    setSavingPassword(true);
    setPasswordMessage('');
    setPasswordError('');

    try {
      const data =
        await tccworkApi.changeMyPassword(
          passwordForm
        );

      setPasswordMessage(
        data?.message ||
          'Contraseña actualizada correctamente.'
      );

      setPasswordForm({
        current_password: '',
        password: '',
        password_confirmation: '',
      });
    } catch (err) {
      const validationErrors =
        err?.response?.data?.errors;

      const firstValidation =
        validationErrors
          ? Object.values(
              validationErrors
            )?.[0]?.[0]
          : null;

      setPasswordError(
        firstValidation ||
          err?.response?.data?.message ||
          'No se pudo actualizar la contraseña.'
      );
    } finally {
      setSavingPassword(false);
    }
  }


  async function uploadAvatar(
    event
  ) {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    setSavingAvatar(true);
    setAvatarMessage('');
    setAvatarError('');

    try {
      const formData =
        new FormData();

      formData.append(
        'avatar',
        file
      );

      const data =
        await tccworkApi.updateAvatar(
          formData
        );

      if (data?.user) {
        updateAuthUser(
          data.user
        );
      }

      setAvatarMessage(
        data?.message ||
          'Foto actualizada correctamente.'
      );
    } catch (err) {
      const validationErrors =
        err?.response?.data?.errors;

      const firstValidation =
        validationErrors
          ? Object.values(
              validationErrors
            )?.[0]?.[0]
          : null;

      setAvatarError(
        firstValidation ||
          err?.response?.data?.message ||
          'No se pudo actualizar la foto.'
      );
    } finally {
      setSavingAvatar(false);

      if (
        fileInputRef.current
      ) {
        fileInputRef.current.value =
          '';
      }
    }
  }


  const passwordReady =
    String(
      passwordForm.password || ''
    ).length >= 8;

  const passwordsMatch =
    Boolean(
      passwordForm.password
    ) &&
    Boolean(
      passwordForm.password_confirmation
    ) &&
    passwordForm.password ===
      passwordForm.password_confirmation;

  return (
    <div
      className="
        mx-auto
        w-full
        max-w-[1450px]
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
          gap-4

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
            Mi perfil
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
            Administra tu información personal, foto de perfil y seguridad de acceso.
          </p>
        </div>

        <div
          className="
            inline-flex
            w-fit
            items-center
            gap-2
            rounded-full
            border
            border-white/[0.08]
            bg-white/[0.03]
            px-3
            py-1.5
          "
        >
          <span
            className={`
              h-1.5
              w-1.5
              rounded-full

              ${
                user?.status === 'active'
                  ? 'bg-emerald-400'
                  : 'bg-red-400'
              }
            `}
          />

          <span
            className="
              text-[8px]
              font-semibold
              text-slate-400
            "
          >
            {getRoleLabel(
              user?.role
            )}
          </span>
        </div>
      </div>


      {/* =====================================================
          PROFILE SUMMARY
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
        <div
          className="
            grid
            items-start
            lg:grid-cols-[300px_minmax(0,1fr)]
          "
        >
          {/* AVATAR */}
          <div
            className="
              border-b
              border-white/[0.07]
              bg-[#0f1a2a]
              p-5

              lg:border-b-0
              lg:border-r
            "
          >
            <div
              className="
                flex
                flex-col
                items-center
                text-center
              "
            >
              <div className="relative">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="
                      h-28
                      w-28
                      rounded-[20px]
                      object-cover
                      ring-1
                      ring-white/[0.08]
                    "
                  />
                ) : (
                  <div
                    className="
                      flex
                      h-28
                      w-28
                      items-center
                      justify-center
                      rounded-[20px]
                      border
                      border-blue-400/20
                      bg-blue-500/10
                      text-[28px]
                      font-bold
                      text-blue-300
                    "
                  >
                    {initials || (
                      <CircleUserRound
                        className="
                          h-11
                          w-11
                        "
                      />
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    fileInputRef.current?.click()
                  }
                  disabled={
                    savingAvatar
                  }
                  title="Cambiar foto"
                  className="
                    absolute
                    -bottom-2
                    -right-2
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-[10px]
                    border
                    border-blue-400/25
                    bg-blue-600
                    text-white

                    shadow-[0_10px_24px_rgba(37,99,235,.28)]

                    transition

                    hover:bg-blue-500

                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  {savingAvatar ? (
                    <LoaderCircle
                      className="
                        h-4
                        w-4
                        animate-spin
                      "
                    />
                  ) : (
                    <Camera
                      className="
                        h-4
                        w-4
                      "
                    />
                  )}
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={uploadAvatar}
                  className="hidden"
                />
              </div>

              <h2
                className="
                  mt-5
                  max-w-full
                  truncate
                  text-[16px]
                  font-bold
                  text-white
                "
              >
                {user?.name}
              </h2>

              <p
                className="
                  mt-1
                  max-w-full
                  truncate
                  text-[9px]
                  text-slate-500
                "
              >
                {user?.email}
              </p>

              <div
                className="
                  mt-4
                  flex
                  flex-wrap
                  justify-center
                  gap-2
                "
              >
                <StatusBadge
                  icon={ShieldCheck}
                  label={getRoleLabel(
                    user?.role
                  )}
                  tone="blue"
                />

                <StatusBadge
                  icon={CheckCircle2}
                  label={
                    user?.status === 'active'
                      ? 'Activo'
                      : 'Inactivo'
                  }
                  tone={
                    user?.status === 'active'
                      ? 'emerald'
                      : 'red'
                  }
                />
              </div>

              <p
                className="
                  mt-4
                  text-[8px]
                  leading-4
                  text-slate-600
                "
              >
                JPG, PNG o WEBP · Máximo 4 MB.
              </p>

              {avatarMessage && (
                <Message>
                  {avatarMessage}
                </Message>
              )}

              {avatarError && (
                <Message error>
                  {avatarError}
                </Message>
              )}
            </div>
          </div>


          {/* INFO RAPIDA */}
          <div
            className="
              self-start
              p-5

              sm:p-6
            "
          >
            <div
              className="
                flex
                flex-col
                gap-1
              "
            >
              <p
                className="
                  text-[8px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-blue-400
                "
              >
                Resumen de cuenta
              </p>

              <h3
                className="
                  text-[14px]
                  font-bold
                  text-white
                "
              >
                Información principal
              </h3>

              <p
                className="
                  text-[8px]
                  leading-4
                  text-slate-500
                "
              >
                Datos esenciales asociados a tu acceso en TCC Work.
              </p>
            </div>

            <div
              className="
                mt-4
                grid
                gap-3

                sm:grid-cols-2
              "
            >
              <ProfileInfo
                icon={UserRound}
                label="Nombre"
                value={
                  user?.name ||
                  'Sin nombre'
                }
              />

              <ProfileInfo
                icon={Mail}
                label="Correo"
                value={
                  user?.email ||
                  'Sin correo'
                }
              />

              <ProfileInfo
                icon={ShieldCheck}
                label="Acceso"
                value={getRoleLabel(
                  user?.role
                )}
                tone="blue"
              />

              <ProfileInfo
                icon={CheckCircle2}
                label="Estado"
                value={
                  user?.status === 'active'
                    ? 'Activo'
                    : 'Inactivo'
                }
                tone={
                  user?.status === 'active'
                    ? 'emerald'
                    : 'red'
                }
              />
            </div>
          </div>
        </div>
      </section>


      {/* =====================================================
          FORMS
      ===================================================== */}

      <div
        className="
          mt-6
          grid
          gap-6

          xl:grid-cols-2
        "
      >
        {/* ==================================================
            PERSONAL DATA
        ================================================== */}

        <section
          className="
            overflow-hidden
            rounded-[18px]
            border
            border-white/[0.08]
            bg-[#111b2a]

            shadow-[0_18px_44px_rgba(0,0,0,.18)]
          "
        >
          <SectionHeader
            icon={UserRound}
            eyebrow="Datos personales"
            title="Información de la cuenta"
            description="Actualiza tu nombre y correo de acceso."
          />

          <form
            onSubmit={saveProfile}
            className="
              p-5

              sm:p-6
            "
          >
            <div
              className="
                grid
                gap-4
              "
            >
              <Field
                icon={UserRound}
                label="Nombre"
                value={
                  profileForm.name
                }
                onChange={(value) =>
                  updateProfileField(
                    'name',
                    value
                  )
                }
              />

              <Field
                icon={Mail}
                label="Correo"
                type="email"
                value={
                  profileForm.email
                }
                onChange={(value) =>
                  updateProfileField(
                    'email',
                    value
                  )
                }
              />
            </div>

            {profileMessage && (
              <Message>
                {profileMessage}
              </Message>
            )}

            {profileError && (
              <Message error>
                {profileError}
              </Message>
            )}

            <div
              className="
                mt-5
                flex
                justify-end
              "
            >
              <button
                type="submit"
                disabled={
                  savingProfile
                }
                className="
                  inline-flex
                  h-9
                  items-center
                  justify-center
                  gap-2
                  rounded-[9px]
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
                {savingProfile ? (
                  <LoaderCircle
                    className="
                      h-3.5
                      w-3.5
                      animate-spin
                    "
                  />
                ) : (
                  <Save
                    className="
                      h-3.5
                      w-3.5
                    "
                  />
                )}

                {savingProfile
                  ? 'Guardando...'
                  : 'Guardar cambios'}
              </button>
            </div>
          </form>
        </section>


        {/* ==================================================
            SECURITY
        ================================================== */}

        <section
          className="
            overflow-hidden
            rounded-[18px]
            border
            border-white/[0.08]
            bg-[#111b2a]

            shadow-[0_18px_44px_rgba(0,0,0,.18)]
          "
        >
          <SectionHeader
            icon={KeyRound}
            eyebrow="Seguridad"
            title="Cambiar contraseña"
            description="Actualiza tu contraseña de acceso."
          />

          <form
            onSubmit={changePassword}
            className="
              p-5

              sm:p-6
            "
          >
            <div
              className="
                grid
                gap-4
              "
            >
              <PasswordField
                label="Contraseña actual"
                value={
                  passwordForm.current_password
                }
                show={
                  showCurrentPassword
                }
                onToggle={() =>
                  setShowCurrentPassword(
                    (current) =>
                      !current
                  )
                }
                onChange={(value) =>
                  updatePasswordField(
                    'current_password',
                    value
                  )
                }
              />

              <PasswordField
                label="Nueva contraseña"
                value={
                  passwordForm.password
                }
                show={
                  showNewPassword
                }
                onToggle={() =>
                  setShowNewPassword(
                    (current) =>
                      !current
                  )
                }
                onChange={(value) =>
                  updatePasswordField(
                    'password',
                    value
                  )
                }
              />

              <PasswordField
                label="Confirmar nueva contraseña"
                value={
                  passwordForm.password_confirmation
                }
                show={
                  showNewPassword
                }
                onToggle={() =>
                  setShowNewPassword(
                    (current) =>
                      !current
                  )
                }
                onChange={(value) =>
                  updatePasswordField(
                    'password_confirmation',
                    value
                  )
                }
              />
            </div>


            <div
              className="
                mt-4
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
                Requisitos de seguridad
              </p>

              <div
                className="
                  mt-3
                  grid
                  gap-2
                  sm:grid-cols-2
                "
              >
                <PasswordCheck
                  ok={passwordReady}
                  text="Mínimo 8 caracteres"
                />

                <PasswordCheck
                  ok={
                    /[A-Z]/.test(
                      passwordForm.password ||
                      ''
                    )
                  }
                  text="Una mayúscula"
                />

                <PasswordCheck
                  ok={
                    /[a-z]/.test(
                      passwordForm.password ||
                      ''
                    )
                  }
                  text="Una minúscula"
                />

                <PasswordCheck
                  ok={
                    /\d/.test(
                      passwordForm.password ||
                      ''
                    )
                  }
                  text="Un número"
                />

                <PasswordCheck
                  ok={passwordsMatch}
                  text="Las contraseñas coinciden"
                />
              </div>
            </div>


            {passwordMessage && (
              <Message>
                {passwordMessage}
              </Message>
            )}

            {passwordError && (
              <Message error>
                {passwordError}
              </Message>
            )}

            <div
              className="
                mt-5
                flex
                justify-end
              "
            >
              <button
                type="submit"
                disabled={
                  savingPassword ||
                  !passwordForm.current_password ||
                  !passwordForm.password ||
                  !passwordForm.password_confirmation
                }
                className="
                  inline-flex
                  h-9
                  items-center
                  justify-center
                  gap-2
                  rounded-[9px]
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
                {savingPassword ? (
                  <LoaderCircle
                    className="
                      h-3.5
                      w-3.5
                      animate-spin
                    "
                  />
                ) : (
                  <KeyRound
                    className="
                      h-3.5
                      w-3.5
                    "
                  />
                )}

                {savingPassword
                  ? 'Actualizando...'
                  : 'Actualizar contraseña'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}


/* =========================================================
   SECTION HEADER
========================================================= */

function SectionHeader({
  icon: Icon,
  eyebrow,
  title,
  description,
}) {
  return (
    <div
      className="
        flex
        items-center
        gap-3
        border-b
        border-white/[0.07]
        bg-[#121e2e]
        px-5
        py-4
      "
    >
      <div
        className="
          flex
          h-9
          w-9
          shrink-0
          items-center
          justify-center
          rounded-[9px]
          border
          border-blue-400/20
          bg-blue-500/10
          text-blue-300
        "
      >
        <Icon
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
            text-[7px]
            font-bold
            uppercase
            tracking-[0.12em]
            text-blue-400
          "
        >
          {eyebrow}
        </p>

        <h2
          className="
            mt-0.5
            text-[13px]
            font-bold
            text-white
          "
        >
          {title}
        </h2>

        <p
          className="
            mt-0.5
            text-[8px]
            text-slate-500
          "
        >
          {description}
        </p>
      </div>
    </div>
  );
}


/* =========================================================
   PROFILE INFO
========================================================= */

function ProfileInfo({
  icon: Icon,
  label,
  value,
  tone = 'default',
}) {
  const tones = {
    default: {
      icon:
        'border-white/[0.08] bg-white/[0.03] text-slate-500',
      value:
        'text-slate-200',
    },

    blue: {
      icon:
        'border-blue-400/20 bg-blue-500/10 text-blue-300',
      value:
        'text-blue-300',
    },

    emerald: {
      icon:
        'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',
      value:
        'text-emerald-300',
    },

    red: {
      icon:
        'border-red-400/20 bg-red-500/10 text-red-300',
      value:
        'text-red-300',
    },
  };

  const current =
    tones[tone] ||
    tones.default;

  return (
    <div
      className="
        group
        flex
        min-h-[82px]
        items-center
        gap-3
        rounded-[12px]
        border
        border-white/[0.07]
        bg-[#0d1726]
        px-3.5
        py-3

        transition

        hover:border-blue-400/15
        hover:bg-[#101c2c]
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

          ${current.icon}
        `}
      >
        {Icon && (
          <Icon
            strokeWidth={1.8}
            className="
              h-4
              w-4
            "
          />
        )}
      </div>

      <div className="min-w-0">
        <p
          className="
            text-[7px]
            font-bold
            uppercase
            tracking-[0.09em]
            text-slate-600
          "
        >
          {label}
        </p>

        <p
          className={`
            mt-1
            truncate
            text-[10px]
            font-semibold

            ${current.value}
          `}
          title={value}
        >
          {value}
        </p>
      </div>
    </div>
  );
}


/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({
  icon: Icon,
  label,
  tone = 'blue',
}) {
  const tones = {
    blue:
      'border-blue-400/20 bg-blue-500/10 text-blue-300',

    emerald:
      'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',

    red:
      'border-red-400/20 bg-red-500/10 text-red-300',
  };

  return (
    <span
      className={`
        inline-flex
        items-center
        gap-1.5
        rounded-full
        border
        px-2.5
        py-1
        text-[8px]
        font-semibold

        ${
          tones[tone] ||
          tones.blue
        }
      `}
    >
      <Icon
        className="
          h-3
          w-3
        "
      />

      {label}
    </span>
  );
}


/* =========================================================
   FIELD
========================================================= */

function Field({
  icon: Icon,
  label,
  value,
  onChange,
  type = 'text',
}) {
  return (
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
        {label}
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
        <Icon
          className="
            h-4
            w-4
            shrink-0
            text-slate-500
          "
        />

        <input
          type={type}
          value={value}
          onChange={(event) =>
            onChange(
              event.target.value
            )
          }
          className="
            min-w-0
            flex-1
            bg-transparent
            text-[10px]
            text-slate-200
            outline-none
          "
        />
      </div>
    </label>
  );
}


/* =========================================================
   PASSWORD FIELD
========================================================= */

function PasswordField({
  label,
  value,
  onChange,
  show,
  onToggle,
}) {
  return (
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
        {label}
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
        <KeyRound
          className="
            h-4
            w-4
            shrink-0
            text-slate-500
          "
        />

        <input
          type={
            show
              ? 'text'
              : 'password'
          }
          value={value}
          onChange={(event) =>
            onChange(
              event.target.value
            )
          }
          className="
            min-w-0
            flex-1
            bg-transparent
            text-[10px]
            text-slate-200
            outline-none
          "
        />

        <button
          type="button"
          onClick={onToggle}
          className="
            text-slate-500
            transition
            hover:text-white
          "
        >
          {show ? (
            <EyeOff
              className="
                h-4
                w-4
              "
            />
          ) : (
            <Eye
              className="
                h-4
                w-4
              "
            />
          )}
        </button>
      </div>
    </label>
  );
}


/* =========================================================
   PASSWORD CHECK
========================================================= */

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


/* =========================================================
   MESSAGE
========================================================= */

function Message({
  children,
  error = false,
}) {
  return (
    <div
      className={`
        mt-4
        rounded-[10px]
        border
        px-3.5
        py-3
        text-[9px]
        font-medium

        ${
          error
            ? `
                border-red-400/20
                bg-red-500/10
                text-red-300
              `
            : `
                border-emerald-400/20
                bg-emerald-500/10
                text-emerald-300
              `
        }
      `}
    >
      {children}
    </div>
  );
}