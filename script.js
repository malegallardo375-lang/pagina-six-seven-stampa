let carrito = [];

function agregarCarrito(nombre, precio) {

    carrito.push({
        nombre: nombre,
        precio: precio
    });

    document.getElementById("cart-count").textContent = carrito.length;

    alert(`${nombre} fue agregado al carrito 🛒`);
}


function mostrarCarrito() {

    if (carrito.length === 0) {
        alert("Tu carrito está vacío.");
        return;
    }

    let mensaje = "🛒 TU CARRITO\n\n";

    let total = 0;

    carrito.forEach((producto, index) => {

        mensaje += `${index + 1}. ${producto.nombre} - $${producto.precio}\n`;

        total += producto.precio;
    });

    mensaje += `\nTOTAL: $${total}`;

    alert(mensaje);
}


function contactar() {

    const numero = "549XXXXXXXXXX";

    const mensaje =
        "Hola! Quiero consultar por un producto de Six Seven Stampa.";

    const url =
        `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;

    window.open(url, "_blank");
}