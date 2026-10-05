function cargarCarrito() {
    try {
        return JSON.parse(localStorage.getItem("carrito")) || [];
    } catch {
        return [];
    }
}

let carrito = cargarCarrito();
actualizarContador();

function guardarCarrito() {
    try {
        localStorage.setItem("carrito", JSON.stringify(carrito));
    } catch {
        // localStorage no disponible (modo privado, etc.)
    }
}


function agregarCarrito(nombre, precio) {

    const existente = carrito.find((producto) => producto.nombre === nombre);

    if (existente) {
        existente.cantidad++;
    } else {
        carrito.push({ nombre, precio, cantidad: 1 });
    }

    guardarCarrito();
    actualizarContador();
    renderizarCarrito();
}


function cambiarCantidad(index, delta) {

    carrito[index].cantidad += delta;

    if (carrito[index].cantidad <= 0) {
        carrito.splice(index, 1);
    }

    guardarCarrito();
    actualizarContador();
    renderizarCarrito();
}


function eliminarDelCarrito(index) {

    carrito.splice(index, 1);

    guardarCarrito();
    actualizarContador();
    renderizarCarrito();
}


function actualizarContador() {
    const totalItems = carrito.reduce((suma, producto) => suma + producto.cantidad, 0);
    document.getElementById("cart-count").textContent = totalItems;
}


function renderizarCarrito() {

    const contenedor = document.getElementById("cart-items");
    const totalEl = document.getElementById("cart-total");

    if (carrito.length === 0) {
        contenedor.innerHTML = `<p class="cart-empty">Tu carrito está vacío.</p>`;
        totalEl.textContent = "$0";
        return;
    }

    let total = 0;

    contenedor.innerHTML = carrito.map((producto, index) => {

        const subtotal = producto.precio * producto.cantidad;
        total += subtotal;

        return `
            <div class="cart-item">

                <div class="cart-item-image">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M9 4 7 7H5a1 1 0 0 0-1 1l1 3h2v9h10v-9h2l1-3a1 1 0 0 0-1-1h-2l-2-3h-1.5a2.5 2.5 0 0 1-5 0Z"/>
                    </svg>
                </div>

                <div class="cart-item-info">

                    <div class="cart-item-top">
                        <p class="cart-item-name">${producto.nombre}</p>
                        <button class="cart-item-remove" onclick="eliminarDelCarrito(${index})" aria-label="Quitar producto">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                                <path d="M6 6l12 12M18 6 6 18"/>
                            </svg>
                        </button>
                    </div>

                    <span class="cart-item-price">$${producto.precio.toLocaleString("es-AR")} c/u</span>

                    <div class="cart-item-bottom">
                        <div class="cart-qty">
                            <button onclick="cambiarCantidad(${index}, -1)" aria-label="Restar">−</button>
                            <span>${producto.cantidad}</span>
                            <button onclick="cambiarCantidad(${index}, 1)" aria-label="Sumar">+</button>
                        </div>
                        <strong class="cart-item-subtotal">$${subtotal.toLocaleString("es-AR")}</strong>
                    </div>

                </div>

            </div>
        `;
    }).join("");

    totalEl.textContent = `$${total.toLocaleString("es-AR")}`;
}


function mostrarCarrito() {

    renderizarCarrito();

    document.getElementById("cart-sidebar").classList.add("active");
    document.getElementById("cart-overlay").classList.add("active");
}


function cerrarCarrito() {

    document.getElementById("cart-sidebar").classList.remove("active");
    document.getElementById("cart-overlay").classList.remove("active");
}


function finalizarCompra() {

    if (carrito.length === 0) {
        alert("Tu carrito está vacío.");
        return;
    }

    const numero = "549XXXXXXXXXX";

    let mensaje = "Hola! Quiero hacer un pedido en Six Seven Stampa:\n\n";

    let total = 0;

    carrito.forEach((producto) => {
        const subtotal = producto.precio * producto.cantidad;
        mensaje += `- ${producto.nombre} x${producto.cantidad}: $${subtotal.toLocaleString("es-AR")}\n`;
        total += subtotal;
    });

    mensaje += `\nTOTAL: $${total.toLocaleString("es-AR")}`;

    const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;

    window.open(url, "_blank");
}


function contactar() {

    const numero = "549XXXXXXXXXX";

    const mensaje =
        "Hola! Quiero consultar por un producto de Six Seven Stampa.";

    const url =
        `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;

    window.open(url, "_blank");
}
