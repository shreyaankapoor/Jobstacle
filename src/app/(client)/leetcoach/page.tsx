"use client";

import React from "react";

export default function LeetCoachPage() {
  const leetcoachUrl = process.env.NEXT_PUBLIC_LEETCOACH_URL || "http://localhost:3002";

  return (
    <div className="w-full h-[calc(100vh-64px)]">
      <iframe
        src={`${leetcoachUrl}/dashboard`}
        className="w-full h-full border-0"
        title="LeetCoach - Code Practice"
        allow="microphone; clipboard-write"
      />
    </div>
  );
}
