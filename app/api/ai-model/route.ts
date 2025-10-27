export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai"; // Correct import
import { Readable } from "stream";

export async function POST(req: NextRequest) {
    try {
        const {messages} = await req.json();

        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            return NextResponse.json({error: "No messages provided"}, {status: 400});
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json({error: "Missing GEMINI_API_KEY in environment"}, {status: 500});
        }

        // Initialize client and model
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({model: "gemini-2.5-flash"}); // Stable 2.5 Flash

        // Convert messages to Gemini format (array of { role, parts: [{ text }] })
        const contents = messages.map((m: any) => ({
            role: m.role,
            parts: [{text: m.content}],
        }));

        // Generate streaming response
        const stream = await model.generateContentStream({contents});

        // Create ReadableStream for frontend
        const encoder = new TextEncoder();
        const readable = new ReadableStream({
            async start(controller) {
                try {
                    for await (const chunk of stream.stream) {
                        const text = chunk.text();
                        if (text) {
                            controller.enqueue(encoder.encode(text));
                        }
                    }
                } catch (err) {
                    console.error("Stream error:", err);
                    controller.error(err);
                } finally {
                    controller.close();
                }
            },
        });

        return new NextResponse(readable, {
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Transfer-Encoding": "chunked",
                "Cache-Control": "no-cache",
            },
        });
    } catch (error: any) {
        console.log("🔥 Gemini AI Route Error:", error);

return  NextResponse.json({ status: 500, message:"🔥 Gemini AI Route Error:"})
    }
}


// import { NextRequest, NextResponse } from "next/server";
// import axios from "axios";
// import { Readable } from "stream";
//
// export async function POST(req: NextRequest) {
//     try {
//         const { messages } = await req.json();
//
//         // Validate input
//         if (!messages || !Array.isArray(messages) || messages.length === 0) {
//             return NextResponse.json({ error: "Missing or invalid 'messages' array" }, { status: 400 });
//         }
//
//         // Check API key
//         const apiKey = process.env.OPENROUTER_API_KEY;
//         if (!apiKey || apiKey === "undefined") {
//             console.error("Missing OPENROUTER_API_KEY environment variable");
//             return NextResponse.json({ error: "API key not configured" }, { status: 500 });
//         }
//
//         const response = await axios.post(
//             "https://openrouter.ai/api/v1/chat/completions",
//             {
//                 model: "google/gemini-2.5-flash-preview-09-2025",
//                 messages,
//                 stream: true,
//             },
//             {
//                 headers: {
//                     Authorization: `Bearer ${apiKey}`,
//                     "Content-Type": "application/json",
//                     "HTTP-Referer": "http://localhost:3000",
//                     "X-Title": "My Next.js App",
//                 },
//                 responseType: "stream",
//                 signal: req.signal, // Optional: Allow frontend abort
//                 timeout: 30000, // 30s timeout
//             }
//         );
//
//         const stream = response.data as any;
//
//         const encoder = new TextEncoder();
//         const readable = new ReadableStream({
//             async start(controller) {
//                 const onData = (chunk: Buffer) => {
//                     const payloads = chunk.toString().split("\n\n").filter(p => p.trim());
//                     for (const payload of payloads) {
//                         if (payload.includes("[DONE]")) {
//                             controller.close();
//                             return;
//                         }
//                         if (payload.startsWith("data: ")) {
//                             try {
//                                 const dataStr = payload.slice(6); // Remove "data: "
//                                 if (dataStr.trim() === "") continue;
//                                 const data = JSON.parse(dataStr);
//                                 const deltaContent = data.choices?.[0]?.delta?.content;
//                                 if (deltaContent) {
//                                     controller.enqueue(encoder.encode(deltaContent));
//                                 }
//                             } catch (parseErr) {
//                                 console.error("Stream parse error:", parseErr);
//                                 // Continue streaming; don't halt on single bad chunk
//                             }
//                         }
//                     }
//                 };
//
//                 stream.on("data", onData);
//                 stream.on("end", () => {
//                     controller.close();
//                 });
//                 stream.on("error", (err: any) => {
//                     console.error("Stream error:", err);
//                     controller.error(new Error("Stream failed"));
//                 });
//             },
//             cancel() {
//                 stream.destroy(); // Clean up on abort
//             },
//         });
//
//         return new NextResponse(readable, {
//             headers: {
//                 "Content-Type": "text/plain; charset=utf-8",
//                 "Transfer-Encoding": "chunked",
//                 "Cache-Control": "no-cache, no-store, must-revalidate",
//                 "Access-Control-Allow-Origin": "*", // Adjust for prod
//             },
//         });
//     } catch (error: any) {
//         console.error("API route error:", {
//             message: error.message,
//             status: error.response?.status,
//             data: error.response?.data ? JSON.stringify(error.response.data).slice(0, 200) : "No response data",
//             url: error.config?.url,
//         });
//
//         let errorMsg = "Internal server error";
//         let status = 500;
//
//         if (error.response) {
//             // OpenRouter errors
//             if (error.response.status === 401) {
//                 errorMsg = "Invalid API key. Check your OPENROUTER_API_KEY.";
//                 status = 401;
//             } else if (error.response.status === 429) {
//                 errorMsg = "Rate limit exceeded. Try again later.";
//                 status = 429;
//             } else if (error.response.status >= 400 && error.response.status < 500) {
//                 errorMsg = error.response.data?.error?.message || `Client error: ${error.response.status}`;
//                 status = error.response.status;
//             }
//         } else if (error.code === "ECONNABORTED") {
//             errorMsg = "Request timeout. Try a shorter prompt.";
//             status = 408;
//         } else if (error.request) {
//             errorMsg = "Network error: Unable to reach OpenRouter.";
//             status = 503;
//         }
//
//         const responseBody = {
//             error: errorMsg,
//             ...(process.env.NODE_ENV === "development" && { details: error.message }),
//         };
//
//         return NextResponse.json(responseBody, { status });
//     }
// }

