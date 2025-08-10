"use client";
import { SparklesText } from "@/components/magicui/sparkles-text";
import { AssistanceContext } from "@/context/AssistantContext";
import { ChevronRight } from "lucide-react";
import React, { useContext } from "react";

function EmptyChatState() {
  const { assistants, setAssistants } = useContext(AssistanceContext);

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <SparklesText className="text-4xl text-center font-bold">
        How can i assist you today?
      </SparklesText>
      <div className="mt-7">
        {assistants?.sampleQuestions.map(
          (suggestion: string, index: number) => (
            <div className="" key={index}>
              <h2 className="text-xl p-4 mt-1 border rounded-xl hover:bg-gray-100 cursor-pointer flex items-center justify-between gap-10 ">
                {suggestion} <ChevronRight className="w-4 h-4" />
              </h2>
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default EmptyChatState;
