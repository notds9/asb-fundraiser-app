'use client';

import { useState } from 'react';
import Link from 'next/link';

interface FormData {
  organization: string;
  proposedActivity: string;
  eventLocation: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  proposedAmountRaised: string;
  anticipatedExpenses: string;
  contactName: string;
  contactEmail: string;
  advisorName: string;
  advisorEmail: string;
  notes: string;
}

const INITIAL_FORM: FormData = {
  organization: '',
  proposedActivity: '',
  eventLocation: '',
  eventDate: '',
  startTime: '',
  endTime: '',
  proposedAmountRaised: '',
  anticipatedExpenses: '',
  contactName: '',
  contactEmail: '',
  advisorName: '',
  advisorEmail: '',
  notes: '',
};

export default function AddRequest() {
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const updateField = (field: keyof FormData, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const required: (keyof FormData)[] = [
      'organization', 'proposedActivity', 'eventDate', 'eventLocation',
    ];

    for (const field of required) {
      if (!form[field].trim()) {
        setError('Please fill in all required fields.');
        return;
      }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (form.contactEmail && !emailRegex.test(form.contactEmail)) {
      setError('Please enter a valid contact email address.');
      return;
    }
    if (form.advisorEmail && !emailRegex.test(form.advisorEmail)) {
      setError('Please enter a valid advisor email address.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to submit');
      }

      setSuccess(true);
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-card rounded-2xl shadow-sm border border-silver-light p-8">
          <div className="w-16 h-16 bg-success-light rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-navy mb-2">Request Added!</h1>
          <p className="text-silver-dark mb-6">
            The fundraiser request has been added to the spreadsheet.
          </p>
          <div className="flex gap-3 justify-center">
            <Link
              href="/"
              className="px-6 py-2.5 bg-navy text-white rounded-lg font-medium hover:bg-navy-light transition-colors"
            >
              Back to Dashboard
            </Link>
            <button
              onClick={() => setSuccess(false)}
              className="px-6 py-2.5 bg-carolina text-white rounded-lg font-medium hover:bg-carolina-dark transition-colors"
            >
              Add Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/" className="text-sm text-carolina hover:text-carolina-dark mb-4 inline-block">
        ← Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-navy">Add Fundraiser Request</h1>
        <p className="text-silver-dark mt-1">
          Manually enter a fundraiser request from a paper form.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-danger-light border border-danger/20 text-danger rounded-xl p-4 mb-6">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Organization */}
        <div className="bg-card rounded-xl shadow-sm border border-silver-light p-6">
          <h2 className="text-lg font-semibold text-navy mb-4">Organization Info</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Organization (Club Name)"
              required
              value={form.organization}
              onChange={v => updateField('organization', v)}
              placeholder="e.g., Class of 28, KIWINS, Comp Cheer"
            />
            <FormField
              label="Contact Name"
              value={form.contactName}
              onChange={v => updateField('contactName', v)}
              placeholder="e.g., Club President name"
            />
            <FormField
              label="Contact Email"
              type="email"
              value={form.contactEmail}
              onChange={v => updateField('contactEmail', v)}
              placeholder="e.g., president@school.edu"
            />
            <FormField
              label="Advisor Name"
              value={form.advisorName}
              onChange={v => updateField('advisorName', v)}
              placeholder="e.g., Mr. Johnson"
            />
            <FormField
              label="Advisor Email"
              type="email"
              value={form.advisorEmail}
              onChange={v => updateField('advisorEmail', v)}
              placeholder="e.g., johnson@school.edu"
            />
          </div>
        </div>

        {/* Fundraiser Details */}
        <div className="bg-card rounded-xl shadow-sm border border-silver-light p-6">
          <h2 className="text-lg font-semibold text-navy mb-4">Fundraiser Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Proposed Activity"
              required
              value={form.proposedActivity}
              onChange={v => updateField('proposedActivity', v)}
              placeholder="e.g., Krispy Kreme Fundraiser, Bake Sale"
            />
            <FormField
              label="Event Location"
              required
              value={form.eventLocation}
              onChange={v => updateField('eventLocation', v)}
              placeholder="e.g., Theater/Pavilion, Gym, online"
            />
            <FormField
              label="Event Date"
              required
              value={form.eventDate}
              onChange={v => updateField('eventDate', v)}
              placeholder="e.g., April 07, 2026"
            />
            <FormField
              label="Start Time"
              value={form.startTime}
              onChange={v => updateField('startTime', v)}
              placeholder="e.g., 4:00 PM"
            />
            <FormField
              label="End Time"
              value={form.endTime}
              onChange={v => updateField('endTime', v)}
              placeholder="e.g., 8:00 PM"
            />
            <FormField
              label="Proposed Amount Raised"
              value={form.proposedAmountRaised}
              onChange={v => updateField('proposedAmountRaised', v)}
              placeholder="e.g., $1,500"
            />
            <FormField
              label="Anticipated Expenses"
              value={form.anticipatedExpenses}
              onChange={v => updateField('anticipatedExpenses', v)}
              placeholder="e.g., $300"
            />
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-foreground mb-1">
              Notes
            </label>
            <textarea
              value={form.notes}
              onChange={e => updateField('notes', e.target.value)}
              placeholder="Any additional details about the fundraiser..."
              rows={3}
              className="w-full px-4 py-2.5 border border-silver-light rounded-lg focus:outline-none focus:ring-2 focus:ring-carolina focus:border-transparent text-sm resize-none"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3 bg-carolina text-white rounded-lg font-medium hover:bg-carolina-dark transition-colors disabled:opacity-50 shadow-sm text-base"
          >
            {submitting ? 'Adding...' : 'Add Request'}
          </button>
        </div>
      </form>
    </div>
  );
}

function FormField({
  label,
  value,
  onChange,
  placeholder,
  required,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-foreground mb-1">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full px-4 py-2.5 border border-silver-light rounded-lg focus:outline-none focus:ring-2 focus:ring-carolina focus:border-transparent text-sm"
      />
    </div>
  );
}
