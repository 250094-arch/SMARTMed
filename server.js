const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const doctors = [
  { id: 1, full_name: 'Dr. Aziz Karimov', specialty: 'Terapevt', room_number: '101-xona' },
  { id: 2, full_name: 'Dr. Madina Rasulova', specialty: 'Kardiolog', room_number: '204-xona' },
  { id: 3, full_name: 'Dr. Jasur Alimov', specialty: 'Nevropatolog', room_number: '305-xona' }
];

const appointments = [];

app.get('/api/doctors', (req, res) => {
  res.json(doctors);
});

app.get('/api/appointments', (req, res) => {
  res.json(appointments);
});

app.post('/api/appointments', (req, res) => {
  const { patient_name, patient_phone, doctor_id, service_id, appointment_time } = req.body;

  if (!patient_name || !patient_phone || !doctor_id || !appointment_time) {
    return res.status(400).json({ message: "Barcha majburiy maydonlarni to'ldiring" });
  }

  const newAppointment = {
    id: appointments.length + 1,
    patient_name: String(patient_name).trim(),
    patient_phone: String(patient_phone).trim(),
    doctor_id: Number(doctor_id),
    service_id: service_id || null,
    appointment_time: String(appointment_time).trim()
  };

  appointments.push(newAppointment);
  res.status(201).json(newAppointment);
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log   ('Server ishga tushdi: http://localhost:${PORT}');
});
