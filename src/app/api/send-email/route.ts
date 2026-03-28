import { NextResponse } from 'next/server';
import { getRequestById, updateRequest } from '@/lib/google-sheets';
import { sendEmail } from '@/lib/email';
import { generateApprovedEmail, generateDeniedEmail, generateRevisionEmail } from '@/lib/email-templates';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { requestId, personalNote } = body;

    if (!requestId) {
      return NextResponse.json({ error: 'Request ID is required' }, { status: 400 });
    }

    const fundraiserRequest = await getRequestById(requestId);
    if (!fundraiserRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    const vpName = process.env.VP_NAME || 'ASB Vice President';
    const recipients = [
      fundraiserRequest.contactEmail,
      fundraiserRequest.advisorEmail,
    ].filter(Boolean);

    if (recipients.length === 0) {
      return NextResponse.json(
        { error: 'No email addresses found for this request. Please add contact and/or advisor email first.' },
        { status: 400 }
      );
    }

    let emailContent;
    switch (fundraiserRequest.status) {
      case 'Approved':
        emailContent = generateApprovedEmail(fundraiserRequest, vpName, personalNote);
        break;
      case 'Denied':
        emailContent = generateDeniedEmail(fundraiserRequest, vpName, personalNote);
        break;
      case 'Needs Revision':
        emailContent = generateRevisionEmail(fundraiserRequest, vpName, fundraiserRequest.notes);
        break;
      default:
        return NextResponse.json(
          { error: 'Cannot send email for a request that is still pending.' },
          { status: 400 }
        );
    }

    await sendEmail({
      to: recipients,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
    });

    await updateRequest(requestId, { emailSent: 'Yes' });

    return NextResponse.json({ success: true, recipients });
  } catch (error) {
    console.error('Failed to send email:', error);
    return NextResponse.json(
      { error: 'Unable to send the email. Please check your email settings and try again.' },
      { status: 500 }
    );
  }
}
