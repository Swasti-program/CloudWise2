import { NextRequest, NextResponse } from 'next/server';
import { WorkloadInput, WORKLOAD_LIMITS } from '@/lib/cloudwise/config';
import { estimate } from '@/lib/cloudwise/cost';
import { recommend } from '@/lib/cloudwise/recommend';

function validate(body: unknown): { input?: WorkloadInput; error?: string } {
  if (!body || typeof body !== 'object') return { error: 'Request body must be a JSON object.' };
  const b = body as Record<string, unknown>;

  const numUsers = Number(b.numUsers);
  const storageGb = Number(b.storageGb);
  const transferGb = Number(b.transferGb);
  const traffic = Array.isArray(b.traffic) ? b.traffic.map(Number) : null;

  if (!Number.isFinite(numUsers) || numUsers < WORKLOAD_LIMITS.numUsers.min || numUsers > WORKLOAD_LIMITS.numUsers.max) {
    return { error: `numUsers must be between ${WORKLOAD_LIMITS.numUsers.min} and ${WORKLOAD_LIMITS.numUsers.max}.` };
  }
  if (!Number.isFinite(storageGb) || storageGb < WORKLOAD_LIMITS.storageGb.min || storageGb > WORKLOAD_LIMITS.storageGb.max) {
    return { error: `storageGb must be between ${WORKLOAD_LIMITS.storageGb.min} and ${WORKLOAD_LIMITS.storageGb.max}.` };
  }
  if (!Number.isFinite(transferGb) || transferGb < WORKLOAD_LIMITS.transferGb.min || transferGb > WORKLOAD_LIMITS.transferGb.max) {
    return { error: `transferGb must be between ${WORKLOAD_LIMITS.transferGb.min} and ${WORKLOAD_LIMITS.transferGb.max}.` };
  }
  if (!traffic || traffic.length !== WORKLOAD_LIMITS.trafficLength || traffic.some((t) => !Number.isFinite(t) || t < 0 || t > WORKLOAD_LIMITS.trafficValue.max)) {
    return { error: `traffic must be an array of ${WORKLOAD_LIMITS.trafficLength} non-negative hourly values (max ${WORKLOAD_LIMITS.trafficValue.max}).` };
  }

  return {
    input: {
      numUsers: Math.round(numUsers),
      storageGb: Math.round(storageGb),
      transferGb: Math.round(transferGb),
      osControl: Boolean(b.osControl),
      campusOnly: Boolean(b.campusOnly),
      traffic,
    },
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { input, error } = validate(body);
    if (!input) {
      return NextResponse.json({ error }, { status: 400 });
    }
    const result = estimate(input);
    const recommendation = recommend(input);
    return NextResponse.json({ ...result, recommendation });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }
}
