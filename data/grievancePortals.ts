export interface GrievancePortal {
  id: string;
  name: string;
  category: "consumer" | "cybercrime" | "labour" | "police" | "government";
  description: string;
  website: string;
  authority: string;
  jurisdiction: string;
}

export const grievancePortals: GrievancePortal[] = [
  {
    id: "consumer-national",
    name: "National Consumer Helpline",
    category: "consumer",
    description: "Register consumer grievances relating to products and services.",
    website: "https://consumerhelpline.gov.in/",
    authority: "Department of Consumer Affairs",
    jurisdiction: "India",
  },
  {
    id: "consumer-e-jagriti",
    name: "e-Jagriti",
    category: "consumer",
    description: "Online platform for consumer commission case filing and related services.",
    website: "https://e-jagriti.gov.in/",
    authority: "Department of Consumer Affairs",
    jurisdiction: "India",
  },
  {
    id: "cybercrime-national",
    name: "National Cyber Crime Reporting Portal",
    category: "cybercrime",
    description: "Report cybercrime, including online financial fraud.",
    website: "https://cybercrime.gov.in/",
    authority: "Ministry of Home Affairs",
    jurisdiction: "India",
  },
  {
    id: "labour-samadhaan",
    name: "SAMADHAN Portal",
    category: "labour",
    description: "Submit specified industrial and employment-related complaints and claims.",
    website: "https://samadhan.labour.gov.in/",
    authority: "Ministry of Labour and Employment",
    jurisdiction: "India",
  },
  {
    id: "labour-shram-suvidha",
    name: "Shram Suvidha",
    category: "labour",
    description: "Access labour-related compliance and grievance services.",
    website: "https://shramsuvidha.gov.in/",
    authority: "Ministry of Labour and Employment",
    jurisdiction: "India",
  },
  {
    id: "pg-portal",
    name: "CPGRAMS",
    category: "government",
    description: "Lodge grievances concerning eligible central and state government public authorities.",
    website: "https://pgportal.gov.in/",
    authority: "Department of Administrative Reforms and Public Grievances",
    jurisdiction: "India",
  },
  {
    id: "police-west-bengal",
    name: "West Bengal Police",
    category: "police",
    description: "Official West Bengal Police website for police services and contact information.",
    website: "https://wbpolice.gov.in/",
    authority: "West Bengal Police",
    jurisdiction: "West Bengal",
  },
];
