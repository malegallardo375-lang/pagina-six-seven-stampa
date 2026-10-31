
"use strict";

// ========================================
// CONFIGURACIÓN
// ========================================

// IMPORTANTE: reemplazá este valor por el WhatsApp real.
// Formato internacional, solo números, sin + ni espacios.
const WHATSAPP_NUMERO = "549XXXXXXXXXX";

const CLAVE_CARRITO = "sixSevenCarrito";

// ========================================
// UTILIDADES
// ========================================

function formatearPrecio(precio) {
    return new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0
    }).format(precio);
}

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
// CARRITO
// ========================================

function cargarCarrito() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_CARRITO));

        if (!Array.isArray(datos)) return [];

        return datos.filter(producto =>
            producto &&
            typeof producto.nombre === "string" &&
            producto.nombre.length > 0 &&
            Number.isSafeInteger(producto.precio) &&
            producto.precio >= 0 &&
            Number.isSafeInteger(producto.cantidad) &&
            producto.cantidad > 0
        );
    } catch {
        return [];
    }
}

let carrito = cargarCarrito();

function guardarCarrito() {
    try {
        localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    } catch {
        console.warn("No se pudo guardar el carrito en este navegador.");
    }
}

function obtenerTotalItems() {
    return carrito.reduce((total, producto) => total + producto.cantidad, 0);
}

function obtenerTotal() {
    return carrito.reduce(
        (total, producto) => total + producto.precio * producto.cantidad,
        0
    );
}

function actualizarContador() {
    const contador = obtenerElemento("cart-count");

    if (contador) {
        contador.textContent = obtenerTotalItems();
    }
}

function agregarCarrito(nombre, precio) {
    if (
        typeof nombre !== "string" ||
        !nombre.trim() ||
        !Number.isSafeInteger(precio) ||
        precio <= 0
    ) {
        alert("No se pudo agregar este producto.");
        return;
    }

    const existente = carrito.find(producto => producto.nombre === nombre);

    if (existente) {
        existente.cantidad++;
    } else {
        carrito.push({
            nombre,
            precio,
            cantidad: 1
        });
    }

    guardarCarrito();
    actualizarContador();
    renderizarCarrito();

    // Confirmación accesible y discreta.
    const contador = obtenerElemento("cart-count");

    if (contador) {
        contador.setAttribute(
            "aria-label",
            `${obtenerTotalItems()} productos en el carrito`
        );
    }
}

function cambiarCantidad(index, delta) {
    const producto = carrito[index];

    if (!producto || ![-1, 1].includes(delta)) return;

    producto.cantidad += delta;

    if (producto.cantidad <= 0) {
        carrito.splice(index, 1);
    }

    guardarCarrito();
    actualizarContador();
    renderizarCarrito();
}

function eliminarDelCarrito(index) {
    if (!Number.isInteger(index) || !carrito[index]) return;

    carrito.splice(index, 1);

    guardarCarrito();
    actualizarContador();
    renderizarCarrito();
}

// ========================================
// DIBUJAR EL CARRITO
// ========================================

function escaparHTML(texto) {
    return String(texto).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}

function renderizarCarrito() {
    const contenedor = obtenerElemento("cart-items");
    const totalEl = obtenerElemento("cart-total");

    if (!contenedor || !totalEl) return;

    if (carrito.length === 0) {
        contenedor.innerHTML =
            '<p class="cart-empty">Tu carrito está vacío.</p>';

        totalEl.textContent = formatearPrecio(0);
        return;
    }

    contenedor.innerHTML = carrito.map((producto, index) => {
        const subtotal = producto.precio * producto.cantidad;

        return `
            <article class="cart-item">
                <div class="cart-item-image" aria-hidden="true">
                    <span>SS</span>
                </div>

                <div class="cart-item-info">
                    <div class="cart-item-top">
                        <p class="cart-item-name">
                            ${escaparHTML(producto.nombre)}
                        </p>

                        <button
                            type="button"
                            class="cart-item-remove"
                            data-action="eliminar"
                            data-index="${index}"
                            aria-label="Eliminar ${escaparHTML(producto.nombre)}"
                        >×</button>
                    </div>

                    <span class="cart-item-price">
                        ${formatearPrecio(producto.precio)} c/u
                    </span>

                    <div class="cart-item-bottom">
                        <div class="cart-qty">
                            <button
                                type="button"
                                data-action="restar"
                                data-index="${index}"
                                aria-label="Restar una unidad"
                            >−</button>

                            <span>${producto.cantidad}</span>

                            <button
                                type="button"
                                data-action="sumar"
                                data-index="${index}"
                                aria-label="Sumar una unidad"
                            >+</button>
                        </div>

                        <strong class="cart-item-subtotal">
                            ${formatearPrecio(subtotal)}
                        </strong>
                    </div>
                </div>
            </article>
        `;
    }).join("");

    totalEl.textContent = formatearPrecio(obtenerTotal());
}

// Gestionar los controles del carrito sin insertar
// funciones directamente en el HTML generado.
function configurarControlesCarrito() {
    const contenedor = obtenerElemento("cart-items");

    if (!contenedor) return;

    contenedor.addEventListener("click", event => {
        const boton = event.target.closest("button[data-action]");

        if (!boton || !contenedor.contains(boton)) return;

        const index = Number(boton.dataset.index);

        switch (boton.dataset.action) {
            case "sumar":
                cambiarCantidad(index, 1);
                break;
            case "restar":
                cambiarCantidad(index, -1);
                break;
            case "eliminar":
                eliminarDelCarrito(index);
                break;
        }
    });
}

// ========================================
// ABRIR Y CERRAR CARRITO
// ========================================

function mostrarCarrito() {
    renderizarCarrito();

    obtenerElemento("cart-sidebar")?.classList.add("active");
    obtenerElemento("cart-overlay")?.classList.add("active");

    document.body.classList.add("carrito-abierto");
    obtenerElemento("cart-sidebar")?.setAttribute("aria-modal", "true");
}

function cerrarCarrito() {
    obtenerElemento("cart-sidebar")?.classList.remove("active");
    obtenerElemento("cart-overlay")?.classList.remove("active");

    document.body.classList.remove("carrito-abierto");
}

document.addEventListener("keydown", event => {
    if (event.key === "Escape") cerrarCarrito();
});

// ========================================
// FINALIZAR PEDIDO POR WHATSAPP
// ========================================

function finalizarCompra() {
    if (carrito.length === 0) {
        alert("Tu carrito está vacío. Agregá algún producto primero.");
        return;
    }

    const lineas = carrito.map(producto =>
        `• ${producto.nombre} x ${producto.cantidad}: ${
            formatearPrecio(producto.precio * producto.cantidad)
        }`
    );

    const mensaje = [
        "¡Hola! Quiero realizar un pedido en Six Seven Stampa.",
        "",
        ...lineas,
        "",
        `TOTAL ESTIMADO: ${formatearPrecio(obtenerTotal())}`,
        "",
        "Quedo atento/a para confirmar disponibilidad, talles y entrega."
    ].join("\n");

    abrirWhatsApp(mensaje);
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
    actualizarContador();
    renderizarCarrito();
    configurarControlesCarrito();

    const archivoInput = obtenerElemento("archivo");
    const archivoLabel = document.querySelector(".file-label span");

    archivoInput?.addEventListener("change", () => {
        if (!archivoLabel) return;

        archivoLabel.textContent = archivoInput.files?.length
            ? archivoInput.files[0].name
            : "Subí tu logo o referencia (Opcional)";
    });
});
