const mongoose = require('mongoose');

const requirementsSchema = new mongoose.Schema(
  {
    eventTypes: {
      type: [String],
      default: [],
    },
    guestCount: {
      type: String,
      trim: true,
      default: '',
    },
    budgetRange: {
      type: String,
      trim: true,
      default: '',
    },
    preferredCity: {
      type: String,
      trim: true,
      default: '',
    },
    venuePreference: {
      type: String,
      trim: true,
      default: '',
    },
    preferredDate: {
      type: String,
      trim: true,
      default: '',
    },
    cateringNeeds: {
      type: String,
      trim: true,
      default: '',
    },
    specialNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    newsletterOptIn: {
      type: Boolean,
      default: true,
    },
    updatedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    username: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 50,
      index: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 120,
      unique: true,
      sparse: true,
    },
    number: {
      type: String,
      trim: true,
      default: '',
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    location: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    organization: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    requirements: {
      type: requirementsSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

userSchema.methods.toPublicProfile = function toPublicProfile() {
  const reqs = this.requirements || {};
  return {
    id: String(this._id),
    fullName: this.fullName || this.username || '',
    username: this.username || '',
    email: this.email || '',
    phone: this.number ? String(this.number) : '',
    location: this.location || '',
    organization: this.organization || '',
    bio: this.bio || '',
    createdAt: this.createdAt || null,
    requirements: {
      eventTypes: Array.isArray(reqs.eventTypes) ? reqs.eventTypes : [],
      guestCount: reqs.guestCount || '',
      budgetRange: reqs.budgetRange || '',
      preferredCity: reqs.preferredCity || '',
      venuePreference: reqs.venuePreference || '',
      preferredDate: reqs.preferredDate || '',
      cateringNeeds: reqs.cateringNeeds || '',
      specialNotes: reqs.specialNotes || '',
      newsletterOptIn: reqs.newsletterOptIn !== undefined ? Boolean(reqs.newsletterOptIn) : true,
      updatedAt: reqs.updatedAt || null,
    },
  };
};

module.exports = mongoose.model('User', userSchema);
