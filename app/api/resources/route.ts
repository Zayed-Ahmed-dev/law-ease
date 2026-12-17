
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import LegalResource from "@/models/LegalResource";
import { legalResourceQuerySchema } from "@/lib/validators";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(
      request.nextUrl.searchParams.entries()
    );

    const validation = legalResourceQuerySchema.safeParse(params);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid query parameters",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { search, category, jurisdiction, page, limit } =
      validation.data;

    await connectDB();

    const filter: Record<string, unknown> = {
      verified: true,
      jurisdiction: {
        $regex: `^${escapeRegex(jurisdiction)}$`,
        $options: "i",
      },
    };

    if (category) {
      filter.category = {
        $regex: `^${escapeRegex(category)}$`,
        $options: "i",
      };
    }

    if (search) {
      filter.$text = { $search: search };
    }

    const skip = (page - 1) * limit;

    const [resources, total] = await Promise.all([
      LegalResource.find(filter)
        .select("-__v")
        .sort(
          search
            ? { score: { $meta: "textScore" } }
            : { title: 1 }
        )
        .skip(skip)
        .limit(limit)
        .lean(),

      LegalResource.countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,
      data: resources,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Legal resources API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch legal resources",
      },
      { status: 500 }
    );
  }
}
