import { NextRequest, NextResponse } from "next/server";
import { grievancePortals } from "@/data/grievancePortals";

const categories = [
  "consumer",
  "cybercrime",
  "labour",
  "police",
  "government",
] as const;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const category = searchParams.get("category")?.trim().toLowerCase();
    const search = searchParams.get("search")?.trim().toLowerCase();
    const jurisdiction = searchParams.get("jurisdiction")?.trim().toLowerCase();

    if (category && !categories.includes(category as (typeof categories)[number])) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid category",
          allowedCategories: categories,
        },
        { status: 400 }
      );
    }

    let results = [...grievancePortals];

    if (category) {
      results = results.filter((portal) => portal.category === category);
    }

    if (jurisdiction) {
      results = results.filter((portal) =>
        portal.jurisdiction.toLowerCase().includes(jurisdiction)
      );
    }

    if (search) {
      results = results.filter((portal) =>
        [
          portal.name,
          portal.description,
          portal.authority,
          portal.category,
          portal.jurisdiction,
        ].some((value) => value.toLowerCase().includes(search))
      );
    }

    return NextResponse.json({
      success: true,
      data: results,
      meta: {
        total: results.length,
        jurisdiction: "India",
        sourceType: "official_portal_registry",
        note: "These are official portal links, not live grievance-status or complaint-submission integrations. Check each portal for eligibility and applicable procedures.",
      },
    });
  } catch (error) {
    console.error("Grievance portals API error:", error);

    return NextResponse.json(
      { success: false, error: "Failed to fetch grievance portals" },
      { status: 500 }
    );
  }
}
