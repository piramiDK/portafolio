import { techs } from '../data/content';

export default function TechStack() {
  const duplicated = [...techs, ...techs];

  return (
    <section
      id="tecnologias"
      className="overflow-hidden bg-slate-950 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-5 lg:px-8">
        <p className="mb-3 text-xs font-black uppercase tracking-[.28em] text-cyan-200 sm:text-sm sm:tracking-[.35em]">
          Tecnologías
        </p>

        <h2 className="mx-auto max-w-4xl font-display text-3xl font-black leading-tight text-white sm:text-4xl lg:text-5xl">
          Nos adaptamos al lenguaje que tu proyecto necesita.
        </h2>

        <p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
          La tecnología no se elige por moda: se elige por objetivo,
          presupuesto, escalabilidad y mantenimiento.
        </p>
      </div>

      <div className="relative mt-10 flex overflow-hidden border-y border-cyan-300/15 bg-white/5 py-4 sm:mt-12 sm:py-5">
        <div className="flex min-w-full animate-marquee gap-3 pr-3 sm:gap-4 sm:pr-4">
          {duplicated.map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="whitespace-nowrap rounded-full border border-cyan-300/25 bg-cyan-300/10 px-4 py-2 text-sm font-black text-cyan-100 shadow-glow sm:px-6 sm:py-3 sm:text-base"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}