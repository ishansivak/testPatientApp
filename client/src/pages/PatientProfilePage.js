
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AppointmentList from '../components/AppointmentList';
import AppointmentForm from '../components/AppointmentForm';
import PatientForm from '../components/PatientForm';

const API_URL = 'http://localhost:5000';

const PatientProfilePage = () => {
    const [patient, setPatient] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editing, setEditing] = useState(false);
    const [photoIdFile, setPhotoIdFile] = useState(null);
    const { id } = useParams();
    const navigate = useNavigate();

    const fetchPatientData = useCallback(async () => {
        try {
            setLoading(true);
            // Fetch patient details
            const patientRes = await axios.get(`${API_URL}/api/patients/${id}`);
            setPatient(patientRes.data);

            // Fetch patient appointments
            const appointmentsRes = await axios.get(`${API_URL}/api/patients/${id}/appointments`);
            setAppointments(appointmentsRes.data);

            setError('');
        } catch (err) {
            setError(err.response?.data?.error || `Failed to fetch patient data.`);
            console.error('Fetch error:', err);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchPatientData();
    }, [fetchPatientData]);

    const handlePatientSaved = () => {
        setEditing(false);
        fetchPatientData();
    };

    const handlePhotoIdUpload = async (e) => {
        e.preventDefault();
        if (!photoIdFile) {
            setError('Please select a file to upload.');
            return;
        }

        const formData = new FormData();
        formData.append('photo_id', photoIdFile);

        try {
            await axios.post(`${API_URL}/api/patients/${id}/photo_id`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            fetchPatientData();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to upload photo ID.');
        }
    };

    if (loading) {
        return <p>Loading patient profile...</p>;
    }

    if (error) {
        return <p style={{ color: 'red' }}>{error}</p>;
    }

    if (!patient) {
        return <p>Patient not found.</p>;
    }

    return (
        <div>
            <button onClick={() => navigate('/')} className="btn-secondary">Back to Home</button>
            
            {editing ? (
                <div>
                    <PatientForm patient={patient} onPatientSaved={handlePatientSaved} />
                    <button onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
                </div>
            ) : (
                <div>
                    <button onClick={() => setEditing(true)} className="btn-primary">Edit Patient Information</button>
                    <div className="patient-profile">
                        <h2>{patient.name}</h2>
                        {patient.photo_url && 
                            <img src={`${API_URL}${patient.photo_url}`} alt={patient.name} className="patient-photo" />
                        }
                        <p><strong>Address:</strong> {patient.address || 'N/A'}</p>
                        <p><strong>Phone Number:</strong> {patient.phone_number}</p>
                        <p><strong>Allergies:</strong> {patient.allergies || 'N/A'}</p>
                        <p><strong>Blood Transfusion:</strong> {patient.blood_transfusion || 'N/A'}</p>
                        <p><strong>Diabetes Mellitus:</strong> {patient.diabetes_mellitus || 'N/A'}</p>
                        <p><strong>Asthma:</strong> {patient.asthma || 'N/A'}</p>
                        <p><strong>Ongoing Drugs:</strong> {patient.ongoing_drugs || 'N/A'}</p>
                        <p><strong>Serious Illness:</strong> {patient.serious_illness || 'N/A'}</p>
                        <p><strong>Surgeries:</strong> {patient.surgeries || 'N/A'}</p>
                        <p><strong>Other:</strong> {patient.other || 'N/A'}</p>

                        <h3>Photo ID</h3>
                        {patient.photo_id_url ? (
                            <img src={`${API_URL}${patient.photo_id_url}`} alt="Patient ID" className="patient-photo-id" />
                        ) : (
                            <p>No Photo ID uploaded.</p>
                        )}
                        <form onSubmit={handlePhotoIdUpload}>
                            <input type="file" onChange={(e) => setPhotoIdFile(e.target.files[0])} />
                            <button type="submit">Upload Photo ID</button>
                        </form>
                    </div>

                    <AppointmentForm patientId={id} onAppointmentAdded={fetchPatientData} />
                    <AppointmentList appointments={appointments} />
                </div>
            )}
        </div>
    );
};

export default PatientProfilePage;
