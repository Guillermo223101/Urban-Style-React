import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { obtenerProductos, 
    crearProducto, 
    actualizarProducto, 
    eliminarProducto 
} from '../services/servicioProductos.js';
import { useAutenticacion } from '../context/ContextoAutenticacion.jsx';

import './Admin.css'


const PRODUCTO_VACIO = {
    nombre: '',
    precio: '',
    categoria: 'poleras',
    imagen: '',
    destacado: false,
    tallas: '',
    descripcion: ''
};

export default function Admin(){
    const [seccion, setSeccion] = useState('inventario');
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [formularioProducto, setFormularioProducto] = useState(PRODUCTO_VACIO);
    const [guardando, setGuardando] = useState(false);
    const [errorCreacion, setErrorCreacion] = useState('');
    const [mensajeCreacion, setMensajeCreacion] = useState('');
    const [productoEnEdicion, setProductoEnEdicion] = useState(null);
    const [eliminandoId, setEliminandoId] = useState(null);
    const [errorEliminacion, setErrorEliminacion] = useState('');

    const { sesion, cerrarSesion } = useAutenticacion();

    useEffect(() => {
        const controlador = new AbortController();

        async function cargarInventario() {
            try {
                const productosObtenidos = await obtenerProductos(
                    controlador.signal
                );

                if (!controlador.signal.aborted) {
                    setProductos(productosObtenidos);
                }

            } catch (errorPeticion) {
                if (!controlador.signal.aborted) {
                    setError('No se pudo cargar el inventario');
                }
            } finally {
                if (!controlador.signal.aborted) {
                    setCargando(false);
                }
            }
        }

        cargarInventario();

        return () => controlador.abort();

    }, []);

    function manejarCambioProducto(event) {

        const { name, value, type, checked } = event.target;

        setFormularioProducto((anterior) => ({
            ...anterior,
            [name]: type === 'checkbox' ? checked : value
        }));
    }

    async function manejarCrearProducto(event) {

        event.preventDefault();

        setErrorCreacion('');
        setMensajeCreacion('');

        const precio = Number(formularioProducto.precio);

        if (
            !formularioProducto.nombre.trim() ||
            !formularioProducto.imagen.trim() ||
            !Number.isInteger(precio) ||
            precio <= 0
        ) {
            setErrorCreacion('Revisa el nombre, imagen y precio');
            return;
        }

        const tallas = formularioProducto.tallas
            .split(',')
            .map((talla) => talla.trim())
            .filter(Boolean);

        const nuevoProducto = {
            nombre: formularioProducto.nombre.trim(),
            precio,
            categoria: formularioProducto.categoria,
            imagen: formularioProducto.imagen.trim(),
            destacado: formularioProducto.destacado,
            tallas,
            descripcion: formularioProducto.descripcion.trim()
        };

        setGuardando(true);

        try {
            if (productoEnEdicion) {

                const productoActualizado = await actualizarProducto(
                    productoEnEdicion,
                    nuevoProducto,
                    sesion?.token
                );

                setProductos((anteriores) =>
                    anteriores.map((producto) =>
                        producto.id === productoEnEdicion
                            ? productoActualizado
                            : producto
                    )
                );

                setMensajeCreacion('Producto actualizado correctamente');

            } else {
                const productoGuardado = await crearProducto(
                    nuevoProducto,
                    sesion?.token
                );

                setProductos((anteriores) => [
                    productoGuardado,
                    ...anteriores
                ]);

                setMensajeCreacion('Producto creado correctamente');
            }

            setProductoEnEdicion(null);
            setFormularioProducto(PRODUCTO_VACIO);
            setSeccion('inventario');
        } catch (error) {
            manejarErrorAutenticacion(error, setErrorCreacion);
        } finally {
            setGuardando(false);
        }
    }

    function iniciarEdicion(producto) {

        setProductoEnEdicion(producto.id);

        setFormularioProducto({
            nombre: producto.nombre ?? '',
            precio: String(producto.precio),
            categoria: producto.categoria ?? 'poleras',
            imagen: producto.archivoImagen ?? '',
            destacado: Boolean(producto.destacado),
            tallas: (producto.tallas ?? []).join(', '),
            descripcion: producto.descripcion ?? ''
        });

        setErrorCreacion('');
        setMensajeCreacion('');
        setSeccion('agregar');
    }

    function iniciarCreacion() {

        setProductoEnEdicion(null);
        setFormularioProducto(PRODUCTO_VACIO);

        setErrorCreacion('');
        setMensajeCreacion('');
        setSeccion('agregar');
    }

    async function manejarEliminarProducto(producto) {

        const confirmado = window.confirm(
            `¿Estas seguro de eliminar "${producto.nombre}"?\n\nEsta accion no se puede deshacer.`
        );

        if (!confirmado) {
            return;
        }

        setErrorEliminacion('');
        setMensajeCreacion('');
        setEliminandoId(producto.id);

        try {

            await eliminarProducto(
                producto.id,
                sesion?.token
            );

            setProductos((anteriores) =>
                anteriores.filter(
                    (item) => item.id !== producto.id
                )
            );

            setMensajeCreacion(
                `Producto "${producto.nombre}" eliminado correctamente`
            );

        } catch (error) {
            manejarErrorAutenticacion(error, setErrorEliminacion);
        } finally {
            setEliminandoId(null);
        }
    }

    function manejarErrorAutenticacion(error, mostrarError) {

        if (error.codigoHttp === 401) {

            cerrarSesion();
            return;
        }

        mostrarError(
            error.message || 'Ocurrio un error inesperado'
        );
    }

    return(
        <div className="container-fluid">
            <div className="row g-0 admin-layout">
                <aside className="col-12 col-md-3 col-lg-2 admin-sidebar p-3">
                    <h1 className="fw-bold text-center mt-4">
                        URBANSTYLE
                    </h1>
                    <p className="text-warning text-center  mb-4">Panel de Administracion</p>
                    <hr />
                    <div className="d-flex flex-column gap-2">
                        <button
                            type="button"
                            className={`btn text-start botones ${
                                seccion === 'inventario'
                                    ? 'btn-warning'
                                    : 'btn-dark'
                            }`}
                            onClick={() => setSeccion('inventario')}
                        >
                            <i className="bi bi-box-seam me-2"></i>
                            Inventario
                        </button>
                        <button
                            type="button"
                            className={`btn text-start botones ${
                                seccion === 'agregar'
                                    ? 'btn-warning'
                                    : 'btn-dark'
                            }`}
                            onClick={iniciarCreacion}
                        >
                            <i className="bi bi-plus-circle me-2"></i>
                            Agregar producto
                        </button>
                        <button
                            type="button"
                            className={`btn text-start botones ${
                                seccion === 'blog'
                                    ? 'btn-warning'
                                    : 'btn-dark'
                            }`}
                            onClick={() => setSeccion('blog')}
                        >
                            <i className="bi bi-journal-text me-2"></i>
                            Nuevo blog
                        </button>
                    </div>
                    <hr className="mt-4"/>
                    <Link to='/' className="btn btn-outline-light w-100 botones">
                        <i className="bi bi-arrow-left me-2"></i>
                        Volver a la tienda
                    </Link>
                </aside>
            
                <div className="col-12 col-md-9 col-lg-10 admin-content p-4">
                    {mensajeCreacion && (
                        <div className="alert alert-success" role="status">
                            {mensajeCreacion}
                        </div>
                    )}
                    {seccion === 'inventario' && (
                        <>
                            <h1 className="fw-bold mb-4">
                                Gestion de inventario
                            </h1>
                            <div className="card shadow-sm border-0">
                                <div className="card-body">                                 
                                    <h5>
                                        Productos registrados: {
                                            cargando ? 'Cargando...' : productos.length
                                        }
                                    </h5>

                                    {cargando && (
                                        <p className="text-muted">
                                            Cargando inventario...
                                        </p>
                                    )}

                                    {error && (
                                        <div className="alert alert-danger" role="alert">
                                            {error}
                                        </div>
                                    )}

                                    {errorEliminacion && (
                                        <div className="alert alert-danger" role="alert">
                                            {errorEliminacion}
                                        </div>
                                    )}

                                    <div className="table-responsive">
                                        <table className="table table-hover align-middle">
                                            <thead className="table-dark">
                                                <tr>
                                                    <th>ID</th>
                                                    <th>Imagen</th>
                                                    <th>Producto</th>
                                                    <th>Categoria</th>
                                                    <th>Precio</th>
                                                    <th>Acciones</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {productos.map((producto) =>(
                                                    <tr key={producto.id}>
                                                        <td>{producto.id}</td>
                                                        <td>
                                                            <img src={producto.imagen} alt={producto.nombre} width="50" />
                                                        </td>
                                                        <td>{producto.nombre}</td>
                                                        <td>{producto.categoria}</td>
                                                        <td>${producto.precio.toLocaleString('es-CL')}</td>
                                                        <td>
                                                            <div className="d-flex gap-2">
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-sm btn-outline-primary"
                                                                    onClick={() => iniciarEdicion(producto)}
                                                                    disabled={eliminandoId !== null}
                                                                    aria-label={`Editar ${producto.nombre}`}
                                                                >
                                                                    <i className="bi bi-pencil-square me-1"></i>
                                                                    Editar
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-sm btn-outline-danger"
                                                                    onClick={() => manejarEliminarProducto(producto)}
                                                                    disabled={eliminandoId !== null}
                                                                    aria-label={`Eliminar ${producto.nombre}`}
                                                                >
                                                                    <i className="bi bi-trash me-1"></i>

                                                                    {eliminandoId === producto.id
                                                                        ? 'Eliminando...'
                                                                        : 'Eliminar'}
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {seccion === 'agregar' && (
                        <>
                            <h1 className="fw-bold mb-4">
                                {productoEnEdicion
                                    ? 'Editar producto'
                                    : 'Agregar producto'}
                            </h1>

                            <div className="card shadow-sm border-0">
                                <div className="card-body p-4">

                                    <form onSubmit={manejarCrearProducto}>
                                        <div className="row g-3">

                                            <div className="col-md-8">
                                                <label className="form-label">Nombre</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="nombre"
                                                    value={formularioProducto.nombre}
                                                    onChange={manejarCambioProducto}
                                                    required
                                                />
                                            </div>

                                            <div className="col-md-4">
                                                <label className="form-label">Precio ($)</label>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    name="precio"
                                                    min="1"
                                                    step="1"
                                                    value={formularioProducto.precio}
                                                    onChange={manejarCambioProducto}
                                                    required
                                                />
                                            </div>

                                            <div className="col-md-6">
                                                <label className="form-label">Categoría</label>
                                                <select
                                                    className="form-select"
                                                    name="categoria"
                                                    value={formularioProducto.categoria}
                                                    onChange={manejarCambioProducto}
                                                >
                                                    <option value="poleras">Poleras</option>
                                                    <option value="poleron">Polerones</option>
                                                    <option value="pantalon">Pantalones</option>
                                                    <option value="zapatillas">Zapatillas</option>
                                                    <option value="accesorio">Accesorios</option>
                                                </select>
                                            </div>

                                            <div className="col-md-6">
                                                <label className="form-label">
                                                    Archivo de imagen
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="imagen"
                                                    placeholder="polera1.webp"
                                                    value={formularioProducto.imagen}
                                                    onChange={manejarCambioProducto}
                                                    required
                                                />
                                            </div>

                                            <div className="col-12">
                                                <label className="form-label">
                                                    Tallas disponibles
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="tallas"
                                                    placeholder="XS, S, M, L, XL"
                                                    value={formularioProducto.tallas}
                                                    onChange={manejarCambioProducto}
                                                />
                                                <div className="form-text">
                                                    Separa las tallas con comas.
                                                </div>
                                            </div>

                                            <div className="col-12">
                                                <label className="form-label">
                                                    Descripción
                                                </label>
                                                <textarea
                                                    className="form-control"
                                                    name="descripcion"
                                                    rows="3"
                                                    value={formularioProducto.descripcion}
                                                    onChange={manejarCambioProducto}
                                                />
                                            </div>

                                            <div className="col-12">
                                                <div className="form-check">
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input"
                                                        id="productoDestacado"
                                                        name="destacado"
                                                        checked={formularioProducto.destacado}
                                                        onChange={manejarCambioProducto}
                                                    />
                                                    <label
                                                        className="form-check-label"
                                                        htmlFor="productoDestacado"
                                                    >
                                                        Mostrar como destacado
                                                    </label>
                                                </div>
                                            </div>

                                            {errorCreacion && (
                                                <div className="col-12">
                                                    <div className="alert alert-danger">
                                                        {errorCreacion}
                                                    </div>
                                                </div>
                                            )}

                                            <div className="col-12">
                                                <button
                                                    type="submit"
                                                    className="btn btn-warning fw-bold"
                                                    disabled={guardando}
                                                >
                                                    {guardando
                                                        ? 'Guardando...'
                                                        : productoEnEdicion
                                                            ? 'Actualizar producto'
                                                            : 'Guardar producto'}
                                                </button>
                                            </div>

                                        </div>
                                    </form>
                                </div>
                            </div>
                        </>
                    )}

                    {seccion === 'blog' &&(
                        <>
                            <h1>Nuevo blog</h1>
                            <p>Aquí construiremos el formulario de noticias.</p>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

