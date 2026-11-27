const URL_API = 'http://localhost:8080/api/v1/autenticacion';

export async function iniciarSesion(correo, contrasena) {

    let respuesta;

    try {
        respuesta = await fetch(`${URL_API}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                correo: correo.trim(),
                contrasena: contrasena
            })
        });
    } catch {
        throw new Error('No se pudo conectar con el servidor');
    }

    if (respuesta.status === 401) {
        throw new Error('Correo o contraseña incorrectos, o cuenta desactivada');
    }

    if (!respuesta.ok) {
        throw new Error(`Error al iniciar sesion: HTTP ${respuesta.status}`);
    }

    const datosUsuario = await respuesta.json();

    if (!datosUsuario.token || !datosUsuario.rol) {
        throw new Error('La respuesta del servidor no es valida');
    }

    return datosUsuario;
}


export async function registrarUsuario(nombre, correo, contrasena) {
    let respuesta;
    try {
        respuesta = await fetch(`${URL_API}/registro`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre: nombre.trim(),
                correo: correo.trim(),
                contrasena
            })
        });

    } catch {
        throw new Error('No se pudo conectar con el servidor');
    }

    if (respuesta.status === 409) {
        throw new Error('El correo ya se encuentra registrado');
    }

    if (respuesta.status === 400) {
        throw new Error('Los datos del registro no son validos');
    }

    if (!respuesta.ok) {
        throw new Error(`Error al registrar usuario: HTTP ${respuesta.status}`);
    }

    return await respuesta.json();
}

