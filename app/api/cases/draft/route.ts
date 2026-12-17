
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import ai, { GEMINI_MODEL } from "@/lib/ai/gemini";
import Conversation from "@/models/Conversation";

const draftSchema = z.object({
  sessionId: z.string().trim().min(20).max(128),
  conversationId: z.string().refine(
    (value) => mongoose.isValidObjectId(value),
    "Invalid conversation ID"
  ),
});

const generatedCaseSchema = z.object({
  title: z.string().trim().min(3).max(120),
  category: z.string().trim().min(2).max(60),
  summary: z.string().trim().min(10).max(5000),
  urgency: z.enum(["emergency", "urgent", "normal"]),
  actionPlan: z.array(
    z.object({
      title: z.string().trim().min(2).max(120),
      description: z.string().trim().min(2).max(500),
      completed: z.boolean().default(false),
    })
  ).max(20),
});

const SYSTEM_INSTRUCTION = `
You are a legal case-drafting assistant for LawEase, an India-focused legal
guidance platform.

Analyze the provided conversation and prepare a structured draft case.

Rules:
- Only use facts explicitly stated by the user.
- Never invent names, dates, amounts, events, or evidence.
- Clearly identify missing information as unknown or needing confirmation.
- Keep the summary factual, neutral, and concise.
- Suggest practical next steps, not definitive legal conclusions.
- Do not pretend to be a lawyer.
- Set urgency to emergency only when there is an immediate threat to life,
  physical safety, or similarly serious danger.
- Return only valid JSON matching the requested schema.
`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = draftSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, errors: validation.error.flatten() },
        { status: 400 }
      );
    }

    await connectDB();

    const conversation = await Conversation.findOne({
      _id: validation.data.conversationId,
      sessionId: validation.data.sessionId,
    }).lean();

    if (!conversation) {
      return NextResponse.json(
        { success: false, message: "Conversation not found" },
        { status: 404 }
      );
    }

    if (conversation.status === "closed") {
      return NextResponse.json(
        { success: false, message: "Cannot create a case from a closed conversation" },
        { status: 400 }
      );
    }

    const userMessages = conversation.messages.filter(
      (message: { role: string }) => message.role === "user"
    );

    if (userMessages.length === 0) {
      return NextResponse.json(
        { success: false, message: "No user messages found in this conversation" },
        { status: 400 }
      );
    }

    const transcript = conversation.messages
      .slice(-30)
      .map(
        (message: { role: string; content: string }) =>
          `${message.role.toUpperCase()}: ${message.content}`
      )
      .join("\n\n");

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: transcript,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            title: { type: "STRING" },
            category: { type: "STRING" },
            summary: { type: "STRING" },
            urgency: {
              type: "STRING",
              enum: ["emergency", "urgent", "normal"],
            },
            actionPlan: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  title: { type: "STRING" },
                  description: { type: "STRING" },
                  completed: { type: "BOOLEAN" },
                },
                required: ["title", "description", "completed"],
              },
            },
          },
          required: ["title", "category", "summary", "urgency", "actionPlan"],
        },
      },
    });

    if (!response.text) {
      throw new Error("AI returned an empty response");
    }

    const parsed = JSON.parse(response.text);
    const generatedDraft = generatedCaseSchema.safeParse(parsed);

    if (!generatedDraft.success) {
      console.error("Invalid generated case:", generatedDraft.error.flatten());
      return NextResponse.json(
        { success: false, message: "Unable to generate a valid case draft" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      data: generatedDraft.data,
    });
  } catch (error) {
    console.error("Case draft generation error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to generate case draft" },
      { status: 500 }
    );
  }
}
