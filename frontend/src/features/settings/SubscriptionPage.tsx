import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  Users,
  FileText,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { labApi } from '@/api/labService';
import { useAuthStore } from '@/store/authStore';
import { LoadingSpinner, Badge, Card, CardHeader, CardTitle, CardContent } from '@/components/ui';

export const SubscriptionPage: React.FC = () => {
  const currentUser = useAuthStore((state) => state.user);

  const { data: sub, isLoading, error } = useQuery({
    queryKey: ['labSubscription'],
    queryFn: () => labApi.getSubscription(),
  });

  if (isLoading) {
    return <LoadingSpinner size="lg" label="Loading subscription & quota details..." />;
  }

  if (error || !sub) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
        <h3 className="font-bold text-slate-800 text-lg">Unable to load subscription details</h3>
        <p className="text-slate-500 text-sm mt-1">Please try again or contact support.</p>
      </div>
    );
  }

  const userPercent = Math.min(100, Math.round((sub.used_users / (sub.max_users || 1)) * 100));
  const reportPercent = Math.min(100, Math.round((sub.used_reports / (sub.max_reports || 1)) * 100));

  const formatExpiry = (isoString?: string | null) => {
    if (!isoString) return 'Lifetime Access / Not Configured';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return isoString;
    }
  };

  const supportEmail = 'support@trustmylab.in';
  const mailtoSubject = encodeURIComponent(`Subscription Extension Request - ${sub.lab_name} (${sub.lab_code})`);
  const mailtoBody = encodeURIComponent(
    `Hello Support Team,\n\nI would like to request an extension/upgrade for our laboratory subscription.\n\nLaboratory Name: ${sub.lab_name}\nTenant Code: ${sub.lab_code}\nCurrent Plan: ${sub.subscription_plan}\n\nRequested Details:\n[ ] Extend subscription duration\n[ ] Increase staff user quota (Current: ${sub.max_users})\n[ ] Increase PDF reports quota (Current: ${sub.max_reports})\n\nThank you,\n${currentUser?.full_name || 'Laboratory Administrator'}`
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <CreditCard className="w-7 h-7 text-brand-600" />
            Subscription & Resource Quota
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View active subscription plan, validity period, user headcount limits, and report generation allowances.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="brand">{sub.lab_code}</Badge>
          {sub.is_expired ? (
            <Badge variant="critical" dot>
              Subscription Expired
            </Badge>
          ) : sub.is_expiring_soon ? (
            <Badge variant="high" dot>
              Expiring Soon ({sub.remaining_days}d left)
            </Badge>
          ) : (
            <Badge variant="normal" dot>
              Active Plan
            </Badge>
          )}
        </div>
      </div>

      {/* Critical Status Banners */}
      {sub.is_expired && (
        <div className="p-4 bg-rose-50 border-2 border-rose-400 rounded-2xl flex items-start gap-3.5 shadow-sm">
          <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="font-extrabold text-rose-950 text-sm">Laboratory Subscription Expired</h4>
            <p className="text-xs text-rose-800 mt-1">
              Your subscription lapsed on <strong>{formatExpiry(sub.subscription_expires_at)}</strong>.
              New booking creation, user provisioning, and report sealing are restricted. Please contact support to renew your subscription immediately.
            </p>
            <div className="mt-3">
              <a
                href={`mailto:${supportEmail}?subject=${mailtoSubject}&body=${mailtoBody}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-rose-600 rounded-lg hover:bg-rose-700 shadow-xs"
              >
                <Mail className="w-3.5 h-3.5" /> Contact Support to Renew
              </a>
            </div>
          </div>
        </div>
      )}

      {!sub.is_expired && sub.is_expiring_soon && (
        <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-2xl flex items-start gap-3.5 shadow-sm">
          <Clock className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="font-extrabold text-amber-950 text-sm">
              Subscription Renewal Reminder — {sub.remaining_days} Days Remaining
            </h4>
            <p className="text-xs text-amber-800 mt-1">
              Your subscription for <strong>{sub.lab_name}</strong> will expire on{' '}
              <strong>{formatExpiry(sub.subscription_expires_at)}</strong>. Please extend your subscription before it expires to prevent service disruption.
            </p>
            <div className="mt-3">
              <a
                href={`mailto:${supportEmail}?subject=${mailtoSubject}&body=${mailtoBody}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-amber-600 rounded-lg hover:bg-amber-700 shadow-xs"
              >
                <Mail className="w-3.5 h-3.5" /> Extend Subscription
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Subscription Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Active Plan Overview */}
        <div className="p-6 bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl text-white shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-brand-400" /> Current Plan
            </span>
            <span className="px-2.5 py-0.5 bg-brand-500/20 text-brand-300 border border-brand-400/30 rounded-full text-[11px] font-bold">
              {sub.subscription_plan}
            </span>
          </div>

          <div>
            <span className="text-3xl font-black tracking-tight">{sub.subscription_plan}</span>
            <p className="text-xs text-slate-400 mt-1">Diagnostic Laboratory SaaS Subscription</p>
          </div>

          <div className="pt-4 border-t border-slate-700/60 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Expiry Date:
              </span>
              <strong className="text-white font-semibold">{formatExpiry(sub.subscription_expires_at)}</strong>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> Time Remaining:
              </span>
              <strong
                className={
                  sub.is_expired
                    ? 'text-rose-400 font-bold'
                    : sub.is_expiring_soon
                    ? 'text-amber-400 font-bold'
                    : 'text-emerald-400 font-bold'
                }
              >
                {sub.is_expired ? 'Expired' : `${sub.remaining_days ?? 'N/A'} Days Left`}
              </strong>
            </div>
          </div>
        </div>

        {/* Staff User Quota Card */}
        <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-600" /> Staff User Quota
            </h3>
            <span
              className={`text-xs font-extrabold px-2 py-0.5 rounded-md ${
                userPercent >= 100
                  ? 'bg-rose-100 text-rose-700'
                  : userPercent >= 75
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {sub.used_users} / {sub.max_users} Used
            </span>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  userPercent >= 100
                    ? 'bg-rose-500'
                    : userPercent >= 75
                    ? 'bg-amber-500'
                    : 'bg-brand-600'
                }`}
                style={{ width: `${userPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
              <span>{userPercent}% consumed</span>
              <span>{Math.max(0, sub.max_users - sub.used_users)} seats available</span>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            {sub.used_users >= sub.max_users ? (
              <span className="text-rose-600 font-medium flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                User limit reached. Contact support to add more staff.
              </span>
            ) : (
              `Allows up to ${sub.max_users} active clinical and administrative team members.`
            )}
          </p>

          <div className="pt-2">
            <Link
              to="/settings/staff"
              className="text-xs text-brand-600 hover:text-brand-800 font-bold inline-flex items-center gap-1"
            >
              Manage Staff Team →
            </Link>
          </div>
        </div>

        {/* PDF Reports Quota Card */}
        <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-600" /> PDF Reports Quota
            </h3>
            <span
              className={`text-xs font-extrabold px-2 py-0.5 rounded-md ${
                sub.is_reports_limit_reached
                  ? 'bg-rose-100 text-rose-700'
                  : sub.reports_near_limit
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {sub.used_reports} / {sub.max_reports} Used
            </span>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  sub.is_reports_limit_reached
                    ? 'bg-rose-500'
                    : sub.reports_near_limit
                    ? 'bg-amber-500'
                    : 'bg-teal-600'
                }`}
                style={{ width: `${reportPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
              <span>{reportPercent}% consumed</span>
              <span>{Math.max(0, sub.max_reports - sub.used_reports)} reports remaining</span>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            {sub.is_reports_limit_reached ? (
              <span className="text-rose-600 font-medium flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Report creation limit reached. Contact support to upgrade.
              </span>
            ) : sub.reports_near_limit ? (
              <span className="text-amber-600 font-medium flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Approaching report quota limit ({reportPercent}%).
              </span>
            ) : (
              `Allows up to ${sub.max_reports} finalized sealed medical PDF reports.`
            )}
          </p>

          <div className="pt-2">
            <Link
              to="/reports"
              className="text-xs text-brand-600 hover:text-brand-800 font-bold inline-flex items-center gap-1"
            >
              View Generated Reports →
            </Link>
          </div>
        </div>
      </div>

      {/* Support & Upgrade Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="w-5 h-5 text-brand-600" />
            Extend Subscription or Increase Quota
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-3">
              <p className="text-sm text-slate-600 leading-relaxed">
                Need more user logins, a higher volume of diagnostic PDF reports, or ready to extend your annual subscription?
                Our support team will upgrade your quota or renew your validity without interruption to your daily clinic operations.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={`mailto:${supportEmail}?subject=${mailtoSubject}&body=${mailtoBody}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-white bg-brand-600 rounded-xl hover:bg-brand-700 shadow-xs"
                >
                  <Mail className="w-4 h-4" /> Request Plan Extension via Email
                </a>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5 text-xs text-slate-600">
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Direct Support Contacts</h4>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>Support Email:</span>
                <strong className="text-slate-800">{supportEmail}</strong>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>Helpline / WhatsApp:</span>
                <strong className="text-slate-800">+91 99999 12345 (9 AM - 8 PM IST)</strong>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Instant turnaround on quota adjustments.</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
