/*
 * This hook calculates analytics metrics for a vendor's venues.
 * It reads all applications and figures out:
 *   - Which hirer has been accepted the most (most chosen)
 *   - Which hirer has been accepted the least (least chosen)
 *   - Which hirers have never been accepted (failed applicants)
 *   - A breakdown per hirer for charting (accepted, rejected, pending counts)
 */
import { useAuth } from '../context/AuthContext';
import { getApplications, getUsers, getVenues } from '../utils/localStorage';

export interface HirerBreakdown {
  name: string;
  accepted: number;
  rejected: number;
  pending: number;
}

export interface VendorAnalytics {
  mostChosen: { name: string; count: number } | null;
  leastChosen: { name: string; count: number } | null;
  failedApplicants: { name: string; totalApps: number }[];
  totalApplications: number;
  totalAccepted: number;
  // Per-hirer breakdown used to draw the bar chart
  hirerBreakdown: HirerBreakdown[];
  // Overall status counts used to draw the pie chart
  statusCounts: { accepted: number; rejected: number; pending: number };
}

export function useVendorAnalytics(): VendorAnalytics {
  const { user } = useAuth();

  // Return empty data if the current user is not a vendor
  if (!user || user.role !== 'vendor') {
    return {
      mostChosen: null,
      leastChosen: null,
      failedApplicants: [],
      totalApplications: 0,
      totalAccepted: 0,
      hirerBreakdown: [],
      statusCounts: { accepted: 0, rejected: 0, pending: 0 },
    };
  }

  const allApps = getApplications();
  const allUsers = getUsers();
  const allVenues = getVenues();

  // Only look at applications for this vendor's venues
  const vendorVenueIds = allVenues.filter(v => v.vendorId === user.id).map(v => v.id);
  const vendorApps = allApps.filter(a => vendorVenueIds.includes(a.venueId));

  // Count accepted, rejected, and pending per hirer using a Map for quick lookup
  const hirerStats = new Map<string, { total: number; accepted: number; rejected: number; pending: number }>();
  let totalAccepted = 0;
  let totalRejected = 0;
  let totalPending = 0;

  vendorApps.forEach(app => {
    const stats = hirerStats.get(app.hirerId) || { total: 0, accepted: 0, rejected: 0, pending: 0 };
    stats.total += 1;
    if (app.status === 'accepted') {
      stats.accepted += 1;
      totalAccepted += 1;
    } else if (app.status === 'rejected') {
      stats.rejected += 1;
      totalRejected += 1;
    } else {
      stats.pending += 1;
      totalPending += 1;
    }
    hirerStats.set(app.hirerId, stats);
  });

  let max = -1;
  let min = Infinity;
  let mostId: string | null = null;
  let leastId: string | null = null;
  const failed: { name: string; totalApps: number }[] = [];

  // Build the per-hirer breakdown array for the bar chart
  const hirerBreakdown: HirerBreakdown[] = [];

  hirerStats.forEach((stats, hirerId) => {
    const hirerName = allUsers.find(u => u.id === hirerId)?.name || 'Unknown';

    // Add this hirer's data to the chart breakdown
    hirerBreakdown.push({
      name: hirerName,
      accepted: stats.accepted,
      rejected: stats.rejected,
      pending: stats.pending,
    });

    if (stats.accepted > 0) {
      // Track the hirer with the highest number of accepted bookings
      if (stats.accepted > max) {
        max = stats.accepted;
        mostId = hirerId;
      }
      // Track the hirer with the lowest (but still > 0) accepted bookings
      if (stats.accepted < min) {
        min = stats.accepted;
        leastId = hirerId;
      }
    } else {
      // Hirers with no accepted bookings are considered failed applicants
      failed.push({ name: hirerName, totalApps: stats.total });
    }
  });

  const mostChosen = mostId
    ? { name: allUsers.find(u => u.id === mostId)?.name || 'Unknown', count: max }
    : null;

  const leastChosen = leastId
    ? { name: allUsers.find(u => u.id === leastId)?.name || 'Unknown', count: min }
    : null;

  return {
    mostChosen,
    leastChosen,
    failedApplicants: failed,
    totalApplications: vendorApps.length,
    totalAccepted,
    hirerBreakdown,
    statusCounts: { accepted: totalAccepted, rejected: totalRejected, pending: totalPending },
  };
}
