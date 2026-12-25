import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    slot: { type: String, enum: ['Morning', 'Afternoon', 'Evening'], required: true },
    title: { type: String, required: true },
    destinationSlug: { type: String },
    notes: { type: String, default: '' },
    estimatedCostINR: { type: Number, default: 0 },
    coordinates: {
      lat: Number,
      lng: Number,
    },
  },
  { _id: false }
);

const dayPlanSchema = new mongoose.Schema(
  {
    dayNumber: { type: Number, required: true },
    theme: { type: String, default: '' },
    activities: [activitySchema],
  },
  { _id: false }
);

const itinerarySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    districtSlug: { type: String, default: 'kanyakumari' },
    startingLocation: { type: String, default: 'Nagercoil / Kanyakumari' },
    startDate: { type: String, default: '' },
    durationDays: { type: Number, required: true, min: 1, max: 10 },
    travellers: { type: Number, required: true, min: 1, max: 30 },
    budgetTier: { type: String, enum: ['budget', 'moderate', 'comfort', 'luxury'], default: 'moderate' },
    budgetCapINR: { type: Number, default: null },
    travelStyle: { type: String, default: 'balanced' },
    interests: [{ type: String }],
    generatedBy: { type: String, enum: ['rule-based-fallback', 'ai-provider', 'custom'], default: 'rule-based-fallback' },
    days: [dayPlanSchema],
    estimatedBudget: {
      transport: { type: Number, default: 0 },
      food: { type: Number, default: 0 },
      accommodation: { type: Number, default: 0 },
      activities: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
      totalGroupINR: { type: Number, default: 0 },
      perPersonINR: { type: Number, default: 0 },
      disclaimer: { type: String, default: 'Indicative planning estimates only. Confirm current local fares and tariffs.' },
    },
    travelTips: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model('Itinerary', itinerarySchema);
