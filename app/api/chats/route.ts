import {NextRequest, NextResponse} from "next/server";
import {db} from "@/config/db";
import {chatTable} from "@/config/schema";
import {eq} from "drizzle-orm";


export async function PUT(req:NextRequest) {
    const {frameId, messages} = await req.json();
    const result = await db.update(chatTable).set({chatMessage: messages}).where(eq(chatTable.frameId, frameId));
    console.log(result)
    return NextResponse.json({result: "updated"})
}
