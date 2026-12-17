
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IActionTask {
  _id?: mongoose.Types.ObjectId;
  title: string;
  description: string;
  completed: boolean;
}

export interface ICase extends Document {
  sessionId: string;
  title: string;
  category: string;
  summary: string;
  urgency: "emergency" | "urgent" | "normal";
  status: "active" | "resolved" | "closed";
  actionPlan: IActionTask[];
  createdAt: Date;
  updatedAt: Date;
}

const ActionTaskSchema = new Schema<IActionTask>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true }
);

const CaseSchema = new Schema<ICase>(
  {
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    urgency: {
      type: String,
      enum: ["emergency", "urgent", "normal"],
      default: "normal",
    },
    status: {
      type: String,
      enum: ["active", "resolved", "closed"],
      default: "active",
    },
    actionPlan: {
      type: [ActionTaskSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Case: Model<ICase> =
  mongoose.models.Case ||
  mongoose.model<ICase>("Case", CaseSchema);

export default Case;
