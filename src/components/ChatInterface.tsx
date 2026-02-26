import { useState, useEffect, useRef } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { conversationalAI, Message, MessageAction } from '../services/conversationalAI';
import { mockParkingService } from '../services/mockParkingService';
import type { User } from '../App';
import { Button } from './ui/button';
import { Input } from './ui/input';

type ChatInterfaceProps = {
  user: User;
};

export function ChatInterface({ user }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial greeting
    const greeting: Message = {
      id: 'initial',
      role: 'assistant',
      content: `Hi ${user.name}! 👋 I'm Aura, your workplace assistant. I can help you manage parking reservations. What would you like to do today?`,
      timestamp: new Date(),
      actions: [
        { type: 'book_spot', label: 'Book Parking' },
        { type: 'view_reservations', label: 'My Reservations' },
      ],
    };
    setMessages([greeting]);
  }, [user.name]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await conversationalAI.processMessage(inputValue, user.id);
      setMessages(prev => [...prev, response]);
    } catch (error) {
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleActionClick = async (action: MessageAction) => {
    let message = '';

    switch (action.type) {
      case 'book_spot':
        if (action.data?.spotId && action.data?.date) {
          // Book the specific spot
          try {
            const reservation = mockParkingService.createReservation(
              user.id,
              action.data.spotId,
              action.data.date,
              '09:00',
              '17:00'
            );

            const confirmMessage: Message = {
              id: `confirm-${Date.now()}`,
              role: 'assistant',
              content: `✅ Perfect! I've booked ${reservation.spot.zone} - Spot ${reservation.spot.spotNumber} for ${new Date(reservation.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}.\n\nYou'll receive a reminder the evening before. Have a great day!`,
              timestamp: new Date(),
            };
            setMessages(prev => [...prev, confirmMessage]);
          } catch (error) {
            const errorMsg: Message = {
              id: `error-${Date.now()}`,
              role: 'assistant',
              content: 'Sorry, there was an error booking that spot. Please try again.',
              timestamp: new Date(),
            };
            setMessages(prev => [...prev, errorMsg]);
          }
        } else {
          message = 'Book parking for tomorrow';
        }
        break;
      case 'view_reservations':
        message = 'Show my reservations';
        break;
      default:
        return;
    }

    if (message) {
      setInputValue(message);
      setTimeout(() => handleSendMessage(), 100);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickPrompts = [
    'Book parking for tomorrow',
    'Show my reservations',
    'Check availability',
    'Recommend a spot',
  ];

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Chat Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-3 shadow-md">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm">Chat with Aura</div>
            <p className="text-xs text-indigo-100">AI-Powered Assistant</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-indigo-500 text-white'
                  : 'bg-gray-100 text-gray-900'
              }`}
            >
              <div className="whitespace-pre-line text-sm">{message.content}</div>
              
              {message.actions && message.actions.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {message.actions.map((action, idx) => (
                    <Button
                      key={idx}
                      size="sm"
                      variant={message.role === 'user' ? 'secondary' : 'outline'}
                      onClick={() => handleActionClick(action)}
                      className="text-xs"
                    >
                      {action.label}
                    </Button>
                  ))}
                </div>
              )}

              <p className="text-xs opacity-60 mt-2">
                {message.timestamp.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-2xl px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      {messages.length <= 1 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-gray-500 mb-2">Try asking:</p>
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => setInputValue(prompt)}
                className="text-xs bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-full transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-gray-200 p-4 bg-white">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="flex-1"
            disabled={isTyping}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isTyping}
            className="bg-indigo-500 hover:bg-indigo-600"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
