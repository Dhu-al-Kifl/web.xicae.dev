export function generateSoftwareAppSchema(page: {
  name: string;
  url: string;
  description: string;
  applicationCategory?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": page.name,
    "url": page.url,
    "description": page.description,
    "applicationCategory": page.applicationCategory || "MultimediaApplication",
    "operatingSystem": "All modern browsers (Chrome, Safari, Firefox, Edge)",
    "browserRequirements": "Requires WebAssembly and Web Workers support",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "author": {
      "@type": "Organization",
      "name": "Xicae",
      "url": "https://xicae.org"
    }
  };
}

export function generateHowToSchema(page: {
  name: string;
  description: string;
  steps: { name: string; text: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": page.name,
    "description": page.description,
    "step": page.steps.map((s, index) => ({
      "@type": "HowToStep",
      "position": index + 1,
      "name": s.name,
      "text": s.text
    }))
  };
}

export function generateFaqSchema(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((f) => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a
      }
    }))
  };
}
