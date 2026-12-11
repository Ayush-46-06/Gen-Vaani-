/**
 * Australian & International Phone Number Validation and Formatting
 *
 * Australian rules (ACMA / E.164 +61):
 * - Mobile: 04XX XXX XXX or 4XX XXX XXX -> +61 4XX XXX XXX (9 NSN digits starting with 4)
 * - Landlines: (02/03/07/08) XXXX XXXX -> +61 [2378] XXXX XXXX (9 NSN digits starting with 2, 3, 7, or 8)
 *
 * International rules (ITU-T E.164):
 * - Supports country-specific constraints for common regions (US/CA, GB, IN, NZ, SG)
 * - Enforces 7-15 total E.164 digits and blocks dummy/repeated-digit sequences.
 */

const COUNTRY_PHONE_RULES = {
  '+1': {
    min: 10,
    max: 10,
    stripTrunkZero: false,
    pattern: /^[2-9]\d{2}[2-9]\d{6}$/,
    hint: 'Enter a valid 10-digit North American number with area code (e.g. 212 555 0148).',
  },
  '+44': {
    min: 9,
    max: 10,
    stripTrunkZero: true,
    pattern: /^[1-9]\d{8,9}$/,
    hint: 'Enter a valid UK phone number (9–10 digits after +44, e.g. 07700 900123).',
  },
  '+64': {
    min: 8,
    max: 10,
    stripTrunkZero: true,
    pattern: /^[2-9]\d{7,9}$/,
    hint: 'Enter a valid New Zealand phone number (e.g. 021 123 4567).',
  },
  '+65': {
    min: 8,
    max: 8,
    stripTrunkZero: false,
    pattern: /^[3689]\d{7}$/,
    hint: 'Enter a valid 8-digit Singapore phone number (starting with 3, 6, 8, or 9).',
  },
  '+91': {
    min: 10,
    max: 10,
    stripTrunkZero: true,
    pattern: /^[6-9]\d{9}$/,
    hint: 'Enter a valid 10-digit Indian mobile number (starting with 6–9).',
  },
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

export function validateAndFormatPhone(rawInput, selectedCountry = { iso: 'AU', dialCode: '+61' }) {
  const input = String(rawInput || '').trim();
  if (!input) {
    return { valid: false, normalized: '', e164: '', type: null, error: 'Phone number is required.' };
  }

  // Reject clearly non-phone characters (allow digits, spaces, +, -, parentheses, dots)
  if (/[^0-9+\-().\s]/.test(input)) {
    return {
      valid: false,
      normalized: '',
      e164: '',
      type: null,
      error: 'Phone number contains invalid characters. Use digits, spaces, dashes, or +.',
    };
  }

  let dialCode = String(selectedCountry?.dialCode || '+61').trim();
  if (!dialCode.startsWith('+')) dialCode = `+${dialCode}`;
  let digits = input.replace(/\D/g, '');

  // Handle explicit international prefix (+ or 00) typed directly by user
  const startsWithPlus = input.startsWith('+');
  const startsWith00 = input.startsWith('00') && digits.length >= 9;

  if (startsWithPlus || startsWith00) {
    if (startsWith00) {
      digits = digits.slice(2);
    }
    const dialDigits = dialCode.replace(/\D/g, '');
    if (digits.startsWith(dialDigits) && digits.length > dialDigits.length) {
      digits = digits.slice(dialDigits.length);
    } else if (digits.startsWith('61') && (selectedCountry?.iso === 'AU' || startsWithPlus)) {
      dialCode = '+61';
      digits = digits.slice(2);
    } else {
      const matchedRuleCode = Object.keys(COUNTRY_PHONE_RULES).find((code) =>
        digits.startsWith(code.slice(1))
      );
      if (matchedRuleCode) {
        dialCode = matchedRuleCode;
        digits = digits.slice(matchedRuleCode.length - 1);
      } else {
        // General E.164 check when user typed another full +<country><number> directly
        if (digits.length < 7 || digits.length > 15) {
          return {
            valid: false,
            normalized: '',
            e164: '',
            type: null,
            error: 'Please enter a valid international phone number (7–15 digits including country code).',
          };
        }
        if (isRepeatedDigits(digits) || isSequentialDigits(digits)) {
          return {
            valid: false,
            normalized: '',
            e164: '',
            type: null,
            error: 'Please enter a genuine phone number so our consultant can reach you.',
          };
        }
        return {
          valid: true,
          normalized: `+${digits}`,
          e164: `+${digits}`,
          type: 'International',
          error: '',
        };
      }
    }
  } else {
    // Strip accidental duplicated dial code without '+', e.g. user pasted "61412345678" with +61 selected
    const dialDigits = dialCode.replace(/\D/g, '');
    if (dialCode === '+61' && digits.startsWith('61') && digits.length === 11) {
      digits = digits.slice(2);
    } else if (dialDigits.length >= 2 && digits.startsWith(dialDigits) && digits.length >= dialDigits.length + 8) {
      digits = digits.slice(dialDigits.length);
    }
  }

  // Australian Number Validation (+61: AU, CX, CC)
  if (dialCode === '+61') {
    let national = digits;
    if (national.startsWith('0')) {
      national = national.slice(1);
    }

    if (national.length !== 9) {
      return {
        valid: false,
        normalized: '',
        e164: '',
        type: null,
        error:
          'Australian numbers must have 9 digits after +61 (e.g. 0412 345 678 for mobile or 02 6123 4567 for landline).',
      };
    }

    if (isRepeatedDigits(national) || isSequentialDigits(national)) {
      return {
        valid: false,
        normalized: '',
        e164: '',
        type: null,
        error: 'Please enter a real Australian phone number — dummy or repeated digits are not accepted.',
      };
    }

    // Mobile: starts with 4 (04XX XXX XXX)
    if (/^4\d{8}$/.test(national)) {
      const formatted = `+61 ${national.slice(0, 3)} ${national.slice(3, 6)} ${national.slice(6)}`;
      return {
        valid: true,
        normalized: formatted,
        e164: `+61${national}`,
        type: 'AU Mobile',
        error: '',
      };
    }

    // Geographic Landline: area codes 02 (NSW/ACT), 03 (VIC/TAS), 07 (QLD), 08 (WA/SA/NT)
    if (/^[2378]\d{8}$/.test(national)) {
      const formatted = `+61 ${national.slice(0, 1)} ${national.slice(1, 5)} ${national.slice(5)}`;
      return {
        valid: true,
        normalized: formatted,
        e164: `+61${national}`,
        type: 'AU Landline',
        error: '',
      };
    }

    return {
      valid: false,
      normalized: '',
      e164: '',
      type: null,
      error:
        'Please enter a valid Australian mobile (04XX XXX XXX) or geographic landline (02, 03, 07, or 08 XXXX XXXX).',
    };
  }

  // International Validation (country rules + ITU-T E.164)
  const dialDigits = dialCode.replace(/\D/g, '');
  const rule = COUNTRY_PHONE_RULES[dialCode];
  let nationalDigits = digits;

  if (rule) {
    if (rule.stripTrunkZero && nationalDigits.startsWith('0')) {
      nationalDigits = nationalDigits.slice(1);
    }
    if (
      nationalDigits.length < rule.min ||
      nationalDigits.length > rule.max ||
      !rule.pattern.test(nationalDigits)
    ) {
      return {
        valid: false,
        normalized: '',
        e164: '',
        type: null,
        error: rule.hint,
      };
    }
  } else {
    // Generic international trunk-zero strip (unless +1 or very short)
    if (dialCode !== '+1' && nationalDigits.startsWith('0') && nationalDigits.length > 7) {
      nationalDigits = nationalDigits.slice(1);
    }
  }

  const totalE164Digits = dialDigits.length + nationalDigits.length;
  if (nationalDigits.length < 5 || totalE164Digits < 7 || totalE164Digits > 15) {
    return {
      valid: false,
      normalized: '',
      e164: '',
      type: null,
      error: `Please enter a valid phone number for ${selectedCountry?.name || dialCode} (7–15 digits total).`,
    };
  }

  if (isRepeatedDigits(nationalDigits) || isSequentialDigits(nationalDigits)) {
    return {
      valid: false,
      normalized: '',
      e164: '',
      type: null,
      error: 'Please enter a valid phone number — repeated or sequential dummy digits are not accepted.',
    };
  }

  return {
    valid: true,
    normalized: `${dialCode} ${nationalDigits}`,
    e164: `+${dialDigits}${nationalDigits}`,
    type: selectedCountry?.iso ? `${selectedCountry.iso} International` : 'International',
    error: '',
  };
}
