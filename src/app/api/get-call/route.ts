import { logger } from "@/lib/logger";
import { generateInterviewAnalytics } from "@/services/analytics.service";
import { ResponseService } from "@/services/responses.service";
import type { Response } from "@/types/response";
import { NextResponse } from "next/server";
import Retell from "retell-sdk";

const retell = new Retell({
  apiKey: process.env.RETELL_API_KEY || "",
});

export async function POST(req: Request) {
  logger.info("get-call request received");
  const body = await req.json();

  const callDetails: Response = await ResponseService.getResponseByCallId(body.id);
  let callResponse = callDetails.details;
  // Re-analyse if a previous run marked the response as analysed but failed to
  // persist analytics (which would otherwise show 0 for every score forever).
  if (callDetails.is_analysed && callDetails.analytics) {
    return NextResponse.json(
      {
        callResponse,
        analytics: callDetails.analytics,
      },
      { status: 200 },
    );
  }
  const callOutput = await retell.call.retrieve(body.id);
  const interviewId = callDetails?.interview_id;
  callResponse = callOutput;
  const duration = Math.round(
    callResponse.end_timestamp / 1000 - callResponse.start_timestamp / 1000,
  );

  const payload = {
    callId: body.id,
    interviewId: interviewId,
    transcript: callResponse.transcript,
  };
  const result = await generateInterviewAnalytics(payload);

  const analytics = result.analytics;

  // Only mark the response as analysed when analytics were actually generated.
  // Otherwise a transient failure would permanently cache empty analytics
  // (showing 0 for every score) and never be retried.
  if (!analytics) {
    logger.error(`Failed to generate analytics for call ${body.id}`);

    // Persist the fetched call details/duration but keep is_analysed false so
    // the analysis is retried on the next request.
    await ResponseService.saveResponse(
      {
        details: callResponse,
        duration: duration,
      },
      body.id,
    );

    return NextResponse.json(
      {
        callResponse,
        analytics: null,
        error: "Failed to generate analytics",
      },
      { status: 500 },
    );
  }

  await ResponseService.saveResponse(
    {
      details: callResponse,
      is_analysed: true,
      duration: duration,
      analytics: analytics,
    },
    body.id,
  );

  logger.info("Call analysed successfully");

  return NextResponse.json(
    {
      callResponse,
      analytics,
    },
    { status: 200 },
  );
}
