import { NextResponse } from "next/server";
import Setting from "@/models/Setting";
import { connectToDatabase } from "@/lib/mongodb";

// Get tax settings (GST)
export async function GET(request) {
  try {
    await connectToDatabase();
    
    // Use the static method to get GST settings
    const gstSettings = await Setting.getGSTSettings();
    
    // If no settings found, set defaults
    if (!gstSettings || Object.keys(gstSettings).length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          gst_rate: 0.18,
          gst_enabled: true,
          company_gstin: ''
        },
      });
    }
    
    return NextResponse.json({
      success: true,
      data: gstSettings,
    });
  } catch (error) {
    console.error("Error fetching GST settings:", error);
    return NextResponse.json({ 
      success: false, 
      message: error.message,
      // Provide default values even on error to ensure application can continue
      data: {
        gst_rate: 0.18,
        gst_enabled: true,
        company_gstin: ''
      }
    }, { status: 500 });
  }
} 