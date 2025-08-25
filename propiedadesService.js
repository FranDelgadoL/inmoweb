// propiedadesService.js

const PROPIEDADES_API_URL = 'http://127.0.0.1:8000/api/propiedades/';
const AUTH_API_URL = 'http://127.0.0.1:8000/api/';
const Maps_API_KEY = 'TU_CLAVE_AQUI';

const propiedadesService = {

    // Funciones de autenticación
    loginUsuario: async (username, password) => {
        const response = await fetch(`${AUTH_API_URL}login/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Credenciales inválidas.');
        }
        return response.json();
    },

    registrarUsuario: async (username, email, password) => {
        const response = await fetch(`${AUTH_API_URL}register/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password }),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.detail || errorData.error || 'Error desconocido en el registro.';
            throw new Error(errorMessage);
        }
        return response.json();
    },

    logoutUsuario: async (token) => {
        const headers = { 'Authorization': `Token ${token}` };
        const response = await fetch(`${AUTH_API_URL}logout/`, {
            method: 'POST',
            headers,
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.detail || 'Error al cerrar sesión.';
            throw new Error(errorMessage);
        }
        return response.json();
    },

    // Gestión de propiedades
    obtenerTodasLasPropiedades: async () => {
        const response = await fetch(PROPIEDADES_API_URL);
        return response.json();
    },

   obtenerPropiedadPorId: async (id) => {
    // Validamos que el ID exista antes de hacer la llamada a la API
    if (!id) {
        throw new Error('ID de propiedad no proporcionado.');
    }
    const response = await fetch(`${PROPIEDADES_API_URL}${id}/`);
    if (!response.ok) {
        throw new Error('Propiedad no encontrada.');
    }
    return response.json();
},
    obtenerMisPropiedades: async () => {
        const token = localStorage.getItem('authToken');
        if (!token) {
            throw new Error('No hay token de autenticación. Inicia sesión para ver tus propiedades.');
        }
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`
        };
        // CÓDIGO CORREGIDO AQUÍ: usamos 'propiedades' (plural)
        const response = await fetch(`${PROPIEDADES_API_URL}mis_propiedades/`, { headers });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.detail || 'Error al obtener las propiedades del agente.';
            throw new Error(errorMessage);
        }
        return response.json();
    },

    crearPropiedad: async (propiedadData) => {
        const token = localStorage.getItem('authToken');
        const headers = {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json'
        };
        const response = await fetch(PROPIEDADES_API_URL, {
            method: 'POST',
            headers,
            body: JSON.stringify(propiedadData)
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.detail || 'Error al crear la propiedad.';
            throw new Error(errorMessage);
        }
        return response.json();
    },

    actualizarPropiedad: async (id, propiedadData) => {
        const token = localStorage.getItem('authToken');
        const headers = {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json'
        };
        const response = await fetch(`${PROPIEDADES_API_URL}${id}/`, {
            method: 'PUT',
            headers,
            body: JSON.stringify(propiedadData)
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.detail || 'Error al actualizar la propiedad.';
            throw new Error(errorMessage);
        }
        return response.json();
    },

    eliminarPropiedad: async (id) => {
        const token = localStorage.getItem('authToken');
        const headers = { 'Authorization': `Token ${token}` };
        const response = await fetch(`${PROPIEDADES_API_URL}${id}/`, {
            method: 'DELETE', headers
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.detail || 'Error al eliminar la propiedad.';
            throw new Error(errorMessage);
        }
    },

    // Funciones de búsqueda y filtrado
    buscarPropiedades: async (filtros) => {
        const url = new URL(PROPIEDADES_API_URL);
        Object.keys(filtros).forEach(key => {
            if (filtros[key]) {
                url.searchParams.append(key, filtros[key]);
            }
        });
        const response = await fetch(url);
        return response.json();
    },
};

window.propiedadesService = propiedadesService;