import { NextResponse } from 'next/server';
import { getPropertyById, getPropertyList } from '@/lib/gaProperties';
import { parseQuery, QueryError } from '@/lib/analytics/query';
import { loadCore, loadReport, publicError } from '@/lib/analytics/service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = {
  'Cache-Control': 'private, no-store, max-age=0',
  'CDN-Cache-Control': 'no-store',
  'Vercel-CDN-Cache-Control': 'no-store',
};

export async function GET(request) {
  try {
    const query = parseQuery(new URL(request.url).searchParams);
    const property = getPropertyById(query.propertyId);
    if (!property) throw new QueryError('The selected site is not configured.', 404);
    const data = query.scope === 'report'
      ? await loadReport(property, query, query.report)
      : await loadCore(property, query);
    return NextResponse.json(data, { headers: { ...headers, 'X-Cache': data.cache } });
  } catch (error) {
    const { status, message } = publicError(error);
    return NextResponse.json({ error: message }, { status, headers });
  }
}

export async function POST(request) {
  try {
    let body;
    try { body = await request.json(); } catch { throw new QueryError('Invalid JSON request.'); }
    if (!body || typeof body !== 'object') throw new QueryError('Invalid request.');
    const params = new URLSearchParams({ propertyId: String(body.propertyId), dateRange: body.dateRange || '7d' });
    const query = parseQuery(params);
    const property = getPropertyById(query.propertyId);
    if (!property) throw new QueryError('The selected site is not configured.', 404);
    if (typeof body.country !== 'string' || !body.country.trim() || body.country.length > 150) throw new QueryError('Choose a valid country.');
    if (body.city != null && (typeof body.city !== 'string' || body.city.length > 150)) throw new QueryError('Invalid city.');
    const expressions = [{ filter: { fieldName: 'country', stringFilter: { matchType: 'EXACT', value: body.country } } }];
    if (body.city && body.city !== '(not set)' && !body.isAggregated) expressions.push({ filter: { fieldName: 'city', stringFilter: { matchType: 'EXACT', value: body.city } } });
    const filter = { andGroup: { expressions } };
    const reports = await Promise.all(['devices', 'browsers', 'operatingSystems', 'referrers'].map((report) => loadReport(property, query, report, filter)));
    return NextResponse.json({ propertyId: property.id, dateRange: query.dateRange, details: Object.assign({}, ...reports.filter((report) => report.status === 'ready')), reports }, { headers });
  } catch (error) {
    const { status, message } = publicError(error);
    return NextResponse.json({ error: message }, { status, headers });
  }
}

export async function OPTIONS() {
  return NextResponse.json({ properties: getPropertyList() }, { headers });
}
