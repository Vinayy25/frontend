import { MongoClient, ServerApiVersion, ObjectId } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "wayfinder";

if (!uri) {
  throw new Error("MONGODB_URI is not set");
}

let client: MongoClient | null = null;

export async function getDb() {
  if (!client) {
    client = new MongoClient(uri!, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
      // Additional connection options to handle SSL/TLS issues
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4, // Use IPv4, skip trying IPv6
      // SSL/TLS options - relaxed for development
      tls: true,
      tlsAllowInvalidCertificates: true,
      tlsAllowInvalidHostnames: true,
    });

    // Connect with retry logic
    let retries = 3;
    while (retries > 0) {
      try {
        await client.connect();
        console.log("MongoDB connected successfully");
        break;
      } catch (error) {
        console.error(
          `MongoDB connection attempt failed (${4 - retries}/3):`,
          error
        );
        retries--;
        if (retries === 0) {
          throw error;
        }
        // Wait 1 second before retry
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  }
  return client.db(dbName);
}

export type AssessmentRecord = {
  _id?: ObjectId;
  userId: string;
  startedAt: string; // ISO
  completedAt?: string | null;
  profile: {
    name: string;
    age?: number | null;
    location?: string | null;
    education_level?: string | null;
  };
  initialAnswers?: Record<string, { type: string; value: string | number }>;
  followupAnswers?: Record<string, { type: string; value: string | number }>;
  finalDecision?: import("./openai").FinalDecisionData | null;
};

export type QuestionDoc = {
  _id?: ObjectId;
  number: number;
  question: string;
  options: { A: string; B: string; C: string; D: string };
  active?: boolean;
  updatedAt?: string;
};
