import React, { useState } from "react";
import {
  Sparkles,
  Send,
  Copy,
  Check,
  MessageSquare,
  Terminal,
  Trash2,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const AIAssistant: React.FC = () => {
  const { schema } = useStore();
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState<
    { role: "user" | "assistant"; content: string }[]
  >([]);
  const [copied, setCopied] = useState(false);

  const handleSend = async () => {
    if (!prompt.trim()) return;

    const userMessage = prompt;
    setHistory((prev) => [...prev, { role: "user", content: userMessage }]);
    setPrompt("");
    setIsGenerating(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error(
          "Gemini API key not found. Please add VITE_GEMINI_API_KEY to your .env file.",
        );
      }

      const schemaContext = JSON.stringify(schema, null, 2);

      const systemPrompt = `You are an expert SQL assistant. 
Use the following database schema to help the user build queries or understand their database. 
ALWAYS return SQL queries inside markdown code blocks.
SCHEMA:
${schemaContext}`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  { text: systemPrompt },
                  { text: `User Question: ${userMessage}` },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.2,
              topK: 40,
              topP: 0.95,
              maxOutputTokens: 2048,
            },
          }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || "Failed to generate query");
      }

      const data = await response.json();
      const aiResponse =
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        "I couldn't generate a response.";

      setHistory((prev) => [
        ...prev,
        { role: "assistant", content: aiResponse },
      ]);
    } catch (err: any) {
      console.error("AI Error:", err);
      setHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `❌ Error: ${err.message}`,
        },
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const renderContent = (content: string) => {
    const parts = content.split(/(```[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith("```")) {
        const match = part.match(/```(\w+)?\n?([\s\S]*?)```/);
        const code = match ? match[2] : part.slice(3, -3);
        const lang = match ? match[1] : "";

        return (
          <div key={index} className="relative group my-4 w-full">
            <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 bg-black/60 hover:bg-black/80 backdrop-blur-sm border border-white/10"
                onClick={() => copyToClipboard(code)}
              >
                <Copy className="w-3.5 h-3.5" />
              </Button>
            </div>
            <div className="w-full overflow-hidden rounded-xl border border-white/10 shadow-2xl">
              {lang && (
                <div className="bg-white/5 border-b border-white/5 px-4 py-1.5 flex justify-between items-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">
                    {lang}
                  </span>
                </div>
              )}
              <pre className="font-mono text-[11px] bg-black/60 p-4 overflow-x-auto whitespace-pre scrollbar-thin scrollbar-thumb-white/20">
                <code className={cn(lang && `language-${lang}`)}>{code}</code>
              </pre>
            </div>
          </div>
        );
      }

      // Process standard text for markdown-like formatting
      const lines = part.split("\n");
      return (
        <div key={index} className="space-y-2 py-1">
          {lines.map((line, lineIdx) => {
            // Headings
            if (line.startsWith("### ")) {
              return (
                <h3
                  key={lineIdx}
                  className="text-sm font-bold text-white mt-4 mb-2 first:mt-0"
                >
                  {line.replace("### ", "")}
                </h3>
              );
            }
            if (line.startsWith("## ")) {
              return (
                <h2
                  key={lineIdx}
                  className="text-base font-black text-white mt-6 mb-3 first:mt-0 uppercase tracking-tight"
                >
                  {line.replace("## ", "")}
                </h2>
              );
            }

            // Bullet points
            if (line.trim().startsWith("* ") || line.trim().startsWith("- ")) {
              const content = line.trim().substring(2);
              return (
                <div
                  key={lineIdx}
                  className="flex gap-2 ml-1 items-start group"
                >
                  <span className="text-primary mt-1.5 w-1 h-1 rounded-full bg-primary shrink-0 group-hover:scale-125 transition-transform" />
                  <p className="flex-1 text-white/80 leading-relaxed">
                    {formatInlineText(content)}
                  </p>
                </div>
              );
            }

            // Standard line
            if (line.trim() === "")
              return <div key={lineIdx} className="h-2" />;

            return (
              <p
                key={lineIdx}
                className="text-white/80 leading-relaxed break-words"
              >
                {formatInlineText(line)}
              </p>
            );
          })}
        </div>
      );
    });
  };

  // Helper to format bold and inline code
  const formatInlineText = (text: string) => {
    // This is a simple parser for **bold** and `code`
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="text-white font-bold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={i}
            className="bg-white/10 px-1.5 py-0.5 rounded text-[11px] font-mono text-primary border border-white/5 mx-0.5"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  return (
    <div className="flex flex-col h-full bg-[#0A0A0B]/50 min-w-0 w-full overflow-hidden">
      <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between shrink-0">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-primary animate-pulse shrink-0" />
            <h2 className="text-sm font-bold tracking-tight text-white/90 uppercase truncate">
              AI Query Builder
            </h2>
          </div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium truncate">
            Powered by Schema Context
          </p>
        </div>

        {history.length > 0 && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={clearHistory}
                  className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left">
                <p className="text-[10px] font-bold uppercase tracking-widest">
                  Clear Chat
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>

      <ScrollArea className="flex-1 w-full min-h-0">
        <div className="p-4 space-y-6 w-full max-w-full overflow-hidden">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-4 px-4">
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-2">
                <MessageSquare className="w-7 h-7 text-primary" />
              </div>
              <div className="max-w-[240px]">
                <h3 className="text-sm font-bold text-white">
                  How can I help you today?
                </h3>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  Ask me to generate SQL queries, explain table relationships,
                  or suggest schema improvements.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2 w-full pt-4 max-w-[280px]">
                {[
                  "Show me all users who made an order in the last 30 days",
                  "Find the most popular product",
                  "Calculate total revenue per category",
                ].map((suggestion, i) => (
                  <button
                    key={i}
                    onClick={() => setPrompt(suggestion)}
                    className="text-[10px] text-left p-3 rounded-xl bg-white/5 border border-white/5 hover:border-primary/30 hover:bg-primary/5 transition-all text-muted-foreground hover:text-white group"
                  >
                    <span className="opacity-0 group-hover:opacity-100 mr-1 text-primary transition-opacity">
                      →
                    </span>
                    "{suggestion}"
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-6 w-full">
              {history.map((msg, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex flex-col gap-2 w-full min-w-0",
                    msg.role === "user" ? "items-end" : "items-start",
                  )}
                >
                  <div
                    className={cn(
                      "p-4 rounded-2xl text-xs leading-relaxed max-w-[90%] bubble-shadow shadow-lg overflow-hidden",
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground font-medium rounded-tr-sm self-end"
                        : "bg-white/5 border border-white/10 text-white/90 rounded-tl-sm self-start",
                    )}
                  >
                    {renderContent(msg.content)}
                  </div>
                  {msg.role === "assistant" && (
                    <div className="flex items-center gap-2 pl-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-white hover:bg-white/5 rounded-lg"
                        onClick={() => copyToClipboard(msg.content)}
                      >
                        {copied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              ))}
              {isGenerating && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                  </div>
                  <div className="pt-2">
                    <div className="flex gap-1.5">
                      <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 bg-black/40 border-t border-white/5 shrink-0">
        <div className="relative group">
          <Textarea
            placeholder="Ask AI..."
            value={prompt}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setPrompt(e.target.value)
            }
            className="min-h-[48px] max-h-[160px] w-full bg-black/60 border-white/10 focus:border-primary/40 focus:ring-1 focus:ring-primary/40 resize-none pr-12 text-xs leading-relaxed py-3.5 rounded-xl transition-all scrollbar-none shadow-inner"
            onKeyDown={(e: React.KeyboardEvent<HTMLTextAreaElement>) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          <Button
            size="icon"
            className="absolute right-2 bottom-2 h-7 w-7 rounded-lg shadow-lg shadow-primary/20"
            disabled={!prompt.trim() || isGenerating}
            onClick={handleSend}
          >
            <Send className="w-3.5 h-3.5" />
          </Button>
        </div>
        <p className="text-[9px] text-muted-foreground mt-3 flex items-center gap-1.5 px-1 truncate">
          <Terminal className="w-3 h-3" />
          AI has access to {schema?.tables.length || 0} tables and their
          relationships
        </p>
      </div>
    </div>
  );
};
