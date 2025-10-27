import {NextRequest, NextResponse} from "next/server";
import {currentUser} from "@clerk/nextjs/server";
import {db} from "@/config/db";
import {usersTable} from "@/config/schema";
import {eq} from "drizzle-orm";

export async function POST(req:NextRequest){
    //If User Already Exist
const user = await currentUser();

    //If Not Then Return New User
    const userResult = await db.select().from(usersTable)
        //@ts-ignore
        .where(eq(usersTable.email, user?.primaryEmailAddress?.emailAddress))
    if(userResult?.length == 0){
        const data={
            name : user?.firstName??'NA',
            email: user?.primaryEmailAddress?.emailAddress??"",
            credits:5000
        }
        const result= await db.insert(usersTable)
            .values({
             ...data
            })
        return NextResponse.json({ user : data})

    }
    return NextResponse.json({ user :userResult[0]})
}