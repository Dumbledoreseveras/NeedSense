import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { MessageCircle, X, Image, Mic, Send, Upload, StopCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ChatMessage, Product } from "@shared/schema";

interface ChatSession {
  id: string;
  messages: ChatMessage[];
}

interface ChatResponse {
  userMessage: ChatMessage;
  botMessage: ChatMessage;
  recommendations: Product[];
}

interface ChatWidgetProps {
  embedded?: boolean;
  config?: {
    apiKey: string;
    theme: string;
    languages: string[];
    primaryColor: string;
    accentColor: string;
  };
}

export default function ChatWidget({ embedded = false, config }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(embedded);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [showImageModal, setShowImageModal] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(config?.languages?.[0] || "en");
  const [isRecording, setIsRecording] = useState(false);
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [sessionId]);

  // Auto-initialize session for embedded mode
  useEffect(() => {
    if (embedded && !sessionId) {
      createSessionMutation.mutate();
    }
  }, [embedded]);

  // Create chat session
  const createSessionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/chat/sessions", {});
      return response.json();
    },
    onSuccess: (session) => {
      setSessionId(session.id);
    },
  });

  // Get chat session
  const { data: session } = useQuery<ChatSession>({
    queryKey: ["/api/chat/sessions", sessionId],
    enabled: !!sessionId,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!sessionId) throw new Error("No session");
      const response = await apiRequest("POST", `/api/chat/sessions/${sessionId}/messages`, {
        content,
        language: currentLanguage,
      });
      return response.json();
    },
    onSuccess: (data: ChatResponse) => {
      if (data.recommendations && data.recommendations.length > 0) {
        setRecommendations(data.recommendations);
        setShowRecommendations(true);
      }
      setIsTyping(false);
      queryClient.invalidateQueries({ queryKey: ["/api/chat/sessions", sessionId] });
    },
    onError: (error) => {
      setIsTyping(false);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Image upload mutation
  const uploadImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("sessionId", sessionId || "");
      
      const response = await fetch("/api/chat/analyze-image", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) throw new Error("Upload failed");
      return response.json();
    },
    onSuccess: (data) => {
      setShowImageModal(false);
      if (data.recommendations && data.recommendations.length > 0) {
        setRecommendations(data.recommendations);
        setShowRecommendations(true);
      }
      toast({
        title: "Image analyzed",
        description: "Found similar products based on your image!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to analyze image. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Audio transcription mutation
  const transcribeAudioMutation = useMutation({
    mutationFn: async (audioBlob: Blob) => {
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.wav");
      formData.append("sessionId", sessionId || "");
      
      const response = await fetch("/api/chat/transcribe-audio", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) throw new Error("Transcription failed");
      return response.json();
    },
    onSuccess: (data) => {
      setShowVoiceModal(false);
      if (data.transcription.text) {
        setMessage(data.transcription.text);
        if (data.recommendations && data.recommendations.length > 0) {
          setRecommendations(data.recommendations);
          setShowRecommendations(true);
        }
      }
      toast({
        title: "Voice processed",
        description: `Heard: "${data.transcription.text}"`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to process voice input. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleToggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen && !sessionId) {
      createSessionMutation.mutate();
    }
  };

  const handleSendMessage = () => {
    if (!message.trim() || !sessionId) return;
    
    setIsTyping(true);
    sendMessageMutation.mutate(message);
    setMessage("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadImageMutation.mutate(file);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const audioChunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: "audio/wav" });
        transcribeAudioMutation.mutate(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch (error) {
      toast({
        title: "Error",
        description: "Unable to access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const messages = session?.messages || [];

  // Render chat messages component
  const renderMessages = () => (
    <div className="flex-1 p-4 overflow-y-auto bg-muted/20" data-testid="chat-messages">
      {/* Initial Bot Message */}
      {messages.length === 0 && (
        <div className="flex items-start mb-4" data-testid="initial-message">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center mr-3 flex-shrink-0">
            <MessageCircle className="h-4 w-4 text-primary-foreground" />
          </div>
          <div className="bg-primary text-primary-foreground rounded-lg rounded-tl-none px-4 py-2 max-w-xs">
            <p className="text-sm">Hi! I'm your shopping assistant. How can I help you find the perfect product today?</p>
          </div>
        </div>
      )}

      {/* Messages */}
      {messages.map((msg) => (
        <div key={msg.id} className={`flex mb-4 ${msg.type === "user" ? "justify-end" : "items-start"}`} data-testid={`message-${msg.id}`}>
          {msg.type === "bot" && (
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center mr-3 flex-shrink-0">
              <MessageCircle className="h-4 w-4 text-primary-foreground" />
            </div>
          )}
          <div className={`rounded-lg px-4 py-2 max-w-xs ${
            msg.type === "user" 
              ? "bg-accent text-accent-foreground rounded-tr-none" 
              : "bg-primary text-primary-foreground rounded-tl-none"
          }`}>
            <p className="text-sm" data-testid={`message-content-${msg.id}`}>{msg.content}</p>
          </div>
        </div>
      ))}

      {/* Typing Indicator */}
      {isTyping && (
        <div className="flex items-start mb-4" data-testid="typing-indicator">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center mr-3 flex-shrink-0">
            <MessageCircle className="h-4 w-4 text-primary-foreground" />
          </div>
          <div className="bg-primary text-primary-foreground rounded-lg rounded-tl-none px-4 py-2">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-primary-foreground rounded-full animate-typing"></div>
              <div className="w-2 h-2 bg-primary-foreground rounded-full animate-typing" style={{ animationDelay: "0.2s" }}></div>
              <div className="w-2 h-2 bg-primary-foreground rounded-full animate-typing" style={{ animationDelay: "0.4s" }}></div>
            </div>
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );

  // Render chat input component
  const renderChatInput = () => (
    <div className="p-4 border-t border-border bg-card">
      {/* Action Buttons */}
      <div className="flex space-x-2 mb-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowImageModal(true)}
          className="flex-1"
          data-testid="button-image-upload"
        >
          <Image className="h-4 w-4 mr-2" />
          Image
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowVoiceModal(true)}
          className="flex-1"
          data-testid="button-voice-input"
        >
          <Mic className="h-4 w-4 mr-2" />
          Voice
        </Button>
      </div>

      {/* Text Input */}
      <div className="flex space-x-2">
        <Input
          type="text"
          placeholder="Type your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          className="flex-1"
          disabled={sendMessageMutation.isPending}
          data-testid="input-message"
        />
        <Button
          onClick={handleSendMessage}
          disabled={!message.trim() || sendMessageMutation.isPending}
          data-testid="button-send-message"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );

  // For embedded mode, render full-screen chat interface
  if (embedded) {
    return (
      <div className="w-full h-full bg-card border border-border overflow-hidden flex flex-col" data-testid="embedded-chat-interface">
        <div className="flex-1 overflow-hidden">
          {renderMessages()}
        </div>
        {renderChatInput()}
        
        {/* Modals */}
        <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
          <DialogContent data-testid="image-upload-modal">
            <DialogHeader>
              <DialogTitle>Upload Product Image</DialogTitle>
            </DialogHeader>
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 text-muted-foreground mb-4 mx-auto" />
              <p className="text-muted-foreground mb-4">Drag and drop an image or click to browse</p>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                data-testid="file-input"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadImageMutation.isPending}
                data-testid="button-browse-files"
              >
                {uploadImageMutation.isPending ? "Uploading..." : "Browse Files"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={showVoiceModal} onOpenChange={setShowVoiceModal}>
          <DialogContent data-testid="voice-recording-modal">
            <DialogHeader>
              <DialogTitle>Voice Input</DialogTitle>
            </DialogHeader>
            <div className="text-center">
              <div className={`w-20 h-20 bg-destructive rounded-full flex items-center justify-center mx-auto mb-4 ${
                isRecording ? "animate-pulse" : ""
              }`}>
                <Mic className="h-8 w-8 text-destructive-foreground" />
              </div>
              <p className="text-muted-foreground mb-4" data-testid="voice-status">
                {isRecording ? `Recording in ${currentLanguage.toUpperCase()}...` : `Ready to listen in ${currentLanguage.toUpperCase()}`}
              </p>
              <div className="flex justify-center space-x-2 mb-4">
                {[
                  { code: "en", label: "EN" },
                  { code: "hi", label: "हि" },
                  { code: "ar", label: "عر" },
                ].map((lang) => (
                  <Button
                    key={lang.code}
                    variant={currentLanguage === lang.code ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentLanguage(lang.code)}
                    data-testid={`button-language-${lang.code}`}
                  >
                    {lang.label}
                  </Button>
                ))}
              </div>
              <div className="space-y-2">
                {!isRecording ? (
                  <Button
                    onClick={startRecording}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    data-testid="button-start-recording"
                  >
                    <Mic className="h-4 w-4 mr-2" />
                    Start Recording
                  </Button>
                ) : (
                  <Button
                    onClick={stopRecording}
                    variant="outline"
                    data-testid="button-stop-recording"
                  >
                    <StopCircle className="h-4 w-4 mr-2" />
                    Stop Recording
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Standard widget mode
  return (
    <>
      {/* Chat Toggle Button */}
      <div className="chat-widget fixed bottom-6 right-6 z-50">
        <Button
          onClick={handleToggleChat}
          className="bg-primary text-primary-foreground w-14 h-14 rounded-full shadow-lg hover:bg-primary/90 transition-colors"
          data-testid="chat-toggle"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>

        {/* Chat Interface */}
        {isOpen && (
          <div className="absolute bottom-16 right-0 w-80 sm:w-96 h-96 bg-card rounded-lg shadow-2xl border border-border overflow-hidden chat-slide-up flex flex-col" data-testid="chat-interface">
            {/* Chat Header */}
            <div className="bg-primary text-primary-foreground p-4 flex justify-between items-center">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center mr-3">
                  <MessageCircle className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-semibold" data-testid="chat-title">Shopping Assistant</h3>
                  <p className="text-xs opacity-90" data-testid="chat-status">Online</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="text-primary-foreground hover:bg-primary/80"
                data-testid="chat-close"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex-1 overflow-hidden">
              {renderMessages()}
            </div>
            {renderChatInput()}
          </div>
        )}
      </div>

      {/* Modals */}
      <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
        <DialogContent data-testid="image-upload-modal">
          <DialogHeader>
            <DialogTitle>Upload Product Image</DialogTitle>
          </DialogHeader>
          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
            <Upload className="h-12 w-12 text-muted-foreground mb-4 mx-auto" />
            <p className="text-muted-foreground mb-4">Drag and drop an image or click to browse</p>
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              data-testid="file-input"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadImageMutation.isPending}
              data-testid="button-browse-files"
            >
              {uploadImageMutation.isPending ? "Uploading..." : "Browse Files"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showVoiceModal} onOpenChange={setShowVoiceModal}>
        <DialogContent data-testid="voice-recording-modal">
          <DialogHeader>
            <DialogTitle>Voice Input</DialogTitle>
          </DialogHeader>
          <div className="text-center">
            <div className={`w-20 h-20 bg-destructive rounded-full flex items-center justify-center mx-auto mb-4 ${
              isRecording ? "animate-pulse" : ""
            }`}>
              <Mic className="h-8 w-8 text-destructive-foreground" />
            </div>
            <p className="text-muted-foreground mb-4" data-testid="voice-status">
              {isRecording ? `Recording in ${currentLanguage.toUpperCase()}...` : `Ready to listen in ${currentLanguage.toUpperCase()}`}
            </p>
            <div className="flex justify-center space-x-2 mb-4">
              {[
                { code: "en", label: "EN" },
                { code: "hi", label: "हि" },
                { code: "ar", label: "عر" },
              ].map((lang) => (
                <Button
                  key={lang.code}
                  variant={currentLanguage === lang.code ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentLanguage(lang.code)}
                  data-testid={`button-language-${lang.code}`}
                >
                  {lang.label}
                </Button>
              ))}
            </div>
            <div className="space-y-2">
              {!isRecording ? (
                <Button
                  onClick={startRecording}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-testid="button-start-recording"
                >
                  <Mic className="h-4 w-4 mr-2" />
                  Start Recording
                </Button>
              ) : (
                <Button
                  onClick={stopRecording}
                  variant="outline"
                  data-testid="button-stop-recording"
                >
                  <StopCircle className="h-4 w-4 mr-2" />
                  Stop Recording
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Recommendations Modal */}
      <Dialog open={showRecommendations} onOpenChange={setShowRecommendations}>
        <DialogContent className="max-w-2xl" data-testid="recommendations-modal">
          <DialogHeader>
            <DialogTitle>Product Recommendations</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendations.map((product) => (
              <div key={product.id} className="bg-muted rounded-lg p-4" data-testid={`recommendation-${product.id}`}>
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="w-full h-32 object-cover rounded-lg mb-3" 
                  data-testid={`recommendation-image-${product.id}`}
                />
                <h4 className="font-semibold text-foreground mb-2" data-testid={`recommendation-name-${product.id}`}>
                  {product.name}
                </h4>
                <p className="text-primary font-bold mb-2" data-testid={`recommendation-price-${product.id}`}>
                  ${product.price}
                </p>
                <Button
                  size="sm"
                  className="bg-accent text-accent-foreground hover:bg-accent/90 w-full"
                  data-testid={`button-view-product-${product.id}`}
                >
                  View Product
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}