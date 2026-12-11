import crypto from 'crypto';

const CHALLENGE_TTL_MS = 15 * 60 * 1000;
const usedNonces = new Map(); // nonce -> exp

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
    .update(`${nonce}:${String(answer).trim()}:${exp}`)
    .digest('hex');
}

function signPayload(payloadStr) {
  return crypto
    .createHmac('sha256', getChallengeSecret())
    .update(payloadStr)
    .digest('base64url');
}

function buildVisualSvg(a, b) {
  const chars = [String(a), '+', String(b), '=', '?'];
  const xPositions = [18, 44, 68, 94, 118];
  const palette = ['#00278a', '#0369a1', '#0f172a', '#0284c7', '#00278a'];

  const charSvg = chars
    .map((ch, idx) => {
      const y = 26 + ((idx % 2 === 0 ? -1 : 1) * ((a + idx) % 3));
      const rot = ((idx % 2 === 0 ? 1 : -1) * (4 + ((b + idx) % 6)));
      return `<text x="${xPositions[idx]}" y="${y}" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="20" font-weight="800" fill="${palette[idx]}" transform="rotate(${rot} ${xPositions[idx]} ${y})">${ch}</text>`;
    })
    .join('');

  const line1Y = 10 + (a % 10);
  const line2Y = 26 + (b % 10);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="44" viewBox="0 0 144 44">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f0f9ff"/>
        <stop offset="100%" stop-color="#e0f2fe"/>
      </linearGradient>
    </defs>
    <rect width="144" height="44" rx="8" fill="url(#bg)"/>
    <path d="M4 ${line1Y} Q 72 ${38 - line1Y} 140 ${line2Y}" stroke="#38bdf8" stroke-width="1.3" stroke-opacity="0.45" fill="none"/>
    <path d="M8 ${line2Y} Q 72 8 136 ${line1Y}" stroke="#0284c7" stroke-width="1.1" stroke-opacity="0.3" fill="none"/>
    <circle cx="28" cy="11" r="1.4" fill="#7dd3fc"/>
    <circle cx="106" cy="34" r="1.4" fill="#7dd3fc"/>
    <circle cx="82" cy="10" r="1.2" fill="#93c5fd"/>
    ${charSvg}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createBookingChallenge() {
  const a = crypto.randomInt(2, 13);
  const b = crypto.randomInt(1, 10);
  const answer = String(a + b);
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
    imageDataUrl: buildVisualSvg(a, b),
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
    return { valid: false, error: 'Verification challenge expired. Please solve the updated question.' };
  }

  if (usedNonces.has(payload.nonce)) {
    return { valid: false, error: 'This verification code was already used. Please solve the new question.' };
  }

  const candidateHash = hashAnswer(payload.nonce, trimmedAnswer, payload.exp);
  const hashA = Buffer.from(candidateHash, 'utf8');
  const hashB = Buffer.from(String(payload.hash), 'utf8');

  if (hashA.length !== hashB.length || !crypto.timingSafeEqual(hashA, hashB)) {
    return { valid: false, error: 'Incorrect verification answer. Please try the updated question.' };
  }

  usedNonces.set(payload.nonce, Number(payload.exp));
  return { valid: true, error: '' };
}
