import { pgTable, uuid, timestamp, json, text, varchar, integer } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: varchar({ length: 255 }).notNull(),
    email: varchar({ length: 255 }).notNull().unique(),
    credits: integer().default(8)
});


export const projectTable=pgTable("projects",{
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
projectId:varchar(),
  createdBy: varchar().references(()=>usersTable.email),
    createdOn: timestamp().defaultNow(),

})
export const frameTable=pgTable("frames",{
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
frameId:varchar(),
    designCode:text(),
    projectId: varchar().unique().references(()=>projectTable.projectId),
    createdOn: timestamp().defaultNow(),
})
export const chatTable = pgTable("chats", {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
chatMessage:json(),
    frameId:varchar().references(()=> frameTable.frameId),
    createdOn:timestamp().defaultNow(),
    // No 'role' column: Role is stored inside chatMessage JSON array
});