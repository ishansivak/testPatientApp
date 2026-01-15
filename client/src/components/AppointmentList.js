
import React from 'react';

const API_URL = 'http://localhost:5000';

const AppointmentList = ({ appointments }) => {
    if (!appointments || appointments.length === 0) {
        return <p>No previous appointments found.</p>;
    }

    return (
        <div className="appointments-section">
            <h3>Previous Appointments</h3>
            {appointments.map(app => (
                <div key={app.id} className="appointment">
                    <p><strong>Date:</strong> {new Date(app.appointment_date).toLocaleString()}</p>
                    <p><strong>Description:</strong> {app.description}</p>
                    {app.prescription && <p><strong>Prescription:</strong> {app.prescription}</p>}
                    
                    {app.uploads && app.uploads.length > 0 && (
                        <div className="appointment-uploads">
                            <strong>{app.uploads[0].label}:</strong>
                            <div>
                                {app.uploads.map(upload => (
                                    <a key={upload.id} href={`${API_URL}${upload.file_url}`} target="_blank" rel="noopener noreferrer">
                                        <img src={`${API_URL}${upload.file_url}`} alt={upload.label} />
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default AppointmentList;
