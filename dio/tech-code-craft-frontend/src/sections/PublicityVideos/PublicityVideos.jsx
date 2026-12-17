const videos = [
  {
    id: 1,
    title: "Desarrollo de páginas web",
    description:
      "Creamos sitios web modernos, rápidos y adaptados a la identidad de cada negocio.",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  },
  {
    id: 2,
    title: "Sistemas a medida",
    description:
      "Desarrollamos plataformas personalizadas para inventario, facturación, reservas, ventas y gestión interna.",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  },
  {
    id: 3,
    title: "Automatización para empresas",
    description:
      "Ayudamos a digitalizar procesos para que tu negocio ahorre tiempo y trabaje de forma más eficiente.",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  },
];

export default function PublicityVideos() {
  return (
    <section id="videos" className="py-20 px-4 sm:px-6 lg:px-12 bg-slate-950">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
         

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mt-4">
            Conoce lo que podemos crear para tu negocio
          </h2>

          <p className="text-slate-300 max-w-3xl mx-auto mt-5 text-base sm:text-lg">
            En Tech Code Craft mostramos de forma clara nuestras soluciones
            digitales, desde páginas web hasta sistemas personalizados.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {videos.map((video) => (
            <article
              key={video.id}
              className="bg-slate-900/80 border border-cyan-400/20 rounded-3xl overflow-hidden shadow-lg shadow-cyan-500/10 hover:-translate-y-2 transition duration-300"
            >
              <div className="aspect-video bg-black">
                <iframe
                  className="w-full h-full"
                  src={video.videoUrl}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-3">
                  {video.title}
                </h3>

                <p className="text-slate-300 leading-relaxed">
                  {video.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}