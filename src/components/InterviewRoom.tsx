import { useState, useEffect, useRef } from 'react';
import styles from './InterviewRoom.module.css';
import { Send, Mic, MicOff, User, Bot, Loader2, StopCircle } from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export default function InterviewRoom({ 
  profile, 
  onComplete 
}: { 
  profile: any; 
  onComplete: (transcript: Message[]) => void 
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Speech recognition setup
  const SpeechRecognition = typeof window !== 'undefined' ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition : null;
  const recognitionRef = useRef<any>(null);
  
  useEffect(() => {
    // Initialize speech recognition
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      
      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
          setInput(prev => prev + ' ' + finalTranscript.trim());
        }
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognitionRef.current = recognition;
    }

    // Initialize interview
    initiateInterview();
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const initiateInterview = async () => {
    setIsTyping(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [],
          profile,
          isInitialization: true
        })
      });
      
      const data = await response.json();
      if (data.response) {
        addMessage('model', data.response);
        speakText(data.response);
      }
    } catch (error) {
      console.error('Failed to initiate interview:', error);
    } finally {
      setIsTyping(false);
    }
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Cancel any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text);
      // Optional: Set voice properties here to sound more natural if voices are available
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      window.speechSynthesis.cancel(); // Stop AI speaking when user starts listening
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const addMessage = (role: 'user' | 'model', content: string) => {
    setMessages(prev => [...prev, { role, content }]);
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    if (!input.trim() || isTyping) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    const userMessage = input.trim();
    setInput('');
    addMessage('user', userMessage);
    setIsTyping(true);
    
    const currentMessages = [...messages, { role: 'user', content: userMessage }];

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: currentMessages,
          profile,
          isInitialization: false
        })
      });
      
      const data = await response.json();
      if (data.response) {
        addMessage('model', data.response);
        speakText(data.response);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      addMessage('model', 'Sorry, I encountered an error processing your response. Could you repeat that?');
    } finally {
      setIsTyping(false);
    }
  };

  const handleEndInterview = () => {
    window.speechSynthesis.cancel();
    if (recognitionRef.current) recognitionRef.current.stop();
    onComplete(messages);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.interviewerInfo}>
          <div className={styles.avatar}>
            <Bot size={24} />
          </div>
          <div>
            <h2>AI Interviewer</h2>
            <p className={styles.status}>
              {isSpeaking ? 'Speaking...' : isTyping ? 'Thinking...' : 'Listening...'}
            </p>
          </div>
        </div>
        <button className={`btn ${styles.endBtn}`} onClick={handleEndInterview}>
          End Interview
        </button>
      </div>

      <div className={styles.chatArea}>
        {messages.length === 0 && !isTyping && (
          <div className={styles.emptyState}>
            <Loader2 size={32} className="animate-spin" />
            <p>Connecting to interviewer...</p>
          </div>
        )}
        
        {messages.map((msg, index) => (
          <div key={index} className={`${styles.messageWrapper} ${msg.role === 'user' ? styles.userWrapper : styles.modelWrapper}`}>
            {msg.role === 'model' && (
              <div className={styles.messageAvatar}><Bot size={18} /></div>
            )}
            <div className={`${styles.message} ${msg.role === 'user' ? styles.userMessage : styles.modelMessage}`}>
              {msg.content}
            </div>
            {msg.role === 'user' && (
              <div className={`${styles.messageAvatar} ${styles.userAvatarIcon}`}><User size={18} /></div>
            )}
          </div>
        ))}
        
        {isTyping && (
          <div className={`${styles.messageWrapper} ${styles.modelWrapper}`}>
            <div className={styles.messageAvatar}><Bot size={18} /></div>
            <div className={`${styles.message} ${styles.modelMessage} ${styles.typingIndicator}`}>
              <span></span><span></span><span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className={styles.inputArea} onSubmit={handleSend}>
        {isSpeaking && (
          <button type="button" className={styles.stopBtn} onClick={stopSpeaking} title="Stop AI speaking">
            <StopCircle size={20} />
          </button>
        )}
        
        {SpeechRecognition && (
          <button 
            type="button" 
            className={`${styles.micBtn} ${isListening ? styles.micActive : ''}`}
            onClick={toggleListening}
            title={isListening ? "Stop listening" : "Start speaking"}
          >
            {isListening ? <Mic size={20} /> : <MicOff size={20} />}
          </button>
        )}
        
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isListening ? "Listening..." : "Type your answer..."}
          className={styles.textInput}
          disabled={isTyping}
        />
        
        <button 
          type="submit" 
          className={`btn btn-primary ${styles.sendBtn}`}
          disabled={!input.trim() || isTyping}
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
