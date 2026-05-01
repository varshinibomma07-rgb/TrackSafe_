import mongoose, { Schema, Document } from 'mongoose';

export interface IComplaint extends Document {
  name?: string;
  phone?: string;
  email?: string;
  title?: string;
  description?: string;
  imageUrl: string;
  imageHash?: string;
  damageType?: string; // Optional for public
  confidence?: number; // Optional for public
  riskLevel?: string;
  currentLocation: {
    latitude: number;
    longitude: number;
    googleMapsLink?: string;
  };
  manualLocationText?: string;
  status: string;
  submittedBy?: string;
  submittedByUserId?: mongoose.Types.ObjectId;
  assignedRepairer?: mongoose.Types.ObjectId;
  repairProofUrl?: string;
  acceptedAt?: Date;
}

const ComplaintSchema: Schema = new Schema({
  name: { type: String },
  phone: { type: String },
  email: { type: String },
  title: { type: String },
  description: { type: String },
  imageUrl: { type: String, required: true },
  imageHash: { type: String },
  damageType: { type: String, default: 'Unknown' },
  confidence: { type: Number, default: 0.0 },
  riskLevel: { type: String },
  currentLocation: {
    latitude: { type: Number },
    longitude: { type: Number },
    googleMapsLink: { type: String }
  },
  manualLocationText: { type: String },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in_progress', 'completed'],
    default: 'pending'
  },
  submittedBy: { type: String, default: 'Public User' },
  submittedByUserId: { type: Schema.Types.ObjectId, ref: 'User' },
  assignedRepairer: { type: Schema.Types.ObjectId, ref: 'User' },
  repairProofUrl: { type: String },
  acceptedAt: { type: Date }
}, {
  timestamps: true
});

export default mongoose.model<IComplaint>('Complaint', ComplaintSchema);
