const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Crear o conectar a la base de datos
const dbPath = path.join(__dirname, 'usuarios.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error al conectar a la BD:', err);
    } else {
        console.log('Conectado a la base de datos SQLite');
        inicializarBD();
    }
});

function inicializarBD() {
    // Crear tabla de usuarios si no existe
    db.run(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('Error al crear tabla:', err);
        } else {
            console.log('Tabla de usuarios verificada/creada');
        }
    });
}

// Funciones para manejar la BD
function registrarUsuario(nombre, email, passwordHash, callback) {
    const query = 'INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)';
    db.run(query, [nombre, email, passwordHash], function(err) {
        if (err) {
            callback(err, null);
        } else {
            callback(null, { id: this.lastID, nombre, email });
        }
    });
}

function obtenerUsuarioPorEmail(email, callback) {
    const query = 'SELECT * FROM usuarios WHERE email = ?';
    db.get(query, [email], (err, row) => {
        if (err) {
            callback(err, null);
        } else {
            callback(null, row);
        }
    });
}

function cerrarBD() {
    db.close((err) => {
        if (err) {
            console.error('Error al cerrar la BD:', err);
        } else {
            console.log('Conexión a BD cerrada');
        }
    });
}

module.exports = {
    db,
    registrarUsuario,
    obtenerUsuarioPorEmail,
    cerrarBD
};
