"use client";
import React, { useContext, useEffect, useState } from "react";
import Header from "./_components/Header";
import { GetAuthUserData } from "@/services/GlobalApi";
import { useRouter } from "next/navigation";
import { useConvex } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AuthContext } from "@/context/AuthContext";
import { AssistanceContext } from "@/context/AssistantContext";
import { ASSISTANT } from "@/app/(main)/ai-assistants/page";

function Provider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const convex = useConvex();
  const { user, setUser } = useContext(AuthContext);
  const [assistants, setAssistants] = useState<ASSISTANT | null>(null);

  useEffect(() => {
    CheckUserAuth();
  }, []);

  const CheckUserAuth = async () => {
    const token = localStorage.getItem("access_token");

    //check if user is authenticated
    const user = token && (await GetAuthUserData(token));
    if (!user?.email) {
      router.replace("/sign-in");
      return;
    }

    //check if user is verified
    try {
      const result = await convex.query(api.Users.GetUser, {
        email: user?.email,
      });
      setUser(result);
    } catch (error) {}
  };

  return (
    <div>
      <AssistanceContext.Provider value={{ assistants, setAssistants }}>
        <Header />
        {children}
      </AssistanceContext.Provider>
    </div>
  );
}

export default Provider;
