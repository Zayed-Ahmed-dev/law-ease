
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMessage {
  role: "user" | "assistant";
  content: string;
  sources?: {
    title: string;
    section?: string;
    url: string;
  }[];
  createdAt: Date;
}

export interface IConversation extends Document {
  sessionId: string;
  title: string;
  category?: string;
  messages: IMessage[];
  offTopicCount: number;
  status: "active" | "closed";
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    sources: [
      {
        title: { type: String, required: true },
        section: String,
        url: { type: String, required: true },
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const ConversationSchema = new Schema<IConversation>(
  {
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: "New Conversation",
      trim: true,
    },
    category: {
      type: String,
      trim: true,
    },
    messages: {
      type: [MessageSchema],
      default: [],
    },
    offTopicCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["active", "closed"],
      default: "active",
    },
    closedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

const Conversation: Model<IConversation> =
  mongoose.models.Conversation ||
  mongoose.model<IConversation>("Conversation", ConversationSchema);

export default Conversation;
