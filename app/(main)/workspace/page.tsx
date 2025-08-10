"use client";

import React from "react";
import AssistantList from "./_components/AssistantList";
import { AssistanceContext } from "@/context/AssistantContext";
import AssistantSettings from "./_components/AssistantSettings";
import ChatUi from "./_components/ChatUi";

function Workspace() {
  const { assistants } = React.useContext(AssistanceContext);

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Left Sidebar - Assistant List */}
      <aside className="hidden md:flex w-[260px] border-r bg-white dark:bg-zinc-900 overflow-hidden">
        <AssistantList />
      </aside>

      {/* Main Content - Chat UI */}
      <main className="flex flex-1 flex-col bg-gray-50 dark:bg-zinc-800 overflow-hidden">
        <ChatUi />
      </main>

      {/* Right Sidebar - Assistant Settings */}
      <aside className="hidden lg:flex w-[300px] border-l bg-white dark:bg-zinc-900 overflow-hidden">
        <AssistantSettings />
      </aside>
    </div>
  );
}

export default Workspace;
