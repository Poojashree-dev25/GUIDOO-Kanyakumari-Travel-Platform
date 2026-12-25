import mongoose from 'mongoose';

const experienceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    districtSlug: { type: String, default: 'kanyakumari' },
    category: {
      type: String,
      enum: ['coastal', 'local-food', 'heritage', 'cultural', 'nature-waterfalls'],
      required: true,
    },
    location: { type: String, required: true },
    duration: { type: String, default: '2–3 hours (indicative)' },
    description: { type: String, required: true },
    highlights: [{ type: String }],
    priceNote: { type: String, default: 'Price on enquiry — confirm directly with local provider' },
    verificationStatus: {
      type: String,
      enum: ['verified', 'pending-verification', 'sample-concept'],
      default: 'sample-concept',
    },
    isSample: { type: Boolean, default: true },
    approved: { type: Boolean, default: true },
    image: { type: String, default: '/images/kanyakumari-beach.jpg' },
    providerName: { type: String, default: 'Awaiting verified local partner' },
  },
  { timestamps: true }
);

export default mongoose.model('Experience', experienceSchema);
