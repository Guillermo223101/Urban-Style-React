import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerProductos } from '../services/servicioProductos.js';

export default function Vendedor() {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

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

    return (
        <section className="container py-5">
            <h1 className="fw-bold">Panel Vendedor</h1>
            <p className="text-muted">
                Consulta de productos UrbanStyle
            </p>

            {cargando && <p>Cargando productos...</p>}

            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {!cargando && !error && (
                <div className="card shadow-sm">
                    <div className="card-body">
                        <h2 className="h5 mb-3">
                            Productos registrados: {productos.length}
                        </h2>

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
                    </div>
                </div>
            )}
        </section>
    );
}
