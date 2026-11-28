import { randomUUID } from 'node:crypto';
import { calculateAge } from '../lib/validation.js';

const patients = new Map();

const sortVisitsDesc = (visits) =>
  [...visits].reverse().sort((a, b) => b.timestamp.localeCompare(a.timestamp));

function toPatientDto(patient) {
  return {
    ...structuredClone(patient),
    age: calculateAge(patient.dateOfBirth),
    visits: sortVisitsDesc(patient.visits).map((v) => structuredClone(v)),
  };
}

function toPatientSummary(patient) {
  const [latest] = sortVisitsDesc(patient.visits);
  const { visits, ...rest } = patient;
  return {
    ...rest,
    age: calculateAge(patient.dateOfBirth),
    visitCount: visits.length,
    lastVisitAt: latest ? latest.timestamp : null,
  };
}

export function createPatient({ firstName, lastName, dateOfBirth }) {
  const patient = {
    patientId: randomUUID(),
    firstName,
    lastName,
    dateOfBirth,
    createdAt: new Date().toISOString(),
    visits: [],
  };
  patients.set(patient.patientId, patient);
  return toPatientDto(patient);
}

export function listPatients() {
  return [...patients.values()]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(toPatientSummary);
}

export function getPatient(patientId) {
  const patient = patients.get(patientId);
  return patient ? toPatientDto(patient) : null;
}

export function clearPatients() {
  patients.clear();
}
