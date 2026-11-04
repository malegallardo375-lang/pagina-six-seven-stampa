"use strict";

// ========================================
// CONFIGURACIÓN
// ========================================

// Reemplazá este valor por el número real de WhatsApp.
// Formato internacional, solo números, sin + ni espacios.
const WHATSAPP_NUMERO = "549XXXXXXXXXX";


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

    const archivoInput = obtenerElemento("archivo");
    const archivoLabel = document.querySelector(".file-label span");

    archivoInput?.addEventListener("change", () => {

        if (!archivoLabel) return;

        archivoLabel.textContent = archivoInput.files?.length
            ? archivoInput.files[0].name
            : "Subí tu logo o referencia (Opcional)";

    });

});