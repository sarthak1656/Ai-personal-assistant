"use client";
import { RainbowButton } from "@/components/magicui/rainbow-button";
import { Checkbox } from "@/components/ui/checkbox";
import { AuthContext } from "@/context/AuthContext";
import { api } from "@/convex/_generated/api";
import AiAssistantsList from "@/services/AiAssistantsList";
import { useConvex, useMutation } from "convex/react";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useContext, useEffect, useState } from "react";

export type ASSISTANT = {
  id: number;
  _id?: string; // Convex document ID
  name: string;
  title: string;
  image: string;
  instruction: string;
  userInstruction: string;
  sampleQuestions: string[];
  aiModelId?: string;
};

function AIAssistants() {
  const [selectedAssistants, setSelectedAssistants] = useState<ASSISTANT[]>([]);
  const insertAssistant = useMutation(
    api.userAiAssistant.InsertSelectedAssistants
  );
  const { user } = useContext(AuthContext);
  const [isLoading, setIsLoading] = useState(false);
  const convex = useConvex();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      getUserAssistants();
    }
  }, [user]);

  const getUserAssistants = async () => {
    try {
      const result = await convex.query(
        api.userAiAssistant.GetAllUserAssistants,
        {
          uid: user._id,
        }
      );
      if (result.length > 0) {
        router.push("/workspace");
      }
    } catch (error) {
      console.error("Error getting user assistants:", error);
    }
  };

  const onSelect = (assistant: ASSISTANT) => {
    const item = selectedAssistants.find(
      (item: ASSISTANT) => item.id === assistant.id
    );
    if (item) {
      setSelectedAssistants(
        selectedAssistants.filter((item: ASSISTANT) => item.id !== assistant.id)
      );
    } else {
      setSelectedAssistants((prev) => [...prev, assistant]);
    }
  };

  const isAssistantSelected = (assistant: ASSISTANT) => {
    const item = selectedAssistants.find(
      (item: ASSISTANT) => item.id === assistant.id
    );
    return !!item;
  };

  const onClickContinue = async () => {
    if (!user) {
      alert("User not found. Please sign in again.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await insertAssistant({
        record: selectedAssistants,
        uid: user._id,
      });
      router.push("/workspace");
    } catch (error) {
      console.error("Error inserting assistants:", error);
    }
    setIsLoading(false);
  };

  return (
    <div className="px-10 mt-20 md:px-28 lg:px-36 xl:px-48">
      {!user && (
        <div className="text-center py-10">
          <h2 className="text-2xl font-bold text-red-500">No User Found</h2>
          <p className="text-gray-600">Please sign in to continue</p>
        </div>
      )}

      {user && (
        <>
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold">
                Welcome to the world of AI Assistants
              </h1>
              <p className="text-xl mt-2">
                Choose an AI Assistant to get started
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Selected: {selectedAssistants.length} assistant(s)
              </p>
            </div>
            <button
              disabled={selectedAssistants.length === 0 || isLoading}
              className="px-8 py-3 text-lg font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={onClickContinue}
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Continue
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mt-5">
            {AiAssistantsList.map((assistant) => (
              <div
                key={assistant.id}
                className={`hover:scale-105 transition-all duration-300 cursor-pointer relative rounded-xl overflow-hidden ${
                  isAssistantSelected(assistant)
                    ? "ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-950/20"
                    : ""
                }`}
                onClick={() => onSelect(assistant)}
              >
                <div
                  className="absolute top-2 right-2 z-10"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(assistant);
                  }}
                >
                  <Checkbox checked={isAssistantSelected(assistant)} />
                </div>
                <Image
                  src={assistant.image}
                  alt={assistant.title}
                  width={600}
                  height={600}
                  className="rounded-xl w-full h-[200px] object-cover"
                />
                <h2 className="text-lg text-center font-bold">
                  {assistant.name}
                </h2>
                <h2 className="text-sm text-center text-gray-600 dark:text-gray-300">
                  {assistant.title}
                </h2>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default AIAssistants;
