import { NextResponse } from 'next/server';
import { getRequestById, updateRequest } from '@/lib/google-sheets';
import { RequestStatus } from '@/types/fundraiser';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const fundraiserRequest = await getRequestById(id);

    if (!fundraiserRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    return NextResponse.json({ request: fundraiserRequest });
  } catch (error) {
    console.error('Failed to fetch request:', error);
    return NextResponse.json(
      { error: 'Unable to load the request. Please try again.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updates: Partial<{ status: RequestStatus; notes: string; emailSent: string; meetingDate: string; contactName: string; contactEmail: string; advisorName: string; advisorEmail: string }> = {};

    const allowedFields = ['status', 'notes', 'emailSent', 'meetingDate', 'contactName', 'contactEmail', 'advisorName', 'advisorEmail'] as const;
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        if (field === 'status') {
          updates[field] = body[field] as RequestStatus;
        } else {
          updates[field] = body[field];
        }
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No valid updates provided' }, { status: 400 });
    }

    if (updates.status === 'Needs Revision' && (!body.notes || !body.notes.trim())) {
      return NextResponse.json(
        { error: 'Revision notes are required when requesting changes.' },
        { status: 400 }
      );
    }

    // Set meeting date to today when making a decision
    if (updates.status && updates.status !== 'Pending') {
      updates.meetingDate = new Date().toLocaleDateString('en-US', {
        month: 'numeric', day: 'numeric', year: 'numeric'
      });
    }

    const updated = await updateRequest(id, updates);

    if (!updated) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    return NextResponse.json({ request: updated });
  } catch (error) {
    console.error('Failed to update request:', error);
    return NextResponse.json(
      { error: 'Unable to update the request. Please try again.' },
      { status: 500 }
    );
  }
}
