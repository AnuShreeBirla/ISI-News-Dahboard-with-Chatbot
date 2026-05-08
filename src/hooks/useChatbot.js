import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';

const HF_TOKEN = import.meta.env.VITE_AI_TOKEN;
const MODEL = 'HuggingFaceH4/zephyr-7b-beta';
const API_URL = `/api-ai/models/${MODEL}`;
const STORAGE_KEY = 'iss_chatbot_messages';
const MAX_MESSAGES = 30;

export function useChatbot(dashboardData) {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [
        { role: 'assistant', content: 'Hi! I am your ISS Dashboard assistant. I can answer questions about the ISS location, speed, astronauts, and current news articles. How can I help you?' }
      ];
    } catch {
      return [];
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_MESSAGES)));
  }, [messages]);

  const generateContext = useCallback(() => {
    const { issData, astronauts, newsArticles, nearestPlace, positionsCount } = dashboardData;
    
    let context = "DASHBOARD DATA:\n";
    if (issData) {
      context += `- ISS Location: Latitude ${issData.lat.toFixed(4)}, Longitude ${issData.lon.toFixed(4)}\n`;
      context += `- ISS Speed: ${issData.speed ? issData.speed.toLocaleString() : 'Calculating...'} km/h\n`;
      context += `- Nearest Place/Ocean: ${nearestPlace}\n`;
      context += `- Data Points Tracked: ${positionsCount}\n`;
    }
    
    if (astronauts?.length > 0) {
      context += `- Astronauts in Space (${astronauts.length}): ${astronauts.map(a => `${a.name} (${a.craft})`).join(', ')}\n`;
    }

    if (newsArticles?.length > 0) {
      context += "- Latest News Articles:\n";
      newsArticles.slice(0, 5).forEach((article, i) => {
        context += `  ${i+1}. ${article.title} (Source: ${article.source?.name}). Summary: ${article.description || 'No description'}\n`;
      });
    }

    return context;
  }, [dashboardData]);

  const sendMessage = async (text, retryCount = 0) => {
    if (!text.trim()) return;

    if (retryCount === 0) {
      const userMessage = { role: 'user', content: text };
      setMessages(prev => [...prev, userMessage]);
    }
    
    setIsLoading(true);
    setError(null);

    try {
      const context = generateContext();
      
      const systemPrompt = `You are a helpful ISS Dashboard Assistant.
STRICT RULES:
1. ONLY answer using the provided DASHBOARD DATA.
2. DO NOT use external knowledge.
3. If information is missing, reply EXACTLY: "I can only answer using dashboard data."
4. Be concise.

${context}

User question: ${text}`;

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${HF_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: `<|system|>\n${systemPrompt}</s>\n<|user|>\n${text}</s>\n<|assistant|>\n`,
          parameters: {
            max_new_tokens: 250,
            temperature: 0.1,
            return_full_text: false,
          },
          options: {
            wait_for_model: true,
            use_cache: true
          }
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 503 && retryCount < 3) {
          const waitTime = (result.estimated_time || 5) * 1000;
          toast.loading(`Waking up AI core... please wait ${Math.ceil(waitTime/1000)}s`, { id: 'ai-loading' });
          await new Promise(resolve => setTimeout(resolve, waitTime));
          toast.dismiss('ai-loading');
          return sendMessage(text, retryCount + 1);
        }
        throw new Error(result.error || `AI API Error: ${response.status}`);
      }
      
      toast.dismiss('ai-loading');
      let assistantContent = "";
      
      if (Array.isArray(result) && result[0]?.generated_text) {
        assistantContent = result[0].generated_text.trim();
      } else if (result.generated_text) {
        assistantContent = result.generated_text.trim();
      } else {
        throw new Error("Invalid response format from AI");
      }

      setMessages(prev => [...prev, { role: 'assistant', content: assistantContent }]);
    } catch (err) {
      console.error("Chatbot Error:", err);
      setError(err.message);
      toast.dismiss('ai-loading');
      toast.error(`Assistant Error: ${err.message}`);
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error connecting to my AI core. This might be due to a temporary API issue or the model being offline. Please try again in a moment." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    const initialMessage = { role: 'assistant', content: 'Hi! I am your ISS Dashboard assistant. I can answer questions about the ISS location, speed, astronauts, and current news articles. How can I help you?' };
    setMessages([initialMessage]);
    localStorage.removeItem(STORAGE_KEY);
  };

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat
  };
}
