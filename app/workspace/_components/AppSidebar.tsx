
"use client"
import React, {useContext, useEffect, useState} from "react";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup, SidebarGroupLabel,
    SidebarHeader,
} from "@/components/ui/sidebar"
import Image from "next/image";
import { Button } from "@/components/ui/button"

import Link from "next/link";
import {UserDetailContext} from "@/context/UserDetailContext";
import {Progress} from "@/components/ui/progress";
import {useAuth, UserButton} from "@clerk/clerk-react";
import axios from "axios";
import {Skeleton} from "@/components/ui/skeleton";
export function AppSidebar() {
    const [projectList , setProjectList]=useState([])
    const { userDetail ,setUserDetail}=useContext(UserDetailContext);
    const [loading,setLoading]=useState(false)
    const {has}=useAuth()
    useEffect(() => {
        GetProjectList()
    }, [])
    const hasUnlimitedAccess =  has && has({ feature: 'unlimited' })
    console.log(hasUnlimitedAccess)
    const GetProjectList= async ()=>{
        const result = await axios.get('/api/get-all-projects');
        console.log(result)
        console.log(result.data)
        setProjectList(result.data)
    }

    return (
        <Sidebar>
            <SidebarHeader className=" p-5">
                <div className="flex items-center gap-2">
                    <Image src={"/logo.svg"} alt="logo"  width={35} height={35} />
                    <h2 className="text-bold font-xl">AI Image Website Generator</h2>
                </div>
                <Link href={"/workspace"} className="mt-5 w-full">
                <Button className="w-full ">
                    + Add New Project
                </Button>
                </Link>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup className="p-2">
                     <SidebarGroupLabel>Projects</SidebarGroupLabel>
                    { !loading && projectList.length == 0 && <h2 className="text-sm p-2 text-gray-500">No Project Found</h2>}

<div>
    { (!loading && projectList.length > 0 )?projectList.map((project:any, index)=> (
            <Link    href={`/playground/${project.projectId}?frameId=${project.frameId}`} key={index} className="my-2 p-2 hover:bg-secondary rounded-lg cursor-pointer">
                <h2 className="line-clamp-1">{project?.chats[0]?.chatMessage[0]?.content}</h2>
            </Link>
        )):
        [1,2,3,4,5].map((_,index)=>(
            <Skeleton key={index} className="w-full h-5 mt-2 "/>
        ))

    }
</div>

                </SidebarGroup>

            </SidebarContent>
            <SidebarFooter className="p-2">
                { has && <div className="p-3 border rounded-xl bg-secondary">
                    <h2 className="flex justify-between items-center"> Remaining Credits <span className="font-bold">{userDetail?.credits}</span></h2>
                    <Progress value={(userDetail?.credits / 2 * 100)} />
                    <Link href={"/workspace/pricing"} className="w-full">
                        <Button className="w-full">
                            Upgrade to UnLimited
                        </Button>
                    </Link>
                </div> }
                <div className="flex items-center gap-2">
                    <UserButton/>
                    <Button variant={"ghost"}>Settings</Button>
                </div>
            </SidebarFooter>
        </Sidebar>
    )
}
