// admin.js

// Las constantes PROPIEDADES_API_URL y AUTH_API_URL, y el objeto propiedadesService
// son globales, definidos en propiedadesService.js.

// Variables para manejar la administración de propiedades y la interfaz
let propiedadesOriginales = []; // Guarda todas las propiedades para poder filtrar
let filtroActivo = 'todos'; // 'venta', 'alquiler', 'todos'
let slideIndex = 1; // Variable para controlar el carrusel


// --- Funciones de autenticación y utilidades ---

function checkAuthStatus() {
    const token = localStorage.getItem('authToken');
    const username = localStorage.getItem('username');
    const isStaff = localStorage.getItem('is_staff') === 'true';

    const userInfo = document.getElementById('user-info');
    const usernameDisplay = document.getElementById('username-display');
    const authForms = document.getElementById('auth-forms');
    const adminSection = document.getElementById('admin-section');
    const resultadosSection = document.getElementById('resultados');
    const btnMisPropiedades = document.getElementById('btn-show-admin-list');
    const buscador = document.querySelector('.buscador');


    if (token && username) {
        if (authForms) authForms.style.display = 'none';
        if (userInfo) userInfo.style.display = 'flex';
        if (usernameDisplay) usernameDisplay.textContent = username;
        if (btnMisPropiedades) btnMisPropiedades.style.display = 'block';
        if (buscador) buscador.style.display = 'flex';
        
        // Estado inicial de la interfaz para un agente autenticado
        if (resultadosSection) {
            resultadosSection.style.display = 'none'; // Se oculta la grilla
            resultadosSection.innerHTML = ''; // Se asegura que esté vacía
        }
        if (adminSection) adminSection.style.display = 'none';
        if (btnMisPropiedades) btnMisPropiedades.textContent = 'Ver Mis Propiedades';
        
    } else {
        if (authForms) authForms.style.display = 'flex';
        if (userInfo) userInfo.style.display = 'none';
        if (adminSection) adminSection.style.display = 'none';
        if (resultadosSection) resultadosSection.style.display = 'grid';
        if (btnMisPropiedades) btnMisPropiedades.style.display = 'none';
        if (buscador) buscador.style.display = 'flex';
    }
}

/**
 * Maneja el envío del formulario de inicio de sesión.
 */
async function handleLogin(event) {
    event.preventDefault();
    const form = event.target;
    // Se usan los nombres 'username' y 'password' que están en tu HTML
    const username = form.username.value;
    const password = form.password.value;

    try {
        const data = await propiedadesService.loginUsuario(username, password);

        const token = data.token;
        const user = data.user;
        const isStaff = user.is_staff;

        localStorage.setItem('authToken', token);
        localStorage.setItem('username', user.username);
        localStorage.setItem('is_staff', isStaff);

        const loginModal = document.getElementById('login-modal');
        if (loginModal) loginModal.style.display = 'none';

        checkAuthStatus();

        alert("🎉 ¡Inicio de sesión exitoso!");
    } catch (error) {
        console.error("Error en el inicio de sesión:", error);
        alert(`❌ Inicio de sesión fallido: ${error.message}`);
    }
}

async function handleRegister(event) {
    event.preventDefault();
    const form = event.target;
    const username = form.username.value;
    const email = form.email.value;
    const password = form.password.value;
    try {
        await propiedadesService.registrarUsuario(username, email, password);
        alert('Registro exitoso! Por favor, inicia sesión.');
        const registerModal = document.getElementById('register-modal');
        if (registerModal) registerModal.style.display = 'none';
    } catch (error) {
        alert(error.message);
    }
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('username');
    localStorage.removeItem('is_staff');
    alert('Sesión cerrada.');
    window.location.reload();
}

function openRegisterModal() {
    const registerModal = document.getElementById('register-modal');
    if (registerModal) registerModal.style.display = 'block';
}

function closeRegisterModal() {
    const registerModal = document.getElementById('register-modal');
    if (registerModal) registerModal.style.display = 'none';
}


// --- Funciones del Administrador ---

async function cargarPropiedadesAdmin() {
    try {
        // Corrección: Siempre se deben cargar las propiedades del agente, independientemente de si es staff o no.
        const propiedades = await propiedadesService.obtenerMisPropiedades();
        propiedadesOriginales = propiedades;
        renderizarPropiedades();
    } catch (error) {
        alert('Error al cargar las propiedades: ' + error.message);
    }
}

/**
 * Renderiza las propiedades en la vista de administración.
 * @param {Array} propiedades - El array de propiedades a mostrar.
 */
function renderizarPropiedades(propiedades) {
    const listado = document.getElementById('admin-propiedades-list');
    if (!listado) return;

    const queryInput = document.getElementById('admin-query');
    const query = queryInput ? queryInput.value.toLowerCase() : '';

    const propiedadesFiltradas = propiedadesOriginales.filter(prop => {
        const matchQuery = query === '' ||
            (prop.titulo && prop.titulo.toLowerCase().includes(query)) ||
            (prop.ubicacion && prop.ubicacion.toLowerCase().includes(query)) ||
            (prop.descripcion && prop.descripcion.toLowerCase().includes(query));
        const matchFiltro = filtroActivo === 'todos' || (prop.operacion && prop.operacion.toLowerCase() === filtroActivo);
        return matchQuery && matchFiltro;
    });

    listado.innerHTML = '';
    if (propiedadesFiltradas.length === 0) {
        listado.innerHTML = '<p>No se encontraron propiedades.</p>';
        return;
    }

    propiedadesFiltradas.forEach(prop => {
        const cardHTML = `
            <div class="tarjeta-propiedad" data-id="${prop.id}">
                <div class="slider-container">
                    ${prop.imagenes.map((img, i) => `
                        <div class="slider-image-item" style="display:${i === 0 ? 'block' : 'none'};">
                            <img src="${img}" alt="Imagen de propiedad" class="imagen-propiedad">
                        </div>
                    `).join('')}
                    ${prop.imagenes.length > 1 ? `
                        <a class="prev">&#10094;</a>
                        <a class="next">&#10095;</a>
                    ` : ''}
                </div>
                <div class="info-propiedad">
                    <h3 class="titulo-propiedad">${prop.titulo}</h3>
                    <p><strong>Ubicación:</strong> ${prop.ubicacion}</p>
                    <p><strong>Operación:</strong> ${prop.operacion}</p>
                    <p><strong>Precio:</strong> ${getCurrencySymbol(prop.moneda)}${new Intl.NumberFormat().format(prop.precio)}</p>
                    <p><strong>Estado:</strong> <span class="estado-propiedad estado-${prop.estado}">${prop.estado}</span></p>
                    <div class="botones-tarjeta">
                        <button class="btn-editar" data-id="${prop.id}">Editar</button>
                        <button class="btn-eliminar" data-id="${prop.id}">Eliminar</button>
                        <button class="btn-estado" data-id="${prop.id}" data-estado="${prop.estado}">
                            ${prop.estado === 'publicado' ? 'Desactivar' : 'Publicar'}
                        </button>
                    </div>
                </div>
            </div>
        `;
        listado.innerHTML += cardHTML;
    });

    // Delegación de eventos para los carruseles de las tarjetas
    const allCards = listado.querySelectorAll('.tarjeta-propiedad');
    allCards.forEach(card => {
        let slideIndex = 1;
        const slides = card.querySelectorAll('.slider-image-item');
        const prevButton = card.querySelector('.prev');
        const nextButton = card.querySelector('.next');
        
        const showSlides = (n) => {
            if (n > slides.length) { slideIndex = 1; }
            if (n < 1) { slideIndex = slides.length; }
            slides.forEach(slide => slide.style.display = 'none');
            if (slides.length > 0) {
                slides[slideIndex - 1].style.display = 'block';
            }
        };

        if (prevButton) {
            prevButton.addEventListener('click', () => {
                showSlides(slideIndex += -1);
            });
        }
        if (nextButton) {
            nextButton.addEventListener('click', () => {
                showSlides(slideIndex += 1);
            });
        }
        
        showSlides(slideIndex);
    });
}

function renderImagePreviews(imageUrls) {
    const previewContainer = document.getElementById('imagen-preview');
    if (!previewContainer) return;

    previewContainer.innerHTML = ''; // Limpia el contenido anterior

    if (imageUrls && imageUrls.length > 0) {
        // Agrega las imágenes con la clase 'grilla-propiedades-img'
        imageUrls.forEach(url => {
            const imgElement = document.createElement('img');
            imgElement.src = url;
            // AÑADE ESTA CLASE para que se adapte al estilo de la grilla
            imgElement.className = 'mySlides';
            previewContainer.appendChild(imgElement);
        });

        // Agrega los botones de navegación solo si hay más de una imagen
        if (imageUrls.length > 1) {
            const prevBtn = document.createElement('a');
            prevBtn.className = 'prev';
            prevBtn.innerHTML = '&#10094;';
            prevBtn.onclick = () => plusSlides(-1);
            previewContainer.appendChild(prevBtn);

            const nextBtn = document.createElement('a');
            nextBtn.className = 'next';
            nextBtn.innerHTML = '&#10095;';
            nextBtn.onclick = () => plusSlides(1);
            previewContainer.appendChild(nextBtn);
        }

        // Muestra la primera imagen
        slideIndex = 1;
        showSlides(slideIndex);

    } else {
        // En caso de que no haya imágenes, se puede poner un placeholder
        const imgElement = document.createElement('img');
        imgElement.src = "images/default.jpg";
        imgElement.alt = "No hay imágenes";
        imgElement.className = "mySlides grilla-propiedades-img";
        previewContainer.appendChild(imgElement);
        slideIndex = 1;
        showSlides(slideIndex);
    }
}
async function editarPropiedad(id) {
    const formContainer = document.getElementById('admin-form-container');
    const listContainer = document.getElementById('admin-propiedades-list');
    const form = document.getElementById('admin-form');
    
    if (!form || !formContainer || !listContainer) {
        alert("Error: No se encontraron elementos del formulario. Revisa el HTML.");
        return;
    }

    // Muestra los contenedores del formulario antes de cargar los datos
    formContainer.style.display = 'block';
    listContainer.style.display = 'none';

    try {
        const propiedad = await propiedadesService.obtenerPropiedadPorId(id);
        if (!propiedad) {
            alert('Propiedad no encontrada en la base de datos.');
            return;
        }
        
        // Rellena el formulario con los datos de la propiedad
        form.dataset.idPropiedad = propiedad.id;
        form.titulo.value = propiedad.titulo || '';
        form.descripcion.value = propiedad.descripcion || '';
        form.operacion.value = propiedad.operacion || '';
        // CORRECCIÓN: Ahora el tipo se normaliza a minúsculas
        form.tipo.value = (propiedad.tipo || '').toLowerCase();
        form.precio.value = propiedad.precio || '';
        form.moneda.value = propiedad.moneda || '';
        form.direccion.value = propiedad.direccion || '';
        form.barrio.value = propiedad.barrio || '';
        form.ciudad.value = propiedad.ciudad || '';
        form.whatsapp.value = propiedad.whatsapp || '';

        // El campo 'form-email' existe en el HTML, pero el campo para el usuario no.
        if (form['form-email']) {
            form['form-email'].value = (propiedad.agente && propiedad.agente.email) ? propiedad.agente.email : '';
        }

        form.estado.value = propiedad.estado || '';
        
        // Maneja las imágenes
        const originalImagesInput = document.getElementById('original-images-data');
        if (originalImagesInput) {
            originalImagesInput.value = JSON.stringify(propiedad.imagenes || []);
        }

        // Llamada a la NUEVA FUNCIÓN para mostrar las imágenes
        renderImagePreviews(propiedad.imagenes);

        // Cambia el texto del botón y muestra el de cancelar
        document.querySelector('#admin-form button[type="submit"]').textContent = 'Actualizar Propiedad';
        // CORRECCIÓN: Usar el ID correcto del botón
        const btnCancelar = document.getElementById('btn-cancelar');
        if (btnCancelar) {
            btnCancelar.style.display = 'block';
        }

    } catch (error) {
        console.error("Error al editar la propiedad:", error);
        alert('❌ No se pudo cargar la propiedad para editar. Revisa la consola.');
    }
}


// === Funciones del Carrusel (NUEVO) ===
function plusSlides(n) {
    showSlides(slideIndex += n);
}

function showSlides(n) {
    let i;
    const slides = document.querySelectorAll("#admin-form .mySlides");
    if (slides.length === 0) return; // No hace nada si no hay imágenes
    
    if (n > slides.length) { slideIndex = 1; }
    if (n < 1) { slideIndex = slides.length; }
    
    for (i = 0; i < slides.length; i++) {
        slides[i].style.display = "none";
    }
    slides[slideIndex - 1].style.display = "block";
}

// --- Funciones del Formulario (Combinadas) ---

// Función auxiliar para convertir archivo a base64
function archivoABase64(archivo) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
    reader.readAsDataURL(archivo);
  });
}

// Función que maneja el guardado y actualización de propiedades
async function guardarPropiedad(event) {
    event.preventDefault();

    const form = event.target;
    const boton = form.querySelector('button[type="submit"]');
    boton.disabled = true;

    const token = localStorage.getItem('authToken');
    if (!token) {
        alert('❌ Debes iniciar sesión para guardar propiedades.');
        boton.disabled = false;
        return;
    }

    const propiedadId = form.dataset.idPropiedad;

    // Recopila datos del formulario
    const propiedadData = {
        titulo: form.titulo.value.trim(),
        descripcion: form.descripcion.value.trim(),
        operacion: form.operacion.value,
        tipo: form.tipo.value,
        precio: parseFloat(form.precio.value),
        moneda: form.moneda.value,
        direccion: form.direccion.value.trim(),
        barrio: form.barrio.value.trim(),
        ciudad: form.ciudad.value.trim(),
        whatsapp: form.whatsapp.value.trim(),
        estado: form.estado.value
    };

    // Manejo de imágenes (Base64)
    const imagenInput = form.querySelector('input[type="file"]');
    const archivos = imagenInput.files;
    let nuevasImagenesBase64 = [];

    // Si hay nuevas imágenes, convertirlas a Base64
    if (archivos.length > 0) {
        try {
            const promesasBase64 = Array.from(archivos).map(archivo => archivoABase64(archivo));
            nuevasImagenesBase64 = await Promise.all(promesasBase64);
        } catch (error) {
            alert('Error al procesar las imágenes.');
            boton.disabled = false;
            return;
        }
    }

    // Combina las imágenes nuevas con las originales (si estamos editando)
    const originalImagesInput = document.getElementById('original-images-data');
    const imagenesOriginales = originalImagesInput && originalImagesInput.value ? JSON.parse(originalImagesInput.value) : [];

    propiedadData.imagenes = imagenesOriginales.concat(nuevasImagenesBase64);

    try {
        if (propiedadId) {
            // Actualizar propiedad existente
            await propiedadesService.actualizarPropiedad(propiedadId, propiedadData);
            alert('Propiedad actualizada con éxito. ✅');
        } else {
            // Crear nueva propiedad
            await propiedadesService.crearPropiedad(propiedadData);
            alert('Propiedad creada con éxito. ✅');
        }

        // Limpia el formulario y recarga la lista
        form.reset();
        delete form.dataset.idPropiedad;
        document.getElementById('imagen-preview').innerHTML = '';
        await cargarPropiedadesAdmin();
        cancelarEdicion();
    } catch (error) {
        console.error("Error al guardar propiedad:", error);
        alert("❌ No se pudo guardar la propiedad. Revisa los detalles en la consola.");
    } finally {
        boton.disabled = false;
    }
}

async function confirmarEliminarPropiedad(id) {
    if (confirm('¿Estás seguro de que quieres eliminar esta propiedad?')) {
        try {
            await propiedadesService.eliminarPropiedad(id);
            alert('Propiedad eliminada con éxito.');
            await cargarPropiedadesAdmin(); // Recarga la lista
        } catch (error) {
            alert('Error al eliminar la propiedad: ' + error.message);
        }
    }
}

async function cambiarEstadoPropiedad(id, estadoActual) {
    const nuevoEstado = estadoActual === 'publicado' ? 'borrador' : 'publicado';
    if (confirm(`¿Estás seguro de que quieres cambiar el estado a ${nuevoEstado}?`)) {
        try {
            await propiedadesService.actualizarPropiedad(id, { estado: nuevoEstado });
            alert('Estado de la propiedad actualizado.');
            await cargarPropiedadesAdmin(); // Recarga la lista
        } catch (error) {
            alert('Error al cambiar el estado: ' + error.message);
        }
    }
}

function cancelarEdicion() {
    const form = document.getElementById('admin-form');
    if (form) {
        form.reset();
        delete form.dataset.idPropiedad;
        document.getElementById('imagen-preview').innerHTML = ''; // Limpia las previsualizaciones
        document.querySelector('#admin-form button[type="submit"]').textContent = 'Guardar Propiedad';
    }
    const formContainer = document.getElementById('admin-form-container');
    if (formContainer) formContainer.style.display = 'none';
    const listContainer = document.getElementById('admin-propiedades-list');
    if (listContainer) listContainer.style.display = 'flex';
}

function getCurrencySymbol(moneda) {
    switch (moneda) {
        case 'USD':
            return '$';
        case 'PYG':
            return '₲';
        default:
            return '';
    }
}

/**
 * Muestra u oculta la sección de administración de propiedades.
 */
function toggleAdminProperties() {
    const adminSection = document.getElementById('admin-section');
    const resultadosSection = document.getElementById('resultados');
    const formContainer = document.getElementById('admin-form-container');
    const listContainer = document.getElementById('admin-propiedades-list');
    const btnMisPropiedades = document.getElementById('btn-show-admin-list');

    // Revisa el estado de la sección de admin
    if (adminSection && adminSection.style.display === 'none') {
        // La sección de admin está oculta, entonces la mostramos
        cargarPropiedadesAdmin();
        if (resultadosSection) resultadosSection.style.display = 'none';
        if (adminSection) adminSection.style.display = 'block';
        if (formContainer) formContainer.style.display = 'none'; // Asegura que el formulario esté oculto
        if (listContainer) listContainer.style.display = 'flex'; // Asegura que la lista esté visible
        if (btnMisPropiedades) btnMisPropiedades.textContent = 'Ocultar Mis Propiedades';
    } else {
        // La sección de admin está visible, entonces la ocultamos
        if (adminSection) adminSection.style.display = 'none';
        if (resultadosSection) {
            resultadosSection.style.display = 'none'; // CORRECCIÓN: Se oculta al regresar al inicio
            resultadosSection.innerHTML = ''; // Limpia el contenido
        }
        if (btnMisPropiedades) btnMisPropiedades.textContent = 'Ver Mis Propiedades';
    }
}

// --- Inicialización y Event Listeners ---

document.addEventListener('DOMContentLoaded', () => {

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    const showRegisterBtn = document.getElementById('show-register');
    if (showRegisterBtn) {
        showRegisterBtn.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('login-form').style.display = 'none';
            document.getElementById('register-form').style.display = 'block';
        });
    }
    const showLoginBtn = document.getElementById('show-login');
    if (showLoginBtn) {
        showLoginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('login-form').style.display = 'block';
            document.getElementById('register-form').style.display = 'none';
        });
    }

    const btnMisPropiedades = document.getElementById('btn-show-admin-list');
    if (btnMisPropiedades) {
        btnMisPropiedades.addEventListener('click', toggleAdminProperties);
    }

    const btnCrearPropiedad = document.getElementById('btn-show-form');
    if (btnCrearPropiedad) {
        btnCrearPropiedad.addEventListener('click', () => {
            // Oculta la grilla de propiedades principal
            const resultadosSection = document.getElementById('resultados');
            if (resultadosSection) resultadosSection.style.display = 'none';

            // Se asegura de que la sección de admin esté visible
            const adminSection = document.getElementById('admin-section');
            if (adminSection) adminSection.style.display = 'block';

            // Muestra el formulario y oculta la lista de propiedades del admin
            const formContainer = document.getElementById('admin-form-container');
            const listContainer = document.getElementById('admin-propiedades-list');

            if (formContainer) formContainer.style.display = 'block';
            if (listContainer) listContainer.style.display = 'none';

            // Resetea y ajusta el formulario para el modo de creación
            const adminForm = document.getElementById('admin-form');
            if (adminForm) {
                adminForm.reset();
                delete adminForm.dataset.editingId;
                document.getElementById('form-title').textContent = 'Cargar Nueva Propiedad';
                document.getElementById('btn-guardar-propiedad').textContent = 'Guardar Propiedad';
            }
        });
    }
    const adminForm = document.getElementById('admin-form');
    if (adminForm) {
        adminForm.addEventListener('submit', guardarPropiedad);
    }
    const adminCancelBtn = document.getElementById('btn-cancelar');
    if (adminCancelBtn) {
        adminCancelBtn.addEventListener('click', cancelarEdicion);
    }

    // Escucha el campo de búsqueda para filtrar propiedades en tiempo real
    const queryInput = document.getElementById('admin-query');
    if (queryInput) {
        queryInput.addEventListener('input', renderizarPropiedades);
    }

    // Asigna el evento a los botones de filtro de operación (admin specific filters)
    document.querySelectorAll('.admin-filter-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            document.querySelectorAll('.admin-filter-btn').forEach(btn => btn.classList.remove('activo'));
            e.target.classList.add('activo');
            filtroActivo = e.target.dataset.value;
            renderizarPropiedades();
        });
    });

    // Escuchador para los botones de editar y eliminar
    const propiedadesListAdmin = document.getElementById('admin-propiedades-list');
    if (propiedadesListAdmin) {
        propiedadesListAdmin.addEventListener('click', (e) => {
            const btnEditar = e.target.closest('.btn-editar');
            const btnEliminar = e.target.closest('.btn-eliminar');
            const btnEstado = e.target.closest('.btn-estado');

            if (btnEditar) {
                const id = btnEditar.dataset.id;
                editarPropiedad(id);
            }
            if (btnEliminar) {
                const id = btnEliminar.dataset.id;
                confirmarEliminarPropiedad(id);
            }
            if (btnEstado) {
                const id = btnEstado.dataset.id;
                const estado = btnEstado.dataset.estado;
                cambiarEstadoPropiedad(id, estado);
            }
        });
    }

    // Carga inicial al cargar la página: verifica el estado de autenticación
    checkAuthStatus();
});

// Función para cambiar la imagen mostrada
function plusSlides(n) {
    showSlides(slideIndex += n);
}

// Función principal que muestra las imágenes
function showSlides(n) {
    let i;
    const slides = document.querySelectorAll('#imagen-preview .mySlides');
    if (n > slides.length) {
        slideIndex = 1;
    }
    if (n < 1) {
        slideIndex = slides.length;
    }
    for (i = 0; i < slides.length; i++) {
        slides[i].style.display = 'none';
    }
    if (slides.length > 0) {
        slides[slideIndex - 1].style.display = 'block';
    }
}

// Muestra la primera imagen al cargar la página
window.addEventListener('load', () => {
    // Si el contenedor de imágenes existe, inicializamos el carrusel
    const imagePreviewContainer = document.getElementById('imagen-preview');
    if (imagePreviewContainer) {
        showSlides(slideIndex);
        // Agregamos listeners a las flechas
        const prevButton = imagePreviewContainer.querySelector('.prev');
        const nextButton = imagePreviewContainer.querySelector('.next');
        if (prevButton) {
            prevButton.addEventListener('click', () => plusSlides(-1));
        }
        if (nextButton) {
            nextButton.addEventListener('click', () => plusSlides(1));
        }
    }
});

// Hacemos globales las funciones necesarias para que el HTML pueda usarlas
window.editarPropiedad = editarPropiedad;
window.confirmarEliminarPropiedad = confirmarEliminarPropiedad;
window.cambiarEstadoPropiedad = cambiarEstadoPropiedad;
window.cancelarEdicion = cancelarEdicion;
window.toggleAdminProperties = toggleAdminProperties;
window.plusSlides = plusSlides;