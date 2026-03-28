import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { chatFAQs, type ChatMessage } from "@/data/phase3Data";

const mockResponses: Record<string, string> = {
  "how do i apply to a program?": "To apply to a program:\n\n1. **Browse Programs** — Use the Programs page to find opportunities that match your profile.\n2. **Check Eligibility** — Review the requirements (CGPA, language scores, etc.).\n3. **Prepare Documents** — Gather your CV, transcripts, motivation letter, and recommendation letters.\n4. **Submit Application** — Pro users can apply directly through our platform!\n\nWould you like help finding programs that match your profile?",
  "what documents do i need for a student visa?": "The documents you need depend on the country, but typically include:\n\n• **Valid passport** (6+ months validity)\n• **University admission letter**\n• **Proof of financial support**\n• **Health insurance**\n• **Academic transcripts & certificates**\n• **Language proficiency proof** (IELTS/TOEFL)\n• **Passport photographs**\n\nCheck our **Visa Hub** for country-specific requirements and step-by-step guides!",
  "how does the matching algorithm work?": "Our matching algorithm analyzes your profile including:\n\n• **Academic background** — degree, CGPA, field of study\n• **Preferences** — desired countries, subjects, degree levels\n• **Eligibility** — language scores, work experience\n\nWe compare this against program requirements to find your best matches. Pro users get **priority matching** with more accurate results!",
  "what's included in the pro plan?": "The **Pro Plan** ($9.99/month) includes:\n\n✅ Direct application submission\n✅ AI chatbot guidance 24/7\n✅ Visa documentation support\n✅ Document templates library\n✅ Personal checklist tracking\n✅ Unlimited shortlist\n✅ Priority program matching\n\nVisit the **Subscription** page to upgrade!",
  "how do i track my application status?": "You can track your applications on the **My Applications** page:\n\n• **Draft** — Application started but not submitted\n• **Submitted** — Application sent to the university\n• **Under Review** — University is reviewing your application\n• **Accepted** — Congratulations! 🎉\n• **Documents Requested** — University needs additional documents\n\nYou'll receive alerts for any status changes!",
};

const ChatbotWidget = () => {
  const { user } = useAuth();
  const isPro = user?.studentTier === "pro" && user?.subscriptionStatus === "active";
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Hi ${user?.name?.split(" ")[0] || "there"}! 👋 I'm your study abroad assistant. How can I help you today?`,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!isPro) return null;

  const handleSend = (text?: string) => {
    const message = text || input;
    if (!message.trim()) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Mock AI response
    setTimeout(() => {
      const lowerMsg = message.toLowerCase().trim().replace(/[?]$/, "?");
      const response = Object.entries(mockResponses).find(([key]) => lowerMsg.includes(key.replace("?", "")));
      const botMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: response?.[1] || "That's a great question! While I'm currently in demo mode, in the full version I'd provide detailed guidance on that topic. Try asking about applying to programs, visa requirements, or the Pro plan!",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 1200);
  };

  return (
    <>
      {/* Chat Bubble */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95"
        >
          <MessageSquare className="h-6 w-6" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[500px] w-[380px] flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b bg-primary px-4 py-3">
            <div className="flex items-center gap-2 text-primary-foreground">
              <Bot className="h-5 w-5" />
              <div>
                <p className="text-sm font-semibold">Study Assistant</p>
                <p className="text-[10px] opacity-80">Powered by AI · Online</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-primary-foreground/80 hover:text-primary-foreground">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={cn("flex gap-2", msg.role === "user" ? "justify-end" : "justify-start")}>
                {msg.role === "assistant" && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                )}
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm",
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "bg-muted rounded-bl-md"
                  )}
                >
                  <p className="whitespace-pre-line">{msg.content}</p>
                </div>
                {msg.role === "user" && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/10">
                    <User className="h-4 w-4 text-accent" />
                  </div>
                )}
              </div>
            ))}
            {isTyping && (
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
                <div className="rounded-2xl bg-muted px-4 py-3 rounded-bl-md">
                  <div className="flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40" style={{ animationDelay: "0ms" }} />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40" style={{ animationDelay: "150ms" }} />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* FAQ Quick Actions */}
          {messages.length <= 1 && (
            <div className="border-t px-4 py-2">
              <p className="text-[10px] text-muted-foreground mb-1.5">Quick questions:</p>
              <div className="flex flex-wrap gap-1">
                {chatFAQs.slice(0, 3).map((faq) => (
                  <button
                    key={faq}
                    onClick={() => handleSend(faq)}
                    className="rounded-full border px-2.5 py-1 text-[11px] text-muted-foreground hover:bg-muted transition-colors"
                  >
                    {faq}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="border-t p-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question..."
                className="text-sm"
              />
              <Button type="submit" size="icon" disabled={!input.trim() || isTyping} className="shrink-0">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatbotWidget;
