// ===== DATABASE SIMULADA =====
const BaseDatosSimulada = {
    proyectos: [
        { id: 1, nombre: "Módulo Backend Laravel Core", estado: "Estable", optimizacion: "98%" },
        { id: 2, nombre: "API Restful Python / Django", estado: "Producción", optimizacion: "95%" },
        { id: 3, nombre: "Aplicación de Escritorio Multiplataforma", estado: "Fase de Pruebas", optimizacion: "90%" }
    ],
    servidores: [
        { nodo: "Servidor Principal Producción", os: "Ubuntu Server", status: "ONLINE", uptime: "99.9%" },
        { nodo: "Servidor de Base de Datos / SQL", os: "Debian Enterprise", status: "ONLINE", uptime: "99.8%" },
        { nodo: "Servidor de Respaldos Integrales", os: "Rocky Linux", status: "Mantenimiento", uptime: "95.0%" }
    ]
};

// ===== CONSOLA INTERACTIVA =====
function ejecutarQuery(tipo) {
    const output = document.getElementById("resultado-consola");
    output.innerHTML = "⏳ Procesando consulta...\n";

    setTimeout(() => {
        if (tipo === 'PROYECTOS') {
            let result = "📊 <strong>QUERY: SELECT * FROM aplicaciones WHERE criticidad = 'ALTA';</strong>\n\n";
            result += "ID  │ NOMBRE PROYECTO                        │ ESTADO        │ OPTIMIZACIÓN\n";
            result += "────┼─────────────────────────────────────────┼───────────────┼──────────────\n";
            BaseDatosSimulada.proyectos.forEach(p => {
                result += `${p.id.toString().padEnd(3)} │ ${p.nombre.padEnd(39)} │ ${p.estado.padEnd(13)} │ ${p.optimizacion}\n`;
            });
            result += "\n✅ Registros encontrados: 3";
            output.innerHTML = result;
        } else if (tipo === 'SERVIDORES') {
            let result = "🖥️ <strong>QUERY: SELECT nodo, os, status FROM infraestructura_red;</strong>\n\n";
            result += "NODO SERVIDOR                       │ SISTEMA OPERATIVO │ STATUS      │ UPTIME\n";
            result += "─────────────────────────────────────┼───────────────────┼─────────────┼────────\n";
            BaseDatosSimulada.servidores.forEach(s => {
                result += `${s.nodo.padEnd(35)} │ ${s.os.padEnd(17)} │ ${s.status.padEnd(11)} │ ${s.uptime}\n`;
            });
            result += "\n✅ Registros encontrados: 3";
            output.innerHTML = result;
        } else if (tipo === 'LIMPIAR') {
            output.innerHTML = '🧹 Consola limpia. Esperando comandos del analista...';
        }
    }, 500);
}

// ===== GSAP ANIMATIONS =====
gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {

    // ---- NAVBAR SCROLL ----
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // ---- HERO ANIMATION ----
    const heroTL = gsap.timeline({ defaults: { ease: 'power3.out', duration: 1 } });
    heroTL
        .from('.hero-badge', { opacity: 0, y: 30, duration: 0.8 })
        .from('.hero-title', { opacity: 0, y: 40, duration: 1.2 }, '-=0.4')
        .from('.hero-subtitle', { opacity: 0, y: 30, duration: 1 }, '-=0.6')
        .from('.hero-actions .btn', { opacity: 0, y: 30, stagger: 0.15, duration: 0.8 }, '-=0.6')
        .from('.scroll-indicator', { opacity: 0, y: 20, duration: 0.8 }, '-=0.4');

    // ---- ABOUT SECTION ----
    gsap.from('.about-text', {
        scrollTrigger: { trigger: '#sobre-mi', start: 'top 75%' },
        opacity: 0,
        x: -50,
        duration: 1,
        ease: 'power3.out'
    });

    gsap.from('.about-image', {
        scrollTrigger: { trigger: '#sobre-mi', start: 'top 75%' },
        opacity: 0,
        x: 50,
        duration: 1,
        ease: 'power3.out'
    });

    // ---- STATS COUNTER ----
    document.querySelectorAll('.stat-number').forEach(stat => {
        const target = parseInt(stat.dataset.count);
        gsap.from(stat, {
            scrollTrigger: { trigger: stat, start: 'top 85%' },
            duration: 2,
            ease: 'power2.out',
            innerText: 0,
            snap: { innerText: 1 },
            onUpdate: function () {
                stat.innerText = Math.floor(this.targets()[0].innerText);
            }
        });
    });

    // ---- SKILLS CARDS ----
    gsap.utils.toArray('.skill-card').forEach((card, i) => {
        gsap.from(card, {
            scrollTrigger: { trigger: card, start: 'top 80%' },
            opacity: 0,
            y: 40,
            duration: 0.8,
            delay: i * 0.1,
            ease: 'power3.out'
        });
    });

    // ---- CONSOLE ----
    gsap.from('.console-container', {
        scrollTrigger: { trigger: '#interactivo', start: 'top 70%' },
        opacity: 0,
        y: 50,
        duration: 1,
        ease: 'power3.out'
    });

    // ---- MOBILE MENU ----
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('open');
        menuToggle.classList.toggle('active');
    });

    // Cerrar menú al hacer click en un enlace
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            menuToggle.classList.remove('active');
        });
    });
});

// ---- CONSOLE OUTPUT INIT ----
document.addEventListener('DOMContentLoaded', () => {
    const output = document.getElementById('resultado-consola');
    output.innerHTML = '<span class="cursor-blink">▌</span> Esperando acción del usuario...';
});