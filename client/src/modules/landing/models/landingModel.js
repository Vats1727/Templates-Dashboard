// landingModel.js — Data models for the Deploy Engine Landing Page

export const valueCards = [
  {
    title: "Dedicated Admin Included",
    desc: "Every website application comes with its own management environment out of the box."
  },
  {
    title: "100% Code & Data Ownership",
    desc: "Host on your infrastructure. Keep complete control over your source code and data."
  },
  {
    title: "Deploy Anywhere",
    desc: "Shared hosting, VPS, AWS, Docker, or bare metal — your choice, your rules."
  },
  {
    title: "Clean Production Stack",
    desc: "Built with standard web technologies for performance, reliability, and easy maintenance."
  }
];

export const featureCards = [
  {
    id: "frontend",
    title: "Modern Frontend Application",
    desc: "A fully built, responsive user-facing website crafted for performance, accessibility, and high conversion."
  },
  {
    id: "admin",
    title: "Dedicated Admin Panel",
    desc: "A built-in management environment tailored to control website content, settings, and dynamic data."
  },
  {
    id: "backend",
    title: "Ready-to-Run Backend Engine",
    desc: "Pre-configured server logic, clean RESTful endpoints, and efficient database interaction ready for deployment."
  },
  {
    id: "package",
    title: "Instant Deployment Package",
    desc: "Clean zip archive containing source code, structure, and step-by-step setup guide for immediate launch."
  }
];

export const marketplaceCategories = [
  "All",
  "General",
  "E-Commerce",
  "SaaS & Tech",
  "Corporate",
  "Healthcare",
  "Real Estate",
  "Services"
];

export const showcaseTemplates = [
  {
    id: "Interior_Designer_v1",
    cat: "General",
    title: "Interior Designer V1",
    desc: "Award-winning studio portfolio with consult booking and admin content controls.",
    price: "₹1.00",
    badge: "Popular",
    path: "/templates/Interior_Designer_v1",
    adminPath: "/templates/Interior_Designer_v1/admin"
  },
  {
    id: "DRP_Doctor_V1",
    cat: "Healthcare",
    title: "DRP Doctor V1",
    desc: "Medical clinic & doctor consultation suite with patient inquiry & booking management.",
    price: "₹1.00",
    badge: "Medical",
    path: "/templates/DRP_Doctor_V1",
    adminPath: "/templates/DRP_Doctor_V1/admin"
  },
  {
    id: "Hijama",
    cat: "Healthcare",
    title: "Ancient Healing Wellness",
    desc: "Cupping therapy & holistic wellness application with appointment administration.",
    price: "₹1.00",
    badge: "Wellness",
    path: "/templates/Hijama",
    adminPath: "/templates/Hijama/admin"
  },
  {
    id: "Fin_Advisor_v3",
    cat: "Corporate",
    title: "Financial Advisor V3",
    desc: "Wealth management & advisory platform with lead capture and client dashboard.",
    price: "₹1000.00",
    badge: "Corporate",
    path: "/templates/Fin_Advisor_v3",
    adminPath: "/templates/Fin_Advisor_v3/admin"
  }
];

export const howItWorksSteps = [
  {
    num: "01",
    title: "Pick a Template",
    desc: "Browse our vault of website applications built for real business use cases."
  },
  {
    num: "02",
    title: "Purchase & Download",
    desc: "Get instant access to the complete application package, source code, and admin environment."
  },
  {
    num: "03",
    title: "Deploy Anywhere",
    desc: "Upload and run on your cPanel, VPS, cloud server, or local environment seamlessly."
  },
  {
    num: "04",
    title: "Manage via Admin",
    desc: "Log into your dedicated admin environment to update content, manage settings, and grow."
  }
];

export const infraCards = [
  {
    title: "cPanel / Shared Hosting",
    desc: "Upload the zip file, extract to public_html, and your website application is live."
  },
  {
    title: "VPS (DigitalOcean / Linode)",
    desc: "Full root access deployment with Nginx/Apache and your database of choice."
  },
  {
    title: "AWS & Cloud Infrastructure",
    desc: "Scale on EC2, Lightsail, or S3/CloudFront with standard web webservers."
  },
  {
    title: "Docker & Container Engines",
    desc: "Containerize your website and admin environment for cloud-native orchestration."
  },
  {
    title: "Custom Bare-Metal Servers",
    desc: "Run on dedicated hardware in private data centers for maximum speed and security."
  },
  {
    title: "Local & On-Premise",
    desc: "Run locally on XAMPP, WAMP, or local Node/PHP environments for internal networks."
  }
];

export const industryCards = [
  { title: "Education", desc: "Course pages, faculty profiles, and admissions flows." },
  { title: "Fitness & Gym", desc: "Class schedules, trainer profiles, and membership pages." },
  { title: "Spa & Wellness", desc: "Treatment menus and calming, appointment-ready layouts." },
  { title: "Healthcare", desc: "Clinic information, doctor listings, and appointment requests." },
  { title: "Corporate", desc: "Services, case studies, and lead capture for professional firms." },
  { title: "Salon", desc: "Service menus, stylist profiles, and booking-ready pages." },
  { title: "Agriculture", desc: "Farm profiles, produce listings, and contact pages." },
  { title: "Professional Services", desc: "Consultants, agencies, and service-led businesses." }
];

export const comparisonPoints = {
  without: [
    "Design everything from zero",
    "Build common website components repeatedly",
    "Spend more time on frontend work",
    "Build administration functionality separately",
    "Configure everything yourself"
  ],
  with: [
    "Start from a professional website",
    "Get a complete template application",
    "Save development time",
    "Get a dedicated admin environment",
    "Deploy to your own infrastructure",
    "Customize for your business"
  ]
};

export const faqItems = [
  {
    question: "What is Deploy Engine?",
    answer: "Deploy Engine is a platform offering production-ready website applications. Each template includes a complete frontend website, a dedicated admin panel, and a pre-configured backend ready for deployment on your own servers."
  },
  {
    question: "What do I receive when I purchase a template?",
    answer: "You receive a complete downloadable .zip package containing all source code, frontend files, backend scripts, database schemas, and step-by-step installation instructions."
  },
  {
    question: "Do I have complete code and data ownership?",
    answer: "Yes, 100%. Once purchased, you own the code package and can deploy it on your own servers with no recurring subscription or platform lock-in fees."
  },
  {
    question: "Where can I deploy these templates?",
    answer: "You can deploy them on any hosting environment supporting standard web technologies, including cPanel shared hosting, VPS (DigitalOcean, Vultr), AWS EC2, Docker containers, or local XAMPP/WAMP servers."
  },
  {
    question: "How does the dedicated admin panel work?",
    answer: "Each template comes with a integrated admin panel (/admin). Once deployed, you can log in with secure credentials to update content, images, products, or inquiries directly."
  }
];
