import React, { useState, useContext, useEffect, useRef } from "react";
import EmptyChatState from "./EmptyChatState";
import { Input } from "@/components/ui/input";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import AiModelOptions from "@/services/AiModelOptions";
import { AssistanceContext } from "@/context/AssistantContext";
import axios from "axios";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import { useMutation } from "convex/react";
import { UpdateUserTokens } from "@/convex/Users";
import { api } from "@/convex/_generated/api";
import { AuthContext } from "@/context/AuthContext";

function ChatUi() {
  const [input, setInput] = useState("");
  const { assistants } = useContext(AssistanceContext);
  const [messages, setMessages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const chatRef = useRef<any>(null);
  const { user, setUser } = useContext(AuthContext);
  const updateUserTokens = useMutation(api.Users.UpdateUserTokens);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    setMessages([]);
  }, [assistants]);

  const onSendMessage = async () => {
    if (!input.trim()) return;

    setIsLoading(true);
    setMessages((prev) => [...prev, { role: "user", content: input }]);
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    const userGivenInput = input;
    setInput("");

    const AiModel = AiModelOptions.find(
      (item) => item.name === assistants?.aiModelId
    );

    try {
      const result = await axios.post("/api/openRouter-ai-model", {
        provider: AiModel?.model || "mistralai/mistral-7b-instruct",
        userInput: userGivenInput,
        assistant: assistants,
        aiResp: messages[messages?.length - 1]?.content,
      });

      setMessages((prev) => {
        const newMessages = [...prev];
        newMessages[newMessages.length - 1] = result.data;
        return newMessages;
      });
      handleTokenUpdate(result.data?.content);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleTokenUpdate = async (resp: string) => {
    const tokenCount = resp.trim() ? resp.trim().split(/\s+/).length + 10 : 0;
    console.log(tokenCount);
    const result = await updateUserTokens({
      credits: user?.credits - tokenCount,
      uid: user?._id,
    });
    setUser((prev: any) => ({ ...prev, credits: prev.credits - tokenCount }));
    console.log(result);
  };

  return (
    <div className="relative h-full flex flex-col">
      {/* Scrollable Chat Area */}
      <div
        ref={chatRef}
        className="flex-1 overflow-y-auto px-4 pb-16 pt-2"
        style={{ maxHeight: "calc(100vh - 120px)" }}
      >
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <EmptyChatState />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div className="flex gap-3 items-start">
                  {msg.role === "assistant" && assistants?.image && (
                    <Image
                      alt="assistant"
                      width={30}
                      height={30}
                      src={assistants.image}
                      className="w-[30px] h-[30px] rounded-full object-cover"
                    />
                  )}
                  <div
                    className={`p-3 rounded-lg max-w-xs sm:max-w-md break-words ${
                      msg.role === "user"
                        ? "bg-gray-200 text-black"
                        : "bg-gray-800 text-white"
                    }`}
                  >
                    {isLoading &&
                    msg.role === "assistant" &&
                    index === messages.length - 1 ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <h2>Thinking...</h2>
                      </div>
                    ) : (
                      <div className="prose prose-sm max-w-none">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Fixed Input Area */}
      <div className="absolute bottom-16 left-0 w-full px-4 py-2 bg-white border-t shadow-md">
        <div className="flex gap-4 items-center">
          <Input
            placeholder="Ask me anything..."
            value={input}
            disabled={isLoading || !user?.credits || user?.credits <= 0}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSendMessage()}
            className="flex-1"
          />
          <Button
            onClick={onSendMessage}
            disabled={isLoading || !user?.credits || user?.credits <= 0}
          >
            <Send />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ChatUi;
