import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { syncAppointmentReminders } from './reminders';

export async function cancelPatientAppointment(appointment) {
  await updateDoc(doc(db, 'appointments', appointment.id), { status: 'cancelled', reminderId: null });
  try {
    await syncAppointmentReminders(appointment.userId, { ...appointment, status: 'cancelled' });
  } catch (error) {
    const reminderError = new Error('The appointment was cancelled, but its reminder could not be removed.');
    reminderError.code = 'appointment-cancelled-reminder-failed';
    throw reminderError;
  }
}

export async function getAppointmentDoctor(appointment) {
  const doctorSnapshot = await getDoc(doc(db, 'doctors', appointment.doctorId));
  if (!doctorSnapshot.exists()) throw new Error('This doctor is no longer available.');
  return { id: doctorSnapshot.id, ...doctorSnapshot.data() };
}

export async function getPatientAppointment(patientId, appointmentId) {
  const appointmentSnapshot = await getDoc(doc(db, 'appointments', appointmentId));
  if (!appointmentSnapshot.exists() || appointmentSnapshot.data().userId !== patientId) {
    throw new Error('This appointment is no longer available.');
  }
  return { id: appointmentSnapshot.id, ...appointmentSnapshot.data() };
}
