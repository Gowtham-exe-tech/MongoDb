
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDatabase from "../config/database.js";
import User from "../models/User.js";

// Sample names used to generate demo users
const firstNames = [
  "Arun", "Karthik", "Vijay", "Rahul", "Ajay",
  "Priya", "Divya", "Sneha", "Meena", "Ananya",
  "Sanjay", "Rohit", "Akash", "Deepak", "Naveen",
  "Keerthi", "Swetha", "Harish", "Manoj", "Pavithra"
];

const lastNames = [
  "Kumar", "Raj", "Sharma", "Patel", "Reddy",
  "Krishnan", "Murugan", "Singh", "Verma", "Gupta",
  "Iyer", "Nair", "Das", "Rao", "Menon"
];

const cities = [
  {
    city: "Coimbatore",
    state: "Tamil Nadu",
    postalCode: "641001"
  },
  {
    city: "Chennai",
    state: "Tamil Nadu",
    postalCode: "600001"
  },
  {
    city: "Bengaluru",
    state: "Karnataka",
    postalCode: "560001"
  },
  {
    city: "Hyderabad",
    state: "Telangana",
    postalCode: "500001"
  },
  {
    city: "Mumbai",
    state: "Maharashtra",
    postalCode: "400001"
  },
  {
    city: "Kochi",
    state: "Kerala",
    postalCode: "682001"
  },
  {
    city: "Pune",
    state: "Maharashtra",
    postalCode: "411001"
  },
  {
    city: "Delhi",
    state: "Delhi",
    postalCode: "110001"
  }
];

const skillOptions = [
  "JavaScript",
  "Python",
  "Java",
  "Node.js",
  "Express.js",
  "MongoDB",
  "React",
  "Vue.js",
  "HTML",
  "CSS",
  "SQL",
  "Docker",
  "AWS",
  "Git",
  "TypeScript"
];

const degreeOptions = [
  "B.E",
  "B.Tech",
  "B.Sc",
  "M.E",
  "M.Tech",
  "MCA",
  "MBA"
];

const fields = [
  "Computer Science",
  "Information Technology",
  "Software Engineering",
  "Data Science",
  "Electronics",
  "Business Administration"
];

const companies = [
  "Tech Solutions",
  "Infosys",
  "TCS",
  "Wipro",
  "Accenture",
  "Zoho",
  "HCL Technologies",
  "Cognizant"
];

const designations = [
  "Junior Developer",
  "Software Engineer",
  "Full Stack Developer",
  "Backend Developer",
  "Frontend Developer",
  "Technical Trainer"
];

const statuses = [
  "active",
  "active",
  "active",
  "pending",
  "suspended"
];

// Return a predictable array item based on an index
const pick = (items, index) => {
  return items[index % items.length];
};

// Generate a date using a year, month and day
const createDate = (year, month = 0, day = 1) => {
  return new Date(Date.UTC(year, month, day));
};

// Generate multiple skills for a user
const generateSkills = (index) => {
  const skillCount = 3 + (index % 5);
  const skills = [];

  for (let i = 0; i < skillCount; i++) {
    const skillIndex = (index + i * 3) % skillOptions.length;

    skills.push({
      name: skillOptions[skillIndex],
      level: pick(
        ["beginner", "intermediate", "advanced", "expert"],
        index + i
      ),
      yearsOfExperience: (index + i) % 7
    });
  }

  return skills;
};

// Generate education information
const generateQualifications = (index) => {
  return [
    {
      degree: pick(degreeOptions, index),
      field: pick(fields, index),
      institution: `National Institute of Technology ${index % 10 + 1}`,
      startYear: 2018 + (index % 5),
      endYear: 2022 + (index % 5),
      grade: `${7 + (index % 4) / 2} CGPA`
    },
    {
      degree: "Certification",
      field: "Professional Development",
      institution: pick(companies, index),
      startYear: 2024,
      endYear: 2025,
      grade: "Completed"
    }
  ];
};

// Generate employment information
const generateExperience = (index, role) => {
  const currentlyWorking = index % 2 === 0;

  return [
    {
      company: pick(companies, index),
      designation:
        role === "instructor"
          ? "Technical Trainer"
          : pick(designations, index),
      employmentType: pick(
        ["full_time", "part_time", "internship", "contract"],
        index
      ),
      startDate: createDate(2022 + (index % 4), index % 12, 1),
      endDate: currentlyWorking
        ? null
        : createDate(2024 + (index % 2), 5, 30),
      currentlyWorking,
      description: "Worked on software development and technical projects."
    }
  ];
};

// Generate a complete user document
const generateUser = (index, passwordHash) => {
  const firstName = pick(firstNames, index);
  const lastName = pick(lastNames, index * 3);
  const role =
    index < 400
      ? "student"
      : index < 490
        ? "instructor"
        : "admin";

  const city = pick(cities, index);

  const accountStatus = pick(statuses, index);

  return {
    name: {
      firstName,
      middleName: index % 2 === 0 ? "Kumar" : "",
      lastName
    },

    // Add the index to ensure every email is unique
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${index + 1}@example.com`,

    passwordHash,

    role,

    phone: {
      countryCode: "+91",
      number: String(9000000000 + index),
      isVerified: index % 2 === 0
    },

    profile: {
      headline:
        role === "student"
          ? "Aspiring Software Developer"
          : role === "instructor"
            ? "Experienced Technical Instructor"
            : "LMS Platform Administrator",

      bio: `This is the professional profile of ${firstName} ${lastName}. Interested in technology and continuous learning.`,

      avatar: {
        url: `https://example.com/avatars/user-${index + 1}.jpg`,
        publicId: `avatar_${index + 1}`
      },

      dateOfBirth: createDate(1990 + (index % 15), index % 12, 15),

      gender: pick(
        ["male", "female", "other", "prefer_not_to_say"],
        index
      )
    },

    address: {
      street: `${index + 1}, Main Road`,
      city: city.city,
      state: city.state,
      country: "India",
      postalCode: city.postalCode
    },

    skills: generateSkills(index),

    qualifications: generateQualifications(index),

    experience: role === "student" && index % 3 === 0
      ? []
      : generateExperience(index, role),

    socialLinks: [
      {
        platform: "github",
        url: `https://github.com/demo-user-${index + 1}`
      },
      {
        platform: "linkedin",
        url: `https://linkedin.com/in/demo-user-${index + 1}`
      },
      {
        platform: "portfolio",
        url: `https://portfolio.example.com/user-${index + 1}`
      }
    ],

    preferences: {
      language: pick(["en", "ta", "hi"], index),
      timezone: "Asia/Kolkata",
      notifications: {
        email: index % 2 === 0,
        push: true,
        sms: index % 3 === 0,
        courseUpdates: true,
        promotionalEmails: index % 4 === 0
      }
    },

    accountStatus,

    isEmailVerified: index % 2 === 0,

    lastLoginAt:
      index % 5 === 0
        ? null
        : createDate(2026, index % 12, 10 + (index % 15))
  };
};

// Insert demo users into MongoDB
const seedUsers = async () => {
  try {
    await connectDatabase();

    // Wait until the unique email index is ready
    await User.init();

    const totalUsers = 500;

    // Generate a password hash for all demo users
    const passwordHash = await bcrypt.hash("LmsDemo@123", 12);

    const users = Array.from(
      { length: totalUsers },
      (_, index) => generateUser(index, passwordHash)
    );

    // Check which demo emails already exist
    const emails = users.map((user) => user.email);

    const existingEmails = await User.distinct("email", {
      email: { $in: emails }
    });

    const existingEmailSet = new Set(existingEmails);

    const newUsers = users.filter(
      (user) => !existingEmailSet.has(user.email)
    );

    if (newUsers.length === 0) {
      console.log("All demo users already exist.");
      return;
    }

    // Insert users after checking for existing emails
    const insertedUsers = await User.insertMany(newUsers, {
      ordered: false
    });

   
    console.log("User Dataset Inserted Successfully");
    console.log(`Requested users: ${totalUsers}`);
    console.log(`Already existed: ${existingEmails.length}`);
    console.log(`Newly inserted: ${insertedUsers.length}`);
   
    const roleCounts = await User.aggregate([
      {
        $group: {
          _id: "$role",
          totalUsers: { $sum: 1 }
        }
      }
    ]);

    console.log("User distribution:");
    console.log(roleCounts);

  } catch (error) {
    console.error("User seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedUsers();
