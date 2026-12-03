import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { reportService } from '@/api/reportService';
import { PublicVerification } from '@/types';
import { CheckCircle2, XCircle, ShieldCheck, Building2, Calendar, QrCode, Search, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui';
import { useSEO } from '@/hooks/useSEO';
import { PUBLIC_ROUTES_SEO } from '@/data/seoConfig';

const DEMO_VERIFICATION: PublicVerification = {
  is_valid: true,
  report_id_display: 'REP-2026-DEMO01',
  verification_token: 'demo',
  version_number: 1,
  status: 'FINAL',
  lab_name: 'TrustMyLab Reference Diagnostics (Sample Verification)',
  patient_name_masked: 'M**** P****',
  patient_gender: 'Female',
  patient_age_years: 34,
  test_name: 'Complete Blood Count (CBC) with Differential',
  test_code: 'CBC-17',
  finalized_at: '2026-12-01T10:30:00Z',
  hmac_digest_truncated: '8a7f49c0d12e6b98a3c4f7e2d19b8841029e71ab82c94317f6e2',
  verified_at: '2026-12-03T10:00:00Z',
};

export const PublicVerificationPage: React.FC = () => {
  const { token } = useParams<{ token?: string }>();
  const navigate = useNavigate();
  const isLandingOrDemo = !token || token === 'demo';

  useSEO(
    isLandingOrDemo
      ? PUBLIC_ROUTES_SEO['/verify']
      : {
          title: 'Report Verification — TrustMyLab Cryptographic Registry',
          canonical: 'https://trustmylab.in/verify',
          noIndex: true,
        }
  );

  const [lookupToken, setLookupToken] = useState('');
  const [data, setData] = useState<PublicVerification | null>(
    token === 'demo' ? DEMO_VERIFICATION : null
  );
  const [loading, setLoading] = useState(Boolean(token && token !== 'demo'));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }

    if (token === 'demo') {
      setData(DEMO_VERIFICATION);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const verify = async () => {
      try {
        const res = await reportService.verifyReportPublic(token);
        setData(res);
      } catch (err: unknown) {
        const errorObj = err as { response?: { data?: { message?: string } } };
        setError(
          errorObj.response?.data?.message ||
            'Unable to verify report. The verification token is invalid or has expired.'
        );
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, [token]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupToken.trim();
    if (!cleaned) return;
    navigate(`/verify/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-2xl mx-auto w-full space-y-8">
        {/* Platform Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 mb-1">
            <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-teal-500/20">
              TML
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight">TrustMyLab</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Public Medical Report QR &amp; HMAC Verification Portal
          </h1>
          <p className="text-xs uppercase tracking-widest font-semibold text-teal-700">
            Cryptographic Digital Signature &amp; Authenticity Registry
          </p>
        </div>

        {/* Landing Mode (/verify with no token) */}
        {!token && (
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                  <QrCode className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-900">
                    Authenticate Diagnostic PDF Integrity
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Every finalized diagnostic report issued on TrustMyLab is stamped with a tamper-proof HMAC SHA-256 verification digest and scannable QR code. Scan the QR code on the PDF or enter a verification token below.
                  </p>
                </div>
              </div>

              <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3 pt-2">
                <input
                  type="text"
                  value={lookupToken}
                  onChange={(e) => setLookupToken(e.target.value)}
                  placeholder="Enter report verification token (or try 'demo')..."
                  className="flex-1 h-11 px-4 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 h-11 rounded-xl font-semibold text-sm bg-teal-600 hover:bg-teal-700 text-white shadow-sm transition-colors"
                >
                  <Search className="w-4 h-4" />
                  <span>Verify Report</span>
                </button>
              </form>

              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                <Link
                  to="/verify/demo"
                  className="font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1"
                >
                  <span>Inspect Live Sample Verification Certificate</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link to="/security" className="text-slate-500 hover:text-slate-800 underline">
                  How HMAC SHA-256 Sealing Works
                </Link>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
              <h2 className="text-base font-bold text-slate-900">
                What Cryptographic Verification Confirms
              </h2>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span><strong>Issuing Laboratory Identity:</strong> Matches the registered diagnostic center and signatory records.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span><strong>HMAC SHA-256 Hash Integrity:</strong> Proves the finalized clinical results have not been altered post-approval.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span><strong>HIPAA-Aligned Privacy Masking:</strong> Displays masked patient initials rather than full personally identifiable information.</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm font-semibold text-slate-700">
              Querying cryptographic integrity registry...
            </p>
          </div>
        )}

        {/* Error / Invalid State */}
        {!loading && error && (
          <div className="bg-white p-8 rounded-2xl border border-rose-200 shadow-sm text-center space-y-4">
            <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto">
              <XCircle className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Verification Failed</h2>
              <p className="text-xs text-rose-600 mt-1 max-w-sm mx-auto">{error}</p>
            </div>
            <p className="text-xs text-slate-400">
              If you believe this is an error, please contact the issuing laboratory or verify you scanned the correct QR code on the medical document.
            </p>
            <div>
              <Link to="/verify" className="text-xs font-semibold text-teal-700 hover:underline">
                &larr; Return to Verification Lookup
              </Link>
            </div>
          </div>
        )}

        {/* Verified Authentic State */}
        {!loading && data && data.is_valid && (
          <div className="bg-white rounded-2xl border border-teal-200 shadow-lg shadow-teal-500/5 overflow-hidden">
            {/* Top Verified Banner */}
            <div className="bg-gradient-to-r from-teal-600 to-emerald-600 p-6 text-white text-center">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
                <CheckCircle2 className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-xl font-bold tracking-tight">
                {token === 'demo' ? 'Sample Verified Medical Report' : 'Authentic Medical Report'}
              </h2>
              <p className="text-xs text-teal-100 mt-1 font-medium">
                Cryptographically validated against laboratory records
              </p>
            </div>

            {/* Content Details */}
            <div className="p-6 space-y-5 text-sm">
              {/* Lab Accreditation */}
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <Building2 className="w-5 h-5 text-teal-600 shrink-0" />
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Issuing Laboratory
                  </span>
                  <span className="font-bold text-slate-900 text-sm">{data.lab_name}</span>
                </div>
              </div>

              {/* Masked Patient & Test Details */}
              <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-5">
                <div>
                  <span className="text-xs text-slate-400 block font-medium">
                    Patient (Masked for Privacy)
                  </span>
                  <span className="font-semibold text-slate-800 text-sm font-mono">
                    {data.patient_name_masked}
                  </span>
                  <span className="text-xs text-slate-500 block">
                    {data.patient_gender}, {data.patient_age_years} Yrs
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block font-medium">
                    Diagnostic Investigation
                  </span>
                  <span className="font-semibold text-slate-800 text-sm block">
                    {data.test_name}
                  </span>
                  <span className="text-xs font-mono text-slate-500">{data.test_code}</span>
                </div>
              </div>

              {/* Report Reference & Version */}
              <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-5 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Report Reference</span>
                  <span className="font-mono font-bold text-teal-700 text-sm">
                    {data.report_id_display}
                  </span>
                  <span className="text-slate-500 block">Version {data.version_number}.0</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Validation Status</span>
                  <div className="mt-1">
                    <Badge variant="final" dot>
                      {data.status}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Cryptographic Security Details */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-teal-600" />
                  <span>Tamper-Proof HMAC Security Stamp</span>
                </div>
                <div className="font-mono text-[11px] text-slate-500 bg-white p-2 rounded border border-slate-200 break-all">
                  SHA256: {data.hmac_digest_truncated}
                </div>
                <div className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    Validated at: {data.verified_at}
                  </span>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 text-center leading-relaxed">
                Notice: This public verification service verifies the tamper-proof authenticity and official finalization of diagnostic reports generated on the TrustMyLab platform.
              </div>
            </div>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="mt-8 text-center text-xs text-slate-500 space-y-2">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/" className="hover:text-slate-900 font-medium">Home</Link>
            <Link to="/features" className="hover:text-slate-900 font-medium">Features</Link>
            <Link to="/security" className="hover:text-slate-900 font-medium">Security &amp; ISO 15189</Link>
            <Link to="/contact" className="hover:text-slate-900 font-medium">Contact</Link>
          </div>
          <p className="text-slate-400">
            Powered by <span className="font-semibold text-slate-600">TrustMyLab Healthcare OS</span> • Strict HIPAA &amp; ISO 15189 Multi-Tenant Security
          </p>
        </div>
      </div>
    </div>
  );
};
