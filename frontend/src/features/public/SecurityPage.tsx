import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Fingerprint,
  FileText,
  Server,
  KeyRound,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  QrCode,
} from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { PUBLIC_ROUTES_SEO } from '@/data/seoConfig';

export const SecurityPage: React.FC = () => {
  useSEO(PUBLIC_ROUTES_SEO['/security']);

  const securityPillars = [
    {
      icon: Server,
      title: 'Multi-Tenant ORM & Row-Level Isolation',
      body: 'Every laboratory operates within an isolated tenant scope enforced via mandatory lab_id foreign-key scoping and backend verification middleware (verify_tenant_access). Patient records, sample barcodes, test catalogs, and financial ledgers can never cross laboratory boundaries.',
    },
    {
      icon: Lock,
      title: 'TLS 1.3 In-Transit & AES-256 At-Rest Encryption',
      body: 'All API traffic, PDF report downloads, and workstation logins run strictly over HTTPS with TLS 1.2/1.3 and HSTS protection. Sensitive clinical data and backups are protected with AES-256 encryption at rest.',
    },
    {
      icon: Fingerprint,
      title: 'Cryptographic HMAC SHA-256 Report Sealing',
      body: 'Once a pathologist or radiologist approves and finalizes a report, TrustMyLab computes an HMAC SHA-256 signature over the laboratory ID, report ID, patient ID, test ID, version number, and finalization status. Any tampered PDF fails online QR verification immediately.',
    },
    {
      icon: KeyRound,
      title: 'Granular 12-Module Role-Based Access Control',
      body: 'Administrators assign module-level permissions across Dashboard, Patients, Bookings, Samples, Results, Reports, Templates, Invoices, Expenses, Doctor Commissions, Tests, and Notifications. Every mutation is recorded in an immutable audit log with actor, IP, and timestamp.',
    },
  ];

  const complianceTable = [
    {
      control: 'ISO 15189 Medical Laboratory Alignment',
      implementation: 'Immutable finalized reports, formal Version 2+ amendment snapshots, signatory qualification & registration seals, sample chain-of-custody tracking.',
      status: 'Enforced',
    },
    {
      control: 'HIPAA & Patient Privacy Safeguards',
      implementation: 'Masked patient identifiers on public QR verification, strict RBAC, encrypted transport (TLS 1.3), and deactivated user token invalidation.',
      status: 'Enforced',
    },
    {
      control: 'API & Integration Security',
      implementation: 'JWT Bearer authentication with short-lived access tokens, rotating refresh tokens, and tenant-verified REST endpoints under /api/.',
      status: 'Active',
    },
    {
      control: 'Infrastructure Availability',
      implementation: 'Automated daily encrypted backups, containerized backend & MySQL isolation, and 99.99% enterprise SLA availability.',
      status: '99.99% Uptime',
    },
  ];

  return (
    <div className="font-sans space-y-20 pb-20">
      {/* HERO */}
      <section className="relative overflow-hidden pt-12 pb-20 bg-gradient-to-b from-slate-900 via-brand-950 to-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-brand-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            <span>Security Whitepaper, API &amp; Compliance Architecture</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Enterprise Healthcare Security &amp;{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-brand-400 to-teal-300">
              ISO 15189 / HIPAA Alignment
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Built for clinical trust from the database layer up. Explore TrustMyLab multi-tenant cryptographic isolation, tamper-proof HMAC SHA-256 PDF verification, audit trails, REST API specifications, and privacy commitments.
          </p>
        </div>
      </section>

      {/* SECURITY PILLARS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {securityPillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <article
                key={idx}
                className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4"
              >
                <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">{pillar.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{pillar.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* COMPLIANCE TABLE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-center">
          Compliance &amp; Security Control Matrix
        </h2>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="py-4 px-6 font-bold">Compliance Domain</th>
                  <th className="py-4 px-6 font-bold">Architectural Control</th>
                  <th className="py-4 px-6 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {complianceTable.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-6 font-bold text-slate-900">{row.control}</td>
                    <td className="py-4 px-6 text-slate-600">{row.implementation}</td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* API SPECIFICATION, PRIVACY POLICY & TERMS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <article id="api" className="bg-white p-7 rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-brand-700 font-bold text-sm">
            <FileText className="w-4 h-4" /> REST API Specification
          </div>
          <h3 className="text-lg font-bold text-slate-900">Clinical Integration Endpoints</h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Enterprise workspaces integrate with hospital EMRs and analyzer middleware over authenticated JSON REST endpoints (JWT Bearer + tenant scoping) covering patient registration, booking creation, result ingestion, and public QR verification (`/api/reports/verify/&#123;token&#125;`).
          </p>
        </article>

        <article id="privacy" className="bg-white p-7 rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-teal-700 font-bold text-sm">
            <ShieldCheck className="w-4 h-4" /> Privacy Policy Summary
          </div>
          <h3 className="text-lg font-bold text-slate-900">Zero Third-Party Data Monetization</h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Diagnostic laboratories retain 100% ownership of all patient health information (PHI), test records, and billing ledgers. TrustMyLab never sells or shares patient data with advertisers or external brokers, and public QR endpoints expose only masked patient initials.
          </p>
        </article>

        <article id="terms" className="bg-white p-7 rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
            <QrCode className="w-4 h-4" /> Terms &amp; Service SLA
          </div>
          <h3 className="text-lg font-bold text-slate-900">99.99% Operational Reliability</h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Subscribing laboratories receive continuous platform updates, automated database backups, and transparent quota limits configured per laboratory plan. Full data export tools remain available to active tenants for regulatory record retention.
          </p>
        </article>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/verify"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-white border border-slate-200 text-slate-800 hover:bg-slate-100 shadow-xs transition-all"
          >
            <QrCode className="w-4 h-4 text-teal-600" /> Open Public QR Verification Portal
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-brand-600 hover:bg-brand-700 text-white shadow-md transition-all"
          >
            <span>Request Security Review &amp; Demo</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
