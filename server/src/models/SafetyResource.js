import mongoose from 'mongoose';

const safetyResourceSchema = new mongoose.Schema(
  {
    districtSlug: { type: String, default: 'kanyakumari' },
    type: {
      type: String,
      enum: ['helpline', 'hospital', 'police', 'fire', 'administration', 'precaution'],
      required: true,
    },
    name: { type: String, required: true, trim: true },
    area: { type: String, default: 'Kanyakumari District' },
    phone: { type: String, default: '' },
    description: { type: String, default: '' },
    sourceLabel: { type: String, default: 'District Administration Directory (kanniyakumari.nic.in / tn.gov.in)' },
    coordinates: {
      lat: Number,
      lng: Number,
    },
    priority: { type: Number, default: 10 },
  },
  { timestamps: true }
);

export default mongoose.model('SafetyResource', safetyResourceSchema);
