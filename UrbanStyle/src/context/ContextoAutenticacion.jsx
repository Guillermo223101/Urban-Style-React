import { createContext, useContext, useState } from 'react';

const ContextoAutenticacion = createContext(null);
const CLAVE_SESION = 'sesionUrbanStyle';

function recuperarSesion() {
    try {
        const guardado = sessionStorage.getItem(CLAVE_SESION);

        if (!guardado) {
            return null;
        }

        const sesion = JSON.parse(guardado);

        if (!sesion.token || !sesion.rol) {
            sessionStorage.removeItem(CLAVE_SESION);
            return null;
        }

        const contenido = sesion.token.split('.')[1]; //EXPIRACION

        const datosToken = JSON.parse(
            atob(contenido.replace(/-/g, '+').replace(/_/g, '/'))
        );

        if (!datosToken.exp ||
            datosToken.exp * 1000 <= Date.now()) {

            sessionStorage.removeItem(CLAVE_SESION);
            return null;
        }

        return {
            token: sesion.token,
            rol: sesion.rol
        };

    } catch {
        sessionStorage.removeItem(CLAVE_SESION);
        return null;
    }
}

export function ProveedorAutenticacion({ children }) {

    const [sesion, setSesion] = useState(recuperarSesion);

    function guardarSesion(datosUsuario) {

        const nuevaSesion = {
            token: datosUsuario.token,
            rol: datosUsuario.rol
        };

        sessionStorage.setItem(
            CLAVE_SESION,
            JSON.stringify(nuevaSesion)
        );

        setSesion(nuevaSesion);
    }

    function cerrarSesion() {
        sessionStorage.removeItem(CLAVE_SESION);
        setSesion(null);
    }

    return (
        <ContextoAutenticacion.Provider
            value={{
                sesion,
                guardarSesion,
                cerrarSesion
            }}
        >
            {children}
        </ContextoAutenticacion.Provider>
    );
}

// Acceder a la sesion desde otros componentes
export function useAutenticacion() {

    const contexto = useContext(ContextoAutenticacion);

    if (!contexto) {
        throw new Error(
            'El componente debe estar dentro de ProveedorAutenticacion'
        );
    }

    return contexto;
}
