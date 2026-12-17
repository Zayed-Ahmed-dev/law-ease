
export interface Helpline {
  id: string;
  name: string;
  number: string;
  category: "emergency" | "legal" | "cybercrime" | "women" | "children" | "consumer";
  description: string;
  availabilityNote?: string;
  sourceName: string;
  sourceUrl: string;
}

export const helplines: Helpline[] = [
  {
    id: "emergency-112",
    name: "Emergency Response Support System",
    number: "112",
    category: "emergency",
    description: "Emergency assistance for police, fire and medical emergencies.",
    sourceName: "Ministry of Home Affairs",
    sourceUrl: "https://www.mha.gov.in/emergency-response-support-system-erss",
  },
  {
    id: "legal-aid-15100",
    name: "NALSA Legal Aid Helpline",
    number: "15100",
    category: "legal",
    description: "Assistance and information about free legal services in India.",
    sourceName: "National Legal Services Authority",
    sourceUrl: "https://nalsa.gov.in/",
  },
  {
    id: "cybercrime-1930",
    name: "National Cyber Crime Helpline",
    number: "1930",
    category: "cybercrime",
    description: "Report financial cyber fraud and seek assistance.",
    sourceName: "National Portal of India",
    sourceUrl: "https://www.cybercrime.gov.in/",
  },
  {
    id: "women-181",
    name: "Women Helpline",
    number: "181",
    category: "women",
    description: "Support and referral services for women in distress.",
    availabilityNote: "Availability and implementation vary by state. Confirm local availability.",
    sourceName: "Ministry of Women and Child Development",
    sourceUrl: "https://www.wcd.gov.in/offerings/women--helpline--scheme",
  },
  {
    id: "child-1098",
    name: "Child Helpline",
    number: "1098",
    category: "children",
    description: "Assistance for children in distress or at risk.",
    sourceName: "National Portal of India",
    sourceUrl: "https://www.india.gov.in/directory/helpline",
  },
  {
    id: "consumer-1915",
    name: "National Consumer Helpline",
    number: "1915",
    category: "consumer",
    description: "Consumer grievance assistance and complaint support.",
    sourceName: "National Consumer Helpline",
    sourceUrl: "https://consumerhelpline.gov.in/",
  },
];
