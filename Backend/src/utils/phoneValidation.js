/**
 * Server-side Australian & International Phone Number Validation and Normalization
 *
 * Ensures API requests obey Australian numbering standards (+61 mobile 04XX and
 * geographic landlines 02/03/07/08) while supporting valid ITU-T E.164 numbers
 * for international callers.
 */

const COUNTRY_PHONE_RULES = {
  '+1': { min: 10, max: 10, stripTrunkZero: false, pattern: /^[2-9]\d{2}[2-9]\d{6}$/ },
  '+44': { min: 9, max: 10, stripTrunkZero: true, pattern: /^[1-9]\d{8,9}$/ },
  '+64': { min: 8, max: 10, stripTrunkZero: true, pattern: /^[2-9]\d{7,9}$/ },
  '+65': { min: 8, max: 8, stripTrunkZero: false, pattern: /^[3689]\d{7}$/ },
  '+91': { min: 10, max: 10, stripTrunkZero: true, pattern: /^[6-9]\d{9}$/ },
};

function isRepeatedDigits(digits) {
  return /^(\d)\1+$/.test(digits) || /(\d)\1{6,}/.test(digits);
}

function isSequentialDigits(digits) {
  if (digits.length < 8) return false;
  const asc = '01234567890123456789';
  const desc = '98765432109876543210';
  return asc.includes(digits) || desc.includes(digits);
}

export function validateBookingPhone(rawPhone, countryDialCode = '+61') {
  const input = String(rawPhone || '').trim();
  if (!input) {
    return { valid: false, normalized: '', e164: '', error: 'Phone number is required.' };
  }

  if (/[^0-9+\-().\s]/.test(input)) {
    return { valid: false, normalized: '', e164: '', error: 'Phone number contains invalid characters.' };
  }

  let digits = input.replace(/\D/g, '');
  let dialCode = String(countryDialCode || '+61').trim();
  if (!dialCode.startsWith('+')) dialCode = `+${dialCode}`;

  const isExplicitIntl = input.startsWith('+') || (input.startsWith('00') && digits.length >= 9);
  if (input.startsWith('00') && digits.length >= 9) {
    digits = digits.slice(2);
  }

  // Detect Australian numbers (+61, 614..., 04..., 02/03/07/08...)
  const looksAustralian =
    (input.startsWith('+') && digits.startsWith('61')) ||
    (!input.startsWith('+') && dialCode === '+61');

  if (looksAustralian) {
    let national = digits;
    if (national.startsWith('61') && national.length >= 11) {
      national = national.slice(2);
    }
    if (national.startsWith('0')) {
      national = national.slice(1);
    }

    if (national.length !== 9) {
      return {
        valid: false,
        normalized: '',
        e164: '',
        error: 'Australian phone numbers must be 9 digits after +61 (e.g. +61 412 345 678 or 02 6123 4567).',
      };
    }

    if (isRepeatedDigits(national) || isSequentialDigits(national)) {
      return {
        valid: false,
        normalized: '',
        e164: '',
        error: 'Please provide a real Australian phone number.',
      };
    }

    if (/^4\d{8}$/.test(national)) {
      return {
        valid: true,
        normalized: `+61 ${national.slice(0, 3)} ${national.slice(3, 6)} ${national.slice(6)}`,
        e164: `+61${national}`,
        error: '',
      };
    }

    if (/^[2378]\d{8}$/.test(national)) {
      return {
        valid: true,
        normalized: `+61 ${national.slice(0, 1)} ${national.slice(1, 5)} ${national.slice(5)}`,
        e164: `+61${national}`,
        error: '',
      };
    }

    return {
      valid: false,
      normalized: '',
      e164: '',
      error: 'Please enter a valid Australian mobile (04XX XXX XXX) or landline (02/03/07/08 XXXX XXXX).',
    };
  }

  // International phone validation
  let dialDigits = dialCode.replace(/\D/g, '');
  let national = digits;

  if (isExplicitIntl) {
    // Match known dial codes if provided, otherwise treat full digits as E.164 (7-15 digits)
    const matchedCode = Object.keys(COUNTRY_PHONE_RULES).find((code) =>
      digits.startsWith(code.slice(1))
    );
    if (matchedCode) {
      dialCode = matchedCode;
      dialDigits = matchedCode.slice(1);
      national = digits.slice(dialDigits.length);
    } else if (digits.startsWith(dialDigits) && digits.length > dialDigits.length) {
      national = digits.slice(dialDigits.length);
    } else {
      if (digits.length < 7 || digits.length > 15 || isRepeatedDigits(digits) || isSequentialDigits(digits)) {
        return {
          valid: false,
          normalized: '',
          e164: '',
          error: 'Please enter a valid international phone number (7–15 digits in E.164 format).',
        };
      }
      return {
        valid: true,
        normalized: input.startsWith('+') ? `+${digits}` : `+${digits}`,
        e164: `+${digits}`,
        error: '',
      };
    }
  } else if (dialDigits.length >= 1 && national.startsWith(dialDigits) && national.length >= dialDigits.length + 8) {
    national = national.slice(dialDigits.length);
  }

  const rule = COUNTRY_PHONE_RULES[dialCode];
  if (rule) {
    if (rule.stripTrunkZero && national.startsWith('0')) {
      national = national.slice(1);
    }
    if (national.length < rule.min || national.length > rule.max || !rule.pattern.test(national)) {
      return {
        valid: false,
        normalized: '',
        e164: '',
        error: `Please enter a valid phone number for ${dialCode}.`,
      };
    }
  } else if (dialCode !== '+1' && national.startsWith('0') && national.length > 7) {
    national = national.slice(1);
  }

  const totalDigits = dialDigits.length + national.length;
  if (national.length < 5 || totalDigits < 7 || totalDigits > 15) {
    return {
      valid: false,
      normalized: '',
      e164: '',
      error: 'Please enter a valid international phone number (7–15 digits total).',
    };
  }

  if (isRepeatedDigits(national) || isSequentialDigits(national)) {
    return {
      valid: false,
      normalized: '',
      e164: '',
      error: 'Please enter a real phone number.',
    };
  }

  return {
    valid: true,
    normalized: `${dialCode} ${national}`,
    e164: `+${dialDigits}${national}`,
    error: '',
  };
}
