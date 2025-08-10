import React, { useContext, useEffect, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AuthContext } from "@/context/AuthContext";
import Image from "next/image";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Loader2Icon, Wallet2Icon } from "lucide-react";
import axios from "axios";
import Razorpay from "razorpay";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
function Profile({
  openDialog,
  setOpenDialog,
}: {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
}) {
  const { user } = useContext(AuthContext);
  const [maxToken, setMaxToken] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const updateUserOrder = useMutation(api.Users.UpdateUserTokens);
  const cancelUserSubscription = useMutation(api.Users.CancelUserSubscription);

  // Helper function to reset invalid subscription data
  const resetInvalidSubscription = async () => {
    try {
      setLoading(true);

      // Reset user's subscription status to free plan
      await cancelUserSubscription({
        uid: user?._id,
      });

      toast.success(
        "Subscription reset successfully. You can now create a new subscription."
      );
      setOpenDialog(false);
    } catch (error) {
      console.error("Error resetting subscription:", error);
      toast.error("Failed to reset subscription");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (user?.orderId) {
      setMaxToken(500000);
    } else {
      setMaxToken(10000);
    }
  }, [user]);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      console.log("Razorpay script loaded");
    };
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const generateSubscriptionId = async () => {
    setLoading(true);
    const result = await axios.post("/api/create-subscription");
    console.log(result.data);
    MakePayment(result?.data?.id);
    setLoading(false);
  };

  const MakePayment = async (subscriptionId: string) => {
    let options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_LIVE_KEY!,
      subscription_id: subscriptionId,
      name: "Axoncore Ai Assistant App",
      description: "",
      image: "/logo.svg",
      handler: async (response: any) => {
        console.log("Payment response:", response);
        if (response?.razorpay_payment_id) {
          await updateUserOrder({
            uid: user?._id,
            orderId: subscriptionId, // Store the subscription ID, not payment ID
            credits: user?.credits + 500000,
          });
          toast.success("Subscription updated successfully");
        }
      },
      prefill: {
        name: user?.name,
        email: user?.email,
      },
      theme: {
        color: "#000000",
      },
    };

    // @ts-ignore
    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const cancelSubscription = async () => {
    try {
      setLoading(true);

      console.log("User data:", user);
      console.log("Attempting to cancel subscription with ID:", user?.orderId);

      if (!user?.orderId) {
        toast.error("No subscription found to cancel");
        return;
      }

      if (user.orderId.startsWith("pay_")) {
        toast.error(
          "Invalid subscription data. Please reset and create a new subscription."
        );
        return;
      }

      // Cancel via backend (which calls Razorpay's cancel API)
      const result = await axios.post("/api/cancel-subscription", {
        subId: user.orderId,
        uid: user._id,
      });

      console.log("Cancel subscription result:", result.data);

      if (!result.data?.success) {
        throw new Error(
          result.data?.error || "Failed to cancel subscription on Razorpay"
        );
      }

      toast.success("Subscription cancelled successfully");
      setOpenDialog(false);
    } catch (error: any) {
      console.error("Cancel subscription error:", error);

      // Better error handling
      if (error.response?.status === 400) {
        const errorData = error.response?.data;
        console.error("400 Error details:", errorData);

        if (errorData?.details?.description) {
          toast.error(`Razorpay Error: ${errorData.details.description}`);
        } else if (errorData?.error) {
          toast.error(`Error: ${errorData.error}`);
        } else {
          toast.error(
            "Invalid subscription ID. Please check your subscription data."
          );
        }
      } else {
        toast.error(error.message || "Failed to cancel subscription");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      {/* <DialogTrigger>Open</DialogTrigger> */}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Profile</DialogTitle>
          <DialogDescription asChild>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <Image
                  src={user?.picture}
                  alt="profile"
                  width={100}
                  height={100}
                  className="w-[60px] h-[60px] rounded-full"
                />
                <div className="">
                  <h2 className="text-lg font-bold">{user?.name}</h2>
                  <h2 className="text-gray-500 font-bold">{user?.email}</h2>
                </div>
              </div>
              <hr className="my-3" />
              <div className="flex flex-col gap-2">
                <h2 className="text-lg font-bold">Token Usage</h2>
                <h2 className="">
                  {user?.credits}/{maxToken}
                </h2>
                <Progress
                  value={(user?.credits / maxToken) * 100}
                  className="bg-gray-200"
                  max={maxToken}
                />
                <h2 className="flex justify-between mt-3 text-lg">
                  Current Plan:{" "}
                  <span className="p-2 bg-gray-100 rounded-md px-2">
                    {!user?.orderId ? "Free Plan" : "Pro Plan"}
                  </span>
                </h2>
              </div>
              {!user?.orderId ? (
                <div className="p-4 border border-gray-200 rounded-md mt-5 ">
                  <div className="flex justify-between">
                    <div>
                      <h2 className="text-lg font-bold">Pro Plan</h2>
                      <h2>500,000 Tokens</h2>
                    </div>
                    <h2 className="text-lg font-bold">$10/month</h2>
                  </div>

                  <hr className="my-3" />

                  <Button
                    className="w-full"
                    onClick={generateSubscriptionId}
                    disabled={loading}
                  >
                    <Wallet2Icon />
                    Upgrade ($10 / month)
                    {loading && (
                      <Loader2Icon className="w-4 h-4 ml-2 animate-spin" />
                    )}
                  </Button>
                </div>
              ) : (
                <div className="p-4 border border-gray-200 rounded-md mt-5">
                  <div className="flex justify-between">
                    <div>
                      <h2 className="text-lg font-bold">
                        Current Subscription
                      </h2>
                      <h2 className="text-green-600">Pro Plan Active</h2>
                    </div>
                  </div>
                  <hr className="my-3" />

                  {/* Show warning and reset option if subscription data is invalid */}
                  {user?.orderId?.startsWith("pay_") ? (
                    <>
                      <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                        <p className="text-sm text-yellow-800">
                          ⚠️ Invalid subscription data detected
                        </p>
                        <p className="text-xs text-yellow-600 mt-1">
                          Current ID: {user?.orderId}
                        </p>
                        <p className="text-xs text-yellow-600 mt-1">
                          This appears to be a payment ID, not a subscription
                          ID.
                        </p>
                      </div>

                      <Button
                        className="w-full"
                        onClick={resetInvalidSubscription}
                        disabled={loading}
                        variant="outline"
                      >
                        {loading ? (
                          <>
                            <Loader2Icon className="w-4 h-4 mr-2 animate-spin" />
                            Resetting...
                          </>
                        ) : (
                          "Reset Subscription & Create New"
                        )}
                      </Button>
                    </>
                  ) : (
                    <Button
                      className="w-full"
                      onClick={cancelSubscription}
                      disabled={loading}
                      variant="destructive"
                    >
                      {loading ? (
                        <>
                          <Loader2Icon className="w-4 h-4 mr-2 animate-spin" />
                          Cancelling...
                        </>
                      ) : (
                        "Cancel Subscription"
                      )}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

export default Profile;
