'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Settings() {
  const [saved, setSaved] = useState(false);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/" className="text-sm text-carolina hover:text-carolina-dark mb-6 inline-block">
        ← Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-navy">Settings</h1>
        <p className="text-silver-dark mt-1">
          Configure the Fundraiser Request Manager
        </p>
      </div>

      {saved && (
        <div className="bg-success-light border border-success/20 text-success rounded-xl p-4 mb-6 flex items-center gap-2">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Settings information noted. To update the actual configuration, see the setup guide below.
        </div>
      )}

      {/* Current Configuration */}
      <div className="bg-card rounded-xl shadow-sm border border-silver-light p-6 mb-6">
        <h2 className="text-lg font-semibold text-navy mb-4">Current Setup</h2>
        <p className="text-sm text-silver-dark mb-4">
          The app is configured through environment variables. Here&apos;s what&apos;s currently set up:
        </p>
        <div className="space-y-3">
          <InfoRow label="VP Name" value={process.env.NEXT_PUBLIC_VP_NAME || 'Set in environment'} />
          <InfoRow label="VP Email" value={process.env.NEXT_PUBLIC_VP_EMAIL || 'Set in environment'} />
          <InfoRow label="Google Sheet" value={process.env.NEXT_PUBLIC_SHEET_STATUS || 'Connected'} />
        </div>
      </div>

      {/* Yearly Handoff Guide */}
      <div className="bg-card rounded-xl shadow-sm border border-silver-light p-6 mb-6">
        <h2 className="text-lg font-semibold text-navy mb-4">Yearly VP Handoff Guide</h2>
        <p className="text-sm text-silver-dark mb-4">
          When a new Vice President takes over each March, follow these steps:
        </p>
        <ol className="space-y-4 text-sm">
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-7 h-7 bg-carolina text-white rounded-full flex items-center justify-center font-bold text-xs">1</span>
            <div>
              <p className="font-medium text-foreground">Get access to the Google Sheet</p>
              <p className="text-silver-dark mt-0.5">Ask the outgoing VP or your advisor to share the fundraiser tracking spreadsheet with your Google account.</p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-7 h-7 bg-carolina text-white rounded-full flex items-center justify-center font-bold text-xs">2</span>
            <div>
              <p className="font-medium text-foreground">Set up an App Password for Gmail</p>
              <p className="text-silver-dark mt-0.5">
                Enable 2-factor authentication on your Google account, then create an App Password.
                Go to your Google Account → Security → 2-Step Verification → App Passwords.
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-7 h-7 bg-carolina text-white rounded-full flex items-center justify-center font-bold text-xs">3</span>
            <div>
              <p className="font-medium text-foreground">Update the app settings</p>
              <p className="text-silver-dark mt-0.5">
                Go to the hosting dashboard (Vercel) and update the environment variables:
              </p>
              <ul className="mt-2 space-y-1 text-silver-dark">
                <li>• <strong>VP_NAME</strong> — Your full name</li>
                <li>• <strong>GMAIL_USER</strong> — Your email address</li>
                <li>• <strong>GMAIL_APP_PASSWORD</strong> — The App Password you created</li>
              </ul>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-7 h-7 bg-carolina text-white rounded-full flex items-center justify-center font-bold text-xs">4</span>
            <div>
              <p className="font-medium text-foreground">Test it out</p>
              <p className="text-silver-dark mt-0.5">Submit a test request and try approving it to make sure emails are sending from your account.</p>
            </div>
          </li>
        </ol>
      </div>

      {/* Quick Links */}
      <div className="bg-card rounded-xl shadow-sm border border-silver-light p-6">
        <h2 className="text-lg font-semibold text-navy mb-4">Quick Links</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/"
            className="flex items-center gap-3 p-3 rounded-lg border border-silver-light hover:bg-silver-light/30 transition-colors"
          >
            <span className="text-2xl">📊</span>
            <div>
              <p className="font-medium text-sm text-foreground">Dashboard</p>
              <p className="text-xs text-silver-dark">View all requests</p>
            </div>
          </Link>
          <a
            href="https://forms.gle/Hgasm1VAnTd49fhPA"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 rounded-lg border border-silver-light hover:bg-silver-light/30 transition-colors"
          >
            <span className="text-2xl">📝</span>
            <div>
              <p className="font-medium text-sm text-foreground">Submit Form</p>
              <p className="text-xs text-silver-dark">Share with clubs</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-silver-light last:border-0">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <span className="text-sm text-silver-dark">{value}</span>
    </div>
  );
}
