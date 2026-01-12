
"use client";

import { useState, useEffect, use, useMemo, useCallback } from "react";
import Link from 'next/link';
import { Header } from "@/components/header";
import { ShotList } from "@/components/shot-list";
import { getShots, saveShots, getSessions, saveSessions, getMessages, saveMessages, initialUsers } from "@/lib/data";
import type { Shot, VideoSession, Priority, Comment, Message } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { generateShotDescription } from "@/ai/flows/generate-shot-description";
import { aiFactAssistant } from "@/ai/flows/ai-fact-assistant";
import { Chat } from "@/components/chat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Search, PlusCircle, Sparkles, Loader2, CheckCircle, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { DragEndEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";


export default function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const [shots, setShots] = useState<Shot[]>([]);
  const { toast } = useToast();
  const { user, updateUser } = useAuth();
  const [session, setSession] = useState<VideoSession | undefined>(undefined);
  const { id: sessionId } = use(params);
  const [searchQuery, setSearchQuery] = useState("");
  const [hideCompleted, setHideCompleted] = useState(user?.hideCompleted || false);
  const [sortBy, setSortBy] = useState<'order' | 'priority'>('order');

  const [isAddShotDialogOpen, setIsAddShotDialogOpen] = useState(false);
  const [newShotTitle, setNewShotTitle] = useState("");
  const [newShotDescription, setNewShotDescription] = useState("");
  const [newShotPriority, setNewShotPriority] = useState<Priority>("medium");
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);


  const loadSessionData = useCallback(() => {
    const allSessions = getSessions();
    const foundSession = allSessions.find(s => s.id === sessionId);
    setSession(foundSession);
    if(sessionId){
        setShots(getShots(sessionId));
        setMessages(getMessages(sessionId));
    }
  }, [sessionId]);

  useEffect(() => {
    loadSessionData();
  }, [loadSessionData]);

  useEffect(() => {
    if(user) {
        setHideCompleted(user.hideCompleted);
    }
  }, [user]);


  const sortedAndFilteredShots = useMemo(() => {
    const activeShots = hideCompleted ? shots.filter(shot => !shot.isComplete) : shots;
    
    const filtered = activeShots.filter(shot =>
      shot.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shot.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (sortBy === 'priority') {
      const priorityOrder: Record<Priority, number> = { high: 1, medium: 2, low: 3 };
      return [...filtered].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    }
    
    return filtered;
  }, [shots, searchQuery, hideCompleted, sortBy]);

  const handleHideCompletedChange = (checked: boolean) => {
    if (user) {
      setHideCompleted(checked);
      updateUser({ ...user, hideCompleted: checked });
    }
  };

  const handleSendMessage = (text: string, mentions: string[]) => {
    if (!user) return;
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      text,
      userId: user.id,
      userName: user.name,
      timestamp: new Date().toISOString(),
      type: 'user',
      mentions,
    };
    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    saveMessages(sessionId, updatedMessages);
  };

  const handleAiRequest = async (query: string) => {
    const thinkingMessage: Message = {
      id: `msg-${Date.now()}-ai-thinking`,
      text: 'Thinking...',
      userId: 'ai',
      userName: 'AI Assistant',
      timestamp: new Date().toISOString(),
      type: 'ai',
      mentions: [],
    };
    setMessages(prev => [...prev, thinkingMessage]);

    try {
      const result = await aiFactAssistant({ query });
      const aiMessage: Message = {
        id: `msg-${Date.now()}`,
        text: result.answer,
        userId: 'ai',
        userName: 'AI Assistant',
        timestamp: new Date().toISOString(),
        type: 'ai',
        mentions: [],
      };
      setMessages(prev => [...prev.filter(m => m.id !== thinkingMessage.id), aiMessage]);
      saveMessages(sessionId, [...messages, aiMessage]); // Save after getting response
    } catch (error) {
      console.error("AI Fact Assistant Error:", error);
      const errorMessage: Message = {
        id: `msg-${Date.now()}-error`,
        text: 'Sorry, I had trouble getting that information. Please try again.',
        userId: 'ai',
        userName: 'AI Assistant',
        timestamp: new Date().toISOString(),
        type: 'ai',
        mentions: [],
      };
      setMessages(prev => [...prev.filter(m => m.id !== thinkingMessage.id), errorMessage]);
      saveMessages(sessionId, [...messages, errorMessage]); // Save after error
       toast({
        variant: "destructive",
        title: "AI Error",
        description: "Could not get a response from the AI assistant.",
      });
    }
  };

  const handleAddComment = (shotId: string, commentText: string) => {
    if (!user) return;

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      text: commentText,
      userId: user.id,
      userName: user.name,
      timestamp: new Date().toISOString(),
    };

    const updatedShots = shots.map((shot) => {
      if (shot.id === shotId) {
        return { ...shot, comments: [...shot.comments, newComment] };
      }
      return shot;
    });

    setShots(updatedShots);
    saveShots(sessionId, updatedShots);
     toast({
      title: "Comment Added",
      description: `Your comment has been added to the shot.`,
    });
  };

  const handleUpdateShot = (updatedShot: Partial<Shot> & { id: string }) => {
    const shotTitle = shots.find(s=>s.id === updatedShot.id)?.title;
    const updatedShots = shots.map((shot) =>
        shot.id === updatedShot.id ? { ...shot, ...updatedShot } : shot
      );
    setShots(updatedShots);
    saveShots(sessionId, updatedShots);

    if (shotTitle) {
      toast({
        title: "Shot Updated",
        description: `Changes to "${shotTitle}" have been saved.`,
      });
    }
  };

  const handleAddNewShot = () => {
    if (!newShotTitle.trim()) {
      toast({
        variant: "destructive",
        title: "Title is required",
        description: "Please provide a title for the new shot.",
      });
      return;
    }
    const newShot: Shot = {
      id: `shot-${Date.now()}`,
      title: newShotTitle,
      description: newShotDescription,
      priority: newShotPriority,
      isComplete: false,
      comments: [],
    };
    const updatedShots = [newShot, ...shots];
    setShots(updatedShots);
    saveShots(sessionId, updatedShots);
    setIsAddShotDialogOpen(false);
    setNewShotTitle("");
    setNewShotDescription("");
    setNewShotPriority("medium");
     toast({
      title: "Shot Added",
      description: `"${newShot.title}" has been added to the session.`,
    });
  };

  const handleGenerateShotDescription = async () => {
    if (!newShotTitle.trim()) {
       toast({
        variant: "destructive",
        title: "Title is missing",
        description: "Please enter a title first to generate a description.",
      });
      return;
    }
    if (!session) {
       toast({
        variant: "destructive",
        title: "Session not found",
        description: "Could not find the current session to provide context.",
      });
      return;
    }

    setIsGeneratingDesc(true);
    try {
      const result = await generateShotDescription({ 
        title: newShotTitle,
        sessionTitle: session.title,
        sessionDescription: session.description
      });
      setNewShotDescription(result.description);
    } catch (error) {
      console.error("AI Shot Description Generation Error:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Could not generate a description. Please try again.",
      });
    } finally {
      setIsGeneratingDesc(false);
    }
  };
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      // Important: we need to find the index in the original `shots` array, not the potentially sorted/filtered one.
      const oldIndex = shots.findIndex((item) => item.id === active.id);
      const newIndexInFiltered = sortedAndFilteredShots.findIndex((item) => item.id === over.id);
      const newOriginalIndex = shots.findIndex(s => s.id === sortedAndFilteredShots[newIndexInFiltered].id);

      if (oldIndex !== -1 && newOriginalIndex !== -1) {
          const updatedShots = arrayMove(shots, oldIndex, newOriginalIndex);
          setShots(updatedShots);
          saveShots(sessionId, updatedShots);

          toast({
            title: "Shots Reordered",
            description: "The shot list order has been updated.",
          });
      }
    }
  };

  const handleFinalizeSession = () => {
    if (!session) return;
    const allSessions = getSessions();
    const updatedSessions = allSessions.map(s => 
      s.id === sessionId ? { ...s, status: 'finalized' as const, lastModified: new Date().toISOString() } : s
    );
    saveSessions(updatedSessions);
    loadSessionData(); // Reload session data to update the state
    toast({
      title: "Session Finalized",
      description: "This session is now in read-only mode and comments are disabled.",
    });
  };

  if (!session) {
    return (
      <div className="flex flex-col h-screen bg-background">
        <Header />
        <main className="flex-1 container mx-auto p-4 lg:p-6 xl:p-8">
            <h2 className="text-2xl font-bold mb-4">Session not found</h2>
        </main>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto p-4 lg:p-6 xl:p-8">
         <div className="mb-6">
            <Button asChild variant="ghost" className="pl-1 mb-4">
                <Link href="/">
                    <ArrowLeft className="mr-2" />
                    Back to Sessions
                </Link>
            </Button>
            <div className="flex flex-wrap justify-between items-center mb-2 gap-4">
                <h2 className="text-2xl font-bold w-full md:w-auto flex-shrink-0">{session.title}</h2>
                <div className="flex items-center gap-4 w-full sm:w-auto">
                    <div className="relative flex-1 sm:flex-none">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search shots..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 w-full"
                        />
                    </div>
                     {session.status === 'draft' && (
                      <Dialog open={isAddShotDialogOpen} onOpenChange={setIsAddShotDialogOpen}>
                          <DialogTrigger asChild>
                              <Button onClick={() => setIsAddShotDialogOpen(true)}>
                                  <PlusCircle className="mr-2" />
                                  Add Shot
                              </Button>
                          </DialogTrigger>
                          <DialogContent>
                              <DialogHeader>
                                  <DialogTitle>Add New Shot</DialogTitle>
                              </DialogHeader>
                              <div className="grid gap-4 py-4">
                                  <div className="grid grid-cols-4 items-center gap-4">
                                      <Label htmlFor="shot-title" className="text-right">Title</Label>
                                      <Input id="shot-title" value={newShotTitle} onChange={(e) => setNewShotTitle(e.target.value)} className="col-span-3" placeholder="e.g. Close-up on wheels" />
                                  </div>
                                  <div className="grid grid-cols-4 items-center gap-4">
                                      <Label htmlFor="shot-desc" className="text-right">Description</Label>
                                      <div className="col-span-3 relative">
                                        <Textarea id="shot-desc" value={newShotDescription} onChange={(e) => setNewShotDescription(e.target.value)} className="col-span-3 pr-10" placeholder="Describe the shot..." />
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
                                          onClick={handleGenerateShotDescription}
                                          disabled={isGeneratingDesc}
                                          aria-label="Generate description with AI"
                                        >
                                          {isGeneratingDesc ? <Loader2 className="animate-spin" /> : <Sparkles />}
                                        </Button>
                                      </div>
                                  </div>
                                  <div className="grid grid-cols-4 items-center gap-4">
                                      <Label htmlFor="shot-priority" className="text-right">Priority</Label>
                                        <Select onValueChange={(value: Priority) => setNewShotPriority(value)} defaultValue={newShotPriority}>
                                          <SelectTrigger className="col-span-3">
                                              <SelectValue placeholder="Set priority" />
                                          </SelectTrigger>
                                          <SelectContent>
                                              <SelectItem value="high">High</SelectItem>
                                              <SelectItem value="medium">Medium</SelectItem>
                                              <SelectItem value="low">Low</SelectItem>
                                          </SelectContent>
                                      </Select>
                                  </div>
                              </div>
                              <DialogFooter>
                                  <DialogClose asChild>
                                      <Button variant="outline">Cancel</Button>
                                  </DialogClose>
                                  <Button onClick={handleAddNewShot}>Add Shot</Button>
                              </DialogFooter>
                          </DialogContent>
                      </Dialog>
                    )}
                </div>
            </div>
            <p className="text-muted-foreground mb-4">{session.description}</p>
            <div className="flex justify-between items-center gap-4">
                 <div>
                    {session.status === 'draft' && (
                        <Button variant="outline" onClick={handleFinalizeSession}>
                            <CheckCircle className="mr-2" />
                            Finalize Session
                        </Button>
                    )}
                </div>
                <div className="flex items-center gap-4">
                    <Select value={sortBy} onValueChange={(value: 'order' | 'priority') => setSortBy(value)}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="order">Sort by Order</SelectItem>
                            <SelectItem value="priority">Sort by Priority</SelectItem>
                        </SelectContent>
                    </Select>
                   <div className="flex items-center space-x-2">
                      <Switch
                        id="hide-completed"
                        checked={hideCompleted}
                        onCheckedChange={handleHideCompletedChange}
                      />
                      <Label htmlFor="hide-completed" className="text-sm">Hide Completed</Label>
                    </div>
                </div>
            </div>
        </div>
        <ShotList 
            shots={sortedAndFilteredShots} 
            onUpdateShot={handleUpdateShot} 
            onDragEnd={handleDragEnd} 
            isDragDisabled={sortBy === 'priority'}
            onAddComment={handleAddComment}
            isCommentingEnabled={session.status === 'draft'}
        />
      </main>

      <div className="fixed bottom-6 right-6">
          <Button
              size="lg"
              className="rounded-full w-16 h-16 shadow-lg"
              onClick={() => setIsChatOpen(true)}
          >
              <MessageSquare className="w-8 h-8" />
          </Button>
      </div>

      {isChatOpen && (
        <Chat
          messages={messages}
          onSendMessage={handleSendMessage}
          onAiRequest={handleAiRequest}
          allUsers={initialUsers}
          onClose={() => setIsChatOpen(false)}
        />
      )}
    </div>
  );
}
