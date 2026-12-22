import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getMembership } from '@/lib/patients/access';
import { PAGE_SIZE, listPatients } from '@/lib/patients/queries';
import { UUID_RE, patientSchema } from '@/lib/patients/schema';
import { isPlanLimitError, planLimitMessage } from '@/lib/plans/limits';

type Context = { params: Promise<{ orgId: string }> };

// GET /api/[orgId]/patients?q=&page=
export async function GET(request: Request, { params }: Context) {
  const { orgId } = await params;
  if (!UUID_RE.test(orgId)) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const supabase = await createClient();
  const membership = await getMembership(orgId);
  if (!membership) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const url = new URL(request.url);
  const q = (url.searchParams.get('q') ?? '').slice(0, 100);
  const parsedPage = Number(url.searchParams.get('page') ?? '1');
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const { patients, total } = await listPatients(supabase, orgId, q, page);
  return NextResponse.json({ data: patients, total, page, pageSize: PAGE_SIZE });
}

// POST /api/[orgId]/patients: crea un paciente. Cualquier miembro puede registrar pacientes (RLS).
export async function POST(request: Request, { params }: Context) {
  const { orgId } = await params;
  if (!UUID_RE.test(orgId)) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const supabase = await createClient();
  const membership = await getMembership(orgId);
  if (!membership) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await request.json().catch(() => null);
  const parsed = patientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', issues: parsed.error.issues }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('patients')
    .insert({ ...parsed.data, organization_id: orgId })
    .select('*')
    .single();
  if (isPlanLimitError(error)) {
    return NextResponse.json({ error: 'plan_limit_reached', message: planLimitMessage(error?.hint) }, { status: 409 });
  }
  if (error) return NextResponse.json({ error: 'Could not create patient' }, { status: 500 });

  return NextResponse.json({ data }, { status: 201 });
}
