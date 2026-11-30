const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const MAX_AGE_YEARS = 130;
const NAME_MAX_LENGTH = 100;
const NOTES_MAX_LENGTH = 1000;

export const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

function requireString(errors, field, raw, label, maxLength) {
  if (raw === undefined || raw === null || raw === '') {
    errors.push({ field, message: `${label} is required` });
    return undefined;
  }
  if (typeof raw !== 'string') {
    errors.push({ field, message: `${label} must be a string` });
    return undefined;
  }
  const value = raw.trim();
  if (!value) {
    errors.push({ field, message: `${label} is required` });
  } else if (value.length > maxLength) {
    errors.push({ field, message: `${label} must be at most ${maxLength} characters` });
  }
  return value;
}

export function requireNumber(errors, field, raw, options) {
  const { label, min, max, integer = false, unit = '' } = options;
  if (raw === undefined || raw === null || raw === '') {
    errors.push({ field, message: `${label} is required` });
    return undefined;
  }
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    errors.push({ field, message: `${label} must be a number` });
    return undefined;
  }
  if (integer && !Number.isInteger(raw)) {
    errors.push({ field, message: `${label} must be a whole number` });
    return undefined;
  }
  if (raw < min || raw > max) {
    const suffix = unit ? ` ${unit}` : '';
    errors.push({ field, message: `${label} must be between ${min} and ${max}${suffix}` });
    return undefined;
  }
  return raw;
}

function parseDateOnly(raw) {
  if (typeof raw !== 'string' || !DATE_ONLY.test(raw)) return null;
  const date = new Date(`${raw}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10) === raw ? date : null;
}

export function calculateAge(dateOfBirth, now = new Date()) {
  const dob = new Date(`${dateOfBirth}T00:00:00.000Z`);
  let age = now.getUTCFullYear() - dob.getUTCFullYear();
  const beforeBirthday =
    now.getUTCMonth() < dob.getUTCMonth() ||
    (now.getUTCMonth() === dob.getUTCMonth() && now.getUTCDate() < dob.getUTCDate());
  if (beforeBirthday) age -= 1;
  return age;
}

function requireDateOfBirth(errors, raw, now) {
  const field = 'dateOfBirth';
  if (raw === undefined || raw === null || raw === '') {
    errors.push({ field, message: 'Date of birth is required' });
    return undefined;
  }
  const date = parseDateOnly(raw);
  if (!date) {
    errors.push({ field, message: 'Date of birth must be a valid date in YYYY-MM-DD format' });
    return undefined;
  }
  if (date.getTime() > now.getTime()) {
    errors.push({ field, message: 'Date of birth cannot be in the future' });
    return undefined;
  }
  if (calculateAge(raw, now) > MAX_AGE_YEARS) {
    errors.push({ field, message: `Age cannot exceed ${MAX_AGE_YEARS} years` });
    return undefined;
  }
  return raw;
}

export function validatePatient(body, now = new Date()) {
  if (!isPlainObject(body)) {
    return { errors: [{ field: 'body', message: 'Request body must be a JSON object' }] };
  }
  const errors = [];
  const value = {
    firstName: requireString(errors, 'firstName', body.firstName, 'First name', NAME_MAX_LENGTH),
    lastName: requireString(errors, 'lastName', body.lastName, 'Last name', NAME_MAX_LENGTH),
    dateOfBirth: requireDateOfBirth(errors, body.dateOfBirth, now),
  };
  return { value, errors };
}

function validateBloodPressure(errors, bloodPressureInput) {
  if (bloodPressureInput === undefined || bloodPressureInput === null) {
    errors.push({ field: 'bloodPressure', message: 'Blood pressure is required' });
    return undefined;
  }
  if (!isPlainObject(bloodPressureInput)) {
    errors.push({
      field: 'bloodPressure',
      message: 'Blood pressure must be an object with systolic and diastolic values',
    });
    return undefined;
  }
  const systolic = requireNumber(errors, 'bloodPressure.systolic', bloodPressureInput.systolic, {
    label: 'Systolic pressure', min: 50, max: 300, integer: true, unit: 'mmHg',
  });
  const diastolic = requireNumber(errors, 'bloodPressure.diastolic', bloodPressureInput.diastolic, {
    label: 'Diastolic pressure', min: 20, max: 200, integer: true, unit: 'mmHg',
  });
  if (systolic === undefined || diastolic === undefined) return undefined;
  if (systolic <= diastolic) {
    errors.push({
      field: 'bloodPressure',
      message: 'Systolic pressure must be greater than diastolic pressure',
    });
    return undefined;
  }
  return { systolic, diastolic };
}

function validateNotes(errors, notesInput) {
  if (notesInput === undefined || notesInput === null) return null;
  if (typeof notesInput !== 'string') {
    errors.push({ field: 'notes', message: 'Notes must be a string' });
    return null;
  }
  const notes = notesInput.trim();
  if (notes.length > NOTES_MAX_LENGTH) {
    errors.push({
      field: 'notes',
      message: `Notes must be at most ${NOTES_MAX_LENGTH} characters`,
    });
    return null;
  }
  return notes || null;
}

export function validateVitals(body) {
  if (!isPlainObject(body)) {
    return { errors: [{ field: 'body', message: 'Request body must be a JSON object' }] };
  }
  const errors = [];
  const heartRate = requireNumber(errors, 'heartRate', body.heartRate, {
    label: 'Heart rate', min: 20, max: 250, integer: true, unit: 'bpm',
  });
  const bloodPressure = validateBloodPressure(errors, body.bloodPressure);
  const temperature = requireNumber(errors, 'temperature', body.temperature, {
    label: 'Temperature', min: 30, max: 45, unit: '°C',
  });
  const notes = validateNotes(errors, body.notes);

  return { value: { heartRate, bloodPressure, temperature, notes }, errors };
}

export function validateRiskInput(body) {
  if (!isPlainObject(body)) {
    return { errors: [{ field: 'body', message: 'Request body must be a JSON object' }] };
  }
  const errors = [];
  const age = requireNumber(errors, 'age', body.age, {
    label: 'Age', min: 0, max: MAX_AGE_YEARS, unit: 'years',
  });
  const systolicBloodPressure = requireNumber(
    errors,
    'systolicBloodPressure',
    body.systolicBloodPressure,
    { label: 'Systolic blood pressure', min: 50, max: 300, unit: 'mmHg' },
  );
  return { value: { age, systolicBloodPressure }, errors };
}
