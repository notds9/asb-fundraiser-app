import { FundraiserRequest } from '@/types/fundraiser';

interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

const COLORS = {
  navyBlue: '#001f5b',
  carolinaBlue: '#4B9CD3',
  silver: '#C0C0C0',
  white: '#ffffff',
  lightGray: '#f5f5f5',
  green: '#16a34a',
  red: '#dc2626',
  orange: '#ea580c',
};

function baseTemplate(content: string, statusColor: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0; padding:0; font-family: Arial, Helvetica, sans-serif; background-color: ${COLORS.lightGray};">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: ${COLORS.lightGray}; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: ${COLORS.white}; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
          <!-- Header -->
          <tr>
            <td style="background-color: ${COLORS.navyBlue}; padding: 24px 32px; text-align: center;">
              <h1 style="color: ${COLORS.white}; margin: 0; font-size: 22px; font-weight: 600;">
                ASB Fundraiser Request Update
              </h1>
            </td>
          </tr>
          <!-- Status Bar -->
          <tr>
            <td style="background-color: ${statusColor}; padding: 8px 32px; text-align: center;">
              <span style="color: ${COLORS.white}; font-weight: 600; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">
                ${content.includes('Approved') ? 'APPROVED' : content.includes('Denied') ? 'DENIED' : 'REVISION NEEDED'}
              </span>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding: 32px;">
              ${content}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color: ${COLORS.lightGray}; padding: 16px 32px; text-align: center; border-top: 1px solid ${COLORS.silver};">
              <p style="color: #666; font-size: 12px; margin: 0;">
                This is an automated message from the ASB Fundraiser Request Manager.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function generateApprovedEmail(request: FundraiserRequest, vpName: string, personalNote?: string): EmailContent {
  const noteSection = personalNote
    ? `<p style="margin-top: 16px; padding: 12px 16px; background-color: ${COLORS.lightGray}; border-left: 4px solid ${COLORS.carolinaBlue}; border-radius: 4px; color: #333; font-style: italic;">"${personalNote}"<br><strong>— ${vpName}, ASB Vice President</strong></p>`
    : '';

  const html = baseTemplate(`
    <h2 style="color: ${COLORS.navyBlue}; margin: 0 0 16px 0; font-size: 18px;">Great News! Your Fundraiser Has Been Approved!</h2>
    <p style="color: #333; line-height: 1.6; margin: 0 0 16px 0;">
      Hello <strong>${request.contactName || request.organization}</strong>,
    </p>
    <p style="color: #333; line-height: 1.6; margin: 0 0 16px 0;">
      We're happy to let you know that your fundraiser request has been <strong style="color: ${COLORS.green};">approved</strong>! Here are the details:
    </p>
    <table width="100%" style="margin: 16px 0; border-collapse: collapse;">
      <tr><td style="padding: 8px 12px; background: ${COLORS.lightGray}; font-weight: 600; width: 40%;">Organization</td><td style="padding: 8px 12px; background: ${COLORS.lightGray};">${request.organization}</td></tr>
      <tr><td style="padding: 8px 12px; font-weight: 600;">Activity</td><td style="padding: 8px 12px;">${request.proposedActivity}</td></tr>
      <tr><td style="padding: 8px 12px; background: ${COLORS.lightGray}; font-weight: 600;">Event Date</td><td style="padding: 8px 12px; background: ${COLORS.lightGray};">${request.eventDate}</td></tr>
      <tr><td style="padding: 8px 12px; font-weight: 600;">Location</td><td style="padding: 8px 12px;">${request.eventLocation}</td></tr>
      <tr><td style="padding: 8px 12px; background: ${COLORS.lightGray}; font-weight: 600;">Time</td><td style="padding: 8px 12px; background: ${COLORS.lightGray};">${request.startTime}${request.endTime ? ' – ' + request.endTime : ''}</td></tr>
    </table>
    ${noteSection}
    <p style="color: #333; line-height: 1.6; margin: 16px 0 0 0;">
      Please proceed with your fundraiser plans. Good luck!
    </p>
  `, COLORS.green);

  return {
    subject: `Fundraiser Approved: ${request.proposedActivity} — ${request.organization}`,
    html,
    text: `Your fundraiser request "${request.proposedActivity}" for ${request.organization} has been APPROVED. Event Date: ${request.eventDate}, Location: ${request.eventLocation}.${personalNote ? ` Note from VP: ${personalNote}` : ''} Please proceed with your fundraiser plans.`,
  };
}

export function generateDeniedEmail(request: FundraiserRequest, vpName: string, personalNote?: string): EmailContent {
  const noteSection = personalNote
    ? `<p style="margin-top: 16px; padding: 12px 16px; background-color: ${COLORS.lightGray}; border-left: 4px solid ${COLORS.carolinaBlue}; border-radius: 4px; color: #333; font-style: italic;">"${personalNote}"<br><strong>— ${vpName}, ASB Vice President</strong></p>`
    : '';

  const html = baseTemplate(`
    <h2 style="color: ${COLORS.navyBlue}; margin: 0 0 16px 0; font-size: 18px;">Fundraiser Request Update</h2>
    <p style="color: #333; line-height: 1.6; margin: 0 0 16px 0;">
      Hello <strong>${request.contactName || request.organization}</strong>,
    </p>
    <p style="color: #333; line-height: 1.6; margin: 0 0 16px 0;">
      After careful review, your fundraiser request has been <strong style="color: ${COLORS.red};">denied</strong>.
    </p>
    <table width="100%" style="margin: 16px 0; border-collapse: collapse;">
      <tr><td style="padding: 8px 12px; background: ${COLORS.lightGray}; font-weight: 600; width: 40%;">Organization</td><td style="padding: 8px 12px; background: ${COLORS.lightGray};">${request.organization}</td></tr>
      <tr><td style="padding: 8px 12px; font-weight: 600;">Activity</td><td style="padding: 8px 12px;">${request.proposedActivity}</td></tr>
    </table>
    ${noteSection}
    <p style="color: #333; line-height: 1.6; margin: 16px 0 0 0;">
      If you have any questions, please reach out to the ASB Vice President directly.
    </p>
  `, COLORS.red);

  return {
    subject: `Fundraiser Denied: ${request.proposedActivity} — ${request.organization}`,
    html,
    text: `Your fundraiser request "${request.proposedActivity}" for ${request.organization} has been DENIED.${personalNote ? ` Reason: ${personalNote}` : ''} If you have questions, please reach out to the ASB Vice President.`,
  };
}

export function generateRevisionEmail(request: FundraiserRequest, vpName: string, revisionNotes: string): EmailContent {
  const html = baseTemplate(`
    <h2 style="color: ${COLORS.navyBlue}; margin: 0 0 16px 0; font-size: 18px;">Revision Needed for Your Fundraiser Request</h2>
    <p style="color: #333; line-height: 1.6; margin: 0 0 16px 0;">
      Hello <strong>${request.contactName || request.organization}</strong>,
    </p>
    <p style="color: #333; line-height: 1.6; margin: 0 0 16px 0;">
      Your fundraiser request needs some changes before it can be approved. Please review the notes below and resubmit.
    </p>
    <table width="100%" style="margin: 16px 0; border-collapse: collapse;">
      <tr><td style="padding: 8px 12px; background: ${COLORS.lightGray}; font-weight: 600; width: 40%;">Organization</td><td style="padding: 8px 12px; background: ${COLORS.lightGray};">${request.organization}</td></tr>
      <tr><td style="padding: 8px 12px; font-weight: 600;">Activity</td><td style="padding: 8px 12px;">${request.proposedActivity}</td></tr>
    </table>
    <div style="margin: 16px 0; padding: 16px; background-color: #fff7ed; border-left: 4px solid ${COLORS.orange}; border-radius: 4px;">
      <p style="margin: 0 0 8px 0; font-weight: 600; color: ${COLORS.orange};">What Needs to Change:</p>
      <p style="margin: 0; color: #333; line-height: 1.6;">${revisionNotes}</p>
      <p style="margin: 8px 0 0 0; font-weight: 600; color: #333;">— ${vpName}, ASB Vice President</p>
    </div>
    <p style="color: #333; line-height: 1.6; margin: 16px 0 0 0;">
      Please make the requested changes and submit a new request. Thank you!
    </p>
  `, COLORS.orange);

  return {
    subject: `Revision Needed: ${request.proposedActivity} — ${request.organization}`,
    html,
    text: `Your fundraiser request "${request.proposedActivity}" for ${request.organization} NEEDS REVISION. What needs to change: ${revisionNotes}. Please make the changes and resubmit. — ${vpName}, ASB Vice President`,
  };
}
