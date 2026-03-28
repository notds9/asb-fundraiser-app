import { NextResponse } from 'next/server';
import { google } from 'googleapis';
import path from 'path';

export async function GET() {
  const info: Record<string, string> = {};

  try {
    const keyFilePath = path.join(process.cwd(), 'asb-fundraiser-55d08cefee50.json');
    info.keyFilePath = keyFilePath;

    const auth = new google.auth.GoogleAuth({
      keyFile: keyFilePath,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    info.step = 'authenticating...';
    const client = await auth.getClient();
    info.step = 'auth success!';

    const sheets = google.sheets({ version: 'v4', auth: client as never });
    const sheetName = process.env.GOOGLE_SHEET_NAME || 'Sheet1';
    const spreadsheetId = process.env.GOOGLE_SHEETS_ID!;

    info.step = 'reading sheet...';
    info.sheetName = sheetName;
    info.spreadsheetId = spreadsheetId;

    const res = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `'${sheetName}'!A1:R3`,
    });

    info.step = 'sheet read success!';
    info.rowCount = String(res.data.values?.length || 0);
    info.firstRow = JSON.stringify(res.data.values?.[0] || []);

    return NextResponse.json({ status: 'ok', info });
  } catch (error) {
    const err = error as Error;
    return NextResponse.json({
      status: 'error',
      info,
      error: err.message,
      stack: err.stack?.split('\n').slice(0, 5),
    });
  }
}
