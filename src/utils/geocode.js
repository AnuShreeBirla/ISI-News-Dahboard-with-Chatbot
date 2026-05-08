const cache = new Map();

function guessOcean(lat, lon) {
  if (lat > 66.5) return 'Arctic Ocean';
  if (lat < -60) return 'Southern Ocean';
  if (lon >= -80 && lon <= 20 && lat >= -60 && lat <= 70) return 'Atlantic Ocean';
  if (lon >= 20 && lon <= 147 && lat >= -60 && lat <= 30) return 'Indian Ocean';
  return 'Pacific Ocean';
}

export async function reverseGeocode(lat, lon) {
  const key = `${lat.toFixed(1)},${lon.toFixed(1)}`;
  if (cache.has(key)) return cache.get(key);

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=5`;
    const res = await fetch(url, {
      headers: { 'Accept-Language': 'en-US,en', 'User-Agent': 'ISS-Tracker/1.0' },
    });
    const data = await res.json();

    if (data.error) {
      const place = guessOcean(lat, lon);
      cache.set(key, place);
      return place;
    }

    const a = data.address || {};
    const place =
      a.city ||
      a.town ||
      a.village ||
      a.county ||
      a.state ||
      a.country ||
      a.ocean ||
      a.sea ||
      a.body_of_water ||
      guessOcean(lat, lon);

    cache.set(key, place);
    return place;
  } catch {
    const place = guessOcean(lat, lon);
    cache.set(key, place);
    return place;
  }
}
