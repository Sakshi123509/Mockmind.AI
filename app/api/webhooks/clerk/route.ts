import { verifyWebhook } from "@clerk/nextjs/webhooks";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const evt = await verifyWebhook(req);

    if (evt.type === "user.created" || evt.type === "user.updated") {
      const u = evt.data;
      const data = {
        email: u.email_addresses.find((e) => e.id === u.primary_email_address_id)?.email_address ?? null,
        phone: u.phone_numbers.find((p) => p.id === u.primary_phone_number_id)?.phone_number ?? null,
        firstName: u.first_name,
        lastName: u.last_name,
        imageUrl: u.image_url,
      };
      await prisma.user.upsert({
        where: { clerkId: u.id },
        create: { clerkId: u.id, ...data },
        update: data,
      });
    }

    if (evt.type === "user.deleted" && evt.data.id) {
      await prisma.user.deleteMany({ where: { clerkId: evt.data.id } });
    }
    return new Response("ok", { status: 200 });
  } catch (err) {
    console.error("Webhook error", err);
    return new Response("Webhook error", { status: 400 });
  }
}