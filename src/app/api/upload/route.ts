import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

// Helper function to safely ensure directory exists
async function ensureDirectoryExists(dirPath: string) {
    try {
        await mkdir(dirPath, { recursive: true });
    } catch (err) {
        // Ignore error if directory already exists
        if ((err as NodeJS.ErrnoException).code !== 'EEXIST') {
            throw err;
        }
    }
}

export async function POST(request: NextRequest) {
    try {
        const data = await request.formData();
        const file: File | null = data.get("file") as unknown as File;

        if (!file) {
            return NextResponse.json(
                { success: false, error: "No file was uploaded." },
                { status: 400 }
            );
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Define the path where the file will be saved
        // We save to 'public/uploads' so it can be served directly by Next.js
        const uploadDir = join(process.cwd(), "public", "uploads");
        await ensureDirectoryExists(uploadDir);

        // Sanitize the filename and add a timestamp to prevent overwriting
        const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const filename = `${Date.now()}-${originalName}`;
        const path = join(uploadDir, filename);

        // Write the file to the local filesystem
        await writeFile(path, buffer);

        // Return the public URL to access the file
        const publicUrl = `/uploads/${filename}`;

        return NextResponse.json({ success: true, url: publicUrl });
    } catch (error) {
        console.error("Error uploading file:", error);
        return NextResponse.json(
            { success: false, error: "Internal Server Error during file upload." },
            { status: 500 }
        );
    }
}
