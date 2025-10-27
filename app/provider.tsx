"use client"
import React, {useEffect, useState} from 'react'
import axios from "axios";
import {useUser} from "@clerk/shared/react";
import {UserDetailContext} from "@/context/UserDetailContext";
import {OnSaveContext} from "@/context/OnSaveContext";

const Provider = ({
                      children,
                  }: Readonly<{
    children: React.ReactNode;
}>) => {
    const [userDetail, setUserDetail]=useState<any>()
    const [onSaveData, setOnSaveData]=useState<any>(null)
    const {user} =useUser()
    useEffect(()=>{
        user &&  createNewUser()
    },[user])
    const createNewUser= async ()=>{
const result = await axios.post("/api/users" ,{

})
        console.log(result.data)
        setUserDetail(result.data?.user)
    }
    return (
        <div>
            <UserDetailContext.Provider value={{userDetail, setUserDetail}}>
                <OnSaveContext.Provider value={{onSaveData, setOnSaveData}}>
            {children}
                </OnSaveContext.Provider>
            </UserDetailContext.Provider>
        </div>
    )
}
export default Provider
