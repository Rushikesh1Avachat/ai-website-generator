"use client";
import React, { useState } from "react";
import { Messages } from "@/app/playground/[projectId]/page";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
    messages: Messages[];
    onSend: any,
    loading:boolean
};

const ChatSection = ({ messages, onSend, loading }: Props) => {
    const [input, setInput] = useState<string>("");

    const handleSend = () => {
        if (!input?.trim()) return; // ✅ fixed
        onSend(input);
        setInput("");
    };

    console.log(messages);

    return (
        <div className="w-96 shadow h-[91vh] p-4 flex flex-col">
            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 flex flex-col">
                {messages.length === 0 ? (
                    <p className="text-gray-400 text-center">No Message Found</p>
                ) : (
                    messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                        >
                            <div
                                className={`p-2 rounded-lg max-w-[80%] ${
                                    msg.role === "user"
                                        ? "bg-blue-100 text-black"
                                        : "bg-gray-300 text-black"
                                }`}
                            >
                                {msg?.content}
                            </div>
                        </div>
                    ))
                )}
                {loading &&
                    <div className="flex items-center  gap-4 p-4">
                    <div className="animate-spin rounded-full w-8 h-8 border-t-2 border-b-2 border-zinc-800">
                        <span className="ml-2 text-zinc-800">Thinking.. Working on your Request</span>

                    </div>

                </div>
                }

            </div>

            {/* Input Section */}
            <div className="p-6 border-t flex items-center gap-2 flex-row">
        <textarea
            value={input}
            placeholder="Describe your website design idea"
            className="flex-1 resize-none border rounded-lg px-3 py-2 focus:border-none focus:outline-none focus:ring-2"
            onChange={(e) => setInput(e.target.value)}
        />
                <Button onClick={handleSend}>
                    <ArrowUp />
                </Button>
            </div>
        </div>
    );
};

export default ChatSection;









