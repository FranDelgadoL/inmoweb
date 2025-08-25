// ads.js

// Definición de la función cargarAnuncio
function cargarAnuncio(idContenedor, urlImagen, urlDestino, altTexto) {
    const contenedor = document.getElementById(idContenedor);
    if (contenedor) {
        contenedor.innerHTML = `<a href="${urlDestino}" target="_blank">
            <img src="${urlImagen}" alt="${altTexto}" style="max-width: 100%; height: auto; border-radius: 0px;">
        </a>`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    // Asegúrate de que las rutas de las imágenes sean correctas
    cargarAnuncio(
        'anuncio-lateral-izquierda',
        'images/publi1.jpg', // Ruta relativa desde la raíz de tu frontend
        'https://tuempresa.com/oferta-izquierda',
        'Anuncio Lateral Izquierdo'
    );

    cargarAnuncio(
        'anuncio-lateral-derecha',
        'images/publi2.jpg', // Ruta relativa desde la raíz de tu frontend
        'https://tuempresa.com/oferta-derecha',
        'Anuncio Lateral Derecho'
    );
});