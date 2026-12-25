import mongoose from 'mongoose';

const partnerSubmissionSchema = new mongoose.Schema(
  {
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    submissionType: {
      type: String,
      enum: ['local-guide', 'tourism-business', 'homestay', 'experience'],
      required: true,
    },
    businessOrGuideName: { type: String, required: true, trim: true },
    contactPerson: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    districtSlug: { type: String, default: 'kanyakumari' },
    locality: { type: String, required: true, trim: true },
    languages: [{ type: String }],
    experienceYears: { type: Number, default: 0 },
    expertiseOrCategory: { type: String, default: '' },
    description: { type: String, required: true },
    indicativePricingNote: { type: String, default: '' },
    websiteOrSocial: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'under-review', 'approved', 'rejected'],
      default: 'pending',
    },
    adminNotes: { type: String, default: '' },
    trackingCode: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

export default mongoose.model('PartnerSubmission', partnerSubmissionSchema);
