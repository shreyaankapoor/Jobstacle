"use client";

import CreateInterviewerButton from "@/components/dashboard/interviewer/createInterviewerButton";
import InterviewerCard from "@/components/dashboard/interviewer/interviewerCard";
import { useInterviewers } from "@/contexts/interviewers.context";
import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { ChevronRight } from "lucide-react";
import React from "react";

function Interviewers() {
  const { interviewers, interviewersLoading } = useInterviewers();

  const slideLeft = () => {
    const slider = document.getElementById("slider");
    if (slider) {
      slider.scrollLeft = slider.scrollLeft - 190;
    }
  };

  const slideRight = () => {
    const slider = document.getElementById("slider");
    if (slider) {
      slider.scrollLeft = slider.scrollLeft + 190;
    }
  };

  function InterviewersLoader() {
    return (
      <>
        <div className="flex">
          <div className="h-40 w-36 ml-1 mr-3 flex-none rounded-2xl skeleton-shimmer" />
          <div className="h-40 w-36 ml-1 mr-3 flex-none rounded-2xl skeleton-shimmer" style={{ animationDelay: '0.2s' }} />
          <div className="h-40 w-36 ml-1 mr-3 flex-none rounded-2xl skeleton-shimmer" style={{ animationDelay: '0.4s' }} />
        </div>
      </>
    );
  }

  return (
    <main className="p-8 pt-0 ml-12 mr-auto rounded-md">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-left"
      >
        <div className="flex flex-row mt-5">
          <div>
            <h2 className="mr-2 text-2xl font-bold tracking-tight mt-3 gradient-text">Interviewers</h2>
            <h3 className="text-sm tracking-tight text-gray-500 font-medium mt-1">
              Get to know them by clicking the profile.
            </h3>
          </div>
        </div>
        <div className="relative flex items-center mt-2">
          <div
            id="slider"
            className="h-44 pt-2 overflow-x-scroll scroll whitespace-nowrap scroll-smooth scrollbar-hide w-[40rem]"
          >
            {interviewers.length === 0 ? <CreateInterviewerButton /> : <></>}
            {!interviewersLoading ? (
              <>
                {interviewers.map((interviewer, index) => (
                  <motion.div
                    key={interviewer.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-block"
                  >
                    <InterviewerCard interviewer={interviewer} />
                  </motion.div>
                ))}
              </>
            ) : (
              <InterviewersLoader />
            )}
          </div>
          {interviewers.length > 4 ? (
            <div className="flex-row justify-center items-center space-y-10">
              <ChevronRight
                className="opacity-40 cursor-pointer hover:opacity-100 transition-opacity duration-200 hover:text-indigo-600"
                size={40}
                onClick={slideRight}
              />
              <ChevronLeft
                className="opacity-40 cursor-pointer hover:opacity-100 transition-opacity duration-200 hover:text-indigo-600"
                size={40}
                onClick={() => slideLeft()}
              />
            </div>
          ) : (
            <></>
          )}
        </div>
      </motion.div>
    </main>
  );
}

export default Interviewers;
