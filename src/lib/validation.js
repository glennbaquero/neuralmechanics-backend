const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const MAX_AGE_YEARS = 130;
const NAME_MAX_LENGTH = 100;

export const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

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
