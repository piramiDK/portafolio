import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Maximize2,
  Sparkles,
} from 'lucide-react';

const projects = [
  {
    id: 1,
    title: 'Sistema de inventario',
    type: 'Sistema administrativo',
    image: '/images/projects/inventario.JPG',
    description:
      'Sistema diseñado para gestionar productos, controlar entradas y salidas, visualizar stock disponible, registrar movimientos y facilitar la administración interna de una empresa.',
  },
  {
    id: 2,
    title: 'Página corporativa',
    type: 'Sitio web empresarial',
    image: '/images/projects/pagina-corporativa.JPG',
    description:
      'Página web moderna para presentar servicios, identidad de marca, información de contacto, catálogo comercial y presencia digital profesional para empresas o emprendimientos.',
  },
  {
    id: 3,
    title: 'Sistema de reservas',
    type: 'Aplicación web',
    image: '/images/projects/reservas.JPG',
    description:
      'Plataforma creada para gestionar reservas, clientes, disponibilidad, solicitudes, confirmaciones y procesos comerciales de manera organizada y automatizada.',
  },
  {
    id: 4,
    title: 'Panel administrativo',
    type: 'Backoffice',
    image: '/images/projects/panel-admin.JPG',
    description:
      'Panel privado para administrar usuarios, productos, servicios, solicitudes, reportes y contenido de una plataforma desde un entorno seguro y fácil de manejar.',
  },
  {
    id: 5,
    title: 'Plataforma Check Driver',
    type: 'Sistema web con blog y anuncios',
    image: '/images/projects/checkdriver-blog.JPG',
    description:
      'Plataforma web desarrollada para el sector transporte, con módulo de blog informativo, comentarios de usuarios, espacios publicitarios, modo claro y oscuro, navegación por categorías y una interfaz moderna orientada a la promoción de servicios.',
  },
  {
    id: 6,
    title: 'DrMardinik Dental System',
    type: 'Sistema odontológico inteligente',
    image: '/images/projects/drmardinik-dental-system.JPG',
    description:
      'Sistema web desarrollado para la gestión odontológica, con panel administrativo, módulo de pacientes, actividades, cuenta de usuario y recordatorios automáticos por WhatsApp. Permite organizar la información clínica y administrativa desde una interfaz moderna, clara y fácil de manejar.',
  },
  {
    id: 7,
    title: 'Sistema de Gestión de Tesis UNERS',
    type: 'Sistema académico web',
    image: '/images/projects/sistema-tesis-uners.JPG',
    description:
      'Sistema web desarrollado para la gestión de trabajos especiales de grado, permitiendo registrar tesis, consultar documentos académicos, visualizar archivos PDF, administrar usuarios y organizar la información institucional desde un panel administrativo seguro y funcional.',
  },
  {
    id: 8,
    title: 'Tienda Online de Productos',
    type: 'E-commerce con catálogo y compras',
    image: '/images/projects/tienda-online-productos.JPG',
    description:
      'Tienda online desarrollada para mostrar productos de forma atractiva, con catálogo visual, modal de detalle, carrusel de imágenes, precios, descuentos, descripción del producto, compra directa y enlace externo a Mercado Libre. Una solución ideal para negocios que desean vender y promocionar sus productos en línea.',
  },
  {
    id: 9,
    title: 'Tienda Online con Videos de Producto',
    type: 'E-commerce con videos promocionales',
    image: '/images/projects/tienda-videos-productos.JPG',
    description:
      'Tienda online desarrollada para promocionar productos mediante videos demostrativos, catálogo visual, modal multimedia, reproductor de video, descripción del producto, WhatsApp de contacto y una experiencia interactiva para que el cliente pueda conocer mejor cada artículo antes de comprar.',
  },
];

export default function PortfolioProjects() {
  const [current, setCurrent] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const carouselRef = useRef(null);
  const trackRef = useRef(null);
  const modalRef = useRef(null);
  const modalImageRef = useRef(null);
  const glowOneRef = useRef(null);
  const glowTwoRef = useRef(null);

  function nextSlide() {
    setCurrent((prev) => (prev + 1) % projects.length);
  }

  function prevSlide() {
    setCurrent((prev) => (prev - 1 + projects.length) % projects.length);
  }

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)');

    const updateDevice = () => {
      setIsMobile(mediaQuery.matches);
    };

    updateDevice();
    mediaQuery.addEventListener('change', updateDevice);

    return () => {
      mediaQuery.removeEventListener('change', updateDevice);
    };
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        {
          opacity: 0,
          y: 34,
          scale: 0.985,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.9,
          ease: 'power3.out',
        }
      );

      gsap.fromTo(
        carouselRef.current,
        {
          opacity: 0,
          y: 40,
          scale: 0.985,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1,
          delay: 0.12,
          ease: 'power3.out',
        }
      );

      gsap.to(glowOneRef.current, {
        x: 55,
        y: 25,
        scale: 1.12,
        duration: 5.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to(glowTwoRef.current, {
        x: -50,
        y: -20,
        scale: 1.1,
        duration: 6.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!trackRef.current) return;

    gsap.to(trackRef.current, {
      xPercent: -current * 100,
      duration: isMobile ? 0.7 : 0.9,
      ease: 'power3.inOut',
    });
  }, [current, isMobile]);

  useEffect(() => {
    if (isPaused || selectedProject) return;

    const autoplayTime = isMobile ? 8500 : 6000;

    const interval = setInterval(() => {
      nextSlide();
    }, autoplayTime);

    return () => clearInterval(interval);
  }, [isPaused, selectedProject, isMobile]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }

      if (event.key === 'ArrowRight') {
        nextSlide();
      }

      if (event.key === 'ArrowLeft') {
        prevSlide();
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!selectedProject || !modalRef.current) return;

    gsap.fromTo(
      modalRef.current,
      {
        opacity: 0,
        scale: 0.94,
        y: 28,
      },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.42,
        ease: 'back.out(1.25)',
      }
    );

    if (modalImageRef.current) {
      gsap.fromTo(
        modalImageRef.current,
        {
          opacity: 0,
          scale: 1.05,
        },
        {
          opacity: 1,
          scale: 1,
          duration: 0.65,
          delay: 0.1,
          ease: 'power3.out',
        }
      );
    }
  }, [selectedProject]);

  function openProject(project) {
    setSelectedProject(project);
  }

  function closeProject() {
    if (!modalRef.current) {
      setSelectedProject(null);
      return;
    }

    gsap.to(modalRef.current, {
      opacity: 0,
      scale: 0.96,
      y: 16,
      duration: 0.22,
      ease: 'power2.in',
      onComplete: () => setSelectedProject(null),
    });
  }

  return (
    <>
      <section
        ref={sectionRef}
        id="portafolio"
        className="relative overflow-hidden bg-[#07111f] px-4 py-14 sm:px-6 sm:py-16 lg:px-12 lg:py-20"
      >
        <div className="pointer-events-none absolute inset-0 bg-grid bg-[length:48px_48px] opacity-[0.07]" />

        <div
          ref={glowOneRef}
          className="pointer-events-none absolute -top-28 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-400/[0.06] blur-3xl"
        />

        <div
          ref={glowTwoRef}
          className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-blue-500/[0.06] blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl">
          <div
            ref={headingRef}
            className="mx-auto mb-8 max-w-4xl text-center sm:mb-10"
          >
            <p className="mb-3 text-xs font-black uppercase tracking-[.28em] text-cyan-200 sm:text-sm sm:tracking-[.35em]">
              Portafolio
            </p>

            <h2 className="font-display text-3xl font-black leading-[1.08] tracking-[-0.025em] text-white sm:text-4xl lg:text-[2.8rem]">
              Soluciones digitales que ya hemos desarrollado
            </h2>

            <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-slate-400 sm:text-base sm:leading-8 lg:text-[1.05rem]">
              En Tech Code Craft convertimos ideas en sistemas reales. Aquí
              mostramos algunos proyectos realizados como referencia del tipo de
              plataformas, páginas web y sistemas personalizados que podemos
              crear para tu negocio.
            </p>
          </div>

          <div
            ref={carouselRef}
            className="relative"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
          >
            <div className="overflow-hidden rounded-[1.7rem] border border-white/[0.08] bg-slate-950/25 p-1.5 shadow-[0_20px_60px_rgba(0,0,0,.28)] backdrop-blur-xl sm:rounded-[2rem] sm:p-2">
              <div ref={trackRef} className="flex">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="w-full shrink-0"
                  >
                    <article
                      onClick={() => openProject(project)}
                      onMouseEnter={(event) => {
                        if (window.innerWidth < 768) return;

                        gsap.to(event.currentTarget, {
                          y: -7,
                          scale: 1.01,
                          duration: 0.3,
                          ease: 'power2.out',
                          transformPerspective: 1100,
                          transformStyle: 'preserve-3d',
                        });
                      }}
                      onMouseMove={(event) => {
                        if (window.innerWidth < 768) return;

                        const card = event.currentTarget;
                        const rect = card.getBoundingClientRect();

                        const mouseX = event.clientX - rect.left;
                        const mouseY = event.clientY - rect.top;

                        const centerX = rect.width / 2;
                        const centerY = rect.height / 2;

                        const rotateX =
                          ((mouseY - centerY) / centerY) * -5;

                        const rotateY =
                          ((mouseX - centerX) / centerX) * 5;

                        gsap.to(card, {
                          rotateX,
                          rotateY,
                          duration: 0.28,
                          ease: 'power2.out',
                          transformPerspective: 1100,
                          transformStyle: 'preserve-3d',
                        });

                        const image =
                          card.querySelector('.project-image-3d');

                        const content =
                          card.querySelector('.project-content-3d');

                        if (image) {
                          gsap.to(image, {
                            x: (mouseX - centerX) * 0.022,
                            y: (mouseY - centerY) * 0.022,
                            scale: 1.045,
                            duration: 0.35,
                            ease: 'power2.out',
                          });
                        }

                        if (content) {
                          gsap.to(content, {
                            z: 38,
                            x: (mouseX - centerX) * 0.008,
                            y: (mouseY - centerY) * 0.008,
                            duration: 0.3,
                            ease: 'power2.out',
                          });
                        }
                      }}
                      onMouseLeave={(event) => {
                        if (window.innerWidth < 768) return;

                        const card = event.currentTarget;

                        const image =
                          card.querySelector('.project-image-3d');

                        const content =
                          card.querySelector('.project-content-3d');

                        gsap.to(card, {
                          y: 0,
                          scale: 1,
                          rotateX: 0,
                          rotateY: 0,
                          duration: 0.5,
                          ease: 'power3.out',
                        });

                        if (image) {
                          gsap.to(image, {
                            x: 0,
                            y: 0,
                            scale: 1,
                            duration: 0.5,
                            ease: 'power3.out',
                          });
                        }

                        if (content) {
                          gsap.to(content, {
                            z: 0,
                            x: 0,
                            y: 0,
                            duration: 0.4,
                            ease: 'power3.out',
                          });
                        }
                      }}
                      className="group grid cursor-pointer overflow-hidden rounded-[1.45rem] border border-cyan-300/15 bg-slate-900/70 transition-colors duration-300 hover:border-cyan-300/35 sm:rounded-[1.7rem] lg:grid-cols-[1.08fr_.92fr]"
                      style={{
                        transformStyle: 'preserve-3d',
                        perspective: '1100px',
                      }}
                    >
                      <div className="relative min-h-[240px] overflow-hidden bg-slate-950 sm:min-h-[320px] lg:min-h-[350px]">
                        <img
                          src={project.image}
                          alt={project.title}
                          loading="lazy"
                          className="project-image-3d absolute inset-0 h-full w-full object-cover transition duration-700"
                        />

                        <div className="pointer-events-none absolute inset-0 bg-slate-950/[0.06]" />

                        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-slate-950/65 via-slate-950/20 to-transparent" />

                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />

                        <span className="absolute left-3 top-3 z-10 max-w-[calc(100%-1.5rem)] rounded-full border border-cyan-200/20 bg-[#07111f]/80 px-3 py-2 text-[9px] font-black uppercase tracking-[0.1em] text-cyan-100 shadow-[0_8px_22px_rgba(0,0,0,.25)] backdrop-blur-xl sm:left-5 sm:top-5 sm:px-4 sm:text-xs sm:tracking-widest">
                          {project.type}
                        </span>
                      </div>

                      <div className="project-content-3d relative flex flex-col justify-center p-5 sm:p-7 lg:p-8">
                        <p className="mb-2 text-xs font-black uppercase tracking-[.2em] text-cyan-200 sm:mb-3 sm:text-sm sm:tracking-[.25em]">
                          Proyecto #{String(project.id).padStart(2, '0')}
                        </p>

                        <h3 className="font-display text-2xl font-black leading-[1.08] text-white transition duration-300 group-hover:text-cyan-200 sm:text-3xl lg:text-[2.2rem]">
                          {project.title}
                        </h3>

                        <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base sm:leading-7 lg:text-[1.02rem]">
                          {project.description}
                        </p>

                        <div className="mt-5 inline-flex w-fit items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/[0.07] px-4 py-2.5 text-xs font-black text-cyan-100 transition duration-300 group-hover:border-cyan-200/55 group-hover:bg-cyan-300/[0.12] sm:mt-6 sm:text-sm">
                          Ver detalle
                          <Maximize2 className="h-4 w-4" />
                        </div>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={prevSlide}
              className="absolute left-2 top-[32%] z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-cyan-300/25 bg-slate-950/90 text-cyan-100 shadow-[0_10px_28px_rgba(0,0,0,.28)] backdrop-blur-md transition hover:border-cyan-200 hover:bg-cyan-300 hover:text-slate-950 sm:-left-5 sm:top-1/2 sm:h-11 sm:w-11"
              aria-label="Proyecto anterior"
            >
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              className="absolute right-2 top-[32%] z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-cyan-300/25 bg-slate-950/90 text-cyan-100 shadow-[0_10px_28px_rgba(0,0,0,.28)] backdrop-blur-md transition hover:border-cyan-200 hover:bg-cyan-300 hover:text-slate-950 sm:-right-5 sm:top-1/2 sm:h-11 sm:w-11"
              aria-label="Proyecto siguiente"
            >
              <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:mt-7 sm:gap-3">
              {projects.map((project, index) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setCurrent(index)}
                  className={`h-2.5 rounded-full transition-all duration-300 sm:h-3 ${
                    current === index
                      ? 'w-8 bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,.45)] sm:w-10'
                      : 'w-2.5 bg-slate-600 hover:bg-cyan-200 sm:w-3'
                  }`}
                  aria-label={`Ir al proyecto ${project.title}`}
                />
              ))}
            </div>

            <p className="mx-auto mt-3 max-w-md text-center text-[11px] leading-5 text-slate-500 sm:text-xs">
              El carrusel se desliza automáticamente. Puedes utilizar las
              flechas o seleccionar un proyecto para verlo ampliado.
            </p>
          </div>
        </div>
      </section>

      {selectedProject && (
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-950/90 px-3 py-4 backdrop-blur-md sm:px-4 sm:py-6"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeProject();
            }
          }}
        >
          <div
            ref={modalRef}
            className="relative max-h-[94vh] w-full max-w-6xl overflow-hidden rounded-[1.4rem] border border-cyan-300/25 bg-[#07111f] text-white shadow-[0_30px_90px_rgba(0,0,0,.55)] sm:rounded-[2rem]"
          >
            <div className="pointer-events-none absolute inset-0 bg-grid bg-[length:46px_46px] opacity-[0.07]" />

            <div className="pointer-events-none absolute -top-28 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-300/10 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-28 right-0 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />

            <button
              type="button"
              onClick={closeProject}
              className="absolute right-3 top-3 z-20 rounded-full border border-white/10 bg-slate-950/80 p-2 text-slate-300 shadow-lg backdrop-blur-xl transition hover:bg-white/10 hover:text-white sm:right-4 sm:top-4"
              aria-label="Cerrar proyecto"
            >
              <X className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>

            <div className="relative max-h-[94vh] overflow-y-auto p-4 sm:p-8">
              <div className="mb-5 pr-10 sm:mb-6">
                <span className="inline-flex max-w-full rounded-full border border-cyan-300/25 bg-cyan-300/[0.08] px-3 py-2 text-[9px] font-black uppercase tracking-[.12em] text-cyan-200 sm:px-4 sm:text-xs sm:tracking-widest">
                  {selectedProject.type}
                </span>

                <h3 className="mt-4 font-display text-2xl font-black leading-tight text-white sm:text-4xl lg:text-5xl">
                  {selectedProject.title}
                </h3>

                <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-400 sm:text-base sm:leading-8">
                  {selectedProject.description}
                </p>
              </div>

              <div className="overflow-hidden rounded-[1.2rem] border border-cyan-300/20 bg-slate-950 shadow-[0_20px_50px_rgba(0,0,0,.3)] sm:rounded-[1.5rem]">
                <img
                  ref={modalImageRef}
                  src={selectedProject.image}
                  alt={selectedProject.title}
                  className="max-h-[65vh] w-full object-contain"
                />
              </div>

              <div className="mt-5 flex flex-col gap-4 sm:mt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-2xl text-xs leading-6 text-slate-500 sm:text-sm">
                  Proyecto realizado como referencia del tipo de soluciones que
                  Tech Code Craft puede desarrollar.
                </p>

                <button
                  type="button"
                  onClick={closeProject}
                  className="w-full rounded-full bg-cyan-300 px-6 py-3 text-sm font-black text-slate-950 shadow-[0_10px_30px_rgba(34,211,238,.18)] transition hover:-translate-y-1 hover:bg-cyan-200 sm:w-auto"
                >
                  Cerrar vista
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}