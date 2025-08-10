"use client";
import { AuthContext } from "@/context/AuthContext";
import Image from "next/image";
import React, { useContext } from "react";

function Header() {
  const { user } = useContext(AuthContext);
  return (
    user && (
      <div className="shadow-sm p-3 justify-between items-center px-14 flex">
        <Image src={"/logo.svg"} alt="logo" width={40} height={40} priority />
        {user?.picture && (
          <Image
            src={user?.picture}
            alt="user"
            width={40}
            height={40}
            className="rounded-full"
          />
        )}
      </div>
    )
  );
}

export default Header;
