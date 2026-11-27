import { adaptarProducto } from '../data/productos.js';

const URL_PRODUCTOS = 'http://localhost:8080/api/productos';

export async function obtenerProductos(signal) {
    const respuesta = await fetch(URL_PRODUCTOS, {
        signal
    });

    if (!respuesta.ok) {
        throw new Error(
            `Error al obtener productos: HTTP ${respuesta.status}`
        );
    }

    const productos = await respuesta.json();
    if (!Array.isArray(productos)) {
        throw new Error('El servidor no devolvio una lista valida');
    }

    return productos.map(adaptarProducto);
}


export async function obtenerProductoPorId(id, signal) {
    const respuesta = await fetch(
        `http://localhost:8080/api/v1/productos/${encodeURIComponent(id)}`,
        { signal }
    );

    if (respuesta.status === 404) {
        return null;
    }

    if (!respuesta.ok) {
        throw new Error(
            `Error al consultar producto: HTTP ${respuesta.status}`
        );
    }

    const producto = await respuesta.json();
    return adaptarProducto(producto);
}


export async function crearProducto(datosProducto, token) {

    if (!token) {
        throw new Error('Debes iniciar sesion como administrador');
    }
    let respuesta;

    try {
        respuesta = await fetch(
            'http://localhost:8080/api/v1/productos',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(datosProducto)
            }
        );
    } catch {
        throw new Error('No se pudo conectar con el servidor');
    }
    if (respuesta.status === 401) {
        const error = new Error('Tu sesion ha expirado o no es valida');

        error.codigoHttp = 401;
        throw error;
    }
    if (respuesta.status === 403) {
        throw new Error('No tienes permisos para crear productos');
    }
    if (!respuesta.ok) {
        throw new Error(
            `No se pudo crear el producto: HTTP ${respuesta.status}`
        );
    }

    const productoGuardado = await respuesta.json();

    return adaptarProducto(productoGuardado);
}


export async function actualizarProducto(id, datosProducto, token) {

    if (!token) {throw new Error('Debes iniciar sesion como administrador');}
    let respuesta;

    try {
        respuesta = await fetch(
            `http://localhost:8080/api/v1/productos/${encodeURIComponent(id)}`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(datosProducto)
            }
        );

    } catch {
        throw new Error('No se pudo conectar con el servidor');
    }
    if (respuesta.status === 401) {
        const error = new Error('Tu sesion ha expirado o no es valida');
        
        error.codigoHttp = 401;
        throw error;
    }
    if (respuesta.status === 403) {
        throw new Error('No tienes permisos para editar productos');
    }
    if (respuesta.status === 404) {
        throw new Error('El producto ya no existe');
    }
    if (!respuesta.ok) {
        throw new Error(
            `No se pudo actualizar el producto: HTTP ${respuesta.status}`
        );
    }

    const productoActualizado = await respuesta.json();
    return adaptarProducto(productoActualizado);
}


export async function eliminarProducto(id, token) {
    if (!token) {
        throw new Error('Debes iniciar sesion como administrador');
    }

    let respuesta;

    try {
        respuesta = await fetch(
            `http://localhost:8080/api/v1/productos/${encodeURIComponent(id)}`,
            {
                method: 'DELETE',
                headers: {'Authorization': `Bearer ${token}`}
            }
        );
    } catch {
        throw new Error('No se pudo conectar con el servidor');
    }
    if (respuesta.status === 401) {
        const error = new Error('Tu sesion ha expirado o no es valida');
        
        error.codigoHttp = 401;
        throw error;
    }
    if (respuesta.status === 403) {
        throw new Error('No tienes permisos para eliminar productos');
    }
    if (respuesta.status === 404) {
        throw new Error('El producto ya no existe');
    }
    if (!respuesta.ok) {
        throw new Error(
            `No se pudo eliminar el producto: HTTP ${respuesta.status}`
        );
    }
}
