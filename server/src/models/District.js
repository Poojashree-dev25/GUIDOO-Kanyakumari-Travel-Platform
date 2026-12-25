import mongoose from 'mongoose';

const districtSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    state: { type: mongoose.Schema.Types.ObjectId, ref: 'State', required: true },
    country: { type: mongoose.Schema.Types.ObjectId, ref: 'Country', required: true },
    center: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    tagline: { type: String, trim: true },
    isLaunchMarket: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('District', districtSchema);
