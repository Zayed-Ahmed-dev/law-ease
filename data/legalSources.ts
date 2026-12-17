
export interface LegalSource {
  id: string;
  name: string;
  category: "legislation" | "legal_aid" | "courts";
  description: string;
  url: string;
  jurisdiction: string;
  sourceType: "official_portal";
}

export const legalSources: LegalSource[] = [
  {
    id: "india-code",
    name: "India Code",
    category: "legislation",
    description:
      "Official Government of India portal for searching central and state Acts, rules, regulations and other legislation.",
    url: "https://www.indiacode.nic.in/",
    jurisdiction: "India",
    sourceType: "official_portal",
  },
  {
    id: "nalsa-legal-aid",
    name: "NALSA - Legal Aid",
    category: "legal_aid",
    description:
      "Information about eligibility, applying for free legal aid and accessing legal services authorities.",
    url: "https://nalsa.gov.in/legal-aid/",
    jurisdiction: "India",
    sourceType: "official_portal",
  },
  {
    id: "nalsa-directory",
    name: "NALSA - Directory",
    category: "legal_aid",
    description:
      "Directory of national and state legal services authorities and their contact information.",
    url: "https://nalsa.gov.in/directory/",
    jurisdiction: "India",
    sourceType: "official_portal",
  },
  {
    id: "nalsa-services",
    name: "NALSA Legal Services Management System",
    category: "legal_aid",
    description:
      "Official platform for accessing legal aid applications and related legal services.",
    url: "https://scourtapp.nic.in/LSMS_New/",
    jurisdiction: "India",
    sourceType: "official_portal",
  },
  {
    id: "ecourts",
    name: "eCourts Services",
    category: "courts",
    description:
      "Official judiciary services for accessing court-related information and services.",
    url: "https://services.ecourts.gov.in/",
    jurisdiction: "India",
    sourceType: "official_portal",
  },
];
