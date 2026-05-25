// Verificar si el usuario ya está logueado al cargar la página
window.addEventListener('load', () => {
    verificarSesion();
});

document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const contraseña = document.getElementById('contraseña').value;
    const mensajeDiv = document.getElementById('mensaje');

    // Limpiar mensajes anteriores
    mensajeDiv.textContent = '';
    mensajeDiv.className = 'mensaje';

    if (!email || !contraseña) {
        mostrarMensaje('error', 'Por favor completa todos los campos');
        return;
    }

    // Buscar el usuario en localStorage
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    const usuario = usuarios.find(u => u.email === email && u.contraseña === contraseña);

    if (usuario) {
        // Guardar los datos del usuario logueado
        localStorage.setItem('usuarioLogueado', JSON.stringify({
            nombre: usuario.nombre,
            email: usuario.email
        }));

        mostrarMensaje('exito', '¡Login exitoso!');
        document.getElementById('loginForm').reset();

        // Mostrar la sección del usuario
        setTimeout(() => {
            verificarSesion();
        }, 500);
    } else {
        mostrarMensaje('error', 'Email o contraseña incorrectos');
    }
});

function verificarSesion() {
    const usuarioLogueado = localStorage.getItem('usuarioLogueado');
    const formularioLogin = document.getElementById('formularioLogin');
    const usuarioBox = document.getElementById('usuarioLogueado');

    if (usuarioLogueado) {
        const usuario = JSON.parse(usuarioLogueado);
        document.getElementById('nombreUsuario').textContent = usuario.nombre;
        document.getElementById('emailUsuario').textContent = usuario.email;

        formularioLogin.style.display = 'none';
        usuarioBox.style.display = 'block';
    } else {
        formularioLogin.style.display = 'block';
        usuarioBox.style.display = 'none';
    }
}

function cerrarSesion() {
    localStorage.removeItem('usuarioLogueado');
    verificarSesion();
    mostrarMensaje('exito', 'Sesión cerrada exitosamente');
    document.getElementById('loginForm').reset();
}

function mostrarMensaje(tipo, texto) {
    const mensajeDiv = document.getElementById('mensaje');
    mensajeDiv.textContent = texto;
    mensajeDiv.className = `mensaje ${tipo}`;
}
