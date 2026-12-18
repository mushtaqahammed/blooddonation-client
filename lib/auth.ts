import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { jwt } from "better-auth/plugins"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

import { isBloodGroup } from "@/lib/blood-groups"
import {
  isDistrictId,
  isUpazilaId,
  isUpazilaInDistrict,
} from "@/lib/bangladesh-geo"

const mongodbUri = process.env.BETTER_AUTH_MONGODB_URI

if (!mongodbUri) {
  throw new Error("BETTER_AUTH_MONGODB_URI environment variable is not set")
}

const DB_NAME = "blood-donation"

function createStringValidator(
  message: string,
  isValid: (value: string) => boolean
) {
  return {
    input: {
      "~standard": {
        version: 1 as const,
        vendor: "blood-donation",
        validate(value: unknown) {
          if (typeof value !== "string" || !isValid(value)) {
            return {
              issues: [{ message }],
            }
          }

          return { value }
        },
      },
    },
  }
}

// Reuse the MongoClient across Next.js development hot reloads.
const globalForAuth = globalThis as unknown as {
  mongoClient?: MongoClient
}

const client = globalForAuth.mongoClient ?? new MongoClient(mongodbUri)

if (process.env.NODE_ENV !== "production") {
  globalForAuth.mongoClient = client
}

// Better Auth stores users in the `user` and `account` collections of this
// database. Passwords are hashed by Better Auth before they are saved.
const db = client.db(DB_NAME)

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      // Role and status are server-controlled. `input: false` means Better
      // Auth ignores client-supplied values on sign-up and always applies the
      // secure defaults below.
      role: {
        type: "string",
        required: true,
        defaultValue: "donor",
        input: false,
      },
      status: {
        type: "string",
        required: true,
        defaultValue: "active",
        input: false,
      },
      bloodGroup: {
        type: "string",
        required: true,
        input: true,
        validator: createStringValidator(
          "Blood group must be one of: A+, A-, B+, B-, AB+, AB-, O+, O-.",
          isBloodGroup
        ),
      },
      district: {
        type: "string",
        required: true,
        input: true,
        validator: createStringValidator(
          "Please select a valid district.",
          isDistrictId
        ),
      },
      upazila: {
        type: "string",
        required: true,
        input: true,
        validator: createStringValidator(
          "Please select a valid upazila.",
          isUpazilaId
        ),
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const district = typeof user.district === "string" ? user.district : ""
          const upazila = typeof user.upazila === "string" ? user.upazila : ""

          if (!isUpazilaInDistrict(upazila, district)) {
            throw new APIError("BAD_REQUEST", {
              code: "INVALID_LOCATION",
              message:
                "Selected upazila does not belong to the selected district.",
            })
          }

          // Defense in depth: force secure defaults even if a custom path
          // reaches the hook with different values.
          return {
            data: {
              ...user,
              role: "donor",
              status: "active",
            },
          }
        },
      },
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
  plugins: [jwt()],
})
