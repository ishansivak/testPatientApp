
# Patient Management System

This is a simple, full-stack web application for managing patient records at a clinic. It allows staff to create, search, and view patient profiles, as well as manage appointments associated with each patient.

## Features

- **Authentication**: 
    - A simple login page is provided to protect the patient data.
    - The default credentials are `username: bandumama` and `password: test123`.
- **Manage Patient Information**: 
    - Add new patients with their name, address, phone number, and a profile photo.
    - Edit all patient information, including a comprehensive medical history.
    - Upload a photo ID for each patient.
- **Comprehensive Medical History**: The following fields are available for each patient:
    - Allergies
    - Blood Transfusion history
    - Diabetes Mellitus status
    - Asthma status
    - Ongoing Drugs
    - Serious Illness history
    - Surgeries history
    - Other miscellaneous notes
- **Search for Patients**: Quickly find existing patients by their name or phone number.
- **View Patient Details**: See a comprehensive view of a patient's information and their complete history of appointments.
- **Manage Appointments**: 
    - Add new appointments with a description and an optional prescription.
    - Upload multiple, labeled photos to each appointment (e.g., for x-rays, test results, or visual records).
- **Chronological History**: All past appointments are displayed on the patient's profile page in reverse chronological order.
- **Organized Photo Storage**: Patient photos and appointment photos are stored in separate directories on the server.

## Technology Stack

- **Frontend**: React.js
    - `react-router-dom` for navigation between pages.
    - `axios` for making API requests to the backend.
- **Backend**: Node.js with Express.js
    - `sqlite3` for the SQL database, providing a lightweight, file-based storage solution.
    - `multer` for handling multipart/form-data, used for uploading photos.
    - `cors` to enable cross-origin requests from the frontend.
    - `bcrypt` for hashing passwords.
- **Database**: SQLite
    - A single `clinic.db` file is created in the `backend` directory to store all data.

## Project Structure

```
/testPatientApp
|-- /backend
|   |-- /uploads           # Stores all uploaded images (patient photos, appointment uploads)
|   |-- clinic.db          # The SQLite database file
|   |-- database.js        # Script to initialize the DB and tables
|   `-- server.js          # The Express.js backend server and API logic
|-- /client
|   |-- /src
|   |   |-- /components    # Reusable React components (forms, lists)
|   |   |-- /pages         # Page-level components (HomePage, PatientProfilePage)
|   |   |-- App.js         # Main app component with routing
|   |   |-- index.css      # Global styles
|   |   `-- index.js       # Entry point for the React app
|   `-- package.json
|-- package.json
`-- README.md
```

## How It Works

### Database Schema

The application uses three SQL tables to organize data:

- `patients`: Stores core information for each patient.
    - `id`: Primary Key
    - `name`: Patient's full name
    - `address`: Physical address
    - `phone_number`: Unique phone number used for identification
    - `photo`: File path to the patient's profile photo
    - `photo_id`: File path to the patient's photo ID
    - `allergies`: Text field for allergies
    - `blood_transfusion`: Text field for blood transfusion history
    - `diabetes_mellitus`: Text field for diabetes mellitus status
    - `asthma`: Text field for asthma status
    - `ongoing_drugs`: Text field for ongoing drugs
    - `serious_illness`: Text field for serious illness history
    - `surgeries`: Text field for surgeries history
    - `other`: Text field for other miscellaneous notes

- `users`: Stores user credentials for login.
    - `id`: Primary Key
    - `username`: Unique username
    - `password`: Hashed password

2.  **`appointments`**: Stores records for each patient visit.
    - `id`: Primary Key
    - `patient_id`: Foreign Key linking to the `patients` table
    - `description`: Details of the appointment
    - `prescription`: Any prescribed medication or treatment
    - `appointment_date`: Timestamp of the appointment

3.  **`appointment_uploads`**: Stores paths to photos associated with an appointment.
    - `id`: Primary Key
    - `appointment_id`: Foreign Key linking to the `appointments` table
    - `label`: A text label for a set of uploaded images (e.g., "X-Rays")
    - `file_path`: File path to an individual uploaded photo

### API Endpoints

The backend server (`server.js`) provides a RESTful API to manage the application data:

- `POST /api/login`: Authenticates a user.
- `POST /api/patients`: Creates a new patient (handles photo upload).
- `PUT /api/patients/:id`: Updates a patient's information.
- `POST /api/patients/:id/photo`: Uploads a patient's profile photo.
- `POST /api/patients/:id/photo_id`: Uploads a patient's photo ID.
- `GET /api/patients`: Searches for patients by `name` or `phone_number`.
- `GET /api/patients/:id`: Retrieves a single patient's profile.
- `GET /api/patients/:id/appointments`: Fetches all appointments for a specific patient, including their associated photo uploads.
- `POST /api/patients/:id/appointments`: Creates a new appointment for a patient.
- `POST /api/appointments/:id/uploads`: Uploads one or more photos for an appointment.

## Getting Started

To run this application on your local machine, follow these steps:

### 1. Setup the Backend

First, navigate to the project's root directory and install the backend dependencies:

```bash
npm install
```

Next, initialize the SQLite database. This command creates the `clinic.db` file and sets up the required tables.

```bash
node backend/database.js
```

Now, you can start the backend server:

```bash
node backend/server.js
```

The API will be running at `http://localhost:5000`.

### 2. Setup the Frontend

Open a new terminal window, navigate into the `client` directory, and install the frontend dependencies:

```bash
cd client
npm install
```

Once the installation is complete, start the React development server:

```bash
npm start
```

This will open the application in your web browser at `http://localhost:3000`.

You can now use the application to add and manage patients.
