import { Router } from 'express';
import { badRequest, notFound } from '../lib/errors.js';
import { validatePatient, validateVitals } from '../lib/validation.js';
import * as store from '../services/patientStore.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(store.listPatients());
});

router.post('/', (req, res) => {
  const { value, errors } = validatePatient(req.body);
  if (errors.length) throw badRequest(errors);

  const patient = store.createPatient(value);
  res.status(201).location(`${req.baseUrl}/${patient.patientId}`).json(patient);
});

router.get('/:patientId', (req, res) => {
  const patient = store.getPatient(req.params.patientId);
  if (!patient) throw notFound(`Patient ${req.params.patientId} not found`);
  res.json(patient);
});

router.get('/:patientId/visits', (req, res) => {
  const patient = store.getPatient(req.params.patientId);
  if (!patient) throw notFound(`Patient ${req.params.patientId} not found`);
  res.json(patient.visits);
});

router.post('/:patientId/visits', (req, res) => {
  const { patientId } = req.params;
  if (!store.getPatient(patientId)) throw notFound(`Patient ${patientId} not found`);

  const { value, errors } = validateVitals(req.body);
  if (errors.length) throw badRequest(errors);

  const visit = store.addVisit(patientId, value);
  res.status(201).json(visit);
});

export default router;
