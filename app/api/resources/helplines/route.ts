
import { NextRequest, NextResponse } from "next/server";
import { helplines } from "../../../../data/helpline";

const validCategories = [
  "emergency",
  "legal",
  "cybercrime",
  "women",
  "children",
  "consumer",
];

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const category = searchParams.get("category")?.trim().toLowerCase();
  const search = searchParams.get("search")?.trim().toLowerCase();

  if (category && !validCategories.includes(category)) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid helpline category",
      },
      { status: 400 }
    );
  }

  let results = helplines;

  if (category) {
    results = results.filter(
      (helpline) => helpline.category === category
    );
  }

  if (search) {
    results = results.filter((helpline) =>
      [
        helpline.name,
        helpline.number,
        helpline.description,
        helpline.category,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search)
    );
  }

  return NextResponse.json({
    success: true,
    data: results,
    meta: {
      total: results.length,
      jurisdiction: "India",
      sourceType: "official_source_registry",
      note: "Verify local availability where applicable. Use 112 for immediate emergencies.",
    },
  });
}
