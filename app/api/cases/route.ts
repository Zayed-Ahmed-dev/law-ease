
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";

import connectDB from "@/lib/mongodb";
import Case from "@/models/Case";
import { createCaseSchema } from "@/lib/validators";

const updateCaseSchema = z.object({
  sessionId: z.string().trim().min(20).max(128),
  caseId: z.string().refine(
    (value) => mongoose.isValidObjectId(value),
    "Invalid case ID"
  ),
  status: z.enum(["active", "resolved", "closed"]).optional(),
  taskId: z.string().optional(),
  completed: z.boolean().optional(),
}).refine(
  (data) =>
    data.status !== undefined ||
    (data.taskId !== undefined && data.completed !== undefined),
  "Provide a status update or a task completion update"
);

const deleteCaseSchema = z.object({
  sessionId: z.string().trim().min(20).max(128),
  caseId: z.string().refine(
    (value) => mongoose.isValidObjectId(value),
    "Invalid case ID"
  ),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createCaseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, errors: validation.error.flatten() },
        { status: 400 }
      );
    }

    await connectDB();

    const newCase = await Case.create(validation.data);

    return NextResponse.json(
      {
        success: true,
        message: "Case created successfully",
        data: newCase,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create case error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to create case" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");

    if (!sessionId || sessionId.length < 20 || sessionId.length > 128) {
      return NextResponse.json(
        { success: false, message: "Invalid session ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const cases = await Case.find({ sessionId })
      .sort({ updatedAt: -1 })
      .lean();

    return NextResponse.json({ success: true, data: cases });
  } catch (error) {
    console.error("Fetch cases error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to fetch cases" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = updateCaseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, errors: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { sessionId, caseId, status, taskId, completed } = validation.data;

    await connectDB();

    const existingCase = await Case.findOne({ _id: caseId, sessionId });

    if (!existingCase) {
      return NextResponse.json(
        { success: false, message: "Case not found" },
        { status: 404 }
      );
    }

    if (status !== undefined) {
      existingCase.status = status;
    }

    if (taskId !== undefined && completed !== undefined) {
      const task = existingCase.actionPlan.find(
        (item) => item._id?.toString() === taskId
      );

      if (!task) {
        return NextResponse.json(
          { success: false, message: "Action-plan task not found" },
          { status: 404 }
        );
      }

      task.completed = completed;
    }

    await existingCase.save();

    return NextResponse.json({
      success: true,
      message: "Case updated successfully",
      data: existingCase,
    });
  } catch (error) {
    console.error("Update case error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update case" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = deleteCaseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, errors: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { sessionId, caseId } = validation.data;

    await connectDB();

    const deletedCase = await Case.findOneAndDelete({
      _id: caseId,
      sessionId,
    });

    if (!deletedCase) {
      return NextResponse.json(
        { success: false, message: "Case not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Case deleted successfully",
    });
  } catch (error) {
    console.error("Delete case error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete case" },
      { status: 500 }
    );
  }
}
