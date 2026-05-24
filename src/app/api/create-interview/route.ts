import { logger } from "@/lib/logger";
import { createClient } from "@supabase/supabase-js";
import { nanoid } from "nanoid";
import { NextResponse } from "next/server";

const base_url = process.env.NEXT_PUBLIC_LIVE_URL;

export async function POST(req: Request) {
  try {
    const url_id = nanoid();
    const url = `${base_url}/call/${url_id}`;
    const body = await req.json();

    logger.info("create-interview request received");

    const payload = body.interviewData;
    logger.info("Interview payload: " + JSON.stringify(payload));

    let readableSlug = null;
    if (body.organizationName) {
      const interviewNameSlug = payload.name?.toLowerCase().replace(/\s/g, "-");
      const orgNameSlug = body.organizationName?.toLowerCase().replace(/\s/g, "-");
      readableSlug = `${orgNameSlug}-${interviewNameSlug}`;
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { error, data: newInterview } = await supabase.from("interview").insert({
      ...payload,
      url,
      id: url_id,
      readable_slug: readableSlug,
    });

    if (error) {
      logger.error("Error inserting interview: " + JSON.stringify(error));
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    logger.info("Interview created successfully");

    return NextResponse.json({ response: "Interview created successfully" }, { status: 200 });
  } catch (err) {
    logger.error("Error creating interview: " + JSON.stringify(err, Object.getOwnPropertyNames(err)));
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
