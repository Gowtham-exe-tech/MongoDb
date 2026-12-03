
import mongoose from "mongoose";

const { Schema, model } = mongoose;

// Store the user's name as a nested document
const nameSchema = new Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50
    },
    middleName: {
      type: String,
      trim: true,
      maxlength: 50,
      default: ""
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 50
    }
  },
  { _id: false }
);

// Store phone information together
const phoneSchema = new Schema(
  {
    countryCode: {
      type: String,
      required: true,
      trim: true
    },
    number: {
      type: String,
      required: true,
      trim: true
    },
    isVerified: {
      type: Boolean,
      default: false
    }
  },
  { _id: false }
);

// Store profile information
const profileSchema = new Schema(
  {
    headline: {
      type: String,
      maxlength: 120,
      default: ""
    },
    bio: {
      type: String,
      maxlength: 1000,
      default: ""
    },
    avatar: {
      url: {
        type: String,
        default: ""
      },
      publicId: {
        type: String,
        default: ""
      }
    },
    dateOfBirth: {
      type: Date,
      default: null
    },
    gender: {
      type: String,
      enum: ["male", "female", "other", "prefer_not_to_say"],
      default: "prefer_not_to_say"
    }
  },
  { _id: false }
);

// Store address information
const addressSchema = new Schema(
  {
    street: {
      type: String,
      default: ""
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    country: {
      type: String,
      required: true
    },
    postalCode: {
      type: String,
      required: true
    }
  },
  { _id: false }
);

// Store individual user skills
const skillSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced", "expert"],
      required: true
    },
    yearsOfExperience: {
      type: Number,
      min: 0,
      max: 60,
      default: 0
    }
  },
  { _id: false }
);

// Store education and qualifications
const qualificationSchema = new Schema(
  {
    degree: {
      type: String,
      required: true
    },
    field: {
      type: String,
      required: true
    },
    institution: {
      type: String,
      required: true
    },
    startYear: {
      type: Number,
      min: 1950,
      max: 2100
    },
    endYear: {
      type: Number,
      min: 1950,
      max: 2100
    },
    grade: {
      type: String,
      default: ""
    }
  },
  { _id: false }
);

// Store previous and current work experience
const experienceSchema = new Schema(
  {
    company: {
      type: String,
      required: true
    },
    designation: {
      type: String,
      required: true
    },
    employmentType: {
      type: String,
      enum: ["full_time", "part_time", "internship", "contract"],
      required: true
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      default: null
    },
    currentlyWorking: {
      type: Boolean,
      default: false
    },
    description: {
      type: String,
      maxlength: 1000,
      default: ""
    }
  },
  { _id: false }
);

// Store social media profiles
const socialLinkSchema = new Schema(
  {
    platform: {
      type: String,
      enum: ["github", "linkedin", "portfolio", "twitter"],
      required: true
    },
    url: {
      type: String,
      required: true
    }
  },
  { _id: false }
);

// Store notification preferences
const notificationSchema = new Schema(
  {
    email: {
      type: Boolean,
      default: true
    },
    push: {
      type: Boolean,
      default: true
    },
    sms: {
      type: Boolean,
      default: false
    },
    courseUpdates: {
      type: Boolean,
      default: true
    },
    promotionalEmails: {
      type: Boolean,
      default: false
    }
  },
  { _id: false }
);

// Store application preferences
const preferencesSchema = new Schema(
  {
    language: {
      type: String,
      default: "en"
    },
    timezone: {
      type: String,
      default: "Asia/Kolkata"
    },
    notifications: {
      type: notificationSchema,
      default: () => ({})
    }
  },
  { _id: false }
);

// Main User schema
const userSchema = new Schema(
  {
    name: {
      type: nameSchema,
      required: true
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: function (value) {
          return value.includes("@");
        },
        message: "Email must contain @"
      }
    },

    passwordHash: {
      type: String,
      required: true,
      select: false
    },

    role: {
      type: String,
      enum: ["student", "instructor", "admin"],
      default: "student",
      required: true
    },

    phone: {
      type: phoneSchema,
      required: true
    },

    profile: {
      type: profileSchema,
      default: () => ({})
    },

    address: {
      type: addressSchema,
      required: true
    },

    skills: {
      type: [skillSchema],
      default: []
    },

    qualifications: {
      type: [qualificationSchema],
      default: []
    },

    experience: {
      type: [experienceSchema],
      default: []
    },

    socialLinks: {
      type: [socialLinkSchema],
      default: []
    },

    preferences: {
      type: preferencesSchema,
      default: () => ({})
    },

    accountStatus: {
      type: String,
      enum: ["active", "pending", "suspended", "deactivated"],
      default: "pending"
    },

    isEmailVerified: {
      type: Boolean,
      default: false
    },

    lastLoginAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Create an index to prevent duplicate email addresses
userSchema.index(
  { email: 1 },
  { unique: true, name: "unique_user_email" }
);

const User = model("User", userSchema);

export default User;
