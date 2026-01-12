
export type Priority = 'low' | 'medium' | 'high';

export interface Comment {
  id: string;
  text: string;
  userId: string;
  userName: string;
  timestamp: string;
}

export interface Shot {
  id: string;
  title: string;
  description: string;
  isComplete: boolean;
  priority: Priority;
  comments: Comment[];
}

export interface VideoSession {
  id:string;
  title: string;
  description: string;
  lastModified: string;
  thumbnailUrl: string;
  status: 'draft' | 'finalized';
}

export interface User {
  id: string;
  name: string;
  slug: string;
  hideCompleted: boolean;
}

export interface Mention {
  id: string;
  userId: string;
  messageId: string;
  isRead: boolean;
}

export interface Message {
    id: string;
    text: string;
    userId: string;
    userName: string;
    timestamp: string;
    type: 'user' | 'ai';
    mentions: string[];
}
