
import mongoose, { Schema, Document, Model } from "mongoose";

export interface ILegalResource extends Document {
  title: string;
  slug: string;
  category: string;
  jurisdiction: string;
  content: string;
  section?: string;
  sourceName: string;
  sourceUrl: string;
  effectiveDate?: Date;
  lastVerified: Date;
  verified: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const LegalResourceSchema = new Schema<ILegalResource>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    jurisdiction: {
      type: String,
      required: true,
      default: "India",
    },
    content: {
      type: String,
      required: true,
    },
    section: {
      type: String,
      trim: true,
    },
    sourceName: {
      type: String,
      required: true,
      trim: true,
    },
    sourceUrl: {
      type: String,
      required: true,
      trim: true,
    },
    effectiveDate: Date,
    lastVerified: {
      type: Date,
      default: Date.now,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Text index for initial MongoDB-based legal retrieval
LegalResourceSchema.index({
  title: "text",
  content: "text",
  tags: "text",
  category: "text",
});

const LegalResource: Model<ILegalResource> =
  mongoose.models.LegalResource ||
  mongoose.model<ILegalResource>("LegalResource", LegalResourceSchema);

export default LegalResource;
