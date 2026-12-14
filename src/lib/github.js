export const DATA_PATH = 'public/data/poems.json';
const API = 'https://api.github.com';

function headers(token) {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

function toBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function fromBase64(b64) {
  const bin = atob(b64.replace(/\s/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

async function fail(res, what) {
  let detail = '';
  try { detail = (await res.json()).message || ''; } catch {}
  const hints = {
    401: 'GitHub did not accept the token. It may be mistyped or expired.',
    403: 'The token is not allowed to do this. It needs "Contents: Read and write" on this repository.',
    404: 'Not found. Check the repository name and branch, and that the token has access to this repository.',
    409: 'The poems were changed somewhere else since you loaded this page. Reload the page, then make your edit again.',
    422: 'GitHub rejected the save. Reload the page and try again.',
  };
  throw new Error(`${what} failed. ${hints[res.status] || detail || `(HTTP ${res.status})`}`);
}

export async function readData({ token, repo, branch }) {
  const res = await fetch(
    `${API}/repos/${repo}/contents/${DATA_PATH}?ref=${encodeURIComponent(branch)}`,
    { headers: headers(token), cache: 'no-store' }
  );
  if (!res.ok) await fail(res, 'Sign-in');
  const file = await res.json();
  return { data: JSON.parse(fromBase64(file.content)), sha: file.sha };
}

export async function writeData({ token, repo, branch }, data, sha, message) {
  const res = await fetch(`${API}/repos/${repo}/contents/${DATA_PATH}`, {
    method: 'PUT',
    headers: headers(token),
    body: JSON.stringify({
      message,
      branch,
      sha,
      content: toBase64(JSON.stringify(data, null, 2) + '\n'),
    }),
  });
  if (!res.ok) await fail(res, 'Publishing');
  return (await res.json()).content.sha;
}

export function guessRepo() {
  const { hostname, pathname } = window.location;
  if (!hostname.endsWith('.github.io')) return '';
  const owner = hostname.split('.')[0];
  const first = pathname.split('/').filter(Boolean)[0];
  return `${owner}/${first || hostname}`;
}
