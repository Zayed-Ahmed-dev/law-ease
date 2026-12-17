
import { NextRequest, NextResponse } from "next/server";

const legalAidServices = {
  national: {
    name: "National Legal Services Authority (NALSA)",
    helpline: "15100",
    helplineUrl: "https://nalsa15100.in/",
    applicationUrl: "https://scourtapp.nic.in/LSMS_New/",
    eligibilityUrl: "https://nalsa.gov.in/legal-aid/",
    directoryUrl: "https://nalsa.gov.in/directory/",
    source: "https://nalsa.gov.in/",
  },
};

const stateAuthorities: Record<
  string,
  { name: string; website: string }
> = {
  "west bengal": {
    name: "West Bengal State Legal Services Authority",
    website: "https://westbengal.nalsa.gov.in/",
  },
};

export async function GET(request: NextRequest) {
  const state = request.nextUrl.searchParams
    .get("state")
    ?.trim()
    .toLowerCase();

  const stateAuthority = state
    ? stateAuthorities[state]
    : undefined;

  return NextResponse.json({
    success: true,
    data: {
      national: legalAidServices.national,
      stateAuthority: stateAuthority ?? null,
      directoryUrl: legalAidServices.national.directoryUrl,
    },
    meta: {
      jurisdiction: "India",
      stateRequested: state ?? null,
      stateAuthorityFound: Boolean(stateAuthority),
      sourceType: "official_government_portals",
      note:
        "Confirm current contact details and eligibility with the relevant authority before applying.",
    },
  });
}
