export async function reverseGeocode(lat, lng) {
  try {
    const r = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
      { headers: { 'Accept-Language': 'en' } }
    );
    if (!r.ok) return '';
    const j = await r.json();
    return j.display_name || '';
  } catch {
    return '';
  }
}
