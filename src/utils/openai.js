import serviceModel from '@/models/serviceModel';
import OpenAI from 'openai';

const OPEN_AI = {};

let openaiInstance = null;

// Helper function to initialize OpenAI instance only once
const initializeOpenAI = async () => {
    if (!openaiInstance) {
        const servicedata = await serviceModel.findOne({ type: "apikey" });
        const apiKeys = servicedata.data;
        console.log(apiKeys.openaiKey)
        openaiInstance = new OpenAI({ apiKey: apiKeys.openaiKey.trim() });
        // console.log(openaiInstance.models.list())
    }
    return openaiInstance;
};

OPEN_AI.generateDataUsingOpenAI = async (data) => {
    try {
        const openai = await initializeOpenAI();
        const { prompt, wordLength, platform } = data || {};
        if (!prompt || !wordLength) {
            throw new Error("Prompt and wordLength are required.");
        }

        let content = `Prompt: ${prompt}\n\nGenerate a caption for a social media post with a maximum of ${wordLength} words.`;
        if (platform) {
            content += ` Generate content suitable for the ${platform} platform.`;
        }

        const completion = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                {
                    role: "system",
                    content: "You are an expert in creating social media captions based on user prompts."
                },
                {
                    role: "user",
                    content: content
                }
            ],
        });

        const message = completion?.choices?.[0]?.message?.content;
        if (message) {
            return message.trim();
        } else {
            throw new Error("No content received from OpenAI.");
        }
    } catch (err) {
        console.log(err)
        throw new Error("Failed to generate text. Try again!");
    }
};

OPEN_AI.generateImageUsingPrompt = async (prompt) => {
    try {
        const openai = await initializeOpenAI();
        const response = await openai.images.generate({
            model: "dall-e-3",
            prompt,
            n: 1,
            size: "1024x1024",
        });
        return response.data[0].url;
    } catch (error) {
        console.error(`Error generating image: ${error}`);
    }
};

export default OPEN_AI;
