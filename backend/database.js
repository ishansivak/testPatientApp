
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');
const saltRounds = 10;

const dbPath = path.resolve(__dirname, 'clinic.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

const setupDatabase = () => {
    db.serialize(() => {
        // Create patients table
        db.run(`CREATE TABLE IF NOT EXISTS patients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            address TEXT,
            phone_number TEXT UNIQUE NOT NULL,
            photo TEXT,
            photo_id TEXT,
            allergies TEXT,
            blood_transfusion TEXT,
            diabetes_mellitus TEXT,
            asthma TEXT,
            ongoing_drugs TEXT,
            serious_illness TEXT,
            surgeries TEXT,
            other TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) console.error("Error creating patients table", err);
            else console.log("Patients table created or already exists.");
        });

        // Create appointments table
        db.run(`CREATE TABLE IF NOT EXISTS appointments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id INTEGER NOT NULL,
            description TEXT NOT NULL,
            prescription TEXT,
            appointment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (patient_id) REFERENCES patients (id)
        )`, (err) => {
            if (err) console.error("Error creating appointments table", err);
            else console.log("Appointments table created or already exists.");
        });

        // Create appointment_uploads table
        db.run(`CREATE TABLE IF NOT EXISTS appointment_uploads (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            appointment_id INTEGER NOT NULL,
            label TEXT NOT NULL,
            file_path TEXT NOT NULL,
            uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (appointment_id) REFERENCES appointments (id)
        )`, (err) => {
            if (err) console.error("Error creating appointment_uploads table", err);
            else console.log("Appointment uploads table created or already exists.");
        });

        // Create users table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )`, (err) => {
            if (err) {
                console.error("Error creating users table", err);
            } else {
                console.log("Users table created or already exists.");
                // Pre-seed user
                const password = 'test123';
                bcrypt.hash(password, saltRounds, (err, hash) => {
                    if (err) {
                        console.error('Error hashing password:', err);
                        return;
                    }
                    const sql = `INSERT OR IGNORE INTO users (username, password) VALUES (?, ?)`;
                    db.run(sql, ['bandumama', hash], function(err) {
                        if (err) {
                            console.error('Error seeding user:', err);
                        } else {
                            if (this.changes > 0) {
                                console.log('Default user created.');
                            } else {
                                console.log('Default user already exists.');
                            }
                        }
                        // Close the database connection here
                        if (require.main === module) {
                            db.close((err) => {
                                if (err) {
                                    console.error(err.message);
                                } else {
                                    console.log('Closed the database connection.');
                                }
                            });
                        }
                    });
                });
            }
        });
    });
};

// Run setup
if (require.main === module) {
    setupDatabase();
}

module.exports = db;
