import { randomUUID } from 'node:crypto';
import { calculateAge } from '../lib/validation.js';

const patients = new Map();

const sortVisitsDesc = (visits) =>
  [...visits].reverse().sort((first, second) => second.timestamp.localeCompare(first.timestamp));

function toPatientDto(patient) {
  return {
    ...structuredClone(patient),
    age: calculateAge(patient.dateOfBirth),
    visits: sortVisitsDesc(patient.visits).map((visit) => structuredClone(visit)),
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
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
    .map(toPatientSummary);
}

export function getPatient(patientId) {
  const patient = patients.get(patientId);
  return patient ? toPatientDto(patient) : null;
}

export function addVisit(patientId, vitals) {
  const patient = patients.get(patientId);
  if (!patient) return null;
  const visit = {
    visitId: randomUUID(),
    timestamp: new Date().toISOString(),
    ...vitals,
  };
  patient.visits.push(visit);
  return structuredClone(visit);
}

export function clearPatients() {
  patients.clear();
}
