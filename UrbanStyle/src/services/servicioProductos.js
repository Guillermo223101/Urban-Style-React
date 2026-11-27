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

