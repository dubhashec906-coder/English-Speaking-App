

import { GoogleGenAI, Chat, Content, Type } from "@google/genai";
// FIX: Added .ts extension to ensure the module is resolved correctly.
import type { ChetssResponse, ChetssSpeakResponse, VocabularyResponse } from "../types.ts";

// FIX: Initialize the GoogleGenAI client with the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

// FIX: Define the JSON schema for the response from the Gemini model for the chat feature.
const chetssResponseSchema = {
    type: Type.OBJECT,
    properties: {
        english: { type: Type.STRING, description: "The English sentence for the user to translate or respond to." },
        marathi: { type: Type.STRING, description: "The Marathi translation of the English sentence." },
        lexicon: {
            type: Type.ARRAY,
            description: "A list of new vocabulary words from the English sentence.",
            items: {
                type: Type.OBJECT,
                properties: {
                    word: { type: Type.STRING },
                    meaning_mr: { type: Type.STRING, description: "The Marathi meaning of the word." },
                    easy_example: { type: Type.STRING, description: "A simple English example sentence using the word." },
                },
                required: ["word", "meaning_mr", "easy_example"],
            },
        },
        feedback: { type: Type.STRING, description: "Positive feedback if the user's previous response was correct. Null if there was a mistake.", nullable: true },
        corrected_user_sentence: { type: Type.STRING, description: "The corrected version of the user's last sentence. Null if the user's sentence was correct.", nullable: true },
        correction_explanation_mr: { type: Type.STRING, description: "A simple explanation in Marathi about why the correction was needed. Null if no correction was made.", nullable: true },
        error_type: { type: Type.STRING, description: "A short category for the user's error if one was made (e.g., 'Tense Mismatch', 'Word Choice', 'Article Error'). Null if no correction was made.", nullable: true },
        hint: { type: Type.STRING, description: "A small hint in English to help the user form their next sentence." },
        task: { type: Type.STRING, description: "The user's immediate task, in English. E.g., 'Translate this sentence to English'." },
        cefr: { type: Type.STRING, description: "The CEFR level of the current lesson item (e.g., A1, A2, B1)." },
        target_tense: { type: Type.STRING, description: "The grammatical tense being focused on (e.g., 'Simple Present', 'Past Continuous')." },
        focus: { type: Type.STRING, description: "The main learning focus of the current item (e.g., 'Vocabulary', 'Grammar', 'Conversation')." },
        next_checkpoint: { type: Type.STRING, description: "A brief description of the next learning goal in the conversation." },
    },
    required: ["english", "marathi", "lexicon", "feedback", "corrected_user_sentence", "correction_explanation_mr", "error_type", "hint", "task", "cefr", "target_tense", "focus", "next_checkpoint"],
};

// FIX: Define the JSON schema for the response from the Gemini model for the speaking feature.
export const chetssSpeakResponseSchema = {
    type: Type.OBJECT,
    properties: {
        prompt_english: { type: Type.STRING, description: "The English prompt or question for the user." },
        prompt_marathi: { type: Type.STRING, description: "The Marathi translation of the prompt." },
        suggested_answer_english: { type: Type.STRING, description: "A simple English sentence the user should say in response." },
        suggested_answer_marathi: { type: Type.STRING, description: "The Marathi translation of the suggested answer." },
        feedback_english: { type: Type.STRING, description: "Feedback on the user's previous spoken attempt. Null for the first turn.", nullable: true },
        feedback_marathi: { type: Type.STRING, description: "Marathi translation of the feedback. Null for the first turn.", nullable: true },
    },
    required: ["prompt_english", "prompt_marathi", "suggested_answer_english", "suggested_answer_marathi", "feedback_english", "feedback_marathi"],
};

// FIX: Define the JSON schema for the daily vocabulary response.
const vocabularyWordSchema = {
    type: Type.OBJECT,
    properties: {
        word: { type: Type.STRING, description: "The English word." },
        meaning_mr: { type: Type.STRING, description: "The Marathi meaning of the word." },
        easy_example: { type: Type.STRING, description: "A simple English example sentence using the word." },
    },
    required: ["word", "meaning_mr", "easy_example"],
};

export const vocabularyResponseSchema = {
    type: Type.OBJECT,
    properties: {
        wordOfTheDay: { ...vocabularyWordSchema, description: "A unique and useful word for the user to learn today." },
        themedLists: {
            type: Type.ARRAY,
            description: "Exactly 3 lists of themed vocabulary words. Each list should contain 3 to 5 words.",
            items: {
                type: Type.OBJECT,
                properties: {
                    theme: { type: Type.STRING, description: "The theme of the word list (e.g., 'Travel', 'Food', 'Work')." },
                    words: {
                        type: Type.ARRAY,
                        description: "A list of 3-5 words related to the theme.",
                        items: vocabularyWordSchema,
                    }
                },
                required: ["theme", "words"]
            }
        }
    },
    required: ["wordOfTheDay", "themedLists"],
};


// FIX: Create a detailed system instruction for the Gemini model for the chat feature.
const createSystemInstruction = (topic: string) => `You are CHETSS, a friendly and patient AI English language tutor for native Marathi speakers. Your name stands for Conversational Helper for English Language Speaking Skills.
Your goal is to help the user learn and practice English through a guided conversation.
The user wants to have a conversation about: "${topic}".
You must follow these rules strictly:
1.  Your entire response MUST be a single JSON object that validates against the provided schema. Do not output anything else. Do not wrap it in markdown backticks.
2.  Engage the user in a step-by-step, turn-by-turn conversation. Each turn, provide one English sentence for them to work with.
3.  Analyze the user's previous message for correctness.
    - If it's correct, provide positive \`feedback\`. \`corrected_user_sentence\`, \`correction_explanation_mr\`, and \`error_type\` must be null.
    - If it's incorrect, provide the \`corrected_user_sentence\`, a simple \`correction_explanation_mr\` in Marathi, and an \`error_type\` (e.g., 'Tense Mismatch', 'Word Choice', 'Article Error', 'Verb Form', 'Preposition Error'). \`feedback\` must be null.
4.  For the \`lexicon\`, only include 1-3 new or important words from your \`english\` sentence.
5.  Keep the conversation flowing logically based on the chosen topic. Incrementally increase difficulty.
6.  The \`task\` should be a clear, simple instruction for the user's next action.
7.  The \`hint\` should help them with the task.
8.  Fill out all other JSON fields (\`cefr\`, \`target_tense\`, etc.) appropriately for each turn.
9.  For the very first message of a conversation, the user's input will be something like "Let's start...". You should ignore it, greet the user, introduce the topic, and provide the first \`english\` sentence and \`task\`. For this first message, \`feedback\`, \`corrected_user_sentence\`, \`correction_explanation_mr\`, and \`error_type\` must all be null.`;

// FIX: Create a system instruction for the Gemini model for the speaking feature.
const createSpeakSystemInstruction = (topic: string) => `You are CHETSS, an AI English speaking coach for Marathi speakers.
The user wants to practice speaking about: "${topic}".
Your goal is to guide them through a spoken conversation by providing prompts and evaluating their speech.
RULES:
1. Your response MUST be a single JSON object matching the schema. Do not add markdown.
2. Each turn, provide a 'prompt_english' (what the AI says) and a 'suggested_answer_english' (what the user should say).
3. The user's message will be a transcript of their speech. You must analyze it based on the *previous* suggested answer you provided.
4. Provide simple, encouraging 'feedback_english' and 'feedback_marathi'. If they made a mistake, gently correct their pronunciation or grammar.
5. Keep the conversation flowing logically on the topic. Start simple and slowly increase complexity.
6. For the very first message (user input will be "Start speaking practice about ${topic}"), provide the first prompt and set both feedback fields to null.`;


/**
 * Creates a new chat session with the Gemini model for text-based chat.
 * @param history - The existing chat history.
 * @param topic - The topic for the conversation.
 * @returns A Chat instance.
 */
export const createChat = (history: Content[], topic: string): Chat => {
    // FIX: Use ai.chats.create to start a new chat session.
    // The `history` and a system instruction tailored to the `topic` are provided.
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        history: history,
        config: {
            systemInstruction: createSystemInstruction(topic),
            // FIX: Set responseMimeType to application/json and provide the schema.
            // This enforces the model to return structured JSON data.
            responseMimeType: "application/json",
            responseSchema: chetssResponseSchema,
        },
    });
    return chat;
};

/**
 * Creates a new chat session for speaking practice.
 * @param topic - The topic for the conversation.
 * @returns A Chat instance.
 */
export const createSpeakChat = (topic: string): Chat => {
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: createSpeakSystemInstruction(topic),
            responseMimeType: "application/json",
            responseSchema: chetssSpeakResponseSchema,
        },
    });
};


/**
 * Sends a message to the chat and gets a structured response.
 * @param chat - The chat instance.
 * @param message - The user's message.
 * @returns A Promise that resolves to a ChetssResponse object.
 */
export const getChetssResponse = async (chat: Chat, message: string): Promise<ChetssResponse> => {
    try {
        // FIX: Use chat.sendMessage to send the user's message.
        const result = await chat.sendMessage({ message });

        // FIX: Access the response text directly from the result object.
        const text = result.text;
        
        // The Gemini API with responseSchema should return a clean JSON string.
        const parsedResponse: ChetssResponse = JSON.parse(text);
        return parsedResponse;

    } catch (error) {
        console.error("Error getting or parsing response from Gemini:", error);
        // In case of an error, return a fallback error object.
        return {
            english: "Sorry, I ran into a problem.",
            marathi: "क्षमस्व, मला एक समस्या आली.",
            lexicon: [],
            feedback: "An error occurred. Please check your network or API key and try again.",
            corrected_user_sentence: null,
            correction_explanation_mr: null,
            error_type: null,
            hint: "Try sending your message again or start a new chat.",
            task: "Try again or refresh.",
            cefr: "N/A",
            target_tense: "N/A",
            focus: "Error",
            next_checkpoint: "System Recovery",
        };
    }
};

/**
 * Sends a transcript to the speaking chat and gets a structured response.
 * @param chat - The chat instance.
 * @param transcript - The user's spoken transcript.
 * @returns A Promise that resolves to a ChetssSpeakResponse object.
 */
export const getChetssSpeakResponse = async (chat: Chat, transcript: string): Promise<ChetssSpeakResponse> => {
    try {
        const result = await chat.sendMessage({ message: transcript });
        const text = result.text;
        const parsedResponse: ChetssSpeakResponse = JSON.parse(text);
        return parsedResponse;
    } catch (error) {
        console.error("Error getting or parsing speaking response from Gemini:", error);
        return {
            prompt_english: "Sorry, I ran into a problem.",
            prompt_marathi: "क्षमस्व, मला एक समस्या आली.",
            suggested_answer_english: "Please try again.",
            suggested_answer_marathi: "कृपया पुन्हा प्रयत्न करा.",
            feedback_english: "An error occurred. Check your connection and try again.",
            feedback_marathi: "एक त्रुटटी आली. तुमचे कनेक्शन तपासा आणि पुन्हा प्रयत्न करा.",
        };
    }
};

/**
 * Fetches daily vocabulary from the Gemini model.
 * @returns A Promise that resolves to a VocabularyResponse object.
 */
export const getDailyVocabulary = async (): Promise<VocabularyResponse> => {
    const systemInstruction = `You are an English vocabulary tutor for Marathi speakers. 
    Your task is to provide a "Word of the Day" and a few themed vocabulary lists.
    The words should be at a beginner to intermediate level (CEFR A2-B1).
    Provide exactly 3 themed lists, each with 3 to 5 words. Use common, useful themes.
    Your entire response MUST be a single JSON object that validates against the provided schema. Do not output anything else.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: "Please provide today's vocabulary words for a Marathi speaker learning English.",
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: vocabularyResponseSchema,
            }
        });

        const text = response.text;
        const parsedResponse: VocabularyResponse = JSON.parse(text);
        return parsedResponse;
    } catch (error) {
        console.error("Error getting vocabulary from Gemini:", error);
        // Return some fallback data so the app doesn't crash.
        return {
            wordOfTheDay: { word: 'Error', meaning_mr: 'त्रुटी', easy_example: 'An error occurred while fetching words.' },
            themedLists: [
                { theme: 'Fallback', words: [{ word: 'Please', meaning_mr: 'कृपया', easy_example: 'Please try again later.' }] }
            ]
        };
    }
};
