
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IOrganization extends Document {
  name: string;
  type: "legal_aid" | "ngo" | "government" | "support";
  description: string;
  state: string;
  district: string;
  address: string;
  phone: string[];
  email?: string;
  website?: string;
  services: string[];
  sourceUrl?: string;
  lastVerified: Date;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const OrganizationSchema = new Schema<IOrganization>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["legal_aid", "ngo", "government", "support"],
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    district: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: [String],
      default: [],
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    website: {
      type: String,
      trim: true,
    },
    services: {
      type: [String],
      default: [],
      index: true,
    },
    sourceUrl: {
      type: String,
      trim: true,
    },
    lastVerified: {
      type: Date,
      default: Date.now,
    },
    verified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

OrganizationSchema.index({
  name: "text",
  description: "text",
  services: "text",
});

const Organization: Model<IOrganization> =
  mongoose.models.Organization ||
  mongoose.model<IOrganization>("Organization", OrganizationSchema);

export default Organization;
