import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Sparkles, ArrowRight, HelpCircle, ShieldCheck } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { EXTENDED_FAQS, PUBLIC_ROUTES_SEO } from '@/data/seoConfig';

export const FaqPage: React.FC = () => {
  useSEO(PUBLIC_ROUTES_SEO['/faq']);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="font-sans space-y-16 pb-20">
      {/* HERO */}
      <section className="relative overflow-hidden pt-12 pb-20 bg-gradient-to-b from-slate-900 via-brand-950 to-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-brand-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            <span>TrustMyLab Knowledge Base</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Frequently Asked Questions About{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-brand-400 to-teal-300">
              TrustMyLab LIMS
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Clear, technical answers on onboarding speed, multi-tenant data isolation, automated biological reference ranges, HMAC SHA-256 QR verification, multi-branch collection routing, and billing.
          </p>
        </div>
      </section>

      {/* FAQ LIST (Rendered visibly in DOM for SEO & Accessibility) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-brand-600" />
            Complete Clinical &amp; Technical FAQ
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            {EXTENDED_FAQS.length} Verified Topics
          </span>
        </div>

        <div className="space-y-4">
          {EXTENDED_FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <article
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-semibold text-slate-900 hover:text-brand-600 transition-colors focus:outline-none"
                >
                  <div className="space-y-1">
                    {faq.category && (
                      <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 block">
                        {faq.category}
                      </span>
                    )}
                    <h3 className="text-base font-bold text-slate-900">{faq.q}</h3>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-brand-600' : ''
                    }`}
                  />
                </button>

                <div
                  className={`px-5 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3 ${
                    isOpen ? 'block' : 'hidden'
                  }`}
                >
                  <p>{faq.a}</p>
                </div>
              </article>
            );
          })}
        </div>

        {/* CTA CARD */}
        <div className="mt-12 p-8 rounded-3xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center sm:text-left">
            <h2 className="text-xl font-bold">Still have clinical or migration questions?</h2>
            <p className="text-sm text-slate-300">
              Speak directly with our LIMS onboarding engineers or review our security architecture.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/security"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/20 text-white transition-all"
            >
              <ShieldCheck className="w-4 h-4" /> Security Whitepaper
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-brand-500 hover:bg-brand-600 text-white shadow-md transition-all"
            >
              <span>Contact Engineering</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
