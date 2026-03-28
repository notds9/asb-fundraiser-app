import { NextResponse } from 'next/server';
import { lookupClubContacts } from '@/lib/google-sheets';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const organization = searchParams.get('organization');

  if (!organization) {
    return NextResponse.json({ error: 'Organization is required' }, { status: 400 });
  }

  try {
    const contacts = await lookupClubContacts(organization);
    return NextResponse.json({ contacts });
  } catch (error) {
    console.error('Failed to lookup contacts:', error);
    return NextResponse.json(
      { error: 'Unable to lookup contacts. Please try again.' },
      { status: 500 }
    );
  }
}
