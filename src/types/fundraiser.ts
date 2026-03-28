export type RequestStatus = 'Pending' | 'Approved' | 'Denied' | 'Needs Revision';

export interface FundraiserRequest {
  id: string;                    // Row number (used internally)
  meetingDate: string;           // A: Meeting Date (Motion Date)
  status: RequestStatus;         // B: Status
  submissionDate: string;        // C: Submission Date
  organization: string;          // D: Organization (Club Name)
  proposedActivity: string;      // E: Proposed Activity
  eventLocation: string;         // F: Event Location
  eventDate: string;             // G: Event Date
  startTime: string;             // H: Start Time
  endTime: string;               // I: End Time
  proposedAmountRaised: string;  // J: Proposed Amount Raised
  anticipatedExpenses: string;   // K: Anticipated Expenses
  asbRepresentatives: string;    // L: ASB Representatives
  notes: string;                 // M: Notes
  emailSent: string;             // N: Email (Yes/blank)
  // Added columns for email notifications:
  contactName: string;           // O: Contact Name (club president)
  contactEmail: string;          // P: Contact Email
  advisorName: string;           // Q: Advisor Name
  advisorEmail: string;          // R: Advisor Email
}

export interface DashboardStats {
  total: number;
  pending: number;
  approved: number;
  denied: number;
  needsRevision: number;
}
