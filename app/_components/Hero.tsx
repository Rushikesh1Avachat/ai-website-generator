"use client";

import React, {useContext, useState} from "react";
import { Button } from "@/components/ui/button";
import {
    ImagePlus,
    ArrowUp,
    LayoutDashboard,
    Key,
    HomeIcon,
    User,
    Loader2Icon,
} from "lucide-react";
import { SignInButton } from "@clerk/nextjs";
import { useUser } from "@clerk/shared/react";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import toast from "react-hot-toast"
import { useRouter } from "next/navigation";
import {useAuth} from "@clerk/clerk-react";
import {UserDetailContext} from "@/context/UserDetailContext";

const suggestions = [
    {
        label: "Dashboard",
        prompt:
            "Create an analytics dashboard to track customers and revenue data for a SaaS",
        icon: LayoutDashboard,
    },
    {
        label: "SignUp Form",
        prompt:
            "Create a modern sign up form with email/password fields, Google and Github login options, and terms checkbox",
        icon: Key,
    },
    {
        label: "Hero",
        prompt:
            "Create a modern header and centered hero section for a productivity SaaS. Include a badge for feature announcement, a title with a subtle gradient effect, subtitle, CTA, small social proof and an image.",
        icon: HomeIcon,
    },
    {
        label: "User Profile Card",
        prompt:
            "Create a modern user profile card component for a social media website",
        icon: User,
    },
];



const Hero = () => {
    const [userInput, setUserInput] = useState<string>();
    const [loading, setLoading] = useState(false);
    const { user } = useUser();
    const router = useRouter();
    const {userDetail, setUserDetail}=useContext(UserDetailContext)
    const {has}=useAuth()

    const messages = [
        {
            role: "user",
            content: userInput,
        },
    ];
    const hasUnlimitedAccess =  has && has({ feature: 'unlimited' })

    const CreateNewProject = async () => {
        if(!hasUnlimitedAccess && userDetail?.credits ! <=0){
            toast.error("You have no credits left, Please upgrade your pricing plan");
            return;
        }
        setLoading(true);
        const projectId = uuidv4();
        const frameId = generateRandomFrame();

        try {
            const result = await axios.post("/api/projects", {
                projectId:projectId,
                frameId:frameId,
                messages:messages,
                credits:userDetail?.credits
            });
            console.log(result.data);
            toast.success("Project Created");
            router.push(`/playground/${projectId}?frameId=${frameId}`);
            setUserDetail((prev: any) => ({
                ...prev,
                credits: prev?.credits ! - 1 }));
        } catch (e) {
            toast.error("Internal Server Error");
            console.log(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center h-[80vh] justify-center">
            {/* Header and Description */}
            <h2 className="font-bold text-6xl">What should we design?</h2>
            <p className="mt-2 text-xl text-gray-500">
                Generate, Edit and Explore design with AI, Export code as well
            </p>

            {/* Input Box */}
            <div className="w-full max-w-2xl p-5 border mt-5 rounded-2xl">
        <textarea
            placeholder="Describe your Page Design"
            value={userInput}
            onChange={(event) => setUserInput(event.target.value)}
            className="w-full h-24 focus:outline-none focus:ring-0 resize-none"
        />

                <div className="flex justify-between items-center">
                    <Button variant="ghost">
                        <ImagePlus />
                    </Button>

                    {!user ? (
                        // User is not signed in → show Sign In modal
                        <SignInButton mode="modal" forceRedirectUrl="/workspace">
                            <Button disabled={!userInput}>
                                <ArrowUp />
                            </Button>
                        </SignInButton>
                    ) : (
                        // User is signed in → allow creating project
                        <Button
                            disabled={!userInput || loading}
                            onClick={CreateNewProject}
                        >
                            {loading ? (
                                <Loader2Icon className="animate-spin" />
                            ) : (
                                <ArrowUp />
                            )}
                        </Button>
                    )}
                </div>

                {/* Suggestion List */}
                <div className="mt-4 gap-3 flex flex-wrap">
                    {suggestions.map((suggestion, index) => (
                        <Button
                            key={index}
                            variant="outline"
                            onClick={() => setUserInput(suggestion.prompt)}
                        >
                            <suggestion.icon className="mr-2" />
                            {suggestion.label}
                        </Button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Hero;

// ✅ Move helper function to the top
const generateRandomFrame = () => {
    const num = Math.floor(Math.random() * 10000);
    return num;
};