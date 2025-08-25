// interfaz.js

// --- Variables de estado de la aplicación ---
// ------------------------------------------


let propiedadesCargadas = []; // Almacena todas las propiedades públicas una vez cargadas.
let isFetchingProperties = false; // Bandera para evitar múltiples llamadas a la API.

let currentImageIndex = 0; // Índice de la imagen actual en la galería.
let currentGalleryImages = []; // Array de URLs de imágenes para la galería.
let propiedadesPorPagina = 10;
let paginaActual = 1;
// Referencias a elementos del DOM.
const galleryModal = document.getElementById('galleryModal');
const modalImage = document.getElementById('modalImage');
const closeButton = document.querySelector('#galleryModal .close-button');
const resultadosDiv = document.getElementById('resultados');
const resultadosCountDiv = document.getElementById('resultados-count');

// Variables para Google Maps.
let map;
let markers = [];


// --- Funciones auxiliares y utilitarias ---
// -----------------------------------------

/**
 * Obtiene el símbolo de la moneda.
 */
function getCurrencySymbol(moneda) {
    switch (moneda) {
        case 'USD': return '$';
        case 'PYG': return '₲';
        default: return '';
    }
}

/**
 * Muestra un mensaje de error en la interfaz.
 */
function mostrarError(mensaje) {
    if (resultadosDiv) {
        resultadosDiv.innerHTML = `<p class="error-mensaje">${mensaje}</p>`;
    }
    if (resultadosCountDiv) {
        resultadosCountDiv.textContent = '';
    }
}

/**
 * Limpia los marcadores del mapa.
 */
function clearMarkers() {
    markers.forEach(marker => marker.setMap(null));
    markers = [];
}

/**
 * Crea una tarjeta de propiedad para la interfaz pública,
 * usando el mismo contenido y estructura del HTML anterior.
 */
function crearTarjetaPublica(propiedad) {
    const propiedadCard = document.createElement('div');
    propiedadCard.className = 'tarjeta-base'; // Aplica la clase CSS original

    // Se asegura de que la imagen principal sea válida (Base64) o usa el placeholder.
    const imagenPrincipal = (propiedad && propiedad.imagenes && propiedad.imagenes.length > 0)
    ? propiedad.imagenes[0]
    : 'images/default_placeholder.png';


    const precioFormateado = propiedad.precio
        ? `${getCurrencySymbol(propiedad.moneda || '')}${parseFloat(propiedad.precio).toLocaleString('es-ES', { maximumFractionDigits: 0 })}`
        : 'Consultar precio';
    
    // Contenido HTML restaurado
    propiedadCard.innerHTML = `
        <img src="${imagenPrincipal}" alt="Imagen principal de ${propiedad.titulo || 'propiedad'}" class="imagen-propiedad" />
        ${propiedad.agente ? `<div class="agente-publicado">Publicado por: ${propiedad.agente.username}</div>` : ''}
        <div class="contenido-tarjeta">
            <h3>${propiedad.titulo || '(Sin título)'}</h3>
            <p class="descripcion">${(propiedad.descripcion || '').substring(0, 100)}...</p>
            <p><strong>Precio:</strong> ${precioFormateado}</p>
            <p><strong>Dirección:</strong> ${propiedad.direccion || '(Sin dirección)'}</p>
            <p><strong>Barrio:</strong> ${propiedad.barrio || '(Sin barrio)'}</p>
            <p><strong>Ciudad:</strong> ${propiedad.ciudad || '(Sin ciudad)'}</p>
            ${propiedad.whatsapp ? `
                <a href="https://wa.me/${propiedad.whatsapp}?text=Hola!%20Estoy%20interesado/a%20en%20la%20propiedad%20${encodeURIComponent(propiedad.titulo || '')}"
                    target="_blank" class="btn-whatsapp" title="Contactar por WhatsApp">
                    <img src="https://img.icons8.com/ios-filled/50/25D366/whatsapp.png"
                         alt="WhatsApp" style="width: 32px; height: 32px;" />
                </a>
            ` : ''}
            ${propiedad.imagenes && propiedad.imagenes.length > 1 ? `
                <button class="btn-ver-galeria" data-property-id="${propiedad.id || ''}">Ver más fotos (${propiedad.imagenes.length})</button>
            ` : ''}
        </div>
    `;

    // ⚠️ Se añaden los event listeners de vuelta, como en tu código original
    const propertyImage = propiedadCard.querySelector('.imagen-propiedad');
    const viewGalleryButton = propiedadCard.querySelector('.btn-ver-galeria');

    if (propertyImage && propiedad.imagenes && propiedad.imagenes.length > 0) {
      propertyImage.style.cursor = 'pointer';
      propertyImage.addEventListener('click', () => {
          if (typeof window.openGalleryModal === 'function') {
              window.openGalleryModal(propiedad.id);
          } else {
              console.error("window.openGalleryModal no está definida. Asegúrate de que interfaz.js esté cargado y exporte la función.");
          }
      });
    }

    if (viewGalleryButton && propiedad.imagenes && propiedad.imagenes.length > 1) {
      viewGalleryButton.addEventListener('click', () => {
          if (typeof window.openGalleryModal === 'function') {
              window.openGalleryModal(propiedad.id);
          } else {
              console.error("window.openGalleryModal no está definida. Asegúrate de que interfaz.js esté cargado y exporte la función.");
          }
      });
    }

    return propiedadCard;
}

// --- Lógica principal de la aplicación ---
// -----------------------------------------

/**
 * Carga todas las propiedades desde el servicio de API.
 */
async function cargarTodasLasPropiedadesPublicas() {
    if (isFetchingProperties) {
        return;
    }
    isFetchingProperties = true;

    if (resultadosDiv) resultadosDiv.innerHTML = 'Cargando propiedades...';
    
    try {
        const responseData = await propiedadesService.obtenerTodasLasPropiedades();
        propiedadesCargadas = responseData && Array.isArray(responseData.results) ? responseData.results : [];
        
        console.log(`Propiedades públicas cargadas: ${propiedadesCargadas.length}`);

        if (propiedadesCargadas.length === 0) {
            mostrarError('No hay propiedades disponibles para mostrar.');
        } else {
            // Una vez cargadas, se renderizan en la página.
            renderizarPropiedadesPublicas();
        }
        
    } catch (error) {
        console.error('Error al cargar propiedades públicas:', error);
        mostrarError('Error al cargar las propiedades. Por favor, intenta de nuevo más tarde.');
    } finally {
        isFetchingProperties = false;
    }
}

/**
 * Filtra las propiedades y renderiza los resultados.
 */
function renderizarPropiedadesPublicas() {
    if (!propiedadesCargadas || propiedadesCargadas.length === 0) {
        if (resultadosCountDiv) {
            resultadosCountDiv.textContent = `Se encontraron 0 resultados.`;
        }
        if (resultadosDiv) {
            resultadosDiv.innerHTML = '<p>No hay propiedades disponibles para mostrar.</p>';
        }
        return;
    }

    const queryInput = document.getElementById('query');
    const textoBusqueda = queryInput?.value.trim().toLowerCase() || '';

    const filtroTipo = document.querySelector('.search-tipo.activo')?.dataset.value || null;
    const filtroOperacion = document.querySelector('.search-operacion.activo')?.dataset.value || null;
    
    const propiedadesFiltradas = propiedadesCargadas.filter(propiedad => {
        const matchesQuery = !textoBusqueda ||
                             (propiedad.titulo && propiedad.titulo.toLowerCase().includes(textoBusqueda)) ||
                             (propiedad.descripcion && propiedad.descripcion.toLowerCase().includes(textoBusqueda)) ||
                             (propiedad.barrio && propiedad.barrio.toLowerCase().includes(textoBusqueda)) ||
                             (propiedad.ciudad && propiedad.ciudad.toLowerCase().includes(textoBusqueda)) ||
                             (propiedad.tipo && propiedad.tipo.toLowerCase().includes(textoBusqueda));

        const matchesTipo = !filtroTipo || (propiedad.tipo && propiedad.tipo.toLowerCase() === filtroTipo);
        const matchesOperacion = !filtroOperacion || (propiedad.operacion && propiedad.operacion.toLowerCase() === filtroOperacion);
        
        return matchesQuery && matchesTipo && matchesOperacion;
    });

    if (resultadosCountDiv) {
        resultadosCountDiv.textContent = `Se encontraron ${propiedadesFiltradas.length} resultados.`;
    }

    if (resultadosDiv) {
        resultadosDiv.innerHTML = '';
        
        resultadosDiv.style.display = 'flex';
        resultadosDiv.style.flexWrap = 'wrap';
        resultadosDiv.style.gap = '20px';

        if (propiedadesFiltradas.length > 0) {
            propiedadesFiltradas.forEach(propiedad => {
                const tarjeta = crearTarjetaPublica(propiedad);
                resultadosDiv.appendChild(tarjeta);
            });
        } else {
            // Se corrigió el error de tipografía aquí: `resultadosDiv.div` -> `resultadosDiv`
            resultadosDiv.innerHTML = '<p>No se encontraron propiedades que coincidan con la búsqueda.</p>';
        }
    }
}

/**
 * Realiza la búsqueda de propiedades con paginación.
 * @param {number} [page=1] - El número de página a buscar.
 */
async function buscar(page = 1) {
    const query = document.getElementById('query').value.trim();
    const filtroTipo = document.querySelector('.search-tipo.activo')?.dataset.value || null;
    const filtroOperacion = document.querySelector('.search-operacion.activo')?.dataset.value || null;
    
    const filtros = { page: page }; // Añade la página a los filtros
    if (query) {
        filtros.search = query; 
    }
    if (filtroTipo && filtroTipo !== 'todos') {
        filtros.tipo = filtroTipo;
    }
    if (filtroOperacion && filtroOperacion !== 'todos') {
        filtros.operacion = filtroOperacion;
    }

    try {
        if (isFetchingProperties) return;
        isFetchingProperties = true;
        
        console.log('Realizando búsqueda con filtros:', filtros);
        
        // La API devuelve un objeto con 'count', 'next', 'previous' y 'results'.
        const propiedadesRespuesta = await propiedadesService.buscarPropiedades(filtros);
        
        // Actualizar la variable global de la página actual y las propiedades.
        paginaActual = page;
        propiedadesCargadas = propiedadesRespuesta.results;

        // Actualizar el contador total con el 'count' que viene del backend
        if (resultadosCountDiv) {
            resultadosCountDiv.textContent = `Se encontraron ${propiedadesRespuesta.count} resultados.`;
        }

        // Renderizar las propiedades de la página actual
        renderizarPropiedades(propiedadesRespuesta.results, resultadosDiv);
        
        // Renderizar la paginación con el conteo total
        renderizarPaginacion(propiedadesRespuesta.count);
        
    } catch (error) {
        console.error('Error al buscar propiedades:', error);
        mostrarError('Hubo un problema al cargar las propiedades. Por favor, inténtalo de nuevo más tarde.');
    } finally {
        isFetchingProperties = false;
    }
}
/**
 * Función que se encarga de mostrar las propiedades en la interfaz.
 * @param {Array<Object>} propiedades - Array de objetos de propiedades.
 * @param {HTMLElement} contenedor - El elemento del DOM donde se mostrarán las propiedades.
 */
function renderizarPropiedades(propiedades, contenedor) {
    if (!contenedor) return;
    contenedor.innerHTML = ''; // Limpiar el contenedor antes de mostrar nuevos resultados

    if (propiedades.length === 0) {
        contenedor.innerHTML = '<p class="no-results-message">No se encontraron propiedades que coincidan con tu búsqueda.</p>';
        return;
    }

    propiedades.forEach(propiedad => {
        const propiedadHTML = crearPropiedadCard(propiedad);
        contenedor.appendChild(propiedadHTML);
    });
}

/**
 * Renderiza los botones de paginación.
 * @param {number} totalPropiedades - El número total de propiedades que viene del backend.
 */
function renderizarPaginacion(totalPropiedades) {
    const totalPaginas = Math.ceil(totalPropiedades / propiedadesPorPagina);
    const paginacionDiv = document.getElementById('paginacion-controles');

    if (!paginacionDiv) return;

    // Si solo hay una página, oculta los controles.
    if (totalPaginas <= 1) {
        paginacionDiv.innerHTML = '';
        return;
    }

    let botonesHTML = `
        <button class="paginacion-btn" onclick="cambiarPagina(${paginaActual - 1})" ${paginaActual === 1 ? 'disabled' : ''}>Anterior</button>
        <span>Página ${paginaActual} de ${totalPaginas}</span>
        <button class="paginacion-btn" onclick="cambiarPagina(${paginaActual + 1})" ${paginaActual === totalPaginas ? 'disabled' : ''}>Siguiente</button>
    `;

    paginacionDiv.innerHTML = botonesHTML;
}

/**
 * Cambia a la página siguiente o anterior.
 */
function cambiarPagina(direccion) {
    const totalPaginas = Math.ceil(propiedadesCargadas.length / propiedadesPorPagina);
    const nuevaPagina = paginaActual + direccion;

    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) {
        paginaActual = nuevaPagina;
        buscar(); // Vuelve a ejecutar la búsqueda con la nueva página
    }
}

// Hacemos que las funciones sean globales para que el HTML pueda usarlas
window.cambiarPagina = cambiarPagina;

/**
 * Abre el modal de la galería de imágenes.
 */
function openGalleryModal(id) {
    const propiedad = propiedadesCargadas.find(p => p.id == id);
    if (!propiedad || !propiedad.imagenes || propiedad.imagenes.length === 0) {
        alert("No hay imágenes disponibles para esta propiedad.");
        return;
    }
    
    currentGalleryImages = propiedad.imagenes; 
    currentImageIndex = 0;
    showImage(currentImageIndex);
    galleryModal.style.display = "flex";
}

/**
 * Muestra la imagen actual en el modal de la galería.
 */
function showImage(index) {
    if (!currentGalleryImages || currentGalleryImages.length === 0) {
        modalImage.src = 'images/default_placeholder.png';
        return;
    }
    if (index < 0) {
        currentImageIndex = currentGalleryImages.length - 1;
    } else if (index >= currentGalleryImages.length) {
        currentImageIndex = 0;
    } else {
        currentImageIndex = index;
    }
    modalImage.src = currentGalleryImages[currentImageIndex];
}

/**
 * Cambia la imagen de la galería (siguiente/anterior).
 */
function changeImage(direction) {
    showImage(currentImageIndex + direction);
}

/**
 * Muestra los detalles de una propiedad en un modal.
 */
function mostrarDetallePropiedad(id) {
    const propiedad = propiedadesCargadas.find(p => p.id == id);
    if (!propiedad) {
        alert('Propiedad no encontrada.');
        return;
    }
    // (Tu código para mostrar el modal de detalles iría aquí)
}

/**
 * Inicializa el mapa de Google Maps.
 */
function initMap() {
    const mapaDiv = document.getElementById('mapa');
    const paraguayCentro = { lat: -25.2637, lng: -57.5759 };

    if (mapaDiv) {
        map = new google.maps.Map(mapaDiv, {
            center: paraguayCentro,
            zoom: 12,
        });
        console.log("Mapa de Google Maps inicializado.");
    } else {
        console.warn("No se encontró el div del mapa con ID 'mapa'. El mapa no se inicializará.");
    }
}

// --- Event Listeners al cargar el DOM ---
// ----------------------------------------

document.addEventListener("DOMContentLoaded", () => {
    // Listener para el formulario de búsqueda.
    const searchForm = document.getElementById('search-form');
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            buscar();
        });
    }

    // Listeners para los botones de tipo (casa, depto, etc.).
    // ⚠️ Importante: Ya NO llaman a buscar() al hacer clic.
    const tipoButtons = document.querySelectorAll('.search-tipo');
    tipoButtons.forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.search-tipo').forEach(btn => btn.classList.remove('activo'));
            button.classList.add('activo');
        });
    });

    // Listeners para los botones de operación (venta, alquiler).
    // ⚠️ Importante: Ya NO llaman a buscar() al hacer clic.
    const operacionButtons = document.querySelectorAll('.search-operacion');
    operacionButtons.forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.search-operacion').forEach(btn => btn.classList.remove('activo'));
            button.classList.add('activo');
        });
    });

    // Listener para el botón "Todos" que reinicia los filtros.
    const todosButton = document.getElementById('btn-todos');
    if (todosButton) {
        todosButton.addEventListener('click', () => {
            document.getElementById('query').value = '';
            document.querySelectorAll('.search-tipo, .search-operacion').forEach(btn => btn.classList.remove('activo'));
            buscar(); // Este botón SÍ llama a buscar para mostrar todo.
        });
    }

    // Inicializa el mapa de Google Maps.
    if (typeof google !== 'undefined' && typeof google.maps !== 'undefined') {
        initMap();
    } else {
        window.initMap = initMap;
    }
    
    // Listeners para el modal de la galería.
    const closeButton = document.querySelector('#galleryModal .close-button');
    if (closeButton) {
        closeButton.addEventListener('click', () => {
            galleryModal.style.display = "none";
        });
    }
    const prevButton = document.querySelector('#galleryModal .prev');
    const nextButton = document.querySelector('#galleryModal .next');
    if (prevButton) prevButton.addEventListener('click', () => changeImage(-1));
    if (nextButton) nextButton.addEventListener('click', () => changeImage(1));
});


// Hacemos que las funciones sean globales para que el HTML pueda usarlas directamente.
window.buscar = buscar;
window.mostrarDetallePropiedad = mostrarDetallePropiedad;
window.openGalleryModal = openGalleryModal;
window.changeImage = changeImage;
window.seleccionarTipo = (button) => {
    document.querySelectorAll('.search-tipo').forEach(btn => btn.classList.remove('activo'));
    button.classList.add('activo');
    buscar();
};
window.seleccionarOperacion = (button) => {
    document.querySelectorAll('.search-operacion').forEach(btn => btn.classList.remove('activo'));
    button.classList.add('activo');
    buscar();
};
window.cambiarPagina = cambiarPagina;