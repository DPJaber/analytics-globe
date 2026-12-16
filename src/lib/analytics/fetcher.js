export async function fetchAnalytics(url) {
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(30_000) });
  let data;
  try { data = await response.json(); } catch {
    const error = new Error('The server returned an invalid analytics response.');
    error.status = response.status;
    throw error;
  }
  if (!response.ok || data.error) {
    const error = new Error(data.error || 'Analytics could not be loaded.');
    error.status = response.status;
    throw error;
  }
  return data;
}
