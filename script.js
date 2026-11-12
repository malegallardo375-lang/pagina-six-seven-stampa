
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

function abrirWhatsApp(mensaje) {
    if (!/^\d{10,15}$/.test(WHATSAPP_NUMERO)) {
        alert("Configurá el número de WhatsApp en script.js antes de continuar.");
        return;
    }

    const url = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;

    window.open(url, "_blank", "noopener,noreferrer");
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
// FORMULARIO DE PERSONALIZACIÓN
// ========================================

function enviarIdea(event) {
    event.preventDefault();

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

    abrirWhatsApp(mensaje);
}


// ========================================
// INICIALIZACIÓN
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    // ACTUALIZAR NOMBRE DEL ARCHIVO

    const archivoInput = obtenerElemento("archivo");
    const archivoLabel = document.querySelector(".file-label span");

    archivoInput?.addEventListener("change", () => {

        if (!archivoLabel) return;

        archivoLabel.textContent = archivoInput.files?.length
            ? archivoInput.files[0].name
            : "Subí tu logo o referencia (Opcional)";

    });


    // ========================================
    // HERO CAROUSEL AUTOMÁTICO
    // ========================================

    const slides = document.querySelectorAll(".hero-slide");

    if (slides.length > 1) {

        let indiceActual = 0;

        // Dejar visible solamente la primera imagen
        slides.forEach((slide, indice) => {
            slide.classList.toggle("is-active", indice === 0);
        });

        // Cambiar automáticamente cada 5 segundos
        setInterval(() => {

            slides[indiceActual].classList.remove("is-active");

            indiceActual = (indiceActual + 1) % slides.length;

            slides[indiceActual].classList.add("is-active");

        }, 5000);

    } else {
        console.warn("El carrusel necesita al menos dos elementos con la clase .hero-slide");
    }

});
