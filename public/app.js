let doctorsData = [];

document.addEventListener('DOMContentLoaded', () => {
    setDefaultDate();
    bindEvents();
    loadDoctors();
    loadAppointments();
});

function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('appointmentDate');
    dateInput.min = today;
    dateInput.value = today;
}

function bindEvents() {
    document.getElementById('heroBookBtn').addEventListener('click', () => {
        document.getElementById('patientName').focus();
    });

    document.querySelectorAll('.service-pill').forEach(btn => {
        btn.addEventListener('click', () => {
            const spec = btn.dataset.specialty;
            const doc = doctorsData.find(d => d.specialty.toLowerCase() === spec.toLowerCase());
            if (doc) {
                document.getElementById('doctorSelect').value = doc.id;
            }
            document.getElementById('patientName').focus();
        });
    });

    document.querySelectorAll('.nav-item').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.nav-item').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
        });
    });

    document.getElementById('appointmentForm').addEventListener('submit', handleFormSubmit);
}

async function loadDoctors() {
    try {
        const res = await fetch('/api/doctors');
        doctorsData = await res.json();

        const select = document.getElementById('doctorSelect');
        const row = document.getElementById('doctorsRow');

        select.innerHTML = '<option value="">Shifokorni tanlang</option>';
        row.innerHTML = '';

        doctorsData.slice(0, 3).forEach(doc => {
            const card = document.createElement('div');
            card.className = 'doctor-mini-card';
            card.innerHTML = `
                <div class="doctor-meta">
                    <strong>${doc.full_name}</strong>
                    <span>${doc.specialty} • ${doc.room_number}</span>
                </div>
                <button type="button" class="btn-select-outline" onclick="pickDoctor(${doc.id})">Tanlash</button>
            ;
            row.appendChild(card);
        });

        doctorsData.forEach(doc => {
            const opt = document.createElement('option');
            opt.value = doc.id;
            opt.textContent = ${doc.full_name} (${doc.specialty});
            select.appendChild(opt);
        });
    } catch (err) {
        console.error('Shifokorlar yuklanmadi:', err);
    }
}

async function loadAppointments() {
    try {
        const res = await fetch('/api/appointments');
        const appts = await res.json();
        const row = document.getElementById('appointmentsRow');

        if (!appts.length) {
            row.innerHTML = <div class="appt-mini-card"><div class="appt-info"><strong>Qabullar yo'q</strong><span>O'ng formadan yoziling</span></div></div>;
            return;
        }

        row.innerHTML = appts.slice(0, 2).map(a => {
            const dateStr = new Date(a.appointment_date).toLocaleDateString('uz-UZ');
            return 
                <div class="appt-mini-card">
                    <div class="appt-info">
                        <strong>${a.doctor_name} (${a.specialty})</strong>
                        <span>${dateStr} • ${a.appointment_time} • ${a.room_number}</span>
                    </div>
                    <button type="button" class="btn-cancel-outline" onclick="cancelAppt(${a.id})">Bekor qilish</button>
                </div>
            ;
        }).join('');
    } catch (err) {
        console.error('Qabullar yuklanmadi:', err);
    }
}

async function handleFormSubmit(e) {
    e.preventDefault();patient_name: document.getElementById('patientName').value.trim(),
        phone: document.getElementById('patientPhone').value.trim(),
        doctor_id: document.getElementById('doctorSelect').value,
        appointment_date: document.getElementById('appointmentDate').value,
        appointment_time: document.getElementById('appointmentTime').value
    };

    try {
        const res = await fetch('/api/appointments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (res.ok) {
            showMessage('Qabul ro\'yxatga olindi');
            document.getElementById('patientName').value = '';
            document.getElementById('patientPhone').value = '';
            loadAppointments();
        } else {
            showMessage(data.error || 'Xatolik yuz berdi');
        }
    } catch (err) {
        showMessage('Server bilan ulanishda xato');
    }
}

function pickDoctor(id) {
    document.getElementById('doctorSelect').value = id;
    document.getElementById('patientName').focus();
}

async function cancelAppt(id) {
    await fetch(/api/appointments/${id}, { method: 'DELETE' });
    loadAppointments();
}

function showMessage(text) {
    const el = document.getElementById('statusMsg');
    el.textContent = text;
    setTimeout(() => { el.textContent = ''; }, 3000);
}
