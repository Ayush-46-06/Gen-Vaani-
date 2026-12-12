import crypto from 'crypto';

const CHALLENGE_TTL_MS = 15 * 60 * 1000;
const usedNonces = new Map(); // nonce -> exp
const CAPTCHA_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const CAPTCHA_DIGITS = '23456789';
const CAPTCHA_ALPHANUMERIC = `${CAPTCHA_LETTERS}${CAPTCHA_DIGITS}`;

function getChallengeSecret() {
  return process.env.JWT_SECRET || 'genvaani_cyber_security_jwt_secret_key_2026_x89!';
}

function pruneUsedNonces() {
  const now = Date.now();
  for (const [nonce, exp] of usedNonces.entries()) {
    if (exp <= now) {
      usedNonces.delete(nonce);
    }
  }
}

const cleanupTimer = setInterval(pruneUsedNonces, 5 * 60 * 1000);
if (typeof cleanupTimer.unref === 'function') {
  cleanupTimer.unref();
}

function hashAnswer(nonce, answer, exp) {
  return crypto
    .createHmac('sha256', getChallengeSecret())
    .update(`${nonce}:${String(answer).trim().toUpperCase()}:${exp}`)
    .digest('hex');
}

function signPayload(payloadStr) {
  return crypto
    .createHmac('sha256', getChallengeSecret())
    .update(payloadStr)
    .digest('base64url');
}

function generateCaptchaCode(length = 6) {
  const chars = Array.from({ length }, () => {
    const idx = crypto.randomInt(0, CAPTCHA_ALPHANUMERIC.length);
    return CAPTCHA_ALPHANUMERIC[idx];
  });

  // Guarantee at least one letter and one digit appear in every code
  const hasLetter = chars.some((ch) => CAPTCHA_LETTERS.includes(ch));
  const hasDigit = chars.some((ch) => CAPTCHA_DIGITS.includes(ch));
  if (!hasLetter) {
    chars[crypto.randomInt(0, length)] = CAPTCHA_LETTERS[crypto.randomInt(0, CAPTCHA_LETTERS.length)];
  }
  if (!hasDigit) {
    const pos = crypto.randomInt(0, length);
    chars[pos] = CAPTCHA_DIGITS[crypto.randomInt(0, CAPTCHA_DIGITS.length)];
  }

  return chars.join('');
}

function buildVisualSvg(code) {
  const palette = ['#00278a', '#0369a1', '#0f172a', '#0284c7', '#1e3a8a', '#0369a1'];
  const chars = code.split('');

  const charSvg = chars
    .map((ch, idx) => {
      const seed = ch.charCodeAt(0) + idx * 7;
      const x = 16 + idx * 22;
      const y = 29 + (idx % 2 === 0 ? -1 : 1) * (seed % 4);
      const rot = (idx % 2 === 0 ? 1 : -1) * (5 + (seed % 11));
      const color = palette[idx % palette.length];
      return `<text x="${x}" y="${y}" font-family="'Courier New',Consolas,monospace" font-size="22" font-weight="800" fill="${color}" transform="rotate(${rot} ${x} ${y})">${ch}</text>`;
    })
    .join('');

  const c0 = code.charCodeAt(0);
  const c1 = code.charCodeAt(1);
  const line1Y = 10 + (c0 % 14);
  const line2Y = 24 + (c1 % 14);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="156" height="46" viewBox="0 0 156 46">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f0f9ff"/>
        <stop offset="100%" stop-color="#dbeafe"/>
      </linearGradient>
    </defs>
    <rect width="156" height="46" rx="9" fill="url(#bg)"/>
    <path d="M4 ${line1Y} Q 78 ${40 - line1Y} 152 ${line2Y}" stroke="#38bdf8" stroke-width="1.3" stroke-opacity="0.55" fill="none"/>
    <path d="M6 ${line2Y} Q 78 6 150 ${line1Y}" stroke="#0284c7" stroke-width="1.15" stroke-opacity="0.38" fill="none"/>
    <path d="M10 34 Q 82 14 146 22" stroke="#93c5fd" stroke-width="0.95" stroke-dasharray="3 3" fill="none"/>
    <circle cx="24" cy="11" r="1.4" fill="#38bdf8" fill-opacity="0.6"/>
    <circle cx="74" cy="38" r="1.3" fill="#0284c7" fill-opacity="0.45"/>
    <circle cx="122" cy="10" r="1.5" fill="#60a5fa" fill-opacity="0.6"/>
    <circle cx="140" cy="35" r="1.3" fill="#38bdf8" fill-opacity="0.55"/>
    ${charSvg}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createBookingChallenge() {
  const answer = generateCaptchaCode(6);
  const nonce = crypto.randomBytes(12).toString('hex');
  const exp = Date.now() + CHALLENGE_TTL_MS;

  const payload = {
    nonce,
    exp,
    hash: hashAnswer(nonce, answer, exp),
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(payloadB64);

  return {
    token: `${payloadB64}.${sig}`,
    imageDataUrl: buildVisualSvg(answer),
    expiresInSeconds: Math.floor(CHALLENGE_TTL_MS / 1000),
  };
}

export function verifyBookingChallenge(token, userAnswer) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return { valid: false, error: 'Please complete the human verification check before submitting.' };
  }

  const trimmedAnswer = String(userAnswer ?? '').trim();
  if (!trimmedAnswer) {
    return { valid: false, error: 'Please enter the verification answer to continue.' };
  }

  const [payloadB64, providedSig] = token.split('.');
  if (!payloadB64 || !providedSig) {
    return { valid: false, error: 'Verification challenge is invalid. Please refresh and try again.' };
  }

  const expectedSig = signPayload(payloadB64);
  const sigA = Buffer.from(providedSig, 'utf8');
  const sigB = Buffer.from(expectedSig, 'utf8');
  if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
    return { valid: false, error: 'Verification challenge could not be verified. Please refresh and try again.' };
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return { valid: false, error: 'Verification challenge is malformed. Please refresh and try again.' };
  }

  if (!payload?.nonce || !payload?.exp || !payload?.hash) {
    return { valid: false, error: 'Verification challenge is incomplete. Please refresh and try again.' };
  }

  if (Date.now() > Number(payload.exp)) {
    return { valid: false, error: 'Verification code expired. Please enter the updated code.' };
  }

  if (usedNonces.has(payload.nonce)) {
    return { valid: false, error: 'This verification code was already used. Please enter the new code.' };
  }

  const candidateHash = hashAnswer(payload.nonce, trimmedAnswer, payload.exp);
  const hashA = Buffer.from(candidateHash, 'utf8');
  const hashB = Buffer.from(String(payload.hash), 'utf8');

  if (hashA.length !== hashB.length || !crypto.timingSafeEqual(hashA, hashB)) {
    return { valid: false, error: 'Verification code does not match. Please enter the new code.' };
  }

  usedNonces.set(payload.nonce, Number(payload.exp));
  return { valid: true, error: '' };
}
