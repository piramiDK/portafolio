import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Save,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

import { tccworkApi } from '../services/tccworkApi';


/* =========================================================
   COMPONENTE
========================================================= */

export default function TccWorkNewProject() {
  const navigate =
    useNavigate();


  const [
    form,
    setForm,
  ] =
    useState({
      name: '',
      client_name: '',
      description: '',
      budget: '',
      client_confirmed: false,
      secured: false,
    });


  const [
    loading,
    setLoading,
  ] =
    useState(false);


  const [
    error,
    setError,
  ] =
    useState('');


  const [
    success,
    setSuccess,
  ] =
    useState('');


  /* =======================================================
     SUBMIT
  ======================================================= */

  async function submit(event) {
    event.preventDefault();

    setLoading(true);
    setError('');
    setSuccess('');


    try {
      const payload = {
        name:
          form.name.trim(),

        client_name:
          form.client_name.trim() ||
          null,

        description:
          form.description.trim() ||
          null,

        budget:
          Number(form.budget),

        client_confirmed:
          Boolean(
            form.client_confirmed
          ),

        secured:
          Boolean(
            form.secured
          ),
      };


      const data =
        await tccworkApi.createProject(
          payload
        );


      setSuccess(
        'Proyecto creado correctamente.'
      );


      setTimeout(() => {
        navigate(
          `/tccwork/proyectos/${data.project.id}`,
          {
            replace: true,
          }
        );
      }, 700);

    } catch (err) {
      const response =
        err?.response?.data;


      if (response?.errors) {
        const firstError =
          Object.values(
            response.errors
          )?.[0]?.[0];


        setError(
          firstError ||
            'Revisa los datos ingresados.'
        );
      } else {
        setError(
          response?.message ||
            'No se pudo crear el proyecto.'
        );
      }

    } finally {
      setLoading(false);
    }
  }


  /* =======================================================
     UI
  ======================================================= */

  return (
    <div
      className="
        mx-auto
        w-full
        max-w-[1180px]
        text-slate-100
      "
    >

      {/* =====================================================
          VOLVER
      ===================================================== */}

      <button
        type="button"
        onClick={() =>
          navigate(
            '/tccwork/proyectos'
          )
        }
        className="
          group
          inline-flex
          items-center
          gap-2
          text-[11px]
          font-semibold
          text-slate-500

          transition-colors

          hover:text-blue-300
        "
      >
        <ArrowLeft
          strokeWidth={1.8}
          className="
            h-4
            w-4

            transition-transform

            group-hover:-translate-x-1
          "
        />

        Volver a proyectos
      </button>


      {/* =====================================================
          HEADER
      ===================================================== */}

      <div
        className="
          mt-6
          flex
          flex-col
          gap-5

          lg:flex-row
          lg:items-end
          lg:justify-between
        "
      >

        <div
          className="
            flex
            items-start
            gap-4
          "
        >

          {/* ICONO */}
          <div
            className="
              flex
              h-12
              w-12
              shrink-0
              items-center
              justify-center
              rounded-[13px]
              border
              border-blue-400/20
              bg-blue-500/10
              text-blue-300

              shadow-[0_0_20px_rgba(59,130,246,.08)]
            "
          >
            <BriefcaseBusiness
              strokeWidth={1.8}
              className="
                h-5
                w-5
              "
            />
          </div>


          <div>

            <h1
              className="
                text-[28px]
                font-bold
                tracking-[-0.04em]
                text-white

                sm:text-[31px]
              "
            >
              Nuevo proyecto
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
              Registra la información inicial del proyecto.
              Después podrás organizar el equipo,
              responsabilidades, actividades y pagos.
            </p>

          </div>

        </div>

      </div>


      {/* =====================================================
          FORMULARIO
      ===================================================== */}

      <form
        onSubmit={submit}
        className="
          mt-6
          overflow-hidden
          rounded-[18px]
          border
          border-white/[0.08]
          bg-[#111b2a]

          shadow-[0_22px_55px_rgba(0,0,0,.22)]
        "
      >

        {/* ===================================================
            CABECERA DEL FORM
        =================================================== */}

        <div
          className="
            flex
            items-center
            justify-between
            gap-4
            border-b
            border-white/[0.07]
            bg-[#121e2e]
            px-5
            py-4

            sm:px-6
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
              Información del proyecto
            </h2>


            <p
              className="
                mt-1
                text-[9px]
                text-slate-500
              "
            >
              Completa los datos principales para crear el proyecto.
            </p>

          </div>


          <span
            className="
              inline-flex
              shrink-0
              items-center
              gap-1.5
              rounded-full
              border
              border-blue-400/15
              bg-blue-500/10
              px-2.5
              py-1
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
              "
            />

            Nuevo registro
          </span>

        </div>


        {/* ===================================================
            CONTENIDO
        =================================================== */}

        <div
          className="
            p-5

            sm:p-6
          "
        >

          {/* =================================================
              DATOS PRINCIPALES
          ================================================= */}

          <div
            className="
              grid
              gap-5

              md:grid-cols-2
            "
          >

            {/* NOMBRE */}
            <FormField
              label="Nombre del proyecto"
              required
            >

              <input
                type="text"
                required
                value={
                  form.name
                }
                onChange={(
                  event
                ) =>
                  setForm(
                    (
                      current
                    ) => ({
                      ...current,

                      name:
                        event
                          .target
                          .value,
                    })
                  )
                }
                placeholder="Ej. Sistema Dental"
                className="
                  h-11
                  w-full
                  rounded-[10px]
                  border
                  border-white/[0.08]
                  bg-[#0d1726]
                  px-3.5
                  text-[11px]
                  font-medium
                  text-slate-200
                  outline-none

                  transition-all

                  placeholder:text-slate-600

                  hover:border-white/[0.12]

                  focus:border-blue-400/35
                  focus:bg-[#101c2d]
                  focus:ring-4
                  focus:ring-blue-500/10
                "
              />

            </FormField>


            {/* CLIENTE */}
            <FormField
              label="Cliente"
            >

              <input
                type="text"
                value={
                  form.client_name
                }
                onChange={(
                  event
                ) =>
                  setForm(
                    (
                      current
                    ) => ({
                      ...current,

                      client_name:
                        event
                          .target
                          .value,
                    })
                  )
                }
                placeholder="Nombre del cliente"
                className="
                  h-11
                  w-full
                  rounded-[10px]
                  border
                  border-white/[0.08]
                  bg-[#0d1726]
                  px-3.5
                  text-[11px]
                  font-medium
                  text-slate-200
                  outline-none

                  transition-all

                  placeholder:text-slate-600

                  hover:border-white/[0.12]

                  focus:border-blue-400/35
                  focus:bg-[#101c2d]
                  focus:ring-4
                  focus:ring-blue-500/10
                "
              />

            </FormField>

          </div>


          {/* =================================================
              DESCRIPCIÓN
          ================================================= */}

          <div
            className="
              mt-5
            "
          >

            <FormField
              label="Descripción"
            >

              <textarea
                rows={5}
                value={
                  form.description
                }
                onChange={(
                  event
                ) =>
                  setForm(
                    (
                      current
                    ) => ({
                      ...current,

                      description:
                        event
                          .target
                          .value,
                    })
                  )
                }
                placeholder="Describe brevemente el objetivo del proyecto..."
                className="
                  min-h-[130px]
                  w-full
                  resize-y
                  rounded-[10px]
                  border
                  border-white/[0.08]
                  bg-[#0d1726]
                  px-3.5
                  py-3
                  text-[11px]
                  font-medium
                  leading-5
                  text-slate-200
                  outline-none

                  transition-all

                  placeholder:text-slate-600

                  hover:border-white/[0.12]

                  focus:border-blue-400/35
                  focus:bg-[#101c2d]
                  focus:ring-4
                  focus:ring-blue-500/10
                "
              />

            </FormField>

          </div>


          {/* =================================================
              PRESUPUESTO
          ================================================= */}

          <div
            className="
              mt-5
              max-w-md
            "
          >

            <FormField
              label="Presupuesto"
              required
            >

              <div
                className="
                  flex
                  h-11
                  items-center
                  overflow-hidden
                  rounded-[10px]
                  border
                  border-white/[0.08]
                  bg-[#0d1726]

                  transition-all

                  hover:border-white/[0.12]

                  focus-within:border-blue-400/35
                  focus-within:bg-[#101c2d]
                  focus-within:ring-4
                  focus-within:ring-blue-500/10
                "
              >

                {/* ICONO */}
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
                    text-emerald-400
                  "
                >
                  <CircleDollarSign
                    strokeWidth={1.8}
                    className="
                      h-[17px]
                      w-[17px]
                    "
                  />
                </div>


                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={
                    form.budget
                  }
                  onChange={(
                    event
                  ) =>
                    setForm(
                      (
                        current
                      ) => ({
                        ...current,

                        budget:
                          event
                            .target
                            .value,
                      })
                    )
                  }
                  placeholder="0.00"
                  className="
                    min-w-0
                    flex-1
                    bg-transparent
                    px-3.5
                    text-[11px]
                    font-semibold
                    text-slate-200
                    outline-none

                    placeholder:text-slate-600
                  "
                />


                <span
                  className="
                    shrink-0
                    px-3.5
                    text-[9px]
                    font-bold
                    text-slate-500
                  "
                >
                  USD
                </span>

              </div>

            </FormField>

          </div>


          {/* =================================================
              ESTADO INICIAL
          ================================================= */}

          <div
            className="
              mt-7
            "
          >

            <div
              className="
                mb-3
              "
            >

              <h3
                className="
                  text-[12px]
                  font-semibold
                  text-slate-200
                "
              >
                Estado inicial
              </h3>


              <p
                className="
                  mt-1
                  text-[9px]
                  text-slate-500
                "
              >
                Define el estado comercial inicial del proyecto.
              </p>

            </div>


            <div
              className="
                grid
                gap-3

                md:grid-cols-2
              "
            >

              {/* CLIENTE CONFIRMADO */}
              <OptionCard
                icon={
                  UserCheck
                }
                title="Cliente confirmado"
                description="El cliente confirmó formalmente que desea continuar con el proyecto."
                checked={
                  form.client_confirmed
                }
                onChange={(
                  checked
                ) =>
                  setForm(
                    (
                      current
                    ) => ({
                      ...current,

                      client_confirmed:
                        checked,
                    })
                  )
                }
                accent="emerald"
              />


              {/* ASEGURADO */}
              <OptionCard
                icon={
                  ShieldCheck
                }
                title="Proyecto asegurado"
                description="El proyecto está aprobado internamente para comenzar el trabajo."
                checked={
                  form.secured
                }
                onChange={(
                  checked
                ) =>
                  setForm(
                    (
                      current
                    ) => ({
                      ...current,

                      secured:
                        checked,
                    })
                  )
                }
                accent="blue"
              />

            </div>

          </div>


          {/* =================================================
              INFORMACIÓN
          ================================================= */}

          <div
            className="
              mt-6
              flex
              items-start
              gap-3
              rounded-[12px]
              border
              border-blue-400/15
              bg-blue-500/[0.06]
              px-4
              py-3.5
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
                bg-blue-500/10
                text-blue-300
              "
            >
              <CalendarDays
                strokeWidth={1.8}
                className="
                  h-4
                  w-4
                "
              />
            </div>


            <div>

              <p
                className="
                  text-[10px]
                  font-semibold
                  text-slate-300
                "
              >
                Planificación posterior
              </p>


              <p
                className="
                  mt-1
                  text-[9px]
                  leading-5
                  text-slate-500
                "
              >
                Las fechas, integrantes, responsabilidades,
                actividades y entregas se gestionarán después
                de crear el proyecto.
              </p>

            </div>

          </div>


          {/* =================================================
              ERROR
          ================================================= */}

          {error && (
            <div
              className="
                mt-5
                rounded-[12px]
                border
                border-red-400/20
                bg-red-500/10
                px-4
                py-3
                text-[10px]
                font-medium
                text-red-300
              "
            >
              {error}
            </div>
          )}


          {/* =================================================
              SUCCESS
          ================================================= */}

          {success && (
            <div
              className="
                mt-5
                flex
                items-center
                gap-3
                rounded-[12px]
                border
                border-emerald-400/20
                bg-emerald-400/10
                px-4
                py-3
                text-[10px]
                font-medium
                text-emerald-300
              "
            >

              <CheckCircle2
                strokeWidth={1.8}
                className="
                  h-4
                  w-4
                  shrink-0
                "
              />

              {success}

            </div>
          )}

        </div>


        {/* ===================================================
            FOOTER / ACCIONES
        =================================================== */}

        <div
          className="
            flex
            flex-col-reverse
            gap-3
            border-t
            border-white/[0.07]
            bg-[#0c1522]
            px-5
            py-4

            sm:flex-row
            sm:items-center
            sm:justify-end
            sm:px-6
          "
        >

          <button
            type="button"
            disabled={loading}
            onClick={() =>
              navigate(
                '/tccwork/proyectos'
              )
            }
            className="
              inline-flex
              h-10
              items-center
              justify-center
              rounded-[9px]
              border
              border-white/[0.08]
              bg-white/[0.03]
              px-4
              text-[10px]
              font-semibold
              text-slate-400

              transition-all

              hover:border-white/[0.13]
              hover:bg-white/[0.06]
              hover:text-white

              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            Cancelar
          </button>


          <button
            type="submit"
            disabled={loading}
            className="
              group
              inline-flex
              h-10
              items-center
              justify-center
              gap-2
              rounded-[9px]
              border
              border-blue-400/20
              bg-blue-600
              px-5
              text-[10px]
              font-semibold
              text-white

              shadow-[0_7px_20px_rgba(37,99,235,.20)]

              transition-all

              hover:-translate-y-[1px]
              hover:bg-blue-500
              hover:shadow-[0_10px_26px_rgba(37,99,235,.28)]

              disabled:cursor-not-allowed
              disabled:opacity-50
              disabled:hover:translate-y-0
            "
          >

            {loading ? (
              <span
                className="
                  h-4
                  w-4
                  animate-spin
                  rounded-full
                  border-2
                  border-white/30
                  border-t-white
                "
              />
            ) : (
              <Save
                strokeWidth={1.8}
                className="
                  h-4
                  w-4

                  transition-transform

                  group-hover:scale-110
                "
              />
            )}


            {loading
              ? 'Creando...'
              : 'Crear proyecto'}

          </button>

        </div>

      </form>

    </div>
  );
}


/* =========================================================
   FORM FIELD
========================================================= */

function FormField({
  label,
  required = false,
  children,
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
          flex
          items-center
          gap-1.5
          text-[9px]
          font-semibold
          uppercase
          tracking-[0.08em]
          text-slate-500
        "
      >
        {label}

        {required && (
          <span
            className="
              text-blue-400
            "
          >
            *
          </span>
        )}

      </span>

      {children}

    </label>
  );
}


/* =========================================================
   OPTION CARD
========================================================= */

function OptionCard({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
  accent = 'blue',
}) {
  const accents = {
    blue: {
      activeBorder:
        'border-blue-400/25',

      activeBackground:
        'bg-blue-500/[0.08]',

      icon:
        'border-blue-400/20 bg-blue-500/10 text-blue-300',

      check:
        'border-blue-500 bg-blue-600 text-white',
    },

    emerald: {
      activeBorder:
        'border-emerald-400/25',

      activeBackground:
        'bg-emerald-400/[0.07]',

      icon:
        'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',

      check:
        'border-emerald-500 bg-emerald-500 text-white',
    },
  };


  const current =
    accents[accent] ||
    accents.blue;


  return (
    <button
      type="button"
      onClick={() =>
        onChange(
          !checked
        )
      }
      className={`
        group
        flex
        w-full
        items-start
        gap-3.5
        rounded-[13px]
        border
        p-4
        text-left

        transition-all
        duration-200

        ${
          checked
            ? `
                ${current.activeBorder}
                ${current.activeBackground}
              `
            : `
                border-white/[0.07]
                bg-[#0d1726]

                hover:border-white/[0.12]
                hover:bg-[#101c2d]
              `
        }
      `}
    >

      {/* ICON */}
      <div
        className={`
          flex
          h-10
          w-10
          shrink-0
          items-center
          justify-center
          rounded-[10px]
          border

          ${current.icon}
        `}
      >
        <Icon
          strokeWidth={1.8}
          className="
            h-[17px]
            w-[17px]
          "
        />
      </div>


      {/* INFO */}
      <div
        className="
          min-w-0
          flex-1
        "
      >

        <p
          className="
            text-[11px]
            font-semibold
            text-slate-200
          "
        >
          {title}
        </p>


        <p
          className="
            mt-1
            text-[9px]
            leading-4
            text-slate-500
          "
        >
          {description}
        </p>

      </div>


      {/* CHECK */}
      <div
        className={`
          mt-0.5
          flex
          h-5
          w-5
          shrink-0
          items-center
          justify-center
          rounded-[6px]
          border

          transition-all

          ${
            checked
              ? current.check
              : `
                  border-white/[0.12]
                  bg-white/[0.03]
                  text-transparent

                  group-hover:border-white/[0.20]
                `
          }
        `}
      >
        <Check
          strokeWidth={2.5}
          className="
            h-3
            w-3
          "
        />
      </div>

    </button>
  );
}