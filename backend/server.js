const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const db = require('./database');
const bcrypt = require('bcrypt');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const patientPhotoStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'backend/uploads/patient_photos/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const appointmentPhotoStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'backend/uploads/appointment_photos/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const uploadPatientPhoto = multer({ storage: patientPhotoStorage });
const uploadAppointmentPhoto = multer({ storage: appointmentPhotoStorage });

// --- Auth Endpoints ---
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
    }

    const sql = `SELECT * FROM users WHERE username = ?`;
    db.get(sql, [username], (err, user) => {
        if (err) {
            console.error("Error fetching user:", err.message);
            return res.status(500).json({ error: 'Failed to login.' });
        }
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        bcrypt.compare(password, user.password, (err, result) => {
            if (err) {
                console.error("Error comparing passwords:", err.message);
                return res.status(500).json({ error: 'Failed to login.' });
            }
            if (result) {
                // In a real app, you would generate a JWT here
                res.json({ message: 'Login successful.' });
            } else {
                res.status(401).json({ error: 'Invalid credentials.' });
            }
        });
    });
});

// --- API Endpoints ---

// Create a new patient
app.post('/api/patients', uploadPatientPhoto.single('photo'), (req, res) => {
    const { name, address, phone_number, allergies, blood_transfusion, diabetes_mellitus, asthma, ongoing_drugs, serious_illness, surgeries, other } = req.body;
    const photo = req.file ? req.file.filename : null;

    if (!name || !phone_number) {
        return res.status(400).json({ error: 'Name and phone number are required.' });
    }

    const sql = `INSERT INTO patients (name, address, phone_number, photo, allergies, blood_transfusion, diabetes_mellitus, asthma, ongoing_drugs, serious_illness, surgeries, other) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    db.run(sql, [name, address, phone_number, photo, allergies, blood_transfusion, diabetes_mellitus, asthma, ongoing_drugs, serious_illness, surgeries, other], function(err) {
        if (err) {
            console.error("Error inserting patient:", err.message);
            return res.status(500).json({ error: 'Failed to create patient. The phone number may already exist.' });
        }
        res.status(201).json({ id: this.lastID, name, address, phone_number, photo });
    });
});

// Update a patient's information
app.put('/api/patients/:id', (req, res) => {
    const { id } = req.params;
    const { name, address, phone_number, allergies, blood_transfusion, diabetes_mellitus, asthma, ongoing_drugs, serious_illness, surgeries, other } = req.body;

    const sql = `UPDATE patients SET 
                    name = ?, 
                    address = ?, 
                    phone_number = ?, 
                    allergies = ?, 
                    blood_transfusion = ?, 
                    diabetes_mellitus = ?, 
                    asthma = ?, 
                    ongoing_drugs = ?, 
                    serious_illness = ?, 
                    surgeries = ?, 
                    other = ? 
                WHERE id = ?`;
    
    db.run(sql, [name, address, phone_number, allergies, blood_transfusion, diabetes_mellitus, asthma, ongoing_drugs, serious_illness, surgeries, other, id], function(err) {
        if (err) {
            console.error("Error updating patient:", err.message);
            return res.status(500).json({ error: 'Failed to update patient.' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Patient not found.' });
        }
        res.json({ message: 'Patient updated successfully.' });
    });
});

// Upload a patient's photo
app.post('/api/patients/:id/photo', uploadPatientPhoto.single('photo'), (req, res) => {
    const { id } = req.params;
    const photo = req.file ? req.file.filename : null;

    if (!photo) {
        return res.status(400).json({ error: 'No photo uploaded.' });
    }

    const sql = `UPDATE patients SET photo = ? WHERE id = ?`;
    db.run(sql, [photo, id], function(err) {
        if (err) {
            console.error("Error updating patient photo:", err.message);
            return res.status(500).json({ error: 'Failed to update patient photo.' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Patient not found.' });
        }
        res.json({ message: 'Patient photo updated successfully.', photo });
    });
});

// Upload a patient's photo ID
app.post('/api/patients/:id/photo_id', uploadPatientPhoto.single('photo_id'), (req, res) => {
    const { id } = req.params;
    const photo_id = req.file ? req.file.filename : null;

    if (!photo_id) {
        return res.status(400).json({ error: 'No photo ID uploaded.' });
    }

    const sql = `UPDATE patients SET photo_id = ? WHERE id = ?`;
    db.run(sql, [photo_id, id], function(err) {
        if (err) {
            console.error("Error updating patient photo ID:", err.message);
            return res.status(500).json({ error: 'Failed to update patient photo ID.' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Patient not found.' });
        }
        res.json({ message: 'Patient photo ID updated successfully.', photo_id });
    });
});

// Search for patients
app.get('/api/patients', (req, res) => {
    const { search } = req.query;
    let sql = `SELECT * FROM patients`;
    const params = [];

    if (search) {
        sql += ` WHERE name LIKE ? OR phone_number LIKE ?`;
        params.push(`%${search}%`, `%${search}%`);
    }
    sql += ` ORDER BY created_at DESC`;

    db.all(sql, params, (err, rows) => {
        if (err) {
            console.error("Error searching patients:", err.message);
            return res.status(500).json({ error: 'Failed to retrieve patients.' });
        }
        rows.forEach(row => {
            if (row.photo) {
                row.photo_url = `/uploads/patient_photos/${row.photo}`;
            }
            if (row.photo_id) {
                row.photo_id_url = `/uploads/patient_photos/${row.photo_id}`;
            }
        });
        res.json(rows);
    });
});

// Get a specific patient by ID
app.get('/api/patients/:id', (req, res) => {
    const { id } = req.params;
    const sql = `SELECT * FROM patients WHERE id = ?`;

    db.get(sql, [id], (err, row) => {
        if (err) {
            console.error("Error fetching patient:", err.message);
            return res.status(500).json({ error: 'Failed to retrieve patient.' });
        }
        if (row) {
             if (row.photo) {
                row.photo_url = `/uploads/patient_photos/${row.photo}`;
            }
            if (row.photo_id) {
                row.photo_id_url = `/uploads/patient_photos/${row.photo_id}`;
            }
            res.json(row);
        } else {
            res.status(404).json({ error: 'Patient not found.' });
        }
    });
});


// Get all appointments for a specific patient
app.get('/api/patients/:id/appointments', (req, res) => {
    const { id } = req.params;
    // First, get all appointments
    const appointmentsSql = `
        SELECT * FROM appointments 
        WHERE patient_id = ? 
        ORDER BY appointment_date DESC
    `;

    db.all(appointmentsSql, [id], (err, appointments) => {
        if (err) {
            console.error("Error fetching appointments:", err.message);
            return res.status(500).json({ error: 'Failed to retrieve appointments.' });
        }

        // If there are no appointments, return an empty array
        if (appointments.length === 0) {
            return res.json([]);
        }

        // For each appointment, get its uploads
        const uploadsSql = `SELECT * FROM appointment_uploads WHERE appointment_id = ?`;
        let completedCount = 0;

        appointments.forEach(appointment => {
            db.all(uploadsSql, [appointment.id], (err, uploads) => {
                if (err) {
                    console.error("Error fetching uploads:", err.message);
                    // In a real app, you might handle this more gracefully
                    return res.status(500).json({ error: 'Failed to retrieve appointment uploads.' });
                }
                appointment.uploads = uploads.map(u => ({
                    ...u,
                    file_url: `/uploads/appointment_photos/${u.file_path}`
                }));
                completedCount++;

                // When all appointments have been processed, send the response
                if (completedCount === appointments.length) {
                    res.json(appointments);
                }
            });
        });
    });
});

// Create a new appointment for a patient
app.post('/api/patients/:id/appointments', (req, res) => {
    const { id } = req.params;
    const { description, prescription } = req.body;

    if (!description) {
        return res.status(400).json({ error: 'Description is required.' });
    }

    const sql = `INSERT INTO appointments (patient_id, description, prescription) VALUES (?, ?, ?)`;
    db.run(sql, [id, description, prescription], function(err) {
        if (err) {
            console.error("Error creating appointment:", err.message);
            return res.status(500).json({ error: 'Failed to create appointment.' });
        }
        res.status(201).json({ id: this.lastID, patient_id: id, description, prescription });
    });
});

// Upload photos for an appointment
app.post('/api/appointments/:id/uploads', uploadAppointmentPhoto.array('photos', 10), (req, res) => {
    const { id } = req.params;
    const { label } = req.body;
    const files = req.files;

    if (!files || files.length === 0) {
        return res.status(400).json({ error: 'No photos uploaded.' });
    }
    if (!label) {
        return res.status(400).json({ error: 'A label for the photos is required.' });
    }

    const sql = `INSERT INTO appointment_uploads (appointment_id, label, file_path) VALUES (?, ?, ?)`;
    const stmt = db.prepare(sql);
    let completed = 0;

    db.serialize(() => {
        files.forEach(file => {
            stmt.run(file.appointment_id = id, label, file.filename, (err) => {
                if (err) {
                    console.error("Error inserting upload:", err.message);
                }
                completed++;
                if (completed === files.length) {
                     res.status(201).json({ message: `${files.length} files uploaded successfully for appointment ${id}.` });
                }
            });
        });
        stmt.finalize();
    });
});


app.get('/', (req, res) => {
    res.send('API is running...');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
