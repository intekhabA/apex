import React from 'react';
import { Link } from 'react-router-dom';
import {
  FlaskConical,
  Activity,
  Building2,
  HeartPulse,
  Microscope,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { PUBLIC_ROUTES_SEO } from '@/data/seoConfig';

export const SolutionsPage: React.FC = () => {
  useSEO(PUBLIC_ROUTES_SEO['/solutions']);

  const solutions = [
    {
      id: 'pathology',
      icon: FlaskConical,
      tag: 'Clinical Pathology & Biochemistry',
      title: 'Independent Pathology Laboratories',
      description:
        'Automate complete blood counts (CBC), liver function tests (LFT), kidney function tests (KFT), lipid profiles, and thyroid panels with age- and gender-specific reference flagging. Eliminate manual range lookup and reduce report turnaround time from hours to minutes.',
      bullets: [
        'Pre-loaded catalog of 350+ clinical tests and composite packages',
        'Automatic High, Low, and Critical Panic flags calibrated to demographics',
        'Instant thermal 80mm/58mm POS billing receipts and GST invoicing',
        'WhatsApp, SMS, and Email automated PDF report links with QR seals',
      ],
      color: 'bg-brand-100 text-brand-700',
    },
    {
      id: 'radiology',
      icon: Activity,
      tag: 'Diagnostic Imaging',
      title: 'Radiology, Ultrasound & ECG Clinics',
      description:
        'Streamline ultrasound (USG), X-Ray, ECG, CT, and MRI reporting with structured clinical narrative templates. Sonologists and radiologists can apply standardized normal findings presets, customize organ impressions, attach scan images, and sign off digitally.',
      bullets: [
        'Pre-built USG Abdomen, Pelvis, Obstetric, and KUB reporting presets',
        'Rich narrative findings, impression, and recommendation sections',
        'Image attachment embeds alongside verified radiologist credentials',
        'Configurable A4 letterhead margins for pre-printed clinic stationery',
      ],
      color: 'bg-teal-100 text-teal-700',
    },
    {
      id: 'multi-branch',
      icon: Building2,
      tag: 'Hub & Spoke Diagnostic Chains',
      title: 'Multi-Branch Collection Center Networks',
      description:
        'Connect satellite phlebotomy collection centers directly to central reference processing hubs. Samples drawn at remote branches receive barcoded container tracking labels and centralized pathologist validation while maintaining branch-level financial ledgers.',
      bullets: [
        'Real-time inter-branch sample collection and accession queues',
        'Role-scoped staff logins for phlebotomists, receptionists, and doctors',
        'Referring doctor commission attribution across branches',
        'Multi-tenant isolation for franchise and affiliate laboratory partners',
      ],
      color: 'bg-indigo-100 text-indigo-700',
    },
    {
      id: 'hospitals',
      icon: HeartPulse,
      tag: 'Inpatient & Outpatient Care',
      title: 'Hospital Diagnostic Departments',
      description:
        'Provide hospital pathology and imaging teams with strict Role-Based Access Control (RBAC), immutable audit logs, versioned report amendments, and instant cryptographic verification for attending physicians and emergency triage.',
      bullets: [
        '12-module permission matrix enforced across every clinical workstation',
        'Immutable finalized reports with tracked Version 2+ amendments',
        'ISO 15189 and HIPAA security alignment with full audit trail logging',
        'Public HMAC SHA-256 QR verification for external specialist referrals',
      ],
      color: 'bg-rose-100 text-rose-700',
    },
    {
      id: 'reference-labs',
      icon: Microscope,
      tag: 'High-Volume Processing',
      title: 'Reference & B2B Diagnostic Laboratories',
      description:
        'Manage high daily sample throughput, custom B2B partner pricing overrides, automated doctor commission payout statements, and consolidated multi-test booking PDFs under predictable enterprise quotas.',
      bullets: [
        'Custom test pricing overrides and package bundling per tenant',
        'Consolidated multi-panel PDF generation in under 1.2 seconds',
        'Daily operational expense ledgers and doctor payout reconciliation',
        '99.99% uptime SLA with encrypted cloud backups',
      ],
      color: 'bg-purple-100 text-purple-700',
    },
  ];

  const comparisonRows = [
    {
      segment: 'Solo Pathology Clinic',
      dailyVolume: '15 – 80 patients/day',
      keyFeatures: 'Pre-configured CBC/LFT/KFT catalog, barcode labels, QR PDFs, GST receipts',
      recommendedPlan: 'Starter Clinic (₹1,999/mo)',
    },
    {
      segment: 'Combined Pathology & Radiology Center',
      dailyVolume: '80 – 300 patients/day',
      keyFeatures: 'Auto biological flags, USG/X-Ray templates, doctor commissions, WhatsApp dispatch',
      recommendedPlan: 'Professional (₹4,999/mo)',
    },
    {
      segment: 'Multi-Branch Chain / Hospital Network',
      dailyVolume: '300+ patients/day',
      keyFeatures: 'Multi-branch routing, unlimited quotas, dedicated isolation, custom SLA',
      recommendedPlan: 'Enterprise (₹9,999/mo)',
    },
  ];

  return (
    <div className="font-sans space-y-20 pb-20">
      {/* HERO */}
      <section className="relative overflow-hidden pt-12 pb-20 bg-gradient-to-b from-slate-900 via-brand-950 to-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-brand-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            <span>Tailored for Every Diagnostic Scale</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Cloud LIMS Solutions Built for{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-brand-400 to-teal-300">
              Pathology, Radiology &amp; Hospitals
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Whether you run an independent diagnostic lab, an ultrasound and X-ray imaging clinic, or a multi-city reference network, TrustMyLab adapts to your specimen flow, signatory hierarchy, and billing model.
          </p>
        </div>
      </section>

      {/* SOLUTIONS CARDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {solutions.map((sol) => {
            const Icon = sol.icon;
            return (
              <article
                key={sol.id}
                className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${sol.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    {sol.tag}
                  </span>
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-slate-900">{sol.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{sol.description}</p>
                </div>

                <ul className="space-y-2 pt-3 border-t border-slate-100 text-xs sm:text-sm text-slate-700">
                  {sol.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {/* SEGMENT COMPARISON TABLE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Deployment Fit by Diagnostic Facility Type
          </h2>
          <p className="text-slate-600 text-sm">
            Match your patient volume and clinical operations to the ideal TrustMyLab configuration.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="py-4 px-6 font-bold">Facility Segment</th>
                  <th className="py-4 px-6 font-bold">Typical Volume</th>
                  <th className="py-4 px-6 font-bold">Key Enabled Capabilities</th>
                  <th className="py-4 px-6 font-bold">Recommended Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {comparisonRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-6 font-bold text-slate-900">{row.segment}</td>
                    <td className="py-4 px-6 text-slate-700 font-medium">{row.dailyVolume}</td>
                    <td className="py-4 px-6 text-slate-600">{row.keyFeatures}</td>
                    <td className="py-4 px-6 font-semibold text-brand-700">{row.recommendedPlan}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-sm bg-brand-600 hover:bg-brand-700 text-white shadow-md transition-all"
          >
            <span>Schedule a Tailored Walkthrough</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/security"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-sm bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 transition-all"
          >
            <ShieldCheck className="w-4 h-4 text-brand-600" />
            <span>Review Security &amp; Compliance</span>
          </Link>
        </div>
      </section>
    </div>
  );
};
