import mongoose from 'mongoose';

const countrySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    isoCode: { type: String, required: true, uppercase: true, trim: true },
    currency: { type: String, default: 'INR' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Country', countrySchema);
