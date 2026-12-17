
import { NextRequest, NextResponse } from "next/server";
import { legalSources } from "@/data/legalSources";

const validCategories = [
  "legislation",
  "legal_aid",
  "courts",
];

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const category = searchParams.get("category");
  const search = searchParams.get("search")?.trim().toLowerCase();

  if (category && !validCategories.includes(category)) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid source category",
      },
      { status: 400 }
    );
  }

  let results = legalSources;

  if (category) {
    results = results.filter(
      (source) => source.category === category
    );
  }

  if (search) {
    results = results.filter((source) =>
      [
        source.name,
        source.description,
        source.category,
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
    },
  });
}
