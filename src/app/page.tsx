
"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useMemo } from 'react';
import { Header } from '@/components/header';
import { getSessions, saveSessions } from '@/lib/data';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Clock, Sparkles, Loader2, Edit, Search } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import type { VideoSession } from '@/types';
import { generateDescriptionFromTitle } from '@/ai/flows/generate-description-from-title';
import { useToast } from "@/hooks/use-toast";
import { useLongPress } from "@/hooks/use-long-press";

function FormattedDate({ dateString }: { dateString: string }) {
  const [formattedDate, setFormattedDate] = useState("");

  useEffect(() => {
    // This ensures the date is formatted only on the client side, avoiding mismatch.
    setFormattedDate(new Date(dateString).toLocaleDateString());
  }, [dateString]);

  if (!formattedDate) {
    // You can return a placeholder or null until the client-side formatting is done
    return null; 
  }

  return <>{formattedDate}</>;
}


export default function VideoSessionsPage() {
  const [sessions, setSessions] = useState<VideoSession[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [newSessionTitle, setNewSessionTitle] = useState("");
  const [newSessionDesc, setNewSessionDesc] = useState("");
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const { toast } = useToast();

  const [editingSession, setEditingSession] = useState<VideoSession | null>(null);
  const [editedTitle, setEditedTitle] = useState("");
  const [editedDesc, setEditedDesc] = useState("");

  useEffect(() => {
    setSessions(getSessions());
  }, []);

  const handleCreateSession = () => {
    if (!newSessionTitle.trim()) return;
    const newSession: VideoSession = {
      id: `session-${Date.now()}`,
      title: newSessionTitle,
      description: newSessionDesc,
      lastModified: new Date().toISOString(),
      thumbnailUrl: `https://placehold.co/600x400.png`,
      status: 'draft',
    };
    const updatedSessions = [newSession, ...sessions];
    setSessions(updatedSessions);
    saveSessions(updatedSessions);
    setNewSessionTitle("");
    setNewSessionDesc("");
    setIsCreatingSession(false);
  };

  const handleGenerateDescription = async () => {
    const title = editingSession ? editedTitle : newSessionTitle;
    if (!title.trim()) {
       toast({
        variant: "destructive",
        title: "Title is missing",
        description: "Please enter a title first to generate a description.",
      });
      return;
    }
    setIsGeneratingDesc(true);
    try {
      const result = await generateDescriptionFromTitle({ title });
      if (editingSession) {
        setEditedDesc(result.description);
      } else {
        setNewSessionDesc(result.description);
      }
    } catch (error) {
      console.error("AI Description Generation Error:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Could not generate a description. Please try again.",
      });
    } finally {
      setIsGeneratingDesc(false);
    }
  };

  const openEditDialog = (session: VideoSession) => {
    setEditingSession(session);
    setEditedTitle(session.title);
    setEditedDesc(session.description);
  };

  const handleUpdateSession = () => {
    if (!editingSession || !editedTitle.trim()) return;
    
    const updatedSessions = sessions.map(s =>
        s.id === editingSession.id
          ? { ...s, title: editedTitle, description: editedDesc, lastModified: new Date().toISOString() }
          : s
      );
    setSessions(updatedSessions);
    saveSessions(updatedSessions);
    setEditingSession(null);
  };

  const filteredSessions = useMemo(() => {
    return sessions.filter(session =>
      session.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      session.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [sessions, searchQuery]);
  

  const SessionCard = ({ session }: { session: VideoSession}) => {
    const longPressEvents = useLongPress(() => {
        openEditDialog(session);
    });

    return (
        <Card {...longPressEvents} className="h-full flex flex-col transition-shadow duration-300 group">
          <CardHeader className="p-0 relative">
            <Link href={`/sessions/${session.id}`} className="block aspect-video w-full group-hover:opacity-80 transition-opacity">
                <Image
                  src={session.thumbnailUrl}
                  alt={`${session.title} thumbnail`}
                  fill
                  className="object-cover rounded-t-lg"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  data-ai-hint={session.title.toLowerCase().split(' ').join(' ')}
                />
            </Link>
            <Button 
              size="icon" 
              variant="secondary" 
              className="absolute top-2 right-2 h-8 w-8 z-10"
              onClick={(e) => {
                  e.preventDefault();
                  openEditDialog(session);
              }}
              aria-label="Edit Session"
              >
               <Edit className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="flex-1 p-4">
             <Link href={`/sessions/${session.id}`} className="group-hover:text-primary transition-colors">
              <CardTitle className="text-lg font-semibold mb-1">{session.title}</CardTitle>
              <CardDescription>{session.description}</CardDescription>
             </Link>
          </CardContent>
          <CardFooter className="p-4 pt-0">
              <div className="flex items-center text-xs text-muted-foreground">
                <Clock className="w-3 h-3 mr-1.5" />
                <span>Last modified: <FormattedDate dateString={session.lastModified} /></span>
              </div>
          </CardFooter>
        </Card>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto p-4 lg:p-6 xl:p-8">
        <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold w-full md:w-auto">Video Sessions</h2>
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search sessions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-full"
                />
            </div>
            <Dialog open={isCreatingSession} onOpenChange={setIsCreatingSession}>
              <DialogTrigger asChild>
                <Button onClick={() => {
                  setNewSessionTitle("");
                  setNewSessionDesc("");
                  setIsCreatingSession(true)
                }}>
                  <PlusCircle className="mr-2" />
                  New Session
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Video Session</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="title" className="text-right">
                      Title
                    </Label>
                    <Input 
                      id="title" 
                      value={newSessionTitle}
                      onChange={(e) => setNewSessionTitle(e.target.value)}
                      className="col-span-3"
                      placeholder="Enter session title"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">
                      Description
                    </Label>
                    <div className="col-span-3 relative">
                       <Textarea
                        id="description"
                        value={newSessionDesc}
                        onChange={(e) => setNewSessionDesc(e.target.value)}
                        placeholder="Or generate one with AI"
                        className="pr-10"
                      />
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
                        onClick={handleGenerateDescription}
                        disabled={isGeneratingDesc}
                        aria-label="Generate description with AI"
                      >
                        {isGeneratingDesc ? <Loader2 className="animate-spin" /> : <Sparkles />}
                      </Button>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                     <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button onClick={handleCreateSession} disabled={!newSessionTitle.trim()}>Create Session</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredSessions.map((session) => (
             <div key={session.id}>
              <SessionCard session={session} />
            </div>
          ))}
        </div>
      </main>

      {/* Edit Session Dialog */}
      <Dialog open={!!editingSession} onOpenChange={(open) => !open && setEditingSession(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Video Session</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-title" className="text-right">
                Title
              </Label>
              <Input
                id="edit-title"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-description" className="text-right">
                Description
              </Label>
              <div className="col-span-3 relative">
                <Textarea
                  id="edit-description"
                  value={editedDesc}
                  onChange={(e) => setEditedDesc(e.target.value)}
                  className="pr-10"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
                  onClick={handleGenerateDescription}
                  disabled={isGeneratingDesc}
                  aria-label="Generate description with AI"
                >
                  {isGeneratingDesc ? <Loader2 className="animate-spin" /> : <Sparkles />}
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter>
             <DialogClose asChild>
                <Button variant="outline" onClick={() => setEditingSession(null)}>Cancel</Button>
             </DialogClose>
            <Button onClick={handleUpdateSession}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
