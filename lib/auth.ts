import { betterAuth } from "better-auth"
import { jwt } from "better-auth/plugins"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const mongodbUri = process.env.BETTER_AUTH_MONGODB_URI

if (!mongodbUri) {
  throw new Error("BETTER_AUTH_MONGODB_URI environment variable is not set")
}

const DB_NAME = "blood-donation"

const USER_ROLES = ["admin", "donor", "volunteer"] as const

type UserRole = (typeof USER_ROLES)[number]

function isValidRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
  )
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
      role: {
        type: "string",
        required: true,
        defaultValue: "donor",
        input: true,
        validator: {
          input: {
            "~standard": {
              version: 1,
              vendor: "blood-donation",
              validate(value: unknown) {
                if (!isValidRole(value)) {
                  return {
                    issues: [
                      {
                        message:
                          "Role must be one of: admin, donor, volunteer.",
                      },
                    ],
                  }
                }

                return { value }
              },
            },
          },
        },
      },
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
  plugins: [jwt()],
})
