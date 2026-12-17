
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Organization from "@/models/Organization";
import { organizationQuerySchema } from "@/lib/validators";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(
      request.nextUrl.searchParams.entries()
    );

    const validation = organizationQuerySchema.safeParse(params);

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

    const { state, district, type, service, page, limit } =
      validation.data;

    await connectDB();

    // Only show organizations that have been verified.
    const filter: Record<string, unknown> = {
      verified: true,
    };

    if (state) {
      filter.state = {
        $regex: `^${escapeRegex(state)}$`,
        $options: "i",
      };
    }

    if (district) {
      filter.district = {
        $regex: `^${escapeRegex(district)}$`,
        $options: "i",
      };
    }

    if (type) {
      filter.type = type;
    }

    if (service) {
      filter.services = {
        $regex: escapeRegex(service),
        $options: "i",
      };
    }

    const skip = (page - 1) * limit;

    const [organizations, total] = await Promise.all([
      Organization.find(filter)
        .select("-__v")
        .sort({ name: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Organization.countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,
      data: organizations,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Organizations API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch organizations",
      },
      { status: 500 }
    );
  }
}
