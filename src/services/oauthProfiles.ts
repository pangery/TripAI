/** Profily z Google / Microsoft po úspěšném OAuth (access token). */

export async function fetchGoogleProfile(
  accessToken: string
): Promise<{ email: string; sub: string }> {
  const res = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error('Google: nepodařilo se načíst profil.');
  }
  const j = (await res.json()) as { email?: string; sub: string };
  const email = j.email ?? `google-${j.sub.slice(0, 12)}@users.triprr.local`;
  return { email, sub: j.sub };
}

export async function fetchMicrosoftProfile(
  accessToken: string
): Promise<{ email: string; sub: string }> {
  const res = await fetch('https://graph.microsoft.com/v1.0/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error('Microsoft: nepodařilo se načíst profil.');
  }
  const j = (await res.json()) as {
    id: string;
    mail?: string | null;
    userPrincipalName?: string | null;
  };
  const email =
    j.mail ||
    j.userPrincipalName ||
    `ms-${j.id.slice(0, 12)}@users.triprr.local`;
  return { email, sub: j.id };
}
