import nodemailer from 'nodemailer';

function getTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    throw new Error('Gmail credentials not configured');
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
}

interface SendEmailParams {
  to: string[];
  subject: string;
  html: string;
  text: string;
}

export async function sendEmail({ to, subject, html, text }: SendEmailParams): Promise<void> {
  const transporter = getTransporter();
  const vpEmail = process.env.GMAIL_USER!;

  await transporter.sendMail({
    from: `"ASB Vice President" <${vpEmail}>`,
    to: to.join(', '),
    subject,
    html,
    text,
  });
}
