export interface FAQItem {
  q: string;
  a: string;
  category?: string;
}

export interface RouteSEOConfig {
  path: string;
  title: string;
  description: string;
  keywords: string;
  canonical: string;
  breadcrumbName: string;
}

export const SITE_URL = 'https://trustmylab.in';
export const SITE_NAME = 'TrustMyLab';
export const ORG_NAME = 'TrustMyLab Technologies Inc.';

export const HOME_FAQS: FAQItem[] = [
  {
    q: 'How fast can our laboratory get started with TrustMyLab?',
    a: 'You can launch your complete lab workstation in under 5 minutes. Our pre-configured clinical test catalogs (CBC, LFT, KFT, Thyroid, Lipid, Urine Examination) and built-in PDF letterhead templates allow you to start registering patients and printing reports immediately.',
    category: 'Onboarding',
  },
  {
    q: 'Is patient health data secure and ISO 15189 / HIPAA compliant?',
    a: 'Yes. TrustMyLab enforces strict multi-tenant isolation at the database layer. All data is encrypted in transit via TLS 1.3 and at rest with AES-256. Reports feature cryptographic HMAC SHA-256 signatures, making document tampering mathematically impossible.',
    category: 'Security & Compliance',
  },
  {
    q: 'Can we customize reports with our laboratory logo and digital signatures?',
    a: 'Yes. You can upload custom header and footer letterhead graphics, digital signatures for consulting pathologists and radiologists, custom color palettes, and specific biological reference ranges.',
    category: 'Reporting',
  },
  {
    q: 'Does TrustMyLab support multi-branch collection center networks?',
    a: 'Yes. Our platform supports centralized processing where blood and specimen samples are collected at peripheral phlebotomy centers and transferred to the central hub for automated analysis and approval.',
    category: 'Operations',
  },
  {
    q: 'How does the automated referring doctor commission engine work?',
    a: 'You can configure percentage or fixed referral commission tiers per doctor or per test group. The system automatically tracks referring physicians, aggregates test revenues, and generates itemized payout statements with one click.',
    category: 'Billing & Accounting',
  },
  {
    q: 'What happens when our 14-day free trial concludes?',
    a: 'You can choose between our Starter, Professional, or Enterprise subscription plans. All your patient records, test catalogs, custom reference matrices, and invoice records remain 100% safe and intact.',
    category: 'Pricing & Trial',
  },
];

export const EXTENDED_FAQS: FAQItem[] = [
  ...HOME_FAQS,
  {
    q: 'How do automated biological reference range matrices and panic value alerts work?',
    a: 'When lab staff enter numeric results for panels like Complete Blood Count (CBC), LFT, KFT, or Thyroid, TrustMyLab checks patient age and gender against calibrated biological intervals and automatically flags Low, High, and Critical panic alerts for immediate pathologist review.',
    category: 'Clinical Intelligence',
  },
  {
    q: 'How does barcode accessioning prevent sample mix-ups?',
    a: 'At patient intake, TrustMyLab assigns unique barcoded specimen IDs mapped to specific vacutainer tube types such as EDTA, Serum SST, Fluoride, and Clot Activator. Thermal barcode labels and draw timestamps track every vial from collection through reporting.',
    category: 'Phlebotomy',
  },
  {
    q: 'Can patients receive PDF reports automatically via WhatsApp and Email?',
    a: 'Yes. Once a pathologist or radiologist signs off and finalizes a report, TrustMyLab generates a tamper-proof PDF in under 1.2 seconds and can dispatch download and QR verification links directly via WhatsApp, SMS, and Email.',
    category: 'Patient Delivery',
  },
  {
    q: 'How can third parties verify the authenticity of a TrustMyLab PDF report?',
    a: 'Every finalized PDF carries a cryptographic HMAC SHA-256 verification stamp and QR code linked to https://trustmylab.in/verify. Scanning the QR code displays masked patient identity, issuing lab credentials, report version, and verification status.',
    category: 'Security & Compliance',
  },
];

export const PUBLIC_ROUTES_SEO: Record<string, RouteSEOConfig> = {
  '/': {
    path: '/',
    title: 'TrustMyLab — Cloud Diagnostic LIMS & Pathology Software',
    description:
      'Multi-tenant cloud LIMS for pathology & radiology labs. Automate CBC/LFT/KFT flagging, HMAC SHA-256 QR PDF reports, doctor commissions, and billing.',
    keywords:
      'LIMS software, pathology lab software, diagnostic lab management system, radiology reporting software, CBC calculation, doctor commission management, tamper-proof QR medical reports, multi-tenant LIMS, TrustMyLab',
    canonical: `${SITE_URL}/`,
    breadcrumbName: 'Home',
  },
  '/features': {
    path: '/features',
    title: 'LIMS Features: Auto Flags & QR PDF Reports — TrustMyLab',
    description:
      'Explore TrustMyLab LIMS modules: barcode accessioning, age-gender biological reference matrices, panic alerts, HMAC QR reports, and WhatsApp delivery.',
    keywords:
      'TrustMyLab features, LIMS barcode accessioning, automated biological reference range, panic value alerts, HMAC SHA-256 QR PDF reports, doctor commission software, WhatsApp lab report delivery',
    canonical: `${SITE_URL}/features`,
    breadcrumbName: 'Features',
  },
  '/solutions': {
    path: '/solutions',
    title: 'Diagnostic Lab & Hospital Network Solutions — TrustMyLab',
    description:
      'Tailored cloud LIMS workflows for clinical pathology centers, radiology imaging clinics, hospital networks, and multi-branch diagnostic chains.',
    keywords:
      'pathology center LIMS, radiology imaging reporting software, multi-branch diagnostic chain software, hospital laboratory information system, hub and spoke sample tracking',
    canonical: `${SITE_URL}/solutions`,
    breadcrumbName: 'Solutions',
  },
  '/pricing': {
    path: '/pricing',
    title: 'LIMS Software Pricing & 14-Day Free Trial — TrustMyLab',
    description:
      'Compare transparent TrustMyLab LIMS plans from ₹1,999/mo for pathology clinics, diagnostic centers, and hospital chains. Start a 14-day free trial.',
    keywords:
      'TrustMyLab pricing, pathology lab software price India, diagnostic LIMS subscription plans, cloud LIMS free trial, lab management software cost',
    canonical: `${SITE_URL}/pricing`,
    breadcrumbName: 'Pricing',
  },
  '/faq': {
    path: '/faq',
    title: 'Frequently Asked Questions & Knowledge Base — TrustMyLab',
    description:
      'Get clear answers about TrustMyLab LIMS onboarding, ISO 15189 and HIPAA compliance, HMAC QR reports, multi-branch setup, and doctor commissions.',
    keywords:
      'TrustMyLab FAQ, LIMS knowledge base, ISO 15189 LIMS compliance, HIPAA pathology software, QR medical report verification help',
    canonical: `${SITE_URL}/faq`,
    breadcrumbName: 'FAQ',
  },
  '/security': {
    path: '/security',
    title: 'Security, ISO 15189 & HIPAA LIMS Compliance — TrustMyLab',
    description:
      'Learn how TrustMyLab protects patient health records with multi-tenant ORM isolation, TLS 1.3, AES-256 encryption, HMAC SHA-256 PDFs, and audit logs.',
    keywords:
      'TrustMyLab security, HIPAA compliant LIMS, ISO 15189 diagnostic software, multi-tenant ORM isolation, HMAC SHA-256 PDF seal, clinical audit trail',
    canonical: `${SITE_URL}/security`,
    breadcrumbName: 'Security & Compliance',
  },
  '/contact': {
    path: '/contact',
    title: 'Contact Clinical Sales & LIMS Support — TrustMyLab',
    description:
      'Schedule a 20-minute demo for your pathology or radiology center. Contact TrustMyLab clinical sales and technical support in Gurugram, India.',
    keywords:
      'contact TrustMyLab, book LIMS demo, pathology software sales India, TrustMyLab Gurugram support',
    canonical: `${SITE_URL}/contact`,
    breadcrumbName: 'Contact',
  },
  '/verify': {
    path: '/verify',
    title: 'Verify Medical Report QR & HMAC Authenticity — TrustMyLab',
    description:
      'Verify the cryptographic authenticity of TrustMyLab diagnostic PDF reports online using the public HMAC SHA-256 QR verification registry in seconds.',
    keywords:
      'verify medical report QR, tamper-proof lab report check, HMAC SHA-256 diagnostic verification, TrustMyLab QR portal',
    canonical: `${SITE_URL}/verify`,
    breadcrumbName: 'QR Verification',
  },
};

export function getGlobalGraphNodes() {
  return [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      legalName: ORG_NAME,
      url: `${SITE_URL}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo.png`,
        width: 512,
        height: 512,
      },
      description:
        'Cloud-native, multi-tenant diagnostic Laboratory Information Management System (LIMS) engineered for pathology centers, radiology clinics, hospital networks, and diagnostic franchises.',
      email: 'support@trustmylab.in',
      telephone: '+91-94150-05517',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Cyber City, Block A',
        addressLocality: 'Gurugram',
        addressRegion: 'Haryana',
        addressCountry: 'IN',
      },
      contactPoint: [
        {
          '@type': 'ContactPoint',
          contactType: 'sales and technical support',
          telephone: '+91-94150-05517',
          email: 'support@trustmylab.in',
          areaServed: ['IN', 'AE', 'SA', 'SG'],
          availableLanguage: ['English', 'Hindi'],
        },
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      description:
        'Multi-tenant diagnostic laboratory management system (LIMS) for clinical pathology, radiology reporting, and tamper-proof QR verification.',
      publisher: {
        '@id': `${SITE_URL}/#organization`,
      },
    },
  ];
}

export function getSoftwareApplicationNode() {
  return {
    '@type': 'SoftwareApplication',
    '@id': `${SITE_URL}/#software`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    applicationCategory: 'MedicalApplication, BusinessApplication',
    operatingSystem: 'Web / Cloud',
    description:
      'Multi-tenant diagnostic Laboratory Information Management System (LIMS) with automated age/gender biological reference flagging, panic value alerts, barcode accessioning, HMAC SHA-256 QR medical PDF verification, multi-branch specimen routing, and referring doctor commission accounting.',
    provider: {
      '@id': `${SITE_URL}/#organization`,
    },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'INR',
      lowPrice: '1999',
      highPrice: '9999',
      offerCount: '3',
      description: '14-day free trial with no credit card required; Starter Clinic, Professional, and Enterprise cloud subscriptions.',
    },
    featureList: [
      'Multi-tenant ORM database isolation for competing diagnostic centers',
      'Automated age and gender biological reference flagging across CBC, LFT, KFT, Lipid, and Thyroid panels with panic alerts',
      'HMAC SHA-256 tamper-proof QR medical PDF report verification',
      'Multi-branch collection center specimen tracking and inter-branch logistics',
      'Referring doctor commission accounting and one-click payout statements',
      'Thermal barcode accessioning labels and WhatsApp, SMS, and Email report delivery',
      'Ultrasound, X-Ray, ECG, CT, and MRI imaging template reporting',
      'ISO 15189 and HIPAA security alignment with immutable audit logging',
    ],
  };
}

export function buildFaqSchemaNode(faqs: FAQItem[], idSuffix = 'faq') {
  return {
    '@type': 'FAQPage',
    '@id': `${SITE_URL}/#${idSuffix}`,
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function buildJsonLdForRoute(path: string): Record<string, unknown> {
  const normalizedPath = path === '/' ? '/' : path.replace(/\/+$/, '');
  const routeSeo = PUBLIC_ROUTES_SEO[normalizedPath] || PUBLIC_ROUTES_SEO['/'];
  const graph: Record<string, unknown>[] = [...getGlobalGraphNodes()];

  if (normalizedPath !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${SITE_URL}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: routeSeo.breadcrumbName,
          item: routeSeo.canonical,
        },
      ],
    });
  }

  if (normalizedPath === '/') {
    graph.push(getSoftwareApplicationNode());
    graph.push(buildFaqSchemaNode(HOME_FAQS, 'faq'));
  } else if (normalizedPath === '/features' || normalizedPath === '/pricing') {
    graph.push(getSoftwareApplicationNode());
    graph.push({
      '@type': 'WebPage',
      '@id': `${routeSeo.canonical}#webpage`,
      url: routeSeo.canonical,
      name: routeSeo.title,
      description: routeSeo.description,
      isPartOf: { '@id': `${SITE_URL}/#website` },
    });
  } else if (normalizedPath === '/faq') {
    graph.push(buildFaqSchemaNode(EXTENDED_FAQS, 'faq-knowledge-base'));
    graph.push({
      '@type': 'WebPage',
      '@id': `${routeSeo.canonical}#webpage`,
      url: routeSeo.canonical,
      name: routeSeo.title,
      description: routeSeo.description,
      isPartOf: { '@id': `${SITE_URL}/#website` },
    });
  } else if (normalizedPath === '/contact') {
    graph.push({
      '@type': 'ContactPage',
      '@id': `${routeSeo.canonical}#webpage`,
      url: routeSeo.canonical,
      name: routeSeo.title,
      description: routeSeo.description,
      isPartOf: { '@id': `${SITE_URL}/#website` },
    });
  } else {
    graph.push({
      '@type': 'WebPage',
      '@id': `${routeSeo.canonical}#webpage`,
      url: routeSeo.canonical,
      name: routeSeo.title,
      description: routeSeo.description,
      isPartOf: { '@id': `${SITE_URL}/#website` },
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
