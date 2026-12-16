import { COUNTRY_COORDS } from '../api/coordinates.js';
import { metric } from './reports.js';

export function mapCountries(rows) {
  // GA deduplicates users within each country. Never sum city user rows.
  // City names alone cannot reliably identify coordinates.
  return rows.map((row) => {
    const country = row.dimensionValues?.[0]?.value || '(not set)';
    const coords = COUNTRY_COORDS[country.toLowerCase().trim()];
    return {
      id: country, country, city: country,
      lat: coords?.lat ?? null, lng: coords?.lng ?? null,
      value: metric(row), isAggregated: true, source: 'country-centroid', precision: 'country',
    };
  });
}
