import { NextResponse } from 'next/server';

// GET /health — returns roll number, problem number and git commit hash.
// GIT_COMMIT_SHA is injected at build time by CI/Vercel; falls back to 'local-dev'.
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    rollNumber: process.env.ROLL_NUMBER || '230031008',
    problemNumber: 2,
    gitCommitHash: process.env.GIT_COMMIT_SHA || 'local-dev',
    app: 'CloudWise',
    timestamp: new Date().toISOString(),
  });
}
