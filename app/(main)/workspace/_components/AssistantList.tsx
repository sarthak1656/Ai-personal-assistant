"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthContext } from "@/context/AuthContext";
import { api } from "@/convex/_generated/api";
import { useConvex } from "convex/react";
import React, { useContext, useEffect, useState } from "react";
import { ASSISTANT } from "../../ai-assistants/page";
import Image from "next/image";
import { AssistanceContext } from "@/context/AssistantContext";
import AddNewAssistant from "./AddNewAssistant";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, UserCircle } from "lucide-react";
import Profile from "./Profile";

function AssistantList() {
  const { user } = useContext(AuthContext);
  const convex = useConvex();
  const [assistantList, setAssistantList] = useState<ASSISTANT[]>([]);
  const { assistants, setAssistants } = useContext(AssistanceContext);
  const [openProfile, setOpenProfile] = useState(false);

  useEffect(() => {
    if (user) {
      getUserAssistants();
    }
  }, [user && assistants == null]);

  useEffect(() => {
    console.log("Current selected assistant:", assistants);
  }, [assistants]);

  useEffect(() => {
    console.log("User data in AssistantList:", user);
    console.log("User picture:", user?.picture);
    console.log("User name:", user?.name);
    console.log("User object type:", typeof user);
    console.log("User object keys:", user ? Object.keys(user) : "null");
  }, [user]);

  const getUserAssistants = async () => {
    const result = await convex.query(
      api.userAiAssistant.GetAllUserAssistants,
      {
        uid: user._id,
      }
    );
    console.log(result);
    setAssistantList(result);

    // Auto-select the first assistant if none is selected
    if (result.length > 0 && !assistants) {
      setAssistants(result[0]);
    }
  };

  const selectAssistant = (assistant: ASSISTANT) => {
    console.log("Selecting assistant:", assistant.name);
    setAssistants(assistant);
  };

  return (
    <div className="p-4 bg-secondary border-r-[1px] h-screen flex flex-col">
      {/* Adjusted the main content area to allow scrolling within a controlled height */}
      <div className="h-[calc(100vh-150px)] overflow-y-auto">
        {" "}
        {/* Reduced height to bring profile up */}{" "}
        {/* Adjusted height calculation */}
        <h2 className="font-semibold text-lg">Your personal AI assistants</h2>
        <AddNewAssistant>
          <Button className="mt-4 w-full">+ Add new assistant</Button>
        </AddNewAssistant>
        <Input className="mt-4 bg-white" placeholder="Search assistants" />
        <div className="mt-5 mb-4">
          {assistantList.map((assistant, index) => (
            <div
              key={index}
              className={`p-2 flex items-center gap-4 hover:bg-gray-200 rounded-md cursor-pointer transition-colors ${
                assistants?.id === assistant?.id
                  ? "bg-gray-200 border-l-4 border-blue-500"
                  : ""
              }`}
              onClick={() => selectAssistant(assistant)}
            >
              <Image
                src={assistant.image}
                alt={assistant.name}
                width={50}
                height={50}
                className="rounded-full w-[60px] h-[60px]"
              />
              <div className="flex flex-col">
                <h3 className="font-semibold">{assistant.name}</h3>
                <p className="text-sm text-gray-600">{assistant.title}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer profile section */}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div className="border-t border-gray-200 pt-2">
            {" "}
            {/* Removed mt-auto */}
            <div className="flex gap-3 items-center w-[90%] p-2 rounded-xl hover:bg-gray-200 cursor-pointer">
              {/* Profile Picture */}
              {user?.picture && user.picture !== "" && user.picture !== null ? (
                <Image
                  src={user.picture}
                  alt="user"
                  width={35}
                  height={35}
                  className="rounded-full"
                />
              ) : (
                <div className="w-[35px] h-[35px] bg-teal-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>
                </div>
              )}

              {/* User Details */}
              <div>
                <h2 className="font-bold">{user?.name || "Unknown User"}</h2>
                <h2 className="text-gray-400 text-sm">
                  {user?.orderId ? "Pro Plan" : "Free Plan"}
                </h2>
              </div>
            </div>
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-[200px]">
          <DropdownMenuLabel> My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setOpenProfile(true)}>
            {" "}
            <UserCircle /> Profile
          </DropdownMenuItem>
          <DropdownMenuItem>
            {" "}
            <LogOut /> Logout{" "}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Profile openDialog={openProfile} setOpenDialog={setOpenProfile} />
    </div>
  );
}

export default AssistantList;
