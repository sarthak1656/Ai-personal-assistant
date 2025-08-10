import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { api } from "@/convex/_generated/api";
import { fetchMutation } from "convex/nextjs";

export async function POST(req: NextRequest) {
  try {
    const { subId, uid } = await req.json();

    console.log("Received subscription ID for cancellation:", subId, "User:", uid);

    if (!subId || !uid) {
      return NextResponse.json(
        { success: false, error: "Subscription ID and User ID are required" },
        { status: 400 }
      );
    }

    // 1️⃣ Cancel in Razorpay
    const instance = new Razorpay({
      key_id: process.env.RAZORPAY_LIVE_KEY!,
      key_secret: process.env.RAZORPAY_SECRET_KEY!,
    });

    console.log("Attempting to cancel subscription with Razorpay...");
    const result = await instance.subscriptions.cancel(subId);

    if (result?.status !== "cancelled") {
      return NextResponse.json(
        {
          success: false,
          error: "Subscription could not be cancelled in Razorpay",
          details: result,
        },
        { status: 400 }
      );
    }

    console.log("Razorpay subscription cancelled:", result.id);

    // 2️⃣ Update Convex DB (CancelUserSubscription)
    await fetchMutation(api.Users.CancelUserSubscription, { uid });

    // 3️⃣ Respond success
    return NextResponse.json({
      success: true,
      message: "Subscription cancelled successfully",
      razorpay: result,
    });

  } catch (error: any) {
    console.error("Error cancelling subscription:", error);

    if (error.statusCode) {
      return NextResponse.json(
        {
          success: false,
          error: "Razorpay API Error",
          statusCode: error.statusCode,
          details: error.error || error.message,
        },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "Failed to cancel subscription",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
