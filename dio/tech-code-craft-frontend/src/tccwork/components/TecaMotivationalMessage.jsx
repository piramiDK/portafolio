import { useMemo, useState } from 'react';
import { Heart, RefreshCw, Sparkles } from 'lucide-react';

import tecaAssistant from '../../assets/teca-assistant.png';

const motivationalMessages = [
  {
    title: 'Comenzar de cero también es avanzar',
    text: 'No está mal comenzar nuevamente. Cada intento te encuentra con más experiencia, mayor organización y menos errores, acercándote al camino correcto.',
  },
  {
    title: 'No tienes que poder con todo hoy',
    text: 'Haz lo que esté a tu alcance en este momento. Avanzar poco también cuenta y tu esfuerzo sigue teniendo valor.',
  },
  {
    title: 'Tu ritmo también es válido',
    text: 'No necesitas avanzar al mismo ritmo que los demás. Cada proceso tiene su propio tiempo y el tuyo merece respeto.',
  },
  {
    title: 'Ya has superado días difíciles',
    text: 'Recuerda todas las veces que pensaste que no podrías y aun así continuaste. Dentro de ti existe más fortaleza de la que imaginas.',
  },
  {
    title: 'Hoy puede ser un nuevo comienzo',
    text: 'No importa cómo empezó el día. Siempre puedes respirar, reorganizarte y decidir cómo quieres continuar.',
  },
  {
    title: 'Tu esfuerzo sí está construyendo algo',
    text: 'Aunque todavía no puedas ver todos los resultados, cada pequeño paso está formando parte de algo mucho más grande.',
  },
  {
    title: 'Puedes detenerte sin abandonar',
    text: 'Tomar una pausa no significa renunciar. A veces descansar es exactamente lo que necesitas para regresar con mayor claridad.',
  },
  {
    title: 'No estás solo en este camino',
    text: 'Formas parte de un equipo que valora tu presencia, tu trabajo y la persona que eres, incluso durante los días difíciles.',
  },
  {
    title: 'Un error no define tu capacidad',
    text: 'Equivocarte no borra todo lo que sabes. Cada error puede enseñarte una forma más clara y consciente de continuar.',
  },
  {
    title: 'Hazlo paso a paso',
    text: 'No necesitas resolverlo todo de una vez. Concéntrate en el siguiente paso y permite que el camino se construya poco a poco.',
  },
  {
    title: 'También mereces reconocer tus logros',
    text: 'Tal vez has avanzado tanto que olvidaste mirar atrás. Detente un momento y reconoce todo lo que ya has conseguido.',
  },
  {
    title: 'Tu trabajo tiene valor',
    text: 'Cada idea, cada detalle y cada esfuerzo que aportas deja una huella importante en lo que estamos construyendo juntos.',
  },
  {
    title: 'Está bien pedir ayuda',
    text: 'No tienes que encontrar todas las respuestas por tu cuenta. Compartir una dificultad también es una manera valiente de avanzar.',
  },
  {
    title: 'Confía en lo que estás aprendiendo',
    text: 'Es posible que hoy no tengas todas las respuestas, pero cada desafío está fortaleciendo tus conocimientos y tu experiencia.',
  },
  {
    title: 'Un día difícil no determina tu futuro',
    text: 'Lo que sientes hoy es parte del momento, no el final de tu historia. Mañana puede traer una perspectiva diferente.',
  },
  {
    title: 'Tu presencia importa',
    text: 'No solo importa lo que produces. Tu forma de pensar, apoyar y participar también hace que este equipo sea especial.',
  },
  {
    title: 'Puedes intentarlo otra vez',
    text: 'Si algo no salió como esperabas, todavía tienes la oportunidad de ajustar, aprender y volver a intentarlo con más claridad.',
  },
  {
    title: 'Respira, todavía hay tiempo',
    text: 'No todo tiene que resolverse inmediatamente. Regálate un momento para respirar y ordenar tus pensamientos.',
  },
  {
    title: 'Lo estás haciendo mejor de lo que piensas',
    text: 'A veces somos demasiado exigentes con nosotros mismos. Mira tu esfuerzo con la misma comprensión que ofrecerías a otra persona.',
  },
  {
    title: 'Las pequeñas victorias también cuentan',
    text: 'Completar una actividad, resolver una duda o simplemente continuar son logros que merecen ser reconocidos.',
  },
  {
    title: 'No necesitas tener un día perfecto',
    text: 'Un día productivo también puede incluir pausas, dudas y cambios de planes. Lo importante es tratarte con paciencia.',
  },
  {
    title: 'Tu bienestar es una prioridad',
    text: 'El trabajo es importante, pero tú también lo eres. Cuidar tu mente y tu energía forma parte de hacer un buen trabajo.',
  },
  {
    title: 'Puedes reorganizar el camino',
    text: 'Cambiar el plan no significa que fracasaste. A veces ajustar la dirección es la decisión más inteligente para llegar a la meta.',
  },
  {
    title: 'Hoy basta con continuar',
    text: 'No todos los días tienen que ser extraordinarios. A veces la mayor victoria consiste simplemente en no dejar de intentarlo.',
  },
  {
    title: 'No olvides todo lo que sabes',
    text: 'Una dificultad momentánea no elimina tu preparación ni tu talento. Confía en las capacidades que te trajeron hasta aquí.',
  },
  {
    title: 'Cada problema tiene un punto de partida',
    text: 'No necesitas ver toda la solución desde el inicio. Encuentra la primera acción posible y comienza desde allí.',
  },
  {
    title: 'Tu proceso merece paciencia',
    text: 'Crecer, aprender y mejorar toma tiempo. No te castigues por no dominar hoy aquello que todavía estás aprendiendo.',
  },
  {
    title: 'Algo bueno puede surgir de este momento',
    text: 'Incluso una etapa complicada puede ayudarte a descubrir nuevas ideas, fortalezas y maneras de hacer mejor las cosas.',
  },
  {
    title: 'Eres más que tus pendientes',
    text: 'Tu valor no depende de cuántas actividades completes hoy. Eres una persona importante más allá de cualquier lista de tareas.',
  },
  {
    title: 'Mañana podrás continuar',
    text: 'Si hoy no lograste terminar todo, no significa que fallaste. Descansa, recupera energía y vuelve con una nueva perspectiva.',
  },
];

const getRandomIndex = (excludedIndex = -1) => {
  if (motivationalMessages.length <= 1) return 0;

  let nextIndex;

  do {
    nextIndex = Math.floor(Math.random() * motivationalMessages.length);
  } while (nextIndex === excludedIndex);

  return nextIndex;
};

const getDailyMessageIndex = () => {
  const today = new Date();
  const dateKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;

  return [...dateKey].reduce(
    (total, character) => total + character.charCodeAt(0),
    0,
  ) % motivationalMessages.length;
};

export default function TecaMotivationalMessage() {
  const dailyIndex = useMemo(() => getDailyMessageIndex(), []);
  const [messageIndex, setMessageIndex] = useState(dailyIndex);
  const [isChanging, setIsChanging] = useState(false);

  const currentMessage = motivationalMessages[messageIndex];

  const showAnotherMessage = () => {
    setIsChanging(true);

    window.setTimeout(() => {
      setMessageIndex((currentIndex) => getRandomIndex(currentIndex));
      setIsChanging(false);
    }, 180);
  };

  return (
    <section
      aria-label="Mensaje de bienestar de Teca"
      className="relative mb-6 overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-r from-[#0d1a2c] via-[#10233d] to-[#102b4c] shadow-[0_16px_45px_rgba(2,12,27,0.22)]"
    >
      <div
        aria-hidden="true"
        className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="absolute bottom-0 left-28 h-24 w-56 rounded-full bg-blue-500/10 blur-3xl"
      />

      <div className="relative flex min-h-[138px] items-center gap-4 px-5 py-5 sm:gap-6 sm:px-7">
        <div className="relative hidden shrink-0 self-end sm:block">
          <div className="absolute inset-x-2 bottom-2 h-10 rounded-full bg-cyan-300/20 blur-xl" />

          <img
            src={tecaAssistant}
            alt="Teca, asistente de Tech Code Craft"
            className="relative h-28 w-24 object-contain object-bottom drop-shadow-[0_8px_18px_rgba(34,211,238,0.18)]"
          />
        </div>

        <div
          className={`min-w-0 flex-1 transition-all duration-200 ${
            isChanging
              ? 'translate-y-1 opacity-0'
              : 'translate-y-0 opacity-100'
          }`}
        >
          <div className="mb-2 flex items-center gap-2 text-cyan-300">
            <Sparkles size={15} aria-hidden="true" />

            <span className="text-[11px] font-bold uppercase tracking-[0.18em]">
              Un mensaje de Teca para ti
            </span>
          </div>

          <h2 className="text-base font-bold text-white sm:text-lg">
            {currentMessage.title}
          </h2>

         <p className="mt-1.5 max-w-4xl text-sm leading-6 text-slate-300">
            {currentMessage.text}
            </p>

          <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
            <Heart
              size={13}
              className="text-cyan-300"
              aria-hidden="true"
            />

            <span>
              Tu bienestar también forma parte de nuestro trabajo.
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={showAnotherMessage}
          disabled={isChanging}
          aria-label="Mostrar otro mensaje"
          title="Mostrar otro mensaje"
          className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-600/60 bg-slate-900/40 text-slate-300 transition hover:border-cyan-400/50 hover:bg-cyan-400/10 hover:text-cyan-200 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 disabled:cursor-wait disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            aria-hidden="true"
            className={`transition-transform duration-500 group-hover:rotate-180 ${
              isChanging ? 'animate-spin' : ''
            }`}
          />
        </button>
      </div>
    </section>
  );
}