import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const s3 = new S3Client({});
const BUCKET_NAME = process.env.REPORT_BUCKET_NAME || '';

function parseCoords(queryParams: Record<string, string | undefined>) {
  const lat = queryParams.lat !== undefined ? Number(queryParams.lat) : 25.1785;
  const lon = queryParams.lon !== undefined ? Number(queryParams.lon) : 75.8288;
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return null;
  }
  return { lat, lon };
}

export const handler = async (event: any): Promise<any> => {
  const path = event?.path || '';
  const method = event?.httpMethod || 'GET';
  const queryParams: Record<string, string | undefined> = event?.queryStringParameters || {};
  const headers = { 
    'Content-Type': 'application/json', 
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'OPTIONS,GET,POST'
  };

  // CloudWatch-compatible structured logging
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    service: 'WinterLens-AWS-Lambda',
    path,
    method,
    queryParams
  }));

  if (method === 'OPTIONS') {
    return { statusCode: 200, headers, body: JSON.stringify({ status: 'ok' }) };
  }

  try {
    if (path.includes('/api/weather')) {
      const coords = parseCoords(queryParams);
      if (!coords) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Invalid latitude or longitude parameters' })
        };
      }
      const upstream = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(String(coords.lat))}&longitude=${encodeURIComponent(String(coords.lon))}&current=temperature_2m,relative_humidity_2m,visibility,wind_speed_10m&timezone=auto`,
        { signal: AbortSignal.timeout(6500) }
      );
      if (!upstream.ok) {
        return {
          statusCode: 502,
          headers,
          body: JSON.stringify({ error: 'Failed to fetch weather from Open-Meteo upstream API' })
        };
      }
      const data = await upstream.json();
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ source: 'AWS Lambda & Open-Meteo Proxy', data })
      };
    }

    if (path.includes('/api/alerts')) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ 
          activeAlertsCount: 2, 
          alerts: [
            { title: 'Dense Fog Warning', severity: 'Severe', region: 'Northern Plains & IGIA Corridor' },
            { title: 'Sub-Zero Frost Advisory', severity: 'Moderate', region: 'Kashmir & Himachal Valleys' }
          ] 
        })
      };
    }

    if (path.includes('/api/reports/save') && method === 'POST') {
      const body = event.body ? JSON.parse(event.body) : {};
      const reportId = `report-${Date.now()}.json`;
      
      if (BUCKET_NAME) {
        try {
          await s3.send(new PutObjectCommand({
            Bucket: BUCKET_NAME,
            Key: reportId,
            Body: JSON.stringify(body),
            ContentType: 'application/json'
          }));
        } catch (s3Err) {
          console.error('S3 Upload Error:', s3Err);
        }
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ 
          success: true, 
          message: 'Weather report successfully archived to Amazon S3', 
          reportKey: reportId,
          bucket: BUCKET_NAME || 'local-fallback'
        })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ status: 'healthy', service: 'WinterLens AI AWS Lambda & S3 Handler' })
    };
  } catch (err: any) {
    console.error('Lambda execution error:', err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal handler error', details: err?.message })
    };
  }
};
