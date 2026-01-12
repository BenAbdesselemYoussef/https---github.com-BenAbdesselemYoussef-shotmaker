
import { type Shot, type VideoSession, type User, type Message } from '@/types';

// --- INITIAL DATA (DEFAULTS) ---

export const initialUsers: User[] = [
  {
    id: 'user-1',
    name: 'Jhon Doe',
    slug: 'johnny',
    hideCompleted: false,
  },
  {
    id: 'user-2',
    name: 'Jane Doe',
    slug: 'jany',
    hideCompleted: false,
  },
  {
    id: 'user-3',
    name: 'Mr. Smith',
    slug: 'smith',
    hideCompleted: false,
  },
];


export const initialVideoSessions: VideoSession[] = [
  {
    id: 'session-1',
    title: 'Clio Classic',
    description: 'A commercial showcasing the reliability and classic design of the Clio.',
    lastModified: '2024-05-20T14:30:00Z',
    thumbnailUrl: 'https://placehold.co/600x400.png',
    status: 'draft',
  },
  {
    id: 'session-2',
    title: 'Polo Sedan',
    description: 'Exploring the spacious interior and family-friendly features of the Polo Sedan.',
    lastModified: '2024-05-18T09:15:00Z',
    thumbnailUrl: 'https://placehold.co/600x400.png',
    status: 'draft',
  },
  {
    id: 'session-3',
    title: 'Golf 8',
    description: 'A dynamic video highlighting the sporty performance and modern tech of the new Golf 8.',
    lastModified: '2024-05-21T11:00:00Z',
    thumbnailUrl: 'https://placehold.co/600x400.png',
    status: 'draft',
  },
];


export const initialShots: Shot[] = [
  {
    id: 'shot-1',
    title: 'Exterior Shots: Front View',
    description: 'A slow panning shot of the car\'s front, highlighting the grille, headlights, and overall design. Golden hour lighting.',
    isComplete: false,
    priority: 'high',
    comments: [
      { id: 'comment-1', text: 'We need to make sure the lighting is perfect for this shot.', userId: 'user-2', userName: 'Yassine Ben Abddesselem', timestamp: '2024-05-20T15:00:00Z' },
      { id: 'comment-2', text: 'Agreed. Also, let\'s try a version with the headlights on.', userId: 'user-3', userName: 'Aymen Hmida', timestamp: '2024-05-20T15:05:00Z' },
    ],
  },
  {
    id: 'shot-2',
    title: 'Interior Tour: Dashboard & Tech',
    description: "Close-up on the infotainment screen, digital cockpit, and steering wheel controls. Show the user interface in action.",
    isComplete: false,
    priority: 'high',
    comments: [],
  },
  {
    id: 'shot-3',
    title: 'Driving Sequence: City Streets',
    description: "Dynamic shots of the car navigating city traffic. Include shots from inside the car showing the driver's perspective and from the exterior.",
    isComplete: false,
    priority: 'medium',
    comments: [],
  },
  {
    id: 'shot-4',
    title: 'Closing Shot: Side Profile',
    description: 'The car is parked with a scenic backdrop (e.g., mountains, coastline). Final voiceover summarizing the key features.',
    isComplete: false,
    priority: 'low',
    comments: [],
  },
];

export const initialMessages: Message[] = [
  {
    id: 'msg-1',
    text: 'Welcome to the session chat! You can ask the AI for facts using `/fact` or mention a user with `@`.',
    userId: 'ai',
    userName: 'AI Assistant',
    timestamp: new Date().toISOString(),
    type: 'ai',
    mentions: [],
  }
];

// --- LOCALSTORAGE DATA HELPERS ---

// Helper function to get data from localStorage
function getData<T>(key: string, initialData: T): T {
  if (typeof window === 'undefined') {
    return initialData;
  }
  try {
    const item = window.localStorage.getItem(key);
    // If the data doesn't exist for a session, initialize it.
    if (item === null) {
      setData(key, initialData);
      return initialData;
    }
    return item ? JSON.parse(item) : initialData;
  } catch (error) {
    console.error(`Error reading from localStorage for key "${key}":`, error);
    return initialData;
  }
}

// Helper function to set data to localStorage
function setData<T>(key: string, value: T): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing to localStorage for key "${key}":`, error);
  }
}


// --- VIDEO SESSIONS ---
const SESSIONS_KEY = 'shotmaker-sessions';
export const getSessions = () => getData<VideoSession[]>(SESSIONS_KEY, initialVideoSessions);
export const saveSessions = (sessions: VideoSession[]) => setData(SESSIONS_KEY, sessions);

// --- SHOTS (Session Specific) ---
const getShotsKey = (sessionId: string) => `shotmaker-shots-${sessionId}`;
export const getShots = (sessionId: string) => {
  const shots = getData<Shot[]>(getShotsKey(sessionId), initialShots);
  // Ensure all shots have a comments array
  return shots.map(shot => ({ ...shot, comments: shot.comments || [] }));
};
export const saveShots = (sessionId: string, shots: Shot[]) => setData(getShotsKey(sessionId), shots);

// --- MESSAGES (Session Specific) ---
const getMessagesKey = (sessionId: string) => `shotmaker-messages-${sessionId}`;
export const getMessages = (sessionId: string) => getData<Message[]>(getMessagesKey(sessionId), initialMessages);
export const saveMessages = (sessionId: string, messages: Message[]) => setData(getMessagesKey(sessionId), messages);

// --- USER PREFERENCES ---
export const saveUser = (user: User) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('shotmaker-user', JSON.stringify(user));
  }
}
