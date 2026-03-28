import { NextResponse } from 'next/server';
import { getAllRequests, addRequest } from '@/lib/google-sheets';

export async function GET() {
  try {
    const requests = await getAllRequests();
    return NextResponse.json({ requests });
  } catch (error) {
    console.error('Failed to fetch requests:', error);
    return NextResponse.json(
      { error: 'Unable to load fundraiser requests. Please try again.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const required = ['organization', 'proposedActivity', 'eventDate', 'eventLocation'];
    for (const field of required) {
      if (!body[field] || !String(body[field]).trim()) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    const today = new Date().toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' });

    const newRequest = await addRequest({
      submissionDate: today,
      organization: body.organization.trim(),
      proposedActivity: body.proposedActivity.trim(),
      eventLocation: body.eventLocation.trim(),
      eventDate: body.eventDate.trim(),
      startTime: body.startTime?.trim() || '',
      endTime: body.endTime?.trim() || '',
      proposedAmountRaised: body.proposedAmountRaised?.trim() || '',
      anticipatedExpenses: body.anticipatedExpenses?.trim() || '',
      notes: body.notes?.trim() || '',
      contactName: body.contactName?.trim() || '',
      contactEmail: body.contactEmail?.trim().toLowerCase() || '',
      advisorName: body.advisorName?.trim() || '',
      advisorEmail: body.advisorEmail?.trim().toLowerCase() || '',
    });

    return NextResponse.json({ request: newRequest }, { status: 201 });
  } catch (error) {
    console.error('Failed to create request:', error);
    return NextResponse.json(
      { error: 'Unable to submit the request. Please try again.' },
      { status: 500 }
    );
  }
}
