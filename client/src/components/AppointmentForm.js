
import React, { useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000';

const AppointmentForm = ({ patientId, onAppointmentAdded }) => {
    const [description, setDescription] = useState('');
    const [prescription, setPrescription] = useState('');
    const [photos, setPhotos] = useState([]);
    const [label, setLabel] = useState('');
    const [error, setError] = useState('');

    const handlePhotoChange = (e) => {
        setPhotos(e.target.files);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!description) {
            setError('Appointment description is required.');
            return;
        }

        try {
            // 1. Create the appointment
            const appointmentResponse = await axios.post(`${API_URL}/api/patients/${patientId}/appointments`, {
                description,
                prescription
            });

            const newAppointment = appointmentResponse.data;

            // 2. If there are photos, upload them
            if (photos.length > 0) {
                if (!label) {
                    setError('A label is required for uploading photos.');
                    // Note: The appointment is already created. You might want to handle this case.
                    return;
                }
                const photoFormData = new FormData();
                photoFormData.append('label', label);
                for (let i = 0; i < photos.length; i++) {
                    photoFormData.append('photos', photos[i]);
                }

                await axios.post(`${API_URL}/api/appointments/${newAppointment.id}/uploads`, photoFormData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });
            }

            // 3. Notify parent component
            onAppointmentAdded();

            // 4. Clear form
            setDescription('');
            setPrescription('');
            setPhotos([]);
            setLabel('');
            e.target.reset();

        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create appointment.');
        }
    };

    return (
        <div className="form-container" style={{ marginTop: '2rem' }}>
            <h3>Add New Appointment</h3>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <form onSubmit={handleSubmit}>
                <textarea
                    placeholder="Appointment Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                ></textarea>
                <textarea
                    placeholder="Prescription (if any)"
                    value={prescription}
                    onChange={(e) => setPrescription(e.target.value)}
                ></textarea>
                <hr />
                <h4>Upload Labeled Photos</h4>
                 <input
                    type="text"
                    placeholder="Label for photos (e.g., 'X-Rays', 'Follow-up')"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    style={{ marginBottom: '1rem' }}
                />
                <input 
                    type="file" 
                    multiple 
                    onChange={handlePhotoChange} 
                />
                <p><small>You can select multiple images.</small></p>
                <button type="submit">Add Appointment</button>
            </form>
        </div>
    );
};

export default AppointmentForm;
