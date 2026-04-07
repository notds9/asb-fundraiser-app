import { google } from 'googleapis';
import path from 'path';
import { FundraiserRequest, RequestStatus } from '@/types/fundraiser';

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

function getAuth() {
  // Option 1: Use GOOGLE_CREDENTIALS env var (for Vercel deployment)
  // This contains the entire JSON key file as a single string
  if (process.env.GOOGLE_CREDENTIALS) {
    const credentials = JSON.parse(process.env.GOOGLE_CREDENTIALS);
    return new google.auth.GoogleAuth({
      credentials,
      scopes: SCOPES,
    });
  }

  // Option 2: Use JSON key file (for local development)
  const keyFilePath = process.env.GOOGLE_APPLICATION_CREDENTIALS
    || path.join(process.cwd(), 'asb-fundraiser-55d08cefee50.json');

  try {
    return new google.auth.GoogleAuth({
      keyFile: keyFilePath,
      scopes: SCOPES,
    });
  } catch {
    throw new Error('Google Sheets credentials not configured. Set GOOGLE_CREDENTIALS env var or provide a key file.');
  }
}

function getSheets() {
  return google.sheets({ version: 'v4', auth: getAuth() });
}

// Sheet name matches the user's existing sheet
const SHEET_NAME = process.env.GOOGLE_SHEET_NAME || '2025-2026 ORHS Clubs';

// Columns A-R mapping to the existing sheet structure + new contact columns
// A: Meeting Date, B: Status, C: Submission Date, D: Organization,
// E: Proposed Activity, F: Event Location, G: Event Date, H: Start Time,
// I: End Time, J: Proposed Amount Raised, K: Anticipated Expenses,
// L: ASB Representatives, M: Notes, N: Email,
// O: Contact Name, P: Contact Email, Q: Advisor Name, R: Advisor Email

function rowToRequest(row: string[], rowIndex: number): FundraiserRequest {
  return {
    id: String(rowIndex + 2), // Row number in sheet (1-indexed, +1 for header)
    meetingDate: row[0] || '',
    status: normalizeStatus(row[1] || ''),
    submissionDate: row[2] || '',
    organization: row[3] || '',
    proposedActivity: row[4] || '',
    eventLocation: row[5] || '',
    eventDate: row[6] || '',
    startTime: row[7] || '',
    endTime: row[8] || '',
    proposedAmountRaised: row[9] || '',
    anticipatedExpenses: row[10] || '',
    asbRepresentatives: row[11] || '',
    notes: row[12] || '',
    emailSent: row[13] || '',
    contactName: row[14] || '',
    contactEmail: row[15] || '',
    advisorName: row[16] || '',
    advisorEmail: row[17] || '',
  };
}

function normalizeStatus(raw: string): RequestStatus {
  const lower = raw.toLowerCase().trim();
  if (lower.startsWith('appro')) return 'Approved';
  if (lower.startsWith('deni')) return 'Denied';
  if (lower.startsWith('need') || lower.startsWith('revis')) return 'Needs Revision';
  if (lower === 'pending' || lower === '') return 'Pending';
  return 'Pending';
}

function requestToRow(request: FundraiserRequest): string[] {
  return [
    request.meetingDate,
    request.status,
    request.submissionDate,
    request.organization,
    request.proposedActivity,
    request.eventLocation,
    request.eventDate,
    request.startTime,
    request.endTime,
    request.proposedAmountRaised,
    request.anticipatedExpenses,
    request.asbRepresentatives,
    request.notes,
    request.emailSent,
    request.contactName,
    request.contactEmail,
    request.advisorName,
    request.advisorEmail,
  ];
}

export async function getAllRequests(): Promise<FundraiserRequest[]> {
  const sheets = getSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID!;

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `'${SHEET_NAME}'!A2:R`,
  });

  const rows = res.data.values || [];
  return rows.map((row, index) => rowToRequest(row, index));
}

export async function getRequestById(id: string): Promise<FundraiserRequest | null> {
  const requests = await getAllRequests();
  return requests.find(r => r.id === id) || null;
}

export async function addRequest(
  request: Omit<FundraiserRequest, 'id' | 'meetingDate' | 'status' | 'emailSent' | 'asbRepresentatives'>
): Promise<FundraiserRequest> {
  const sheets = getSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID!;

  const fullRequest: FundraiserRequest = {
    ...request,
    id: '0', // Will be assigned by row position
    meetingDate: '',
    status: 'Pending',
    asbRepresentatives: '',
    emailSent: '',
  };

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `'${SHEET_NAME}'!A:R`,
    valueInputOption: 'RAW',
    requestBody: { values: [requestToRow(fullRequest)] },
  });

  return fullRequest;
}

// Club directory columns: A=Status, B=Organization, C=Advisor, D=Advisor Email, E=President, F=President Email
const CONTACTS_SHEET_NAME = process.env.CLUB_DIRECTORY_SHEET_NAME || 'Club Charters';

export interface ClubContacts {
  advisorName: string;
  advisorEmail: string;
  contactName: string; // President name
  contactEmail: string; // President email
}

export async function lookupClubContacts(organization: string): Promise<ClubContacts | null> {
  const sheets = getSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID!;

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `'${CONTACTS_SHEET_NAME}'!A2:F`,
  });

  const rows = res.data.values || [];
  const orgLower = organization.toLowerCase().trim();

  for (const row of rows) {
    const rowOrg = (row[1] || '').toLowerCase().trim();
    if (rowOrg === orgLower) {
      return {
        advisorName: row[2] || '',
        advisorEmail: row[3] || '',
        contactName: row[4] || '',
        contactEmail: row[5] || '',
      };
    }
  }

  return null;
}

export async function updateRequest(
  id: string,
  updates: Partial<Pick<FundraiserRequest, 'status' | 'notes' | 'emailSent' | 'meetingDate' | 'contactName' | 'contactEmail' | 'advisorName' | 'advisorEmail'>>
): Promise<FundraiserRequest | null> {
  const sheets = getSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID!;

  // id is the sheet row number
  const sheetRow = parseInt(id, 10);
  if (isNaN(sheetRow)) return null;

  // Read the current row
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `'${SHEET_NAME}'!A${sheetRow}:R${sheetRow}`,
  });

  const rows = res.data.values;
  if (!rows || rows.length === 0) return null;

  const existing = rowToRequest(rows[0], sheetRow - 2);

  const updated: FundraiserRequest = {
    ...existing,
    ...updates,
  };

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `'${SHEET_NAME}'!A${sheetRow}:R${sheetRow}`,
    valueInputOption: 'RAW',
    requestBody: { values: [requestToRow(updated)] },
  });

  return updated;
}
