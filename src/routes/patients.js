import { Router } from 'express';
import { badRequest, notFound } from '../lib/errors.js';
import { validatePatient } from '../lib/validation.js';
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

export default router;
