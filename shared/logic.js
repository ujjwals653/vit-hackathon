/**
 * Filters hospitals based on search query for name or level.
 */
export const filterHospitals = (hospitals, query) => {
  if (!query) return hospitals;
  
  const lowerQuery = query.toLowerCase();
  return hospitals.filter(h => 
    h.name.toLowerCase().includes(lowerQuery) || 
    h.traumaLevel.toLowerCase().includes(lowerQuery) ||
    h.status.toLowerCase().includes(lowerQuery)
  );
};

/**
 * Sorts hospitals by a given key (e.g. bedsAvailable, distance)
 */
export const sortHospitals = (hospitals, key, ascending = true) => {
  return [...hospitals].sort((a, b) => {
    if (a[key] < b[key]) return ascending ? -1 : 1;
    if (a[key] > b[key]) return ascending ? 1 : -1;
    return 0;
  });
};

/**
 * Returns only hospitals that are currently emergency ready
 */
export const getAvailableEmergencyHospitals = (hospitals) => {
  return hospitals.filter(h => h.isEmergencyReady && h.bedsAvailable > 0);
};

/**
 * Gets the best hospital based on having beds and being closest
 */
export const getBestHospital = (hospitals) => {
  const ready = getAvailableEmergencyHospitals(hospitals);
  if (ready.length === 0) return null;
  return sortHospitals(ready, 'distance', true)[0];
};
