"use client";
import React, { useEffect, useState } from "react";
import PlayGroundHeader from "@/app/playground/_components/PlayGroundHeader";
import ChatSection from "@/app/playground/_components/ChatSection";
import WebsiteDesign from "@/app/playground/_components/WebsiteDesign";
import { useParams, useSearchParams } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast"


export type Frame = {
    projectId: string;
    frameId: string;
    designCode: string; // Fixed: Allow null as per API
    chatMessages: Messages[];
};
export type Messages = {
    role: string;
    content: string;
};


const Prompt=`{userInput}
Instructions:
1. If the user input is explicitly asking to generate code, design, or HTML/CSS/JS output (e.g., "Create a landing page", "Build a dashboard", "Generate HTML Tailwind CSS code"), then:
   - Generate a complete HTML Tailwind CSS code using Flowbite UI components.
   - Use a modern design with **blue as the primary color theme**.
   - Only include the <body> content (do not add <head> or <title>).
   - Make it fully responsive for all screen sizes.
   - All primary components must match the theme color.
   - Add proper padding and margin for each element.
   - Components should be independent; do not connect them.
   - Use placeholders for all images:
       - Light mode: https://community.softr.io/uploads/db9110/original/2X/7/74e6e7e382d0ff5d7773ca9a87e6f6f8817a68a6.jpeg
       - Dark mode: https://www.cibaky.com/wp-content/uploads/2015/12/placeholder-3.jpg
       - Add alt tag describing the image prompt.
   - Use the following libraries/components where appropriate:
       - FontAwesome icons (fa fa-)
       - Flowbite UI components: buttons, modals, forms, tables, tabs, alerts, cards, dialogs, dropdowns, accordions, etc.
       - Chart.js for charts & graphs
       - Swiper.js for sliders/carousels
       - Tippy.js for tooltips & popovers
   - Include interactive components like modals, dropdowns, and accordions.
   - Ensure proper spacing, alignment, hierarchy, and theme consistency.
   - Ensure charts are visually appealing and match the theme color.
   - Header menu options should be spread out and not connected.
   - Do not include broken links.
   - Do not add any extra text before or after the HTML code.
2. If the user input is **general text or greetings** (e.g., "Hi", "Hello", "How are you?") **or does not explicitly ask to generate code**, then:
   - Respond with a simple, friendly text message instead of generating any code.
Example:
- User: "Hi" → Response: "Hello! How can I help you today?"
- User: "Build a responsive landing page with Tailwind CSS" → Response: [Generate full HTML code as per instructions above]`




const PlayGround = () => {
const {projectId}=useParams()
const params=useSearchParams();
const frameId= params.get("frameId");
const [frameDetail, setFrameDetail]=useState<Frame>()
    const [loading, setLoading]=useState(false);
const [messages, setMessages]=useState<Messages[]>([]);
const [generatedCode, setGeneratedCode]=useState<any>();
const [aiResponse, setAiResponse]=useState<any>()
    useEffect(() => {
         frameId && GetFrameDetails();
    }, [frameId]);
const GetFrameDetails = async () =>{
const result = await axios.get('/api/frames?frameId=' +frameId + "&projectId=" +projectId);
    console.log(result.data)
    setFrameDetail(result.data);
    const designCode= result.data?.designCode;
    const index = (designCode?.indexOf("```html") ?? -1) + 7;
    const formattedCode = typeof designCode === "string"
        ? designCode.slice(designCode.indexOf("```html") + 7).replace("```", "")
        : "";
    setGeneratedCode(formattedCode)
    if(result.data?.chatMessages?.length == 1){
        const userMsg= result.data?.chatMessages[0].content;
        SendMessage(userMsg)
    }else{
        setMessages(result.data?.chatMessages)
        console.log(result.data?.chatMessages)
    }
}
    const SendMessage = async (userInput: string) => {
        try {
            setLoading(true);

            // 1️⃣ Add the user’s message
            setMessages((prev: Messages[] = []) => [
                ...prev,
                { role: "user", content: userInput },
            ]);

            // 2️⃣ Send request to AI route (streamed response)
            const response = await fetch("/api/ai-model", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: [
                        {
                            role: "user",
                            content: Prompt?.replace("userInput", userInput),
                        },
                    ],
                }),
            });

            if (!response.ok || !response.body) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || "AI model request failed");
            }

            // 3️⃣ Stream response from server
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let aiResponse = "";
            let isCode = false;

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                aiResponse += chunk;

                // 4️⃣ Detect if response starts with code block
                if (!isCode && aiResponse.includes("```html")) {
                    isCode = true;
                    const index = aiResponse.indexOf("```html") + 7;
                    const initialCodeChunk = aiResponse.slice(index);
                    setGeneratedCode((prev: any) => (prev || "") + initialCodeChunk);
                } else if (isCode) {
                    setGeneratedCode((prev: any) => (prev || "") + chunk);
                }
            }
            await SaveGeneratedCode(aiResponse);
            // 5️⃣ Store final AI message
            if (!isCode) {
                setMessages((prev: Messages[] = []) => [
                    ...prev,
                    { role: "assistant", content: aiResponse.trim() },
                ]);
            } else {
                setMessages((prev: Messages[] = []) => [
                    ...prev,
                    { role: "assistant", content: "✅ Your code is ready!" },
                ]);
            }

            // 6️⃣ Save code result if applicable

        } catch (err: any) {
            console.error("🔥 AI Error:", err.message);
            toast.error(err.message || "Something went wrong while generating AI response.");
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
      if(messages?.length > 1 ){
          saveMessages()
      }
    }, [messages]);
    console.log(messages)
const saveMessages= async ()=>{
    const result = await axios.put('/api/chats' ,{
     messages:messages,
      frameId:frameId,

    })
    console.log(result)

}
    // useEffect(() => {
    //   if(generatedCode?.length > 10 && !loading){
    //       SaveGeneratedCode()
    //   }
    // }, [generatedCode]);
    const SaveGeneratedCode = async (code:string) => {
        // if (!generatedCode?.trim()) {
        //     toast.error("No code generated yet.");
        //     return;
        // }

        try {
            const result = await axios.put("/api/frames", {
                designCode: code,
                frameId:frameId,
                projectId:projectId,
            });
            console.log("✅ Website saved:", result.data);
            toast.success("Website is ready!", {
                position: "top-center", // position at the top
             // duration in ms
                style: {
                    background: "#4caf50", // optional custom style
                    color: "#fff",
                },
            });

        } catch (error: any) {
            console.log("Save error:", {
                status: error.response?.status,
                message: error.message,
                data: error.response?.data,
            });
            toast.success("Website is not  ready!", {
                position: "top-center", // position at the top
                   // duration in ms
                style: {
                    background: "red", // optional custom style
                    color: "#fff",
                },
            });
            // Optional: Retry once

        }
    };

    return (
        <div>
            <PlayGroundHeader />
            <div className="flex">
                <ChatSection messages={messages ?? []} onSend={(input: string)=> SendMessage(input)}  loading={loading}
                 />
                <WebsiteDesign generatedCode={(generatedCode ?? "").replace(/```/g, "")} />
            </div>
        </div>
    );
};

export default PlayGround;






