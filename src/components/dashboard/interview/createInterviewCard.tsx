"use client";

import Modal from "@/components/dashboard/Modal";
import CreateInterviewModal from "@/components/dashboard/interview/createInterviewModal";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";
import React, { useState } from "react";

function CreateInterviewCard() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Card
        className="flex items-center border-dashed border-indigo-300/60 border-2 cursor-pointer h-60 w-56 ml-1 mr-3 mt-4 rounded-2xl shrink-0 overflow-hidden glass-card card-hover group"
        onClick={() => {
          setOpen(true);
        }}
      >
        <CardContent className="flex items-center flex-col mx-auto">
          <div className="flex flex-col justify-center items-center w-full overflow-hidden">
            <div className="rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 p-4 mb-2 transition-all duration-500 group-hover:from-indigo-200 group-hover:to-purple-200 group-hover:shadow-lg group-hover:shadow-indigo-200/50">
              <Plus size={40} strokeWidth={1.5} className="text-indigo-500 transition-transform duration-500 group-hover:rotate-90" />
            </div>
          </div>
          <CardTitle className="p-0 text-md text-center text-gray-600 group-hover:text-indigo-600 transition-colors duration-300">Create an Interview</CardTitle>
        </CardContent>
      </Card>
      <Modal
        open={open}
        closeOnOutsideClick={false}
        onClose={() => {
          setOpen(false);
        }}
      >
        <CreateInterviewModal open={open} setOpen={setOpen} />
      </Modal>
    </>
  );
}

export default CreateInterviewCard;
