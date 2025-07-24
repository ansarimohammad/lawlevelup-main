import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Course from "@/models/Course";
import { currentUser } from "@clerk/nextjs/server";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { unstable_noStore as noStore } from "next/cache";

export async function GET(request) {
  noStore(); // Disable caching for dynamic content
  try {
    // Get authenticated user using Clerk's currentUser helper
    const user = await currentUser();

    // Check if user is authenticated
    if (!user || !user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = user.id;

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 10;
    const skip = (page - 1) * limit;

    // Check if user is educator or admin (strict check for production)
    const userRole = user.publicMetadata?.role;

    if (!userRole || (userRole !== "educator" && userRole !== "admin")) {
      console.warn(
        `Unauthorized access attempt to educator API: ${userId} with role ${userRole}`,
      );
      return NextResponse.json(
        { error: "Access denied. Educator role required." },
        { status: 403 },
      );
    }

    // Connect to database
    await connectToDatabase();

    // Get courses created by this educator (using the educator field from sample data)
    const [courses, totalCourses] = await Promise.all([
      Course.find({ educator: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Course.countDocuments({ educator: userId }),
    ]);

    // Calculate pagination details
    const totalPages = Math.ceil(totalCourses / limit);

    return NextResponse.json({
      courses,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: totalCourses,
        itemsPerPage: limit,
      },
    });
  } catch (error) {
    console.error("Error fetching educator courses:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  noStore(); // Disable caching for dynamic content
  try {
    // Get authenticated user using Clerk's currentUser helper
    const user = await currentUser();

    // Check if user is authenticated
    if (!user || !user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = user.id;

    // Check if user is educator or admin (strict check for production)
    const userRole = user.publicMetadata?.role;

    if (!userRole || (userRole !== "educator" && userRole !== "admin")) {
      console.warn(
        `Unauthorized access attempt to educator API: ${userId} with role ${userRole}`,
      );
      return NextResponse.json(
        { error: "Access denied. Educator role required." },
        { status: 403 },
      );
    }

    // Get form data
    const formData = await request.formData();

    // Extract basic course data
    const title = formData.get("title");
    const description = formData.get("description");
    const price = parseFloat(formData.get("price"));
    const category = formData.get("category");
    const level = formData.get("level");
    const isPublished = formData.get("isPublished") === "true";
    const discount = parseInt(formData.get("discount")) || 0;

    // Parse content JSON if provided
    let courseContent = [];
    const contentStr = formData.get("content");
    if (contentStr) {
      try {
        courseContent = JSON.parse(contentStr);
      } catch (err) {
        console.error("Error parsing course content:", err);
        return NextResponse.json(
          { error: "Invalid course content format" },
          { status: 400 },
        );
      }
    }

    // Handle thumbnail upload
    let thumbnailUrl = "";
    const thumbnailFile = formData.get("thumbnail");

    if (thumbnailFile && thumbnailFile instanceof Blob) {
      try {
        // Convert file to base64 for Cloudinary upload
        const buffer = await thumbnailFile.arrayBuffer();
        const base64String = Buffer.from(buffer).toString("base64");
        const dataURI = `data:${thumbnailFile.type};base64,${base64String}`;

        // Upload to Cloudinary
        const uploadResult = await uploadToCloudinary(
          dataURI,
          "course-thumbnails",
        );

        thumbnailUrl = uploadResult.secure_url;
      } catch (err) {
        console.error("Error uploading thumbnail:", err);
        // Continue without thumbnail if upload fails
      }
    }

    // Default thumbnail if none provided
    if (!thumbnailUrl) {
      thumbnailUrl =
        "https://res.cloudinary.com/demo/image/upload/v1580125016/samples/landscapes/nature-mountains.jpg";
    }

    // Connect to database
    await connectToDatabase();

    // Create new course
    const course = new Course({
      courseTitle: title,
      courseDescription: description,
      coursePrice: price,
      courseCategory: category,
      courseLevel: level,
      isPublished,
      courseThumbnail: thumbnailUrl,
      courseContent: courseContent,
      educator: userId,
      enrolledStudents: [],
      courseRatings: [],
      discount: discount,
    });

    await course.save();

    return NextResponse.json(
      {
        message: "Course created successfully",
        course,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating course:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
