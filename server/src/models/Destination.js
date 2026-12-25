import mongoose from 'mongoose';

const destinationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    subtitle: { type: String, trim: true },
    summary: { type: String, required: true },
    description: { type: String, required: true },
    // Expansion-ready hierarchical references
    country: { type: mongoose.Schema.Types.ObjectId, ref: 'Country', required: true },
    state: { type: mongoose.Schema.Types.ObjectId, ref: 'State', required: true },
    district: { type: mongoose.Schema.Types.ObjectId, ref: 'District', required: true },
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
    primaryCategory: { type: String, required: true, lowercase: true, trim: true },
    area: { type: String, trim: true },
    address: { type: String, trim: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    image: { type: String, required: true },
    imageAlt: { type: String, required: true },
    imageCredit: { type: String, default: 'Curated editorial visual (replace with licensed on-location photo before launch)' },
    attractions: [{ type: String }],
    travelInfo: {
      howToReach: { type: String, default: 'Verify local transit options from Nagercoil or Kanyakumari.' },
      openingHours: { type: String, default: 'Not verified — confirm locally before visiting' },
      entryFeeNote: { type: String, default: 'Not verified — confirm official counter tariffs locally' },
      suggestedDuration: { type: String, default: '1.5 – 2.5 hours (indicative)' },
    },
    bestTimeToVisit: {
      note: { type: String, default: 'Not verified — cooler months (approx. October–February) are generally preferred in southern Tamil Nadu.' },
      verified: { type: Boolean, default: false },
    },
    indicativeBudget: {
      minINR: { type: Number, default: null },
      maxINR: { type: Number, default: null },
      note: { type: String, default: 'Indicative per-person estimate excluding accommodation; confirm locally.' },
      isEstimate: { type: Boolean, default: true },
    },
    safetyTips: [{ type: String }],
    nearestHospital: { type: String, default: 'Kanyakumari Govt. Medical College Hospital, Asaripallam (04652-223201)' },
    nearestPoliceStation: { type: String, default: 'Kanyakumari Police Station (04652-246224)' },
    relatedSlugs: [{ type: String }],
    featured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    factsVerifiedStatus: {
      type: String,
      enum: ['partial-verify-locally', 'verified-official', 'community-submitted'],
      default: 'partial-verify-locally',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Destination', destinationSchema);
