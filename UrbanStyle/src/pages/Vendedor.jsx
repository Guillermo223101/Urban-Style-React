import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { obtenerProductos } from '../services/servicioProductos.js';
import { obtenerPedidos } from '../services/servicioPedidos.js';
import { useAutenticacion } from '../context/ContextoAutenticacion.jsx';

export default function Vendedor() {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [pedidos, setPedidos] = useState([]);
    const [cargandoPedidos, setCargandoPedidos] = useState(true);
    const [errorPedidos, setErrorPedidos] = useState('');

    const { sesion, cerrarSesion } = useAutenticacion();

    useEffect(() => {
        const controlador = new AbortController();

        async function cargarProductos() {
            try {
                const datos = await obtenerProductos(controlador.signal);

                if (!controlador.signal.aborted) {
                    setProductos(datos);
                }
            } catch {
                if (!controlador.signal.aborted) {
                    setError('No se pudo cargar el inventario');
                }
            } finally {
                if (!controlador.signal.aborted) {
                    setCargando(false);
                }
            }
        }

        cargarProductos();

        return () => controlador.abort();
    }, []);

    useEffect(() => {

        if (!sesion?.token) {
            setCargandoPedidos(false);
            return;
        }

        const controlador = new AbortController();

        async function cargarPedidos() {
            setCargandoPedidos(true);
            setErrorPedidos('');
            try {
                const datos = await obtenerPedidos(
                    sesion.token,
                    controlador.signal
                );

                if (!controlador.signal.aborted) {
                    setPedidos(datos);
                }
            } catch (error) {
                if (!controlador.signal.aborted) {
                    if (error.codigoHttp === 401) {
                        cerrarSesion();
                        return;
                    }
                    setErrorPedidos(error.message);
                }
            } finally {
                if (!controlador.signal.aborted) {
                    setCargandoPedidos(false);
                }
            }
        }

        cargarPedidos();

        return () => controlador.abort();

    }, [sesion?.token]);

    
    return (
        <section className="container py-5">
            <h1 className="fw-bold">Panel Vendedor</h1>
            <p className="text-muted">
                Consulta de productos y pedidos UrbanStyle
            </p>
            {/* TABLA DE PRODUCTOS */}
            <div className="card shadow-sm mb-4">
                <div className="card-body">
                    <h2 className="h5 mb-3">
                        Productos registrados: {productos.length}
                    </h2>
                    {cargando && <p>Cargando productos...</p>}
                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}
                    {!cargando && !error && (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-dark">
                                    <tr>
                                        <th>Imagen</th>
                                        <th>Producto</th>
                                        <th>Categoría</th>
                                        <th>Precio</th>
                                        <th>Detalle</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {productos.map((producto) => (
                                        <tr key={producto.id}>
                                            <td>
                                                <img
                                                    src={producto.imagen}
                                                    alt={producto.nombre}
                                                    width="50"
                                                />
                                            </td>
                                            <td>{producto.nombre}</td>
                                            <td>{producto.categoria}</td>
                                            <td>
                                                ${producto.precio.toLocaleString('es-CL')}
                                            </td>
                                            <td>
                                                <Link
                                                    to={`/productos/${producto.id}`}
                                                    className="btn btn-sm btn-outline-primary"
                                                >
                                                    Ver detalle
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
            {/* TABLA DE PEDIDOS */}
            <div className="card shadow-sm">
                <div className="card-body">
                    <h2 className="h4 fw-bold mb-3">
                        Pedidos registrados
                    </h2>
                    {cargandoPedidos && <p>Cargando pedidos...</p>}
                    {errorPedidos && (
                        <div className="alert alert-danger" role="alert">
                            {errorPedidos}
                        </div>
                    )}
                    {!cargandoPedidos && !errorPedidos && (
                        <>
                            <p>
                                Total de pedidos:
                                <strong> {pedidos.length}</strong>
                            </p>
                            {pedidos.length === 0 ? (
                                <p className="text-muted">
                                    Todavía no existen pedidos registrados.
                                </p>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle">
                                        <thead className="table-dark">
                                            <tr>
                                                <th>ID</th>
                                                <th>Fecha</th>
                                                <th>Estado</th>
                                                <th>Total</th>
                                                <th>Productos</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {pedidos.map((pedido) => (
                                                <tr key={pedido.id}>
                                                    <td>
                                                        <small>{pedido.id}</small>
                                                    </td>
                                                    <td>
                                                        {new Date(
                                                            pedido.fechaCreacion
                                                        ).toLocaleString('es-CL')}
                                                    </td>
                                                    <td>
                                                        <span className="d-inline-block bg-warning text-dark px-2 py-1 rounded small fw-semibold">
                                                            {pedido.estado}
                                                        </span>
                                                    </td>
                                                    <td className="fw-bold">
                                                        ${pedido.total.toLocaleString('es-CL')}
                                                    </td>
                                                    <td>
                                                        <details>
                                                            <summary className="text-primary">
                                                                Ver productos
                                                            </summary>

                                                            <ul className="mt-2 ps-3">
                                                                {(pedido.detalles ?? []).map(
                                                                    (detalle, indice) => (
                                                                        <li key={indice}>
                                                                            {detalle.nombreProducto}
                                                                            {' — '}
                                                                            {detalle.cantidad} unidad(es)
                                                                            {detalle.talla
                                                                                ? ` — Talla ${detalle.talla}`
                                                                                : ''}
                                                                        </li>
                                                                    )
                                                                )}
                                                            </ul>
                                                        </details>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}
