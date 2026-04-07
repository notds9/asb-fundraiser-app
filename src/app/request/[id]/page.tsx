'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { FundraiserRequest, RequestStatus } from '@/types/fundraiser';

const STATUS_COLORS: Record<RequestStatus, string> = {
  Pending: 'bg-pending-light text-pending border-pending/20',
  Approved: 'bg-success-light text-success border-success/20',
  Denied: 'bg-danger-light text-danger border-danger/20',
  'Needs Revision': 'bg-warning-light text-warning border-warning/20',
};

export default function RequestDetail() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [request, setRequest] = useState<FundraiserRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [notes, setNotes] = useState('');
  const [personalNote, setPersonalNote] = useState('');
  const [showEmailPreview, setShowEmailPreview] = useState(false);
  const [pendingAction, setPendingAction] = useState<RequestStatus | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [advisorName, setAdvisorName] = useState('');
  const [advisorEmail, setAdvisorEmail] = useState('');
  const [savingContacts, setSavingContacts] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);

  const fetchRequest = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/requests/${id}`);
      if (!res.ok) throw new Error('Not found');
      const data = await res.json();
      const req = data.request;
      setRequest(req);
      setNotes(req.notes || '');
      setContactName(req.contactName || '');
      setContactEmail(req.contactEmail || '');
      setAdvisorName(req.advisorName || '');
      setAdvisorEmail(req.advisorEmail || '');

      // Auto-fill from Sheet2 if contact fields are empty
      if (req.organization && (!req.contactName && !req.advisorName && !req.advisorEmail)) {
        try {
          const lookupRes = await fetch(`/api/lookup-contacts?organization=${encodeURIComponent(req.organization)}`);
          if (lookupRes.ok) {
            const lookupData = await lookupRes.json();
            if (lookupData.contacts) {
              const c = lookupData.contacts;
              if (c.contactName) setContactName(c.contactName);
              if (c.contactEmail) setContactEmail(c.contactEmail);
              if (c.advisorName) setAdvisorName(c.advisorName);
              if (c.advisorEmail) setAdvisorEmail(c.advisorEmail);
            }
          }
        } catch {
          // Silently fail — VP can still fill in manually
        }
      }
    } catch {
      setError('Unable to find this request.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRequest();
  }, [fetchRequest]);

  const handleAction = (action: RequestStatus) => {
    if (action === 'Needs Revision' && !notes.trim()) {
      setError('Please add revision notes explaining what needs to change.');
      return;
    }
    setError('');
    setPendingAction(action);
    setShowEmailPreview(true);
  };

  const confirmAndSend = async () => {
    if (!pendingAction || !request) return;

    try {
      setUpdating(true);
      setError('');

      // Update the request status
      const updateRes = await fetch(`/api/requests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: pendingAction,
          notes: notes.trim(),
        }),
      });

      if (!updateRes.ok) {
        const data = await updateRes.json();
        throw new Error(data.error || 'Failed to update');
      }

      // Save contact info first so the email API picks up the latest
      await fetch(`/api/requests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contactName, contactEmail, advisorName, advisorEmail }),
      });

      // Send the email (only if there are email addresses)
      if (contactEmail || advisorEmail) {
        setSendingEmail(true);
        const emailRes = await fetch('/api/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requestId: id,
            personalNote: personalNote.trim() || undefined,
          }),
        });

        if (!emailRes.ok) {
          const data = await emailRes.json();
          throw new Error(data.error || 'Failed to send email');
        }

        setSuccessMessage(
          pendingAction === 'Approved'
            ? 'Request approved and email sent!'
            : pendingAction === 'Denied'
            ? 'Request denied and email sent.'
            : 'Revision request sent!'
        );
      } else {
        setSuccessMessage(
          pendingAction === 'Approved'
            ? 'Request approved! (No email sent — no contact email on file)'
            : pendingAction === 'Denied'
            ? 'Request denied. (No email sent — no contact email on file)'
            : 'Marked as needs revision. (No email sent — no contact email on file)'
        );
      }

      setShowEmailPreview(false);
      setPendingAction(null);
      setPersonalNote('');
      setNotes('');
      await fetchRequest();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setUpdating(false);
      setSendingEmail(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-carolina border-t-transparent rounded-full animate-spin" />
        <p className="text-silver-dark mt-3">Loading request details...</p>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-danger font-medium">{error || 'Request not found.'}</p>
        <Link href="/" className="text-carolina hover:underline mt-4 inline-block">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  const hasEmails = contactEmail || advisorEmail;

  const lookupContacts = async () => {
    if (!request?.organization) return;
    try {
      setLookingUp(true);
      setError('');
      const res = await fetch(`/api/lookup-contacts?organization=${encodeURIComponent(request.organization)}`);
      if (!res.ok) throw new Error('Lookup failed');
      const data = await res.json();
      if (data.contacts) {
        const c = data.contacts;
        if (c.contactName) setContactName(c.contactName);
        if (c.contactEmail) setContactEmail(c.contactEmail);
        if (c.advisorName) setAdvisorName(c.advisorName);
        if (c.advisorEmail) setAdvisorEmail(c.advisorEmail);
        setSuccessMessage('Contact info loaded from club directory!');
      } else {
        setError(`No match found for "${request.organization}" in the club directory.`);
      }
    } catch {
      setError('Unable to look up contacts. Please try again.');
    } finally {
      setLookingUp(false);
    }
  };

  const saveContacts = async () => {
    try {
      setSavingContacts(true);
      setError('');
      const res = await fetch(`/api/requests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contactName, contactEmail, advisorName, advisorEmail }),
      });
      if (!res.ok) throw new Error('Failed to save');
      setSuccessMessage('Contact information saved!');
      await fetchRequest();
    } catch {
      setError('Unable to save contact information. Please try again.');
    } finally {
      setSavingContacts(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <Link href="/" className="text-sm text-carolina hover:text-carolina-dark mb-6 inline-block">
        ← Back to Dashboard
      </Link>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-success-light border border-success/20 text-success rounded-xl p-4 mb-6 flex items-center gap-2">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {successMessage}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-danger-light border border-danger/20 text-danger rounded-xl p-4 mb-6">
          {error}
        </div>
      )}

      {/* Request Header */}
      <div className="bg-card rounded-xl shadow-sm border border-silver-light p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-navy">{request.proposedActivity}</h1>
            <p className="text-silver-dark mt-1">by {request.organization}</p>
          </div>
          <div className={`inline-flex items-center px-4 py-2 rounded-lg border font-semibold text-sm ${STATUS_COLORS[request.status]}`}>
            {request.status}
            {request.emailSent === 'Yes' && ' (Email Sent)'}
          </div>
        </div>
      </div>

      {/* Request Details */}
      <div className="bg-card rounded-xl shadow-sm border border-silver-light p-6 mb-6">
        <h2 className="text-lg font-semibold text-navy mb-4">Request Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DetailItem label="Organization" value={request.organization} />
          <DetailItem label="Proposed Activity" value={request.proposedActivity} />
          <DetailItem label="Event Date" value={request.eventDate} />
          <DetailItem label="Event Location" value={request.eventLocation} />
          <DetailItem label="Start Time" value={request.startTime || 'Not specified'} />
          <DetailItem label="End Time" value={request.endTime || 'Not specified'} />
          <DetailItem label="Proposed Amount Raised" value={request.proposedAmountRaised || 'Not specified'} />
          <DetailItem label="Anticipated Expenses" value={request.anticipatedExpenses || 'Not specified'} />
          <DetailItem label="ASB Representatives" value={request.asbRepresentatives || 'Not assigned'} />
          <DetailItem label="Submission Date" value={request.submissionDate} />
          {request.contactName && (
            <DetailItem label="Contact" value={`${request.contactName}${request.contactEmail ? ` (${request.contactEmail})` : ''}`} />
          )}
          {request.advisorName && (
            <DetailItem label="Advisor" value={`${request.advisorName}${request.advisorEmail ? ` (${request.advisorEmail})` : ''}`} />
          )}
          {request.notes && (
            <div className="sm:col-span-2">
              <DetailItem label="Notes" value={request.notes} />
            </div>
          )}
        </div>
        {request.meetingDate && (
          <div className="mt-4 pt-4 border-t border-silver-light text-xs text-silver-dark">
            Meeting Date: {request.meetingDate}
          </div>
        )}
      </div>

      {/* Contact Information */}
      <div className="bg-card rounded-xl shadow-sm border border-silver-light p-6 mb-6">
        <h2 className="text-lg font-semibold text-navy mb-4">Contact Information</h2>
        <p className="text-sm text-silver-dark mb-4">
          Email addresses are needed to send notifications. Add them here if they&apos;re not on the paper form.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-silver-dark uppercase tracking-wide mb-1">Contact Name</label>
            <input
              type="text"
              value={contactName}
              onChange={e => setContactName(e.target.value)}
              placeholder="e.g., Club President name"
              className="w-full px-4 py-2.5 border border-silver-light rounded-lg focus:outline-none focus:ring-2 focus:ring-carolina focus:border-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-silver-dark uppercase tracking-wide mb-1">Contact Email</label>
            <input
              type="email"
              value={contactEmail}
              onChange={e => setContactEmail(e.target.value)}
              placeholder="e.g., president@school.edu"
              className="w-full px-4 py-2.5 border border-silver-light rounded-lg focus:outline-none focus:ring-2 focus:ring-carolina focus:border-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-silver-dark uppercase tracking-wide mb-1">Advisor Name</label>
            <input
              type="text"
              value={advisorName}
              onChange={e => setAdvisorName(e.target.value)}
              placeholder="e.g., Mr. Johnson"
              className="w-full px-4 py-2.5 border border-silver-light rounded-lg focus:outline-none focus:ring-2 focus:ring-carolina focus:border-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-silver-dark uppercase tracking-wide mb-1">Advisor Email</label>
            <input
              type="email"
              value={advisorEmail}
              onChange={e => setAdvisorEmail(e.target.value)}
              placeholder="e.g., advisor@school.edu"
              className="w-full px-4 py-2.5 border border-silver-light rounded-lg focus:outline-none focus:ring-2 focus:ring-carolina focus:border-transparent text-sm"
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-3">
          <button
            onClick={lookupContacts}
            disabled={lookingUp}
            className="px-5 py-2 bg-navy/10 text-navy rounded-lg font-medium text-sm hover:bg-navy/20 transition-colors disabled:opacity-50"
          >
            {lookingUp ? 'Looking up...' : 'Auto-fill from Club Directory'}
          </button>
          <button
            onClick={saveContacts}
            disabled={savingContacts}
            className="px-5 py-2 bg-carolina text-white rounded-lg font-medium text-sm hover:bg-carolina-dark transition-colors disabled:opacity-50 shadow-sm"
          >
            {savingContacts ? 'Saving...' : 'Save Contact Info'}
          </button>
        </div>
      </div>

      {/* Action Section */}
        <div className="bg-card rounded-xl shadow-sm border border-silver-light p-6 mb-6">
          <h2 className="text-lg font-semibold text-navy mb-4">Take Action</h2>

          {!hasEmails && (
            <div className="bg-warning-light border border-warning/20 text-warning rounded-lg p-3 mb-4 text-sm">
              No contact email on file. The status will be updated in the spreadsheet, but no email notification will be sent.
            </div>
          )}

          {/* Notes */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-foreground mb-1">
              Notes (required for revision requests)
            </label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Add notes about this request..."
              rows={3}
              className="w-full px-4 py-2.5 border border-silver-light rounded-lg focus:outline-none focus:ring-2 focus:ring-carolina focus:border-transparent text-sm resize-none"
            />
          </div>

          {/* Inline Error (visible near the buttons) */}
          {error && (
            <div className="bg-danger-light border border-danger/20 text-danger rounded-lg p-3 mb-4 text-sm">
              {error}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleAction('Approved')}
              disabled={updating}
              className="px-6 py-2.5 bg-success text-white rounded-lg font-medium hover:bg-success/90 transition-colors disabled:opacity-50 shadow-sm"
            >
              Approve
            </button>
            <button
              onClick={() => handleAction('Denied')}
              disabled={updating}
              className="px-6 py-2.5 bg-danger text-white rounded-lg font-medium hover:bg-danger/90 transition-colors disabled:opacity-50 shadow-sm"
            >
              Deny
            </button>
            <button
              onClick={() => handleAction('Needs Revision')}
              disabled={updating}
              className="px-6 py-2.5 bg-warning text-white rounded-lg font-medium hover:bg-warning/90 transition-colors disabled:opacity-50 shadow-sm"
            >
              Request Revision
            </button>
          </div>
        </div>

      {/* Email Preview Modal */}
      {showEmailPreview && pendingAction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-lg font-bold text-navy mb-1">
                {hasEmails ? 'Preview Email' : 'Confirm Action'}
              </h2>
              {hasEmails ? (
                <p className="text-sm text-silver-dark mb-4">
                  This email will be sent to {[request.contactEmail, request.advisorEmail].filter(Boolean).join(' and ')}
                </p>
              ) : (
                <p className="text-sm text-silver-dark mb-4">
                  No email will be sent (no contact emails on file). The status will be updated in the spreadsheet.
                </p>
              )}

              {/* Email Preview */}
              {hasEmails && (
                <div className="border border-silver-light rounded-lg p-4 mb-4 bg-silver-light/30">
                  <p className="text-xs text-silver-dark mb-1">Subject:</p>
                  <p className="text-sm font-medium mb-3">
                    {pendingAction === 'Approved' && `Fundraiser Approved: ${request.proposedActivity}`}
                    {pendingAction === 'Denied' && `Fundraiser Denied: ${request.proposedActivity}`}
                    {pendingAction === 'Needs Revision' && `Revision Needed: ${request.proposedActivity}`}
                  </p>
                  <p className="text-xs text-silver-dark mb-1">Message:</p>
                  <div className="text-sm text-foreground space-y-2">
                    <p>Hello {request.contactName || request.organization},</p>
                    {pendingAction === 'Approved' && (
                      <p>Your fundraiser request <strong>{request.proposedActivity}</strong> for <strong>{request.organization}</strong> has been <strong className="text-success">approved</strong>!</p>
                    )}
                    {pendingAction === 'Denied' && (
                      <p>Your fundraiser request <strong>{request.proposedActivity}</strong> for <strong>{request.organization}</strong> has been <strong className="text-danger">denied</strong>.</p>
                    )}
                    {pendingAction === 'Needs Revision' && (
                      <>
                        <p>Your fundraiser request <strong>{request.proposedActivity}</strong> needs some changes.</p>
                        <p className="bg-warning-light p-3 rounded border-l-4 border-warning"><strong>What needs to change:</strong> {notes}</p>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Personal Note */}
              {hasEmails && pendingAction !== 'Needs Revision' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Add a personal note (optional)
                  </label>
                  <textarea
                    value={personalNote}
                    onChange={e => setPersonalNote(e.target.value)}
                    placeholder="Add a personal message to include in the email..."
                    rows={2}
                    className="w-full px-4 py-2.5 border border-silver-light rounded-lg focus:outline-none focus:ring-2 focus:ring-carolina focus:border-transparent text-sm resize-none"
                  />
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setShowEmailPreview(false);
                    setPendingAction(null);
                    setPersonalNote('');
                  }}
                  disabled={updating}
                  className="px-4 py-2 text-sm font-medium text-silver-dark hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmAndSend}
                  disabled={updating}
                  className="px-6 py-2.5 bg-carolina text-white rounded-lg font-medium hover:bg-carolina-dark transition-colors disabled:opacity-50 shadow-sm"
                >
                  {updating
                    ? sendingEmail
                      ? 'Sending Email...'
                      : 'Updating...'
                    : hasEmails
                    ? 'Confirm & Send Email'
                    : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-silver-dark uppercase tracking-wide">{label}</p>
      <p className="text-sm text-foreground mt-0.5">{value}</p>
    </div>
  );
}
