'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { FundraiserRequest, RequestStatus, DashboardStats } from '@/types/fundraiser';

const STATUS_STYLES: Record<RequestStatus, { bg: string; text: string; dot: string }> = {
  Pending: { bg: 'bg-pending-light', text: 'text-pending', dot: 'bg-pending' },
  Approved: { bg: 'bg-success-light', text: 'text-success', dot: 'bg-success' },
  Denied: { bg: 'bg-danger-light', text: 'text-danger', dot: 'bg-danger' },
  'Needs Revision': { bg: 'bg-warning-light', text: 'text-warning', dot: 'bg-warning' },
};

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-card rounded-xl p-5 shadow-sm border border-silver-light">
      <p className="text-sm text-silver-dark font-medium">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: RequestStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${style.bg} ${style.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}

export default function Dashboard() {
  const [requests, setRequests] = useState<FundraiserRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<RequestStatus | 'All'>('All');

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/requests');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setRequests(data.requests);
      setError('');
    } catch {
      setError('Unable to load requests. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const stats: DashboardStats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'Pending').length,
    approved: requests.filter(r => r.status === 'Approved').length,
    denied: requests.filter(r => r.status === 'Denied').length,
    needsRevision: requests.filter(r => r.status === 'Needs Revision').length,
  };

  const filtered = requests.filter(r => {
    const matchesSearch =
      !search ||
      r.organization.toLowerCase().includes(search.toLowerCase()) ||
      r.proposedActivity.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filterStatus === 'All' || r.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-navy">Dashboard</h1>
          <p className="text-silver-dark mt-1">Manage all fundraiser requests</p>
        </div>
        <Link
          href="/add"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-carolina text-white rounded-lg font-medium hover:bg-carolina-dark transition-colors shadow-sm"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Request Manually
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total Requests" value={stats.total} color="text-navy" />
        <StatCard label="Pending" value={stats.pending} color="text-pending" />
        <StatCard label="Approved" value={stats.approved} color="text-success" />
        <StatCard label="Denied" value={stats.denied} color="text-danger" />
        <StatCard label="Needs Revision" value={stats.needsRevision} color="text-warning" />
      </div>

      {/* Filters */}
      <div className="bg-card rounded-xl shadow-sm border border-silver-light p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by organization or activity..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full px-4 py-2.5 border border-silver-light rounded-lg focus:outline-none focus:ring-2 focus:ring-carolina focus:border-transparent text-sm"
            />
          </div>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as RequestStatus | 'All')}
            className="px-4 py-2.5 border border-silver-light rounded-lg focus:outline-none focus:ring-2 focus:ring-carolina focus:border-transparent text-sm bg-white"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Denied">Denied</option>
            <option value="Needs Revision">Needs Revision</option>
          </select>
          <button
            onClick={fetchRequests}
            className="px-4 py-2.5 text-sm font-medium text-carolina border border-carolina rounded-lg hover:bg-carolina hover:text-white transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-danger-light border border-danger/20 text-danger rounded-xl p-4 mb-6">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="text-center py-16">
          <div className="inline-block w-8 h-8 border-4 border-carolina border-t-transparent rounded-full animate-spin" />
          <p className="text-silver-dark mt-3">Loading requests...</p>
        </div>
      )}

      {/* Requests List */}
      {!loading && !error && (
        <>
          {filtered.length === 0 ? (
            <div className="text-center py-16 bg-card rounded-xl border border-silver-light">
              <svg className="mx-auto w-12 h-12 text-silver" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-silver-dark mt-3 font-medium">No requests found</p>
              <p className="text-silver text-sm mt-1">
                {search || filterStatus !== 'All'
                  ? 'Try adjusting your search or filters'
                  : 'Fundraiser requests will appear here when clubs submit them'}
              </p>
            </div>
          ) : (
            <div className="bg-card rounded-xl shadow-sm border border-silver-light overflow-hidden">
              {/* Table Header */}
              <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-silver-light/50 text-xs font-semibold text-silver-dark uppercase tracking-wider">
                <div className="col-span-3">Organization</div>
                <div className="col-span-3">Proposed Activity</div>
                <div className="col-span-2">Event Date</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2 text-right">Action</div>
              </div>

              {/* Table Rows */}
              {filtered.map(request => (
                <div
                  key={request.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 px-6 py-4 border-t border-silver-light hover:bg-blue-50/30 transition-colors"
                >
                  <div className="md:col-span-3">
                    <p className="font-semibold text-navy text-sm">{request.organization}</p>
                    <p className="text-xs text-silver-dark md:hidden mt-0.5">{request.proposedActivity}</p>
                  </div>
                  <div className="hidden md:block md:col-span-3">
                    <p className="text-sm text-foreground">{request.proposedActivity}</p>
                  </div>
                  <div className="hidden md:block md:col-span-2">
                    <p className="text-sm text-silver-dark">{request.eventDate}</p>
                  </div>
                  <div className="md:col-span-2 flex items-center gap-2">
                    <StatusBadge status={request.status} />
                    {request.emailSent === 'Yes' && (
                      <span title="Email sent">
                        <svg className="w-4 h-4 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </span>
                    )}
                  </div>
                  <div className="md:col-span-2 flex justify-start md:justify-end">
                    <Link
                      href={`/request/${request.id}`}
                      className="text-sm font-medium text-carolina hover:text-carolina-dark transition-colors"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="text-xs text-silver-dark mt-4 text-center">
            Showing {filtered.length} of {requests.length} requests
          </p>
        </>
      )}
    </div>
  );
}
