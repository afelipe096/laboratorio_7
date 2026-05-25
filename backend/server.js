const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { registrarUsuario, obtenerUsuarioPorEmail } = require('./db');

const app = express();
const PORT = 3000;
const SECRET_KEY = 'tu_clave_secreta_muy_segura_2024'; // Cambiar en producción

// Middleware
app.use(cors());
app.use(express.json());

// Ruta para registro
app.post('/api/registro', async (req, res) => {
    try {
        const { nombre, email, password } = req.body;

        // Validaciones
        if (!nombre || !email || !password) {
            return res.status(400).json({ mensaje: 'Faltan datos requeridos' });
        }

        if (password.length < 6) {
            return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres' });
        }

        // Verificar si el email ya existe
        obtenerUsuarioPorEmail(email, async (err, usuario) => {
            if (err) {
                return res.status(500).json({ mensaje: 'Error en la base de datos' });
            }

            if (usuario) {
                return res.status(400).json({ mensaje: 'El email ya está registrado' });
            }

            // Encriptar contraseña
            const passwordHash = await bcrypt.hash(password, 10);

            // Registrar usuario
            registrarUsuario(nombre, email, passwordHash, (err, resultado) => {
                if (err) {
                    if (err.message.includes('UNIQUE constraint failed')) {
                        return res.status(400).json({ mensaje: 'El email ya está registrado' });
                    }
                    return res.status(500).json({ mensaje: 'Error al registrar usuario' });
                }

                res.status(201).json({
                    mensaje: 'Usuario registrado exitosamente',
                    usuario: resultado
                });
            });
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ mensaje: 'Error en el servidor' });
    }
});

// Ruta para login
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validaciones
        if (!email || !password) {
            return res.status(400).json({ mensaje: 'Faltan datos requeridos' });
        }

        // Buscar usuario por email
        obtenerUsuarioPorEmail(email, async (err, usuario) => {
            if (err) {
                return res.status(500).json({ mensaje: 'Error en la base de datos' });
            }

            if (!usuario) {
                return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' });
            }

            // Verificar contraseña
            const passwordValida = await bcrypt.compare(password, usuario.password);

            if (!passwordValida) {
                return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' });
            }

            // Crear token JWT
            const token = jwt.sign(
                { id: usuario.id, email: usuario.email },
                SECRET_KEY,
                { expiresIn: '7d' }
            );

            res.json({
                mensaje: 'Login exitoso',
                token: token,
                usuario: {
                    id: usuario.id,
                    nombre: usuario.nombre,
                    email: usuario.email
                }
            });
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ mensaje: 'Error en el servidor' });
    }
});

// Ruta para verificar token (opcional)
app.get('/api/verificar', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ mensaje: 'Token no proporcionado' });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        res.json({ mensaje: 'Token válido', usuario: decoded });
    } catch (error) {
        res.status(401).json({ mensaje: 'Token inválido' });
    }
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log('Presiona Ctrl+C para detener el servidor');
});
