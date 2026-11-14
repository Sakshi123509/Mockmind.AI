import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

// Returns the DB user for the signed-in Clerk user.
// Creates the row if it doesn't exist yet (first login or older accounts).
export async function getDbUser() {
  const { userId } = await auth();
  if (!userId) return null;

  const existing = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (existing) return existing;

  const u = await currentUser();
  if (!u) return null;

  return prisma.user.upsert({
    where: { clerkId: userId },
    update: {},
    create: {
      clerkId: userId,
      email: u.primaryEmailAddress?.emailAddress ?? null,
      phone: u.primaryPhoneNumber?.phoneNumber ?? null,
      firstName: u.firstName,
      lastName: u.lastName,
      imageUrl: u.imageUrl,
    },
  });
}
// Ask Clerk who is signed in. If nobody is, return null.
// Look for a row with that clerkId. If it exists, return it.
// If it doesn’t exist (a new user, or a webhook that hasn’t arrived), copy the profile from Clerk and create the row.