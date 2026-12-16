
"use strict";

// ========================================
// CONFIGURACIÓN
// ========================================

// Número de WhatsApp en formato internacional,
// solo números, sin + ni espacios.
const WHATSAPP_NUMERO = "5493518167210";


// ========================================
// UTILIDADES
// ========================================

function obtenerElemento(id) {
    return document.getElementById(id);
}

function crearUrlWhatsApp(mensaje) {
    return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;
}

function abrirWhatsApp(mensaje) {
    if (!/^\d{10,15}$/.test(WHATSAPP_NUMERO)) {
        alert("Configurá el número de WhatsApp en script.js antes de continuar.");
        return;
    }

    window.open(crearUrlWhatsApp(mensaje), "_blank", "noopener,noreferrer");
}


// ========================================
// CONTACTO GENERAL
// ========================================

function contactar() {
    abrirWhatsApp(
        "¡Hola! Quiero consultar por los productos de Six Seven Stampa."
    );
}


// ========================================
// CARRUSEL COVERFLOW DE TRABAJOS
// ========================================

function inicializarCarruselCasos() {

    const carousel = obtenerElemento("cases-carousel");
    const track = obtenerElemento("cases-track");

    if (!carousel || !track) return;

    const cards = Array.from(track.querySelectorAll(".case-card"));

    if (cards.length === 0) return;

    const dotsContainer = carousel.querySelector("[data-cases-dots]");
    const viewport = carousel.querySelector(".cases-viewport");
    const controls = carousel.querySelector(".cases-controls");
    const lightbox = obtenerElemento("cases-lightbox");
    const lightboxImage = obtenerElemento("cases-lightbox-image");
    const closeBtn = carousel.querySelector("[data-cases-close]");

    const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");

    const INTERVALO = 4500;

    let indiceActivo = 0;
    let lightboxAbierto = false;
    let temporizador = null;

    const titulos = cards.map((card, index) => {
        const titulo = card.querySelector("h3")?.textContent.trim();
        return titulo || `Trabajo ${index + 1}`;
    });

    const dots = cards.map((card, index) => {

        const dot = document.createElement("button");

        dot.type = "button";
        dot.className = "cases-dot";
        dot.setAttribute("aria-label", `Ver trabajo: ${titulos[index]}`);

        dot.addEventListener("click", () => seleccionar(index));

        dotsContainer?.appendChild(dot);

        return dot;
    });

    function actualizarDiapositivas() {

        const total = cards.length;

        cards.forEach((card, index) => {

            let offset = index - indiceActivo;

            if (offset > total / 2) offset -= total;
            if (offset < -total / 2) offset += total;

            const esActiva = offset === 0;
            const esVisible = Math.abs(offset) <= 1;

            card.dataset.offset = esVisible ? String(offset) : "far";
            card.classList.toggle("is-active", esActiva);
            card.tabIndex = esVisible ? 0 : -1;
            card.setAttribute("aria-hidden", esVisible ? "false" : "true");

            if (esActiva) {
                card.setAttribute("aria-current", "true");
            } else {
                card.removeAttribute("aria-current");
            }

            card.setAttribute(
                "aria-label",
                `${index + 1} de ${total}: ${titulos[index]}. Ver imagen ampliada.`
            );
        });

        dots.forEach((dot, index) => {

            const esActivo = index === indiceActivo;

            dot.classList.toggle("is-active", esActivo);

            if (esActivo) {
                dot.setAttribute("aria-current", "true");
            } else {
                dot.removeAttribute("aria-current");
            }
        });
    }

    function actualizarAutoplay() {

        const debeReproducir =
            cards.length > 1 &&
            !lightboxAbierto &&
            !movimientoReducido.matches &&
            !document.hidden;

        if (temporizador !== null) {
            window.clearInterval(temporizador);
            temporizador = null;
        }

        if (debeReproducir) {
            temporizador = window.setInterval(() => {

                const total = cards.length;

                indiceActivo = (indiceActivo + 1) % total;

                actualizarDiapositivas();

            }, INTERVALO);
        }
    }

    function seleccionar(indice) {

        const total = cards.length;

        indiceActivo = ((indice % total) + total) % total;

        actualizarDiapositivas();
    }

    function abrirAmpliada(indice) {

        if (!lightbox || !lightboxImage) return;

        const imagen = cards[indice]?.querySelector("img");

        if (!imagen) return;

        indiceActivo = indice;
        lightboxAbierto = true;

        lightboxImage.src = imagen.currentSrc || imagen.src;
        lightboxImage.alt = imagen.alt;

        actualizarDiapositivas();

        lightbox.hidden = false;
        carousel.classList.add("is-zoomed");
        document.body.classList.add("cases-lightbox-open");

        if (viewport) viewport.inert = true;
        if (controls) controls.inert = true;

        actualizarAutoplay();
        closeBtn?.focus();
    }

    function cerrarAmpliada() {

        if (!lightboxAbierto || !lightbox) return;

        lightbox.hidden = true;
        lightboxAbierto = false;

        carousel.classList.remove("is-zoomed");
        document.body.classList.remove("cases-lightbox-open");

        if (viewport) viewport.inert = false;
        if (controls) controls.inert = false;

        cards[indiceActivo]?.focus({ preventScroll: true });

        // Al volver, el carrusel retoma su movimiento automático.
        actualizarAutoplay();
    }

    cards.forEach((card, index) => {

        card.addEventListener("click", () => abrirAmpliada(index));

        card.addEventListener("keydown", (event) => {

            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                abrirAmpliada(index);
            }
        });
    });

    document.addEventListener("visibilitychange", actualizarAutoplay);

    closeBtn?.addEventListener("click", cerrarAmpliada);

    lightbox?.addEventListener("click", (event) => {
        if (event.target === lightbox) cerrarAmpliada();
    });

    lightbox?.addEventListener("keydown", (event) => {

        if (event.key === "Tab") {
            event.preventDefault();
            closeBtn?.focus();
        }
    });

    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape" && lightboxAbierto) {
            event.preventDefault();
            cerrarAmpliada();
        }
    });

    if (typeof movimientoReducido.addEventListener === "function") {
        movimientoReducido.addEventListener("change", actualizarAutoplay);
    }

    if (cards.length <= 1 && dotsContainer) {
        dotsContainer.hidden = true;
    }

    actualizarDiapositivas();
    actualizarAutoplay();
}


// ========================================
// CARRUSEL DE PORTADA
// ========================================

function inicializarCarruselPortada() {

    const frame = obtenerElemento("hero-frame");

    if (!frame) return;

    const slides = Array.from(frame.querySelectorAll(".hero-slide"));

    if (slides.length === 0) return;

    const dotsContainer = document.querySelector("[data-hero-dots]");
    const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");

    const INTERVALO = 5500;

    let indiceActivo = Math.max(
        0,
        slides.findIndex((slide) => slide.classList.contains("is-active"))
    );
    let temporizador = null;

    const etiquetas = slides.map((slide, index) => {
        const etiqueta = slide.getAttribute("aria-label") || "";
        return etiqueta.replace(/^\d+\s+de\s+\d+:\s*/i, "") || `Imagen ${index + 1}`;
    });

    const dots = slides.map((slide, index) => {

        if (!dotsContainer) return null;

        const dot = document.createElement("button");

        dot.type = "button";
        dot.className = "hero-dot";
        dot.setAttribute("aria-label", `Ver portada: ${etiquetas[index]}`);

        dot.addEventListener("click", () => {
            seleccionar(index);
            actualizarAutoplay();
        });

        dotsContainer.appendChild(dot);

        return dot;
    });

    function actualizarDiapositivas() {

        slides.forEach((slide, index) => {

            const esActiva = index === indiceActivo;

            slide.classList.toggle("is-active", esActiva);
            slide.setAttribute("aria-hidden", esActiva ? "false" : "true");
        });

        dots.forEach((dot, index) => {

            if (!dot) return;

            const esActivo = index === indiceActivo;

            dot.classList.toggle("is-active", esActivo);

            if (esActivo) {
                dot.setAttribute("aria-current", "true");
            } else {
                dot.removeAttribute("aria-current");
            }
        });
    }

    function actualizarAutoplay() {

        const debeReproducir =
            slides.length > 1 &&
            !movimientoReducido.matches &&
            !document.hidden;

        if (temporizador !== null) {
            window.clearInterval(temporizador);
            temporizador = null;
        }

        if (debeReproducir) {
            temporizador = window.setInterval(() => {

                indiceActivo = (indiceActivo + 1) % slides.length;

                actualizarDiapositivas();

            }, INTERVALO);
        }
    }

    function seleccionar(indice) {

        const total = slides.length;

        indiceActivo = ((indice % total) + total) % total;

        actualizarDiapositivas();
    }

    frame.addEventListener("keydown", (event) => {

        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

        event.preventDefault();

        seleccionar(indiceActivo + (event.key === "ArrowRight" ? 1 : -1));
        actualizarAutoplay();
    });

    document.addEventListener("visibilitychange", actualizarAutoplay);

    if (typeof movimientoReducido.addEventListener === "function") {
        movimientoReducido.addEventListener("change", actualizarAutoplay);
    }

    if (slides.length <= 1 && dotsContainer) {
        dotsContainer.hidden = true;
    }

    actualizarDiapositivas();
    actualizarAutoplay();
}


// ========================================
// FORMULARIO DE PERSONALIZACIÓN
// ========================================

let archivoParaDescargar = null;

function ocultarAvisoCompartir() {
    const aviso = obtenerElemento("form-share-note");

    if (aviso) aviso.hidden = true;
}

function descargarArchivo(archivo) {
    if (!archivo) return false;

    try {
        const url = URL.createObjectURL(archivo);
        const enlace = document.createElement("a");

        enlace.href = url;
        enlace.download = archivo.name || "referencia";
        enlace.rel = "noopener";
        enlace.style.display = "none";
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();

        window.setTimeout(() => URL.revokeObjectURL(url), 10000);

        return true;
    } catch (error) {
        console.warn("No se pudo descargar el archivo:", error);
        return false;
    }
}

function puedeCompartirArchivo(archivo) {
    if (
        !archivo ||
        typeof navigator.share !== "function" ||
        typeof navigator.canShare !== "function"
    ) {
        return false;
    }

    try {
        return navigator.canShare({ files: [archivo] });
    } catch (error) {
        return false;
    }
}

function mostrarAlternativaManual(mensaje, descargaIniciada) {
    const aviso = obtenerElemento("form-share-note");
    const texto = obtenerElemento("form-share-note-text");
    const enlace = obtenerElemento("form-share-note-link");

    if (!aviso || !texto) return;

    texto.textContent = descargaIniciada
        ? "Descargamos tu archivo. En WhatsApp, tocá el ícono del clip y adjuntalo antes de enviar."
        : "No pudimos descargar el archivo automáticamente. Usá el botón «Descargar archivo» y luego adjuntalo en WhatsApp desde el ícono del clip.";

    if (enlace) {
        enlace.href = crearUrlWhatsApp(mensaje);
        enlace.hidden = false;
    }

    aviso.hidden = false;
}

function usarAlternativaManual(archivo, mensaje) {
    archivoParaDescargar = archivo;

    const descargaIniciada = descargarArchivo(archivo);

    abrirWhatsApp(mensaje);
    mostrarAlternativaManual(mensaje, descargaIniciada);
}

async function compartirArchivoIdea(archivo, mensaje) {
    if (puedeCompartirArchivo(archivo)) {
        try {
            await navigator.share({
                files: [archivo],
                text: mensaje,
                title: "Idea para Six Seven Stampa"
            });

            return;
        } catch (error) {
            // Si la persona cierra el menú de compartir, no es un error.
            if (error?.name === "AbortError") return;
        }
    }

    usarAlternativaManual(archivo, mensaje);
}

function enviarIdea(event) {
    event.preventDefault();

    ocultarAvisoCompartir();
    archivoParaDescargar = null;

    const formulario = event.currentTarget;

    if (!formulario.reportValidity()) return;

    const nombre = obtenerElemento("nombre")?.value.trim() || "";
    const telefono = obtenerElemento("whatsapp")?.value.trim() || "";
    const selectorPrenda = obtenerElemento("prenda");
    const detalles = obtenerElemento("detalles")?.value.trim() || "";
    const archivo = obtenerElemento("archivo")?.files?.[0];

    const prenda = selectorPrenda?.selectedOptions[0]?.textContent.trim() || "";

    if (!nombre || !telefono || !prenda || !detalles) {
        alert("Completá todos los campos obligatorios.");
        return;
    }

    if (archivo && archivo.size > 10 * 1024 * 1024) {
        alert("El archivo supera los 10 MB. Elegí uno más liviano.");
        return;
    }

    const mensaje = [
        "¡Hola! Quiero solicitar un presupuesto a Six Seven Stampa.",
        "",
        `Nombre: ${nombre}`,
        `Teléfono: ${telefono}`,
        `Prenda: ${prenda}`,
        `Idea: ${detalles}`,
        `Archivo de referencia: ${archivo ? archivo.name : "No adjunto"}`,
        "",
        "Quedo atento/a a su respuesta."
    ].join("\n");

    if (archivo) {
        compartirArchivoIdea(archivo, mensaje);
        return;
    }

    abrirWhatsApp(mensaje);
}


// ========================================
// INICIALIZACIÓN
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    // ACTUALIZAR NOMBRE DEL ARCHIVO

    const archivoInput = obtenerElemento("archivo");
    const archivoLabel = document.querySelector(".file-label span");
    const descargarArchivoBtn = obtenerElemento("form-share-note-download");

    archivoInput?.addEventListener("change", () => {

        ocultarAvisoCompartir();
        archivoParaDescargar = null;

        if (!archivoLabel) return;

        archivoLabel.textContent = archivoInput.files?.length
            ? archivoInput.files[0].name
            : "Subí tu logo o referencia (Opcional)";

    });

    descargarArchivoBtn?.addEventListener("click", () => {
        descargarArchivo(archivoParaDescargar);
    });


    // ========================================
    // CARRUSEL DE PORTADA
    // ========================================

    inicializarCarruselPortada();


    // ========================================
    // CARRUSEL DE TRABAJOS
    // ========================================

    inicializarCarruselCasos();

});
