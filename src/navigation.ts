/** Support only a user-entered, credential-free HTTPS origin. */
export function normalizeOrigin(raw: string): string {
  const input = raw.trim();
  if (!/^https:\/\/(?:[\w.-]+|\[[0-9a-f:]+\])(?::[0-9]+)?\/?$/i.test(input)) {
    throw new Error('Enter the full HTTPS server address, without a page path, login or query.');
  }
  try {
    const url = new URL(input);
    if (!url.hostname || url.username || url.password || url.pathname !== '/' || url.port === '0') throw new Error();
    return url.origin;
  } catch {
    throw new Error('Enter a valid HTTPS address, like https://paperclip.example.com.');
  }
}

export function isWorkspaceNavigation(raw: string, trustedOrigin: string): boolean {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' && !url.username && !url.password && url.origin === trustedOrigin;
  } catch {
    return false;
  }
}
