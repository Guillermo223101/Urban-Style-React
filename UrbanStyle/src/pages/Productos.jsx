import { useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';

import Catalogo from '../components/Catalogo/Catalogo.jsx'
import { obtenerProductos } from '../services/servicioProductos.js';


export default function Productos({ onAgregar }){
    
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [buscarParametro] = useSearchParams();

    useEffect(() => {
        const controlador = new AbortController();

        async function cargarProductos() {
            try {
                const productosObtenidos = await obtenerProductos(
                    controlador.signal
                );

                setProductos(productosObtenidos);

            } catch (errorPeticion) {
                if (errorPeticion.name !== 'AbortError') {
                    setError('No se pudo conectar con el backend');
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

    const categoria = buscarParametro.get('categoria') ?? 'todas';

    const categoriaSeleccionada = categoria === 'todas' ? [] : categoria.split(',');

    const filtrados = productos.filter((producto) =>
        categoriaSeleccionada.length === 0 || 
        categoriaSeleccionada.includes(producto.categoria)
    );

    return(
        <section className='container pt-5'>
            <div className='section-heading'>
                <p className='section-label'>EXPLORAR</p>
                <h2>Productos</h2>
            </div>
            {cargando && <p>Cargando productos...</p>}
            {error && (
                <div className='alert alert-danger'>
                    {error}
                </div>
            )}
            {!cargando && !error && (
                <>
                    <p>Productos disponibles: {filtrados.length}</p>
                    <Catalogo onAgregar={onAgregar} lista={filtrados}/>
                </>
            )}
        </section>
    )
}