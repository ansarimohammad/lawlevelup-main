import { NextResponse } from "next/server";
import Setting from "@/models/Setting";
import { connectToDatabase } from "@/lib/mongodb";

// Get settings - can be filtered by category
export async function GET(request) {
  try {
    await connectToDatabase();
    
    // Parse query parameters
    const url = new URL(request.url);
    const category = url.searchParams.get('category');
    const key = url.searchParams.get('key');
    
    // Build query filters
    const filter = {};
    if (category) {
      filter.category = category;
    }
    if (key) {
      filter.key = key;
    }
    
    // Fetch settings
    const settings = await Setting.find(filter).sort({ key: 1 });
    
    // If no settings found, return empty array
    if (!settings || settings.length === 0) {
      return NextResponse.json({
        success: true,
        data: [],
      });
    }
    
    // If request is for a single key, return just the value
    if (key && settings.length === 1) {
      return NextResponse.json({
        success: true,
        data: settings[0].value,
      });
    }
    
    return NextResponse.json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
} 