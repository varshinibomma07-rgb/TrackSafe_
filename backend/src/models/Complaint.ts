import mongoose, { Schema, Document } from 'mongoose';

export interface IComplaint extends Document {
  name?: string;
  phone?: string;
  email?: string;
  title?: string;
  description?: string;
  imageUrl: string;
  damageType?: string; // Optional for public
  confidence?: number; // Optional for public
  currentLocation: {
    latitude: number;
    longitude: number;
    googleMapsLink?: string;
  };
  manualLocationText?: string;
  status: string;
  submittedBy?: string;
  assignedRepairer?: mongoose.Types.ObjectId;
}

const ComplaintSchema: Schema = new Schema({
  name: { type: String },
  phone: { type: String },
  email: { type: String },
  title: { type: String },
  description: { type: String },
  imageUrl: { type: String, required: true },
  damageType: { type: String, default: 'Unknown' },
  confidence: { type: Number, default: 0.0 },
  currentLocation: {
    latitude: { type: Number },
    longitude: { type: Number },
    googleMapsLink: { type: String }
  },
  manualLocationText: { type: String },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Assigned', 'Repair Started', 'Repaired'],
    default: 'Pending'
  },
  submittedBy: { type: String, default: 'Public User' },
  assignedRepairer: { type: Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true
});

export default mongoose.model<IComplaint>('Complaint', ComplaintSchema);
