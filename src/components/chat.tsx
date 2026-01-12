
"use client";

import { useState, useRef, useEffect } from 'react';
import type { Message, User } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Bot, Send, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatProps {
  messages: Message[];
  onSendMessage: (text: string, mentions: string[]) => void;
  onAiRequest: (text: string) => void;
  allUsers: User[];
  onClose: () => void;
}

export function Chat({ messages, onSendMessage, onAiRequest, allUsers, onClose }: ChatProps) {
  const { user: currentUser } = useAuth();
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<User[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-scroll to bottom
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);

    const mentionMatch = value.match(/@(\w*)$/);
    if (mentionMatch) {
      setSuggestions(
        allUsers.filter(u =>
          u.name.toLowerCase().includes(mentionMatch[1].toLowerCase()) && u.id !== currentUser?.id
        )
      );
    } else {
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (userName: string) => {
    setInputValue(inputValue.replace(/@\w*$/, `@${userName} `));
    setSuggestions([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    if (inputValue.startsWith('/fact ')) {
      onAiRequest(inputValue.replace('/fact ', ''));
    } else {
      const mentions = [...inputValue.matchAll(/@(\w+)/g)].map(match => {
        const foundUser = allUsers.find(u => u.name === match[1]);
        return foundUser ? foundUser.id : '';
      }).filter(id => id !== '');
      onSendMessage(inputValue, mentions);
    }
    setInputValue('');
    setSuggestions([]);
  };

  const getUserInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  return (
    <div className="fixed bottom-4 right-4 w-96 h-[600px] bg-card border shadow-lg rounded-lg flex flex-col z-50">
      <header className="p-4 border-b flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2"><Bot /> AI Fact Assistant</h3>
        <Button variant="ghost" size="icon" onClick={onClose}><X /></Button>
      </header>
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.map(message => {
            const isCurrentUser = message.userId === currentUser?.id;
            const isAI = message.type === 'ai';
            return (
              <div key={message.id} className={cn("flex items-start gap-3", isCurrentUser ? "justify-end" : "justify-start")}>
                 {!isCurrentUser && (
                    <Avatar className="w-8 h-8">
                       {isAI ? <Bot /> : <AvatarFallback>{getUserInitials(message.userName)}</AvatarFallback>}
                    </Avatar>
                  )}
                 <div className={cn(
                    "max-w-[85%] flex flex-col",
                    isCurrentUser ? "items-end" : "items-start"
                  )}>
                   {!isCurrentUser && (
                     <p className="text-xs text-muted-foreground mb-1 px-1">{message.userName}</p>
                   )}
                  <div className={cn("rounded-lg p-3 text-sm", isCurrentUser ? "bg-primary text-primary-foreground" : (isAI ? "bg-accent text-accent-foreground" : "bg-muted"))}>
                     <p className="whitespace-pre-wrap">{message.text}</p>
                  </div>
                </div>
                {isCurrentUser && (
                  <Avatar className="w-8 h-8 bg-primary text-primary-foreground">
                    <AvatarFallback>{currentUser.name ? getUserInitials(currentUser.name) : 'Me'}</AvatarFallback>
                  </Avatar>
                )}
              </div>
            )
          })}
        </div>
      </ScrollArea>
      {suggestions.length > 0 && (
        <div className="border-t p-2">
          {suggestions.map(user => (
            <div
              key={user.id}
              onClick={() => handleSuggestionClick(user.name)}
              className="p-2 rounded-md hover:bg-muted cursor-pointer text-sm"
            >
              {user.name}
            </div>
          ))}
        </div>
      )}
      <form onSubmit={handleSubmit} className="p-4 border-t">
        <div className="relative">
          <Input
            value={inputValue}
            onChange={handleInputChange}
            placeholder="Type a message or use /fact..."
            className="pr-12"
          />
          <Button type="submit" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" disabled={!inputValue.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-1">Use `@` to mention users, `/fact` to query AI.</p>
      </form>
    </div>
  );
}
