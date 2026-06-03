"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useInterviewers } from "@/contexts/interviewers.context";
import axios from "axios";
import { Loader2, Plus } from "lucide-react";
import { useState } from "react";

function CreateInterviewerButton() {
  const [isLoading, setIsLoading] = useState(false);
  const { setInterviewers, setInterviewersLoading } = useInterviewers();

  const createInterviewers = async () => {
    setIsLoading(true);
    try {
      await axios.get("/api/create-interviewer", {});
      // Refresh interviewers list via context
      const { InterviewerService } = await import("@/services/interviewers.service");
      const updated = await InterviewerService.getAllInterviewers();
      setInterviewers(updated);
    } catch (error) {
      console.error("Error creating interviewers:", error);
    }
    setIsLoading(false);
  };

  return (
    <>
      <Card
        className="p-0 inline-block cursor-pointer h-40 w-36 ml-1 mr-3 rounded-2xl shrink-0 overflow-hidden glass-card card-hover border-dashed border-2 border-indigo-300/50 group"
        onClick={() => createInterviewers()}
      >
        <CardContent className="p-0">
          {isLoading ? (
            <div className="w-full h-20 overflow-hidden flex justify-center items-center">
              <Loader2 size={40} className="animate-spin text-indigo-500" />
            </div>
          ) : (
            <div className="w-full h-20 overflow-hidden flex justify-center items-center">
              <div className="rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 p-3 transition-all duration-500 group-hover:from-indigo-200 group-hover:to-purple-200 group-hover:shadow-md">
                <Plus size={24} className="text-indigo-500 transition-transform duration-500 group-hover:rotate-90" />
              </div>
            </div>
          )}
          <p className="my-3 mx-auto text-xs text-wrap w-fit text-center text-gray-500 group-hover:text-indigo-600 transition-colors duration-300">
            Create two Default Interviewers
          </p>
        </CardContent>
      </Card>
    </>
  );
}

export default CreateInterviewerButton;
