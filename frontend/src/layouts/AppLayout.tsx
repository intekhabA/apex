import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Clock } from 'lucide-react';
import { Navbar, Sidebar } from '@/components/common';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { labApi } from '@/api/labService';

export const AppLayout: React.FC = () => {
  const { isSidebarOpenMobile, setSidebarOpenMobile } = useUIStore();
  const user = useAuthStore((state) => state.user);
  const isLabUser = Boolean(user?.lab_id && user?.role !== 'PATIENT' && user?.role !== 'SUPER_ADMIN');

  const { data: sub } = useQuery({
    queryKey: ['labSubscription'],
    queryFn: () => labApi.getSubscription(),
    enabled: isLabUser,
    staleTime: 60 * 1000,
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />
      <div className="flex-1 flex relative">
        {/* Mobile Backdrop Overlay */}
        {isSidebarOpenMobile && (
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-30 md:hidden transition-opacity"
            onClick={() => setSidebarOpenMobile(false)}
          />
        )}
        <Sidebar />
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Global Subscription / Quota Banners for Lab Tenants */}
            {isLabUser && sub && (
              <>
                {sub.is_expired ? (
                  <div className="mb-6 p-4 rounded-2xl bg-rose-600 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md animate-in fade-in duration-300">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="w-5 h-5 text-white shrink-0" />
                      <div>
                        <span className="font-extrabold text-sm block">Laboratory Subscription Expired</span>
                        <span className="text-xs text-rose-100">
                          Your laboratory subscription has lapsed. Operational actions are restricted. Please contact support to renew.
                        </span>
                      </div>
                    </div>
                    <Link
                      to="/settings/subscription"
                      className="shrink-0 px-3.5 py-1.5 bg-white text-rose-700 hover:bg-rose-50 font-bold text-xs rounded-xl shadow-xs transition-colors text-center"
                    >
                      View Renewal Options →
                    </Link>
                  </div>
                ) : sub.is_expiring_soon ? (
                  <div className="mb-6 p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="text-xs font-medium">
                        <strong>Subscription Renewal Alert:</strong> Your plan will expire in{' '}
                        <strong>{sub.remaining_days} days</strong>. Please extend your subscription before it lapses.
                      </span>
                    </div>
                    <Link
                      to="/settings/subscription"
                      className="shrink-0 text-xs font-bold text-amber-800 hover:text-amber-950 underline"
                    >
                      Extend Subscription →
                    </Link>
                  </div>
                ) : null}

                {sub.is_reports_limit_reached ? (
                  <div className="mb-6 p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span className="text-xs font-medium">
                        <strong>PDF Report Limit Reached ({sub.used_reports}/{sub.max_reports}):</strong> Report sealing quota is exhausted. Please contact support to increase your quota.
                      </span>
                    </div>
                    <Link
                      to="/settings/subscription"
                      className="shrink-0 text-xs font-bold text-rose-800 hover:text-rose-950 underline"
                    >
                      Upgrade Quota →
                    </Link>
                  </div>
                ) : sub.reports_near_limit ? (
                  <div className="mb-6 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="text-xs font-medium">
                        <strong>PDF Report Quota Notice:</strong> You have used {sub.used_reports} of {sub.max_reports} reports ({sub.max_reports - sub.used_reports} remaining).
                      </span>
                    </div>
                    <Link
                      to="/settings/subscription"
                      className="shrink-0 text-xs font-bold text-amber-800 hover:text-amber-950 underline"
                    >
                      View Details →
                    </Link>
                  </div>
                ) : null}
              </>
            )}

            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
