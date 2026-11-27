const URL_PEDIDOS = 'http://localhost:8080/api/v1/pedidos';

export async function crearPedido(carrito, token) {

    if (!token) {
        throw new Error('Debes iniciar sesion para comprar');
    }

    if (!Array.isArray(carrito) || carrito.length === 0) {
        throw new Error('El carrito esta vacio');
    }

    const detalles = carrito.map((producto) => ({
        productoId: String(producto.productoId ?? producto.id),
        talla: producto.talla ?? null,
        cantidad: producto.cantidad
    }));

    let respuesta;

    try {
        respuesta = await fetch(URL_PEDIDOS, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ detalles })
        });

    } catch {
        throw new Error('No se pudo conectar con Spring Boot');
    }

    if (respuesta.status === 401) {
        const error = new Error('Tu sesion ha expirado o no es valida');
        error.codigoHttp = 401;
        throw error;
    }
    if (respuesta.status === 403) {
        throw new Error('Tu usuario no tiene permisos para crear pedidos');
    }
    if (respuesta.status === 400) {
        throw new Error('El pedido contiene datos invalidos');
    }
    if (respuesta.status === 404) {
        throw new Error('Uno de los productos ya no existe');
    }
    if (!respuesta.ok) {
        throw new Error(`Error al crear pedido: HTTP ${respuesta.status}`);
    }

    return await respuesta.json();
}


export async function obtenerPedidos(token, signal) {
    if (!token) {
        const error = new Error('Debes iniciar sesion');
        error.codigoHttp = 401;
        throw error;
    }

    let respuesta;

    try {
        respuesta = await fetch(
            'http://localhost:8080/api/v1/pedidos',
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                signal
            }
        );
    } catch (error) {
        if (error.name === 'AbortError') {throw error};
        throw new Error('No se pudo conectar con el servidor');
    }

    if (respuesta.status === 401) {
        const error = new Error('Tu sesion ha expirado');
        error.codigoHttp = 401;
        throw error;
    }
    if (respuesta.status === 403) {
        throw new Error('No tienes permisos para consultar pedidos');
    }
    if (!respuesta.ok) {
        throw new Error(
            `Error al consultar pedidos: HTTP ${respuesta.status}`
        );
    }

    const pedidos = await respuesta.json();

    if (!Array.isArray(pedidos)) {
        throw new Error('El servidor no devolvio una lista valida');
    }

    return pedidos;
}

