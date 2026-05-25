document.getElementById('registroForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const contraseña = document.getElementById('contraseña').value;
    const confirmarContraseña = document.getElementById('confirmarContraseña').value;
    const mensajeDiv = document.getElementById('mensaje');

    // Limpiar mensajes anteriores
    mensajeDiv.textContent = '';
    mensajeDiv.className = 'mensaje';

    // Validaciones básicas
    if (!nombre || !email || !contraseña || !confirmarContraseña) {
        mostrarMensaje('error', 'Por favor completa todos los campos');
        return;
    }

    if (nombre.length < 3) {
        mostrarMensaje('error', 'El nombre debe tener al menos 3 caracteres');
        return;
    }

    if (!validarEmail(email)) {
        mostrarMensaje('error', 'Por favor ingresa un email válido');
        return;
    }

    if (contraseña.length < 6) {
        mostrarMensaje('error', 'La contraseña debe tener al menos 6 caracteres');
        return;
    }

    if (contraseña !== confirmarContraseña) {
        mostrarMensaje('error', 'Las contraseñas no coinciden');
        return;
    }

    // Verificar si el email ya existe
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    if (usuarios.some(u => u.email === email)) {
        mostrarMensaje('error', 'Este email ya está registrado');
        return;
    }

    // Guardar el nuevo usuario en localStorage
    const nuevoUsuario = { nombre, email, contraseña };
    usuarios.push(nuevoUsuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));

    console.log('Nuevo usuario guardado:', nuevoUsuario);
    console.log('Todos los usuarios guardados:', usuarios);

    mostrarMensaje('exito', '¡Registro exitoso! Redirigiendo al login...');
    document.getElementById('registroForm').reset();

    // Redirigir después de 2 segundos
    setTimeout(() => {
        window.location.href = '../login/index.html';
    }, 2000);
});

function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function mostrarMensaje(tipo, texto) {
    const mensajeDiv = document.getElementById('mensaje');
    mensajeDiv.textContent = texto;
    mensajeDiv.className = `mensaje ${tipo}`;
}
