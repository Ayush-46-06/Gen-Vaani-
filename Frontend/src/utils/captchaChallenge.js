/**
 * Client-side CAPTCHA helper:
 * 1. Requests a signed alphanumeric SVG challenge from the backend API.
 * 2. If the backend endpoint is unavailable (e.g. local frontend-only dev),
 *    generates an equivalent local alphanumeric SVG challenge so the UI never fails.
 */

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const DIGITS = '23456789';
const ALPHANUMERIC = `${LETTERS}${DIGITS}`;

function randomIndex(max) {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function generateLocalCode(length = 6) {
  const chars = Array.from({ length }, () => ALPHANUMERIC[randomIndex(ALPHANUMERIC.length)]);
  if (!chars.some((ch) => LETTERS.includes(ch))) {
    chars[randomIndex(length)] = LETTERS[randomIndex(LETTERS.length)];
  }
  if (!chars.some((ch) => DIGITS.includes(ch))) {
    chars[randomIndex(length)] = DIGITS[randomIndex(DIGITS.length)];
  }
  return chars.join('');
}

function buildLocalCaptchaSvg(code) {
  const palette = ['#00278a', '#0369a1', '#0f172a', '#0284c7', '#1e3a8a', '#0369a1'];
  const charSvg = code
    .split('')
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

export function createLocalCaptcha() {
  const code = generateLocalCode(6);
  return {
    token: `local:${code}`,
    imageDataUrl: buildLocalCaptchaSvg(code),
    expectedCode: code,
    isLocal: true,
  };
}

export function verifyCaptchaBeforeSubmit(challenge, userAnswer) {
  const trimmed = String(userAnswer || '').trim().toUpperCase();
  if (!trimmed) {
    return { valid: false, message: 'Please enter the verification characters shown.' };
  }

  if (challenge?.isLocal && challenge.expectedCode) {
    if (trimmed !== challenge.expectedCode.toUpperCase()) {
      return {
        valid: false,
        refresh: true,
        message: 'Verification characters do not match. Please try the new code.',
      };
    }
  }

  return { valid: true };
}

export async function loadCaptchaChallenge(fetchServerChallenge) {
  try {
    const res = await fetchServerChallenge();
    if (res && res.success && res.token && res.imageDataUrl) {
      return {
        token: res.token,
        imageDataUrl: res.imageDataUrl,
        expectedCode: '',
        isLocal: false,
      };
    }
  } catch {
    // Fall back to local visual alphanumeric CAPTCHA below
  }

  return createLocalCaptcha();
}
