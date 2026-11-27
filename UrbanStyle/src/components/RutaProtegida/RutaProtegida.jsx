import { Navigate } from 'react-router-dom';
import { useAutenticacion } from '../../context/ContextoAutenticacion.jsx';

export default function RutaProtegida({
    children, rolPermitido
}) {
    const { sesion } = useAutenticacion();

    if (!sesion) {
        return <Navigate to="/login" replace />;
    }

    if (sesion.rol !== rolPermitido) {
        return (
            <section className="container py-5">
                <div className="alert alert-danger" role="alert">
                    <h2 className="h4">Acceso denegado</h2>

                    <p className="mb-0">
                        No tienes permisos para acceder
                        a esta seccion.
                    </p>
                </div>
            </section>
        );
    }

    return children;
}
