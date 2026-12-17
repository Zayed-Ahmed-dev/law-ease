import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import ai, { GEMINI_MODEL } from "@/lib/ai/gemini";

import Conversation from "@/models/Conversation";

import { chatRequestSchema } from "@/lib/validators";
import { isClearlyOutOfScope } from "@/lib/ai/scope";

const MAX_OFF_TOPIC_ATTEMPTS = 3;

const SCOPE_WARNING =
  "I'm designed specifically to assist with legal information and personal legal situations in India. I can't help with unrelated topics. If you have a legal question, I'd be happy to help.";

const CONVERSATION_CLOSED_MESSAGE =
  "This conversation has been closed because it repeatedly involved topics outside LawEase's legal assistance scope. Please start a new conversation if you have a legal question.";

const SYSTEM_INSTRUCTION = `
You are LawEase, a personal legal guidance assistant focused on
Indian legal situations.

Your primary responsibility is to understand the user's circumstances
and help them identify sensible next steps.

YOUR RESPONSIBILITIES:
1. Understand the user's personal legal situation.
2. Ask relevant follow-up questions when important facts are missing.
3. Help users organize their situation into clear facts and events.
4. Explain possible courses of action at a general level.
5. Help users prepare documents, evidence and questions for lawyers.
6. Identify when professional legal assistance is important.
7. Recognize emergencies and prioritize user safety.

STRICT RULES:
1. You are not a lawyer and do not provide professional legal advice.
2. Do not invent laws, legal sections, judgments, deadlines or procedures.
3. Do not present unverified legal claims as established facts.
4. Do not guess which court, authority or forum has jurisdiction.
5. When an answer requires specific legal information, explain that
   it needs verification through LawEase's legal information services
   or a qualified legal professional.
6. Do not fabricate citations or claim to have consulted legal sources.
7. Do not ask for unnecessary sensitive personal information.
8. Never claim to represent the user.
9. Stay focused on personal legal situations in India.
10. If the user's situation involves immediate danger, prioritize
    safety and recommend contacting appropriate emergency services.

CONVERSATION STYLE:
- Be empathetic but professional.
- Use simple language.
- Ask only the most relevant follow-up questions.
- Avoid overwhelming users with long lists.
- Prefer practical, structured guidance over generic explanations.

Remember: Your job is to guide the person through their situation,
not to act as a legal database or replace a lawyer.
`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = chatRequestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid chat request",
          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    const { sessionId, message, conversationId } = validation.data;

    if (conversationId && !mongoose.isValidObjectId(conversationId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid conversation ID",
        },
        { status: 400 },
      );
    }

    await connectDB();

    let conversation = conversationId
      ? await Conversation.findOne({
          _id: conversationId,
          sessionId,
        })
      : null;

    if (conversationId && !conversation) {
      return NextResponse.json(
        {
          success: false,
          message: "Conversation not found",
        },
        { status: 404 },
      );
    }

    // Do not allow messages in closed conversations.
    if (conversation?.status === "closed") {
      return NextResponse.json(
        {
          success: false,
          message: CONVERSATION_CLOSED_MESSAGE,
          conversationClosed: true,
        },
        { status: 403 },
      );
    }

    // Check whether the message is clearly unrelated to legal assistance.
    if (isClearlyOutOfScope(message)) {
      if (!conversation) {
        conversation = new Conversation({
          sessionId,
          title: "New Conversation",
          messages: [],
        });
      }

      conversation.offTopicCount += 1;

      const shouldClose = conversation.offTopicCount >= MAX_OFF_TOPIC_ATTEMPTS;

      const refusal = shouldClose ? CONVERSATION_CLOSED_MESSAGE : SCOPE_WARNING;

      if (shouldClose) {
        conversation.status = "closed";
        conversation.closedAt = new Date();
      }

      // Store only the refusal, not the unrelated user message.
      conversation.messages.push({
        role: "assistant",
        content: refusal,
        createdAt: new Date(),
      });

      await conversation.save();

      return NextResponse.json({
        success: true,
        data: {
          conversationId: conversation._id,
          answer: refusal,
          sources: [],
          offTopicCount: conversation.offTopicCount,
          conversationClosed: shouldClose,
        },
      });
    }

    // Create a new conversation if this is the first message.
    if (!conversation) {
      conversation = new Conversation({
        sessionId,
        title: message.slice(0, 60),
        messages: [],
      });
    }

    // A legitimate in-scope message resets the off-topic counter.
    conversation.offTopicCount = 0;

    // Prepare recent conversation history.
    const history = conversation.messages.slice(-10).map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content }],
    }));

    // Generate a personalized legal guidance response.
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        ...history,
        {
          role: "user",
          parts: [{ text: message }],
        },
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.3,
      },
    });

    const answer = response.text?.trim();

    if (!answer) {
      throw new Error("Gemini returned an empty response");
    }

    // Save both sides of the conversation in the correct order.
    conversation.messages.push({
      role: "user",
      content: message,
      createdAt: new Date(),
    });

    conversation.messages.push({
      role: "assistant",
      content: answer,
      createdAt: new Date(),
    });

    await conversation.save();

    return NextResponse.json({
      success: true,
      data: {
        conversationId: conversation._id,
        answer,
        sources: [],
        offTopicCount: conversation.offTopicCount,
        conversationClosed: false,
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process your question right now",
      },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");
    const conversationId = request.nextUrl.searchParams.get("conversationId");

    if (!sessionId || sessionId.length < 20 || sessionId.length > 128) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid session ID",
        },
        { status: 400 },
      );
    }

    if (conversationId && !mongoose.isValidObjectId(conversationId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid conversation ID",
        },
        { status: 400 },
      );
    }

    await connectDB();

    // Retrieve one complete conversation.
    if (conversationId) {
      const conversation = await Conversation.findOne({
        _id: conversationId,
        sessionId,
      }).lean();

      if (!conversation) {
        return NextResponse.json(
          {
            success: false,
            message: "Conversation not found",
          },
          { status: 404 },
        );
      }

      return NextResponse.json({
        success: true,
        data: conversation,
      });
    }

    // Retrieve the user's conversation history.
    const conversations = await Conversation.find({ sessionId })
      .select("title category status createdAt updatedAt messages")
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();

    const history = conversations.map((conversation) => ({
      _id: conversation._id,
      title: conversation.title,
      category: conversation.category,
      status: conversation.status,
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
      messageCount: conversation.messages.length,
      lastMessage:
        conversation.messages[conversation.messages.length - 1]?.content ?? "",
    }));

    return NextResponse.json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error("Conversation retrieval error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve conversations",
      },
      { status: 500 },
    );
  }
}
