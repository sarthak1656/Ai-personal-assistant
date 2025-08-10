"use client";
import { createContext } from "react";
import { ASSISTANT } from "@/app/(main)/ai-assistants/page";

interface AssistanceContextType {
  assistants: ASSISTANT | null;
  setAssistants: (assistant: ASSISTANT | null) => void;
}

export const AssistanceContext = createContext<AssistanceContextType>({
  assistants: null,
  setAssistants: () => {},
});
