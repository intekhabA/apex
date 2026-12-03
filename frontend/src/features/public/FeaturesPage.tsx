import React from 'react';
import { Link } from 'react-router-dom';
import {
  FlaskConical,
  QrCode,
  ShieldCheck,
  Barcode,
  Activity,
  Users,
  Smartphone,
  Building2,
  FileCheck2,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  AlertTriangle,
  Receipt,
} from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { PUBLIC_ROUTES_SEO } from '@/data/seoConfig';

export const FeaturesPage: React.FC = () => {
  useSEO(PUBLIC_ROUTES_SEO['/features']);

  const coreModules = [
    {
      icon: Barcode,
      badge: 'Phlebotomy & Accessioning',
      title: 'Barcode Accessioning & Specimen Worklist',
      description:
        'At patient registration, TrustMyLab assigns unique barcoded accession IDs mapped directly to vacutainer tube types (EDTA Lavender, Serum Gold SST, Fluoride Grey, Clot Activator Red). Phlebotomists print thermal barcode labels, record draw timestamps, and monitor real-time collection queues across every workstation.',
      highlights: [
        'Instant thermal specimen barcode printing per tube',
        'Sample rejection logging and redraw tracking',
        'Color-coded vial sorting across 350+ clinical tests',
      ],
      colorClass: 'bg-brand-100 text-brand-700',
    },
    {
      icon: AlertTriangle,
      badge: 'Clinical Intelligence',
      title: 'Age/Gender Reference Matrices & Panic Value Alerts',
      description:
        'TrustMyLab evaluates every entered test parameter against calibrated pediatric, adult male, adult female, and geriatric biological reference intervals. Abnormal readings trigger immediate Low, High, and Critical Panic alerts prior to pathologist sign-off, eliminating manual range lookups.',
      highlights: [
        'Automated flagging for CBC (17 parameters), LFT, KFT, Lipid, and Thyroid panels',
        'Critical panic thresholds highlighted for immediate clinical escalation',
        'Support for custom laboratory-calibrated unit conversions',
      ],
      colorClass: 'bg-amber-100 text-amber-700',
    },
    {
      icon: QrCode,
      badge: 'Cryptographic Reporting',
      title: 'HMAC SHA-256 Tamper-Proof QR Medical PDFs',
      description:
        'Every finalized pathology or radiology report is cryptographically sealed with an HMAC SHA-256 verification digest and rendered into a vector A4 PDF in under 1.2 seconds. Patients, hospitals, and referring clinicians can scan the embedded QR code to authenticate report integrity online at any time.',
      highlights: [
        'Immutable finalized reports with versioned amendment snapshots',
        'Configurable A4 letterhead margins, digital signatures, and barcodes',
        'Public verification portal at https://trustmylab.in/verify',
      ],
      colorClass: 'bg-teal-100 text-teal-700',
    },
    {
      icon: Activity,
      badge: 'Radiology & Imaging',
      title: 'Ultrasound, X-Ray, CT & MRI Narrative Templates',
      description:
        'Equip radiologists and sonologists with structured WYSIWYG narrative editors featuring normal organ presets for USG Abdomen, Pelvis, Obstetric, X-Ray, ECG, and CT examinations. Attach high-resolution scan images and append dual signatory credentials.',
      highlights: [
        'Pre-loaded normal study templates for rapid turnaround',
        'Support for diagnostic image attachments and clinical impressions',
        'Dedicated radiologist sign-off queue and credential seals',
      ],
      colorClass: 'bg-indigo-100 text-indigo-700',
    },
    {
      icon: Building2,
      badge: 'Hub & Spoke Logistics',
      title: 'Multi-Tenant Isolation & Multi-Branch Routing',
      description:
        'Designed on a multi-tenant ORM architecture, TrustMyLab enforces strict tenant data boundaries while allowing central reference laboratories to connect satellite collection centers. Inter-branch sample manifests keep every specimen traceable from peripheral collection to hub processing.',
      highlights: [
        'Strict lab_id ORM query isolation prevents cross-tenant leakage',
        'Role-based access permissions across 12 functional modules',
        'Centralized master catalog with per-lab pricing overrides',
      ],
      colorClass: 'bg-purple-100 text-purple-700',
    },
    {
      icon: Users,
      badge: 'Financial Automation',
      title: 'Doctor Commissions, GST Billing & WhatsApp Delivery',
      description:
        'Eliminate manual referral spreadsheets. Configure per-physician or per-panel commission rules, issue 80mm thermal receipts and GST invoices, track daily clinic expenses, and dispatch verified PDF download links automatically via WhatsApp, SMS, and Email.',
      highlights: [
        'One-click itemized monthly payout statements for referring doctors',
        'Instant WhatsApp, SMS, and Email notification dispatch history',
        'Patient self-service portal with longitudinal biomarker charts',
      ],
      colorClass: 'bg-emerald-100 text-emerald-700',
    },
  ];

  const capabilityMatrix = [
    {
      module: 'Multi-Tenant Architecture',
      spec: 'Database & ORM row-level tenant scoping (lab_id)',
      standard: 'Zero cross-tenant data access; independent branding & quotas',
    },
    {
      module: 'Reference Range Engine',
      spec: 'Age-in-days/years and biological sex calibration matrices',
      standard: 'Normal, Low, High, and Critical Panic automatic flags',
    },
    {
      module: 'Barcode Accessioning',
      spec: 'Auto-generated tube IDs (#LAB-YYYY-XXXX) per specimen vial',
      standard: 'EDTA, Serum SST, Fluoride, Citrate & Urine tracking',
    },
    {
      module: 'PDF & Cryptographic Verification',
      spec: 'Vector PDF rendering (< 1.2s) + HMAC SHA-256 digest + QR Code',
      standard: 'Public online verification & immutable versioned amendments',
    },
    {
      module: 'Patient Communication',
      spec: 'Automated event triggers for booking, sample & report finalization',
      standard: 'WhatsApp, SMS, Email & self-service Patient Portal',
    },
    {
      module: 'Security & Regulatory Readiness',
      spec: 'TLS 1.3 in transit, AES-256 at rest, RBAC, immutable audit trail',
      standard: 'Aligned with ISO 15189 & HIPAA medical record safeguards',
    },
  ];

  return (
    <div className="font-sans space-y-20 pb-20">
      {/* HERO */}
      <section className="relative overflow-hidden pt-12 pb-20 bg-gradient-to-b from-slate-900 via-brand-950 to-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-brand-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            <span>End-to-End Clinical &amp; Commercial LIMS Platform</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Clinical Precision Across Every{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-brand-400 to-teal-300">
              Diagnostic Workflow
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
            TrustMyLab replaces disconnected desktop tools with one cloud-native Laboratory Information Management System featuring automated biological reference calculation, barcode accessioning, HMAC SHA-256 QR verification, WhatsApp report dispatch, and doctor commission accounting.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-sm bg-brand-500 hover:bg-brand-600 text-white shadow-lg shadow-brand-500/25 transition-all"
            >
              <span>Start 14-Day Free Trial</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-sm bg-white/10 hover:bg-white/15 border border-white/20 text-white transition-all"
            >
              <span>Compare Plans &amp; Quotas</span>
            </Link>
          </div>
        </div>
      </section>

      {/* CORE MODULES GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-brand-600 font-bold text-xs uppercase tracking-widest bg-brand-50 px-3.5 py-1.5 rounded-full border border-brand-200/60">
            Platform Architecture
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Complete Laboratory Modules Built for Speed &amp; Accuracy
          </h2>
          <p className="text-slate-600 text-base">
            Every workflow is structured for pathologists, lab technicians, receptionists, and referring clinicians.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {coreModules.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <article
                key={idx}
                className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${mod.colorClass}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    {mod.badge}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-slate-900">{mod.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{mod.description}</p>
                </div>

                <ul className="space-y-2 pt-3 border-t border-slate-100 text-xs text-slate-700">
                  {mod.highlights.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {/* TECHNICAL SPECIFICATIONS TABLE (AI-READABLE & EXTRACTABLE) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Technical Specifications &amp; Clinical Standards Summary
          </h2>
          <p className="text-slate-600 text-sm">
            Verified engineering capabilities of the TrustMyLab cloud LIMS platform.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="py-4 px-6 font-bold">Core Module</th>
                  <th className="py-4 px-6 font-bold">Technical Mechanism</th>
                  <th className="py-4 px-6 font-bold">Clinical &amp; Operational Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {capabilityMatrix.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-6 font-bold text-slate-900">{row.module}</td>
                    <td className="py-4 px-6 text-slate-700">{row.spec}</td>
                    <td className="py-4 px-6 text-slate-600">{row.standard}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* BOTTOM WORKFLOW LINKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-950 text-white p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8 border border-slate-800">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-brand-300 uppercase tracking-wider">
              <FlaskConical className="w-4 h-4" /> Ready to Upgrade Your Laboratory?
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold">
              Explore Solutions by Laboratory Type or Request a Custom Demo
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Launch with 350+ pre-loaded diagnostic test catalogs, custom PDF letterheads, and full RBAC staff permissions in under 5 minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/solutions"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-white/10 hover:bg-white/15 border border-white/20 text-white transition-all"
            >
              <FileCheck2 className="w-4 h-4" /> View Solutions
            </Link>
            <Link
              to="/security"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-white/10 hover:bg-white/15 border border-white/20 text-white transition-all"
            >
              <ShieldCheck className="w-4 h-4" /> Security &amp; ISO 15189
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-brand-500 hover:bg-brand-600 text-white shadow-lg transition-all"
            >
              <Smartphone className="w-4 h-4" /> Request Demo
            </Link>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-white text-slate-950 hover:bg-slate-100 transition-all"
            >
              <Receipt className="w-4 h-4 text-brand-600" /> See Pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
