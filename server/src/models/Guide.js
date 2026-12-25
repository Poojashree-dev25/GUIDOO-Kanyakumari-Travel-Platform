import mongoose from 'mongoose';

const guideSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    districtSlug: { type: String, default: 'kanyakumari' },
    location: { type: String, required: true, trim: true },
    photo: { type: String, default: '' },
    languages: [{ type: String }],
    experienceYears: { type: Number, default: 0 },
    expertise: [{ type: String }],
    bio: { type: String, trim: true, default: '' },
    contactEmail: { type: String, trim: true, default: '' },
    contactPhone: { type: String, trim: true, default: '' },
    verificationStatus: {
      type: String,
      enum: ['verified', 'pending-verification', 'unverified-sample'],
      default: 'pending-verification',
    },
    isSample: { type: Boolean, default: false },
    approved: { type: Boolean, default: false },
    enquiries: [
      {
        travellerName: String,
        travellerEmail: String,
        preferredDate: String,
        message: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Guide', guideSchema);
