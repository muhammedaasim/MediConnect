import { collection, doc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

const SLOTS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];

// availableDays: 0 = Sunday ... 6 = Saturday
const DOCTORS = [
  { id: 'd1', name: 'Dr. Nimal Perera', specialization: 'General Practitioner', hospital: 'Nawaloka Hospital', location: 'Colombo', fee: 1500, availableDays: [1, 2, 3, 4, 5] },
  { id: 'd2', name: 'Dr. Anusha Fernando', specialization: 'Cardiologist', hospital: 'Asiri Central', location: 'Colombo', fee: 3500, availableDays: [1, 3, 5] },
  { id: 'd3', name: 'Dr. Kumar Selvaraj', specialization: 'Paediatrician', hospital: 'Teaching Hospital', location: 'Kandy', fee: 2500, availableDays: [2, 4, 6] },
  { id: 'd4', name: 'Dr. Ishara Jayasuriya', specialization: 'Dermatologist', hospital: 'Lanka Hospitals', location: 'Colombo', fee: 3000, availableDays: [1, 2, 4] },
  { id: 'd5', name: 'Dr. Thiru Vadivel', specialization: 'General Practitioner', hospital: 'Batticaloa Medical Centre', location: 'Batticaloa', fee: 1200, availableDays: [0, 1, 2, 3, 4, 5, 6] },
  { id: 'd6', name: 'Dr. Priya Rajan', specialization: 'Gynaecologist', hospital: 'Hemas Hospital', location: 'Galle', fee: 3200, availableDays: [2, 3, 5] },
  { id: 'd7', name: 'Dr. Saman Wickrama', specialization: 'Orthopaedic Surgeon', hospital: 'Kandy Private Hospital', location: 'Kandy', fee: 4000, availableDays: [1, 4] },
  { id: 'd8', name: 'Dr. Meena Kumari', specialization: 'ENT Specialist', hospital: 'Durdans Hospital', location: 'Colombo', fee: 2800, availableDays: [3, 5, 6] },
].map((d) => ({ ...d, slots: SLOTS, modes: ['In-person', 'Online'] }));

// Run once from a temporary button, then remove the button
export async function seedDoctors() {
  for (const d of DOCTORS) {
    await setDoc(doc(collection(db, 'doctors'), d.id), d);
  }
}
