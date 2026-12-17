import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Send, Sparkles, Volume2 } from 'lucide-react';
import teca from '../assets/teca-assistant.png';
import { askTeca } from '../api';
import { faqs } from '../data/content';

const localAnswers = [
  {
    keys: ['quien eres', 'quién eres', 'teca', 'asistente', 'virtual', 'robot'],
    answer:
      'Soy Teca, la asistente virtual de Tech Code Craft. Estoy aquí para orientar a los clientes sobre nuestros servicios de desarrollo web, sistemas personalizados, páginas corporativas, tiendas online, automatización de procesos, hosting, dominio, soporte y cotizaciones. Puedo ayudarte a entender qué tipo de solución necesitas antes de solicitar una propuesta formal.'
  },
  {
    keys: ['servicio', 'servicios', 'que hacen', 'qué hacen', 'ofrecen', 'desarrollan'],
    answer:
      'En Tech Code Craft ofrecemos desarrollo de páginas web, sistemas administrativos, tiendas online, paneles de gestión, sistemas de inventario, facturación, reservas, dashboards, integración de pasarelas de pago, APIs, automatización de procesos, hosting, dominio, correos corporativos y soporte técnico. La idea es adaptarnos a la necesidad del cliente, sin limitarnos a un solo lenguaje o tecnología.'
  },
 {
  keys: ['precio', 'costo', 'cuanto', 'cuánto', 'cotizacion', 'cotización', 'presupuesto', 'vale'],
  answer:
    'El precio de cada proyecto se determina después de revisar la idea, la estructura, los módulos, las pantallas, el diseño, las integraciones, los usuarios, el hosting, el dominio y las funcionalidades necesarias. En Tech Code Craft no damos precios exactos sin evaluar primero el alcance, para evitar suposiciones o malos entendidos. Puedes enviar tu idea desde el formulario de contacto que está más abajo y nuestro equipo revisará la información para preparar una propuesta clara.'
},
  {
    keys: ['pagina web', 'página web', 'landing', 'web corporativa', 'sitio web'],
    answer:
      'Una página web puede incluir inicio, servicios, nosotros, portafolio, contacto, formulario, WhatsApp, redes sociales, SEO básico, diseño responsive y animaciones modernas. Es ideal para negocios que quieren presencia digital profesional y mostrar sus servicios de forma clara.'
  },
  {
    keys: ['sistema', 'sistema web', 'aplicacion', 'aplicación', 'plataforma'],
    answer:
      'Un sistema web es una solución más completa que una página informativa. Puede incluir login, usuarios, roles, panel administrativo, registros, reportes, filtros, base de datos, carga de archivos, notificaciones, pagos, inventario, reservas o cualquier proceso que el negocio necesite automatizar.'
  },
  {
    keys: ['inventario', 'stock', 'productos', 'almacen'],
    answer:
      'Un sistema de inventario permite registrar productos, entradas, salidas, stock disponible, stock mínimo, categorías, proveedores, reportes y usuarios responsables. Es útil para negocios que necesitan controlar mercancía y evitar pérdidas o desorden administrativo.'
  },
  {
    keys: ['facturacion', 'facturación', 'factura', 'ventas'],
    answer:
      'Un sistema de facturación puede incluir registro de clientes, productos, ventas, facturas, historial, reportes, métodos de pago y control administrativo. También puede integrarse con inventario para descontar stock automáticamente al vender.'
  },
  {
    keys: ['tienda', 'ecommerce', 'e-commerce', 'carrito', 'catalogo', 'catálogo'],
    answer:
      'Una tienda online puede incluir catálogo de productos, carrito de compras, checkout, pasarela de pago, pedidos, clientes, panel administrativo y notificaciones. También se puede conectar con WhatsApp para cerrar ventas de forma más directa.'
  },
  {
    keys: ['stripe', 'paypal', 'pago', 'pagos', 'pasarela'],
    answer:
      'Sí, podemos integrar pasarelas de pago como Stripe, PayPal u otras opciones según el país y la necesidad del cliente. Esta integración permite recibir pagos en línea, registrar transacciones y automatizar parte del proceso de compra o reserva.'
  },
  {
    keys: ['python', 'lenguaje', 'laravel', 'react', 'node', 'php', 'javascript', 'mysql', 'base de datos'],
    answer:
      'Nos adaptamos a la necesidad del proyecto. Podemos trabajar con React, Laravel, PHP, JavaScript, Node.js, Python, MySQL, APIs REST y otras tecnologías. La tecnología no se escoge por moda, sino por lo que mejor resuelva el objetivo del negocio.'
  },
  {
    keys: ['tiempo', 'duracion', 'duración', 'entrega', 'cuanto tarda', 'cuánto tarda'],
    answer:
      'El tiempo depende del tamaño del proyecto. Una página informativa puede tomar menos tiempo que un sistema con login, usuarios, pagos, reportes y panel administrativo. Normalmente se recomienda trabajar por fases: primero estructura y diseño, luego módulos principales, después integraciones, pruebas y publicación.'
  },
  {
    keys: ['hosting', 'dominio', 'correo', 'servidor', 'publicar', 'subir'],
    answer:
      'Sí, podemos ayudarte con hosting, dominio, correos corporativos, configuración del servidor, despliegue del frontend y backend, base de datos y pruebas en producción. La idea es que el cliente no solo reciba el código, sino una solución funcionando.'
  },
  {
    keys: ['seguridad', 'seguro', 'roles', 'permisos', 'login', 'autenticacion', 'autenticación'],
    answer:
      'Aplicamos buenas prácticas de seguridad como validación de formularios, autenticación, protección de rutas, roles y permisos, control de errores, manejo seguro de datos, estructura organizada del backend y restricciones según el tipo de usuario.'
  },
  {
    keys: ['soporte', 'mantenimiento', 'actualizacion', 'actualización', 'cambios'],
    answer:
      'Después de entregar un proyecto, se puede ofrecer soporte, mantenimiento, ajustes visuales, corrección de errores, mejoras, nuevas funcionalidades y acompañamiento para que el cliente aprenda a usar el sistema.'
  },
  {
    keys: ['empezar', 'inicio', 'iniciar', 'requisitos', 'necesito', 'contratar'],
    answer:
      'Para empezar, el cliente debe explicar qué necesita, qué problema quiere resolver, si ya tiene logo o identidad visual, qué módulos desea, si necesita usuarios o pagos, y si cuenta con dominio o hosting. Con esa información se puede preparar una propuesta clara con alcance, fases, tiempo y costo.'
  },
  {
    keys: ['adelanto', 'pago inicial', 'forma de pago', 'pagos por fase'],
    answer:
      'Normalmente un proyecto puede trabajarse con un adelanto para iniciar y pagos por avance o por fases. Esto permite organizar el desarrollo, mostrar progreso al cliente y mantener claridad sobre entregables, tiempos y responsabilidades.'
  },
];

function getLocalAnswer(question) {
  const normalized = question.toLowerCase();

  const found = localAnswers.find((item) =>
    item.keys.some((key) => normalized.includes(key))
  );

  if (found) return found.answer;

  return 'Puedo orientarte sobre desarrollo web, sistemas administrativos, tiendas online, inventario, facturación, reservas, pasarelas de pago, hosting, dominio, seguridad, tiempos, costos y cómo iniciar tu proyecto. Cuéntame qué necesitas construir, qué tipo de negocio tienes y qué funciones te gustaría incluir para darte una guía más clara.';
}

export default function TecaAssistant() {
  const [messages, setMessages] = useState([
 {
  role: 'teca',
  text: 'Hola, soy Teca, tu asistente virtual de Tech Code Craft. Cuéntame qué idea tienes para tu negocio y te ayudo a orientarla en una solución digital que podamos desarrollar.'
 }
  // { role: 'teca', text: 'Hola, soy Teca, Tu asistente virtual. Bienvenidos a Tech Code Craft. ' }
  ]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [voicesReady, setVoicesReady] = useState(false);
  const listRef = useRef(null);

  const suggestions = useMemo(() => faqs.slice(0, 4).map(item => item.q), []);

  async function submit(customQuestion) {
    const text = (customQuestion || question).trim();
    if (!text || loading) return;

    setMessages(prev => [...prev, { role: 'user', text }]);
    setQuestion('');
    setLoading(true);

    try {
      const response = await askTeca(text);
      setMessages(prev => [...prev, { role: 'teca', text: response.answer || getLocalAnswer(text) }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'teca', text: getLocalAnswer(text) }]);
    } finally {
      setLoading(false);
      setTimeout(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }), 100);
    }
  }

  useEffect(() => {
  if (!('speechSynthesis' in window)) return;

  const loadVoices = () => setVoicesReady(true);

  window.speechSynthesis.onvoiceschanged = loadVoices;
  loadVoices();

  return () => {
    window.speechSynthesis.onvoiceschanged = null;
  };
}, []);

useEffect(() => {
  if (!('speechSynthesis' in window)) return;

  function loadVoices() {
    const voices = window.speechSynthesis.getVoices();

    if (voices.length > 0) {
      setVoicesReady(true);

      // Solo para verificar en consola que Ximena aparece cargada
      console.log(
        'Voces disponibles:',
        voices.map((voice) => voice.name)
      );
    }
  }

  loadVoices();

  window.speechSynthesis.onvoiceschanged = loadVoices;

  return () => {
    window.speechSynthesis.onvoiceschanged = null;
  };
}, []);

function getTecaVoice() {
  if (!('speechSynthesis' in window)) return null;

  const voices = window.speechSynthesis.getVoices();

  return (
    voices.find(
      (voice) =>
        voice.name === 'Microsoft Ximena Online (Natural) - Spanish (Spain)'
    ) ||
    voices.find((voice) =>
      voice.name.includes('Microsoft Ximena Online')
    ) ||
    voices.find((voice) =>
      voice.name.includes('Ximena')
    ) ||
    voices.find(
      (voice) =>
        voice.lang === 'es-ES' &&
        voice.name.toLowerCase().includes('spanish')
    ) ||
    voices.find((voice) => voice.lang === 'es-ES') ||
    voices.find((voice) => voice.lang.startsWith('es')) ||
    null
  );
}

function normalizeSpeechText(text) {
  return text
    .replace(/Tech Code Craft/gi, 'Tek Koud Kraft')
    .replace(/TCC/gi, 'Te Ce Ce');
}

function speakLast() {
  const last = [...messages].reverse().find((m) => m.role === 'teca');

  if (!last || !('speechSynthesis' in window)) return;

  window.speechSynthesis.cancel();

 const utterance = new SpeechSynthesisUtterance(
  normalizeSpeechText(last.text)
);
  const tecaVoice = getTecaVoice();

  if (tecaVoice) {
    utterance.voice = tecaVoice;
    utterance.lang = tecaVoice.lang || 'es-ES';

    console.log('Voz usada por Teca:', tecaVoice.name);
  } else {
    utterance.lang = 'es-ES';

    console.log('No se encontró Ximena. Se usará una voz en español disponible.');
  }

  // Tono recomendado para Microsoft Ximena Natural
  // Natural, femenino, juvenil y sin sonar exageradamente agudo
  utterance.rate = 1;
  utterance.pitch = 1.08;
  utterance.volume = 1;

  utterance.onstart = () => {
    console.log('Teca empezó a hablar');
  };

  utterance.onend = () => {
    console.log('Teca terminó de hablar');
  };

  utterance.onerror = (event) => {
    console.log('Error al reproducir voz de Teca:', event);
  };

  window.speechSynthesis.speak(utterance);
}

return (
  <section
    id="teca"
    className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-[#061A4E] to-slate-950 px-4 py-14 sm:px-5 sm:py-16 lg:px-8 lg:py-20"
  >
    {/* Glow ambiental */}
    <div className="pointer-events-none absolute left-1/2 top-12 h-64 w-64 -translate-x-1/2 rounded-full bg-cyan-300/10 blur-3xl sm:h-80 sm:w-80" />

    <div className="relative mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[.74fr_1.26fr] lg:gap-10">
      {/* =========================
          TECA
      ========================== */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="text-center lg:-mt-2 lg:pl-6 lg:text-left"
      >
        <div className="relative mx-auto max-w-[250px] sm:max-w-[290px] md:max-w-[330px] lg:mx-0 lg:ml-8 lg:max-w-[360px]">
          <div className="pointer-events-none absolute inset-8 rounded-full bg-cyan-300/10 blur-3xl" />

          <img
            src={teca}
            alt="Teca asistente virtual"
            className="relative mx-auto animate-float drop-shadow-[0_0_30px_rgba(25,215,255,.24)]"
          />
        </div>

        <div className="mx-auto mt-4 inline-flex max-w-full items-center justify-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/[0.07] px-4 py-2.5 text-xs font-semibold text-cyan-100 backdrop-blur-xl sm:text-sm lg:mx-0 lg:ml-2">
          <Bot className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
          <span>Teca puede responder dudas frecuentes en la página</span>
        </div>
      </motion.div>

      {/* =========================
          CHAT
      ========================== */}
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="
          relative
          overflow-hidden
          rounded-[1.5rem]
          border
          border-white/[0.08]
          bg-white/[0.045]
          p-3
          shadow-[0_20px_60px_rgba(0,0,0,.28)]
          backdrop-blur-xl
          sm:rounded-[1.8rem]
          sm:p-4
        "
      >
        <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-cyan-300/[0.05] blur-3xl" />

        {/* Header */}
        <div className="relative mb-4 flex items-center justify-between gap-4 rounded-[1.2rem] border border-white/[0.05] bg-slate-950/55 px-4 py-4 sm:px-5">
          <div>
            <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.22em] text-cyan-200 sm:text-xs sm:tracking-[.28em]">
              <Sparkles className="h-4 w-4 shrink-0" />
              Asistente virtual
            </p>

            <h2 className="mt-1.5 font-display text-2xl font-black leading-none text-white sm:text-3xl">
              Habla con Teca
            </h2>
          </div>

          <button
            onClick={speakLast}
            disabled={!voicesReady}
            className="
              inline-flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-xl
              border
              border-cyan-300/25
              bg-cyan-300/[0.04]
              text-cyan-100
              transition
              hover:border-cyan-200/50
              hover:bg-cyan-300/[0.1]
              disabled:cursor-not-allowed
              disabled:opacity-50
              sm:h-11
              sm:w-11
            "
            aria-label="Leer respuesta"
          >
            <Volume2 className="h-5 w-5" />
          </button>
        </div>

        {/* Mensajes */}
        <div
          ref={listRef}
          className="
            chat-scroll
            h-[280px]
            overflow-y-auto
            rounded-[1.25rem]
            border
            border-white/[0.08]
            bg-slate-950/55
            p-3
            sm:h-[315px]
            sm:p-4
          "
        >
          <div className="space-y-3">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`
                    max-w-[92%]
                    rounded-[1.1rem]
                    px-4
                    py-3
                    text-sm
                    leading-6
                    sm:max-w-[85%]
                    ${
                      message.role === 'user'
                        ? 'bg-cyan-300 text-slate-950 shadow-[0_8px_24px_rgba(34,211,238,.12)]'
                        : 'border border-cyan-300/15 bg-white/[0.07] text-slate-200'
                    }
                  `}
                >
                  {message.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-sm font-semibold text-cyan-200">
                <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
                Teca está pensando...
              </div>
            )}
          </div>
        </div>

        {/* Sugerencias */}
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((item) => (
            <button
              key={item}
              onClick={() => submit(item)}
              className="
                rounded-full
                border
                border-cyan-300/20
                bg-cyan-300/[0.03]
                px-3
                py-1.5
                text-[10px]
                font-semibold
                text-cyan-100
                transition
                hover:border-cyan-200/40
                hover:bg-cyan-300/[0.08]
                sm:text-xs
              "
            >
              {item}
            </button>
          ))}
        </div>

        {/* Formulario */}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="
            mt-4
            flex
            items-stretch
            gap-2
            rounded-[1.1rem]
            border
            border-white/[0.08]
            bg-slate-950/60
            p-1.5
            transition
            focus-within:border-cyan-300/35
            focus-within:bg-slate-950/75
          "
        >
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Escribe tu duda para Teca..."
            className="
              min-w-0
              flex-1
              bg-transparent
              px-4
              py-3
              text-sm
              text-white
              outline-none
              placeholder:text-slate-500
            "
          />

          <button
            className="
              inline-flex
              h-11
              w-11
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-cyan-300
              text-slate-950
              shadow-[0_8px_25px_rgba(34,211,238,.18)]
              transition
              hover:-translate-y-0.5
              hover:bg-cyan-200
            "
            aria-label="Enviar"
          >
            <Send className="h-5 w-5" />
          </button>
        </form>
      </motion.div>
    </div>
  </section>
);
}