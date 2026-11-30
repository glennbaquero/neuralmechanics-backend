import { Router } from 'express';
import { badRequest } from '../lib/errors.js';
import { validateRiskInput } from '../lib/validation.js';
import { assessRisk } from '../services/riskModel.js';

const router = Router();

router.post('/', (req, res) => {
  const { value, errors } = validateRiskInput(req.body);
  if (errors.length) throw badRequest(errors);

  res.json({ ...assessRisk(value), input: value });
});

export default router;
