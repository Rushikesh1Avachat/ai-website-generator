import { NextRequest, NextResponse } from "next/server";
import { db } from "@/config/db";
import { frameTable } from "@/config/schema";
import { eq, and } from "drizzle-orm";

// 🟢 PUT — Update or insert frame record
export async function PUT(req: NextRequest) {
    try {
        const { designCode, frameId, projectId } = await req.json();



        // ✅ Check if frame already exists
        const existing = await db
            .select()
            .from(frameTable)
            .where(and(eq(frameTable.frameId, frameId), eq(frameTable.projectId, projectId)));

        if (existing.length > 0) {
            // 🔁 Update frame designCode
            await db
                .update(frameTable)
                .set({ designCode })
                .where(and(eq(frameTable.frameId, frameId), eq(frameTable.projectId, projectId)));

            return NextResponse.json({ success: true, message: "Frame updated" });
        } else {
            // 🆕 Create new frame record
            await db.insert(frameTable).values({
                frameId,
                projectId,
                designCode: designCode ?? "",
            });

            return NextResponse.json({ success: true, message: "Frame created" });
        }
    } catch (error: any) {
        console.error("❌ PUT /api/frames Error:", error.message, error.stack);
     return  NextResponse.json({ status: 500, message:"❌ PUT /api/frames Error"})
    }
}

// 🟡 GET — Fetch frame with chat messages
export async function GET(req: NextRequest) {
    try {
        const {searchParams} = new URL(req.url);
        const frameId = searchParams.get("frameId");
        const projectId = searchParams.get("projectId");



        const result = await db
            .select()
            .from(frameTable)
            //@ts-ignore
            .where(and(eq(frameTable.frameId, frameId), eq(frameTable.projectId, projectId)));


        return NextResponse.json(result[0]);
    } catch (error: any) {
        console.error("❌ GET /api/frames Error:", error.message);
      return   NextResponse.json({status: 500, message: "❌ GET /api/frames Error:"})
    }
}
