
"use client";

import { useState, useEffect } from "react";
import type { Shot, Priority, Comment } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Check, GripVertical, Flag, MessageSquare, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { Input } from "./ui/input";

interface ShotCardProps {
  shot: Shot;
  onUpdateShot: (updatedShot: Partial<Shot> & { id: string }) => void;
  onAddComment: (shotId: string, commentText: string) => void;
  isCommentingEnabled: boolean;
  isDragDisabled: boolean;
}

const priorityConfig = {
  high: { icon: Flag, color: "text-red-500", label: "High" },
  medium: { icon: Flag, color: "text-yellow-500", label: "Medium" },
  low: { icon: Flag, color: "text-green-500", label: "Low" },
};

function CommentList({ comments }: { comments: Comment[] }) {
  const { user: currentUser } = useAuth();
  
  const getUserInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  if (comments.length === 0) {
    return <p className="text-sm text-muted-foreground py-4">No comments yet.</p>;
  }

  return (
    <div className="space-y-4 pt-4">
      {comments.map((comment) => {
        const isCurrentUser = comment.userId === currentUser?.id;
        return (
          <div key={comment.id} className={cn("flex items-start gap-3", isCurrentUser ? "justify-end" : "justify-start")}>
             {!isCurrentUser && (
                <Avatar className="w-8 h-8">
                  <AvatarFallback>{comment.userName ? getUserInitials(comment.userName) : '?'}</AvatarFallback>
                </Avatar>
              )}
             <div className={cn(
                "max-w-[85%] flex flex-col",
                isCurrentUser ? "items-end" : "items-start"
              )}>
              {!isCurrentUser && (
                <p className="text-xs text-muted-foreground mb-1 px-1">{comment.userName}</p>
              )}
              <div className={cn("rounded-lg p-3 text-sm", isCurrentUser ? "bg-primary text-primary-foreground" : "bg-muted")}>
                 <p className="whitespace-pre-wrap">{comment.text}</p>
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
  )
}

function AddCommentForm({ shotId, onAddComment }: { shotId: string; onAddComment: (shotId: string, commentText: string) => void; }) {
  const [commentText, setCommentText] = useState("");
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(shotId, commentText);
    setCommentText("");
  }

  return (
     <form onSubmit={handleSubmit} className="flex w-full items-center gap-2 pt-4">
      <Input
        value={commentText}
        onChange={(e) => setCommentText(e.target.value)}
        placeholder="Add a comment..."
        className="h-9"
      />
      <Button type="submit" size="icon" className="h-9 w-9" disabled={!commentText.trim()}>
        <Send className="h-4 w-4" />
        <span className="sr-only">Send</span>
      </Button>
    </form>
  )
}


export function ShotCard({ shot, onUpdateShot, onAddComment, isCommentingEnabled, isDragDisabled }: ShotCardProps) {
  const [description, setDescription] = useState(shot.description);
  const [isEditing, setIsEditing] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: shot.id, disabled: isDragDisabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 'auto',
    opacity: isDragging ? 0.8 : 1,
  };


  useEffect(() => {
    if (shot.description !== description) {
      setDescription(shot.description);
    }
  }, [shot.description, description]);


  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDescription(e.target.value);
    if (!isEditing) setIsEditing(true);
  };
  
  const handleSaveDescription = () => {
    if (description !== shot.description) {
      onUpdateShot({ id: shot.id, description });
    }
    setIsEditing(false);
  };

  const handlePriorityChange = (priority: Priority) => {
    onUpdateShot({ id: shot.id, priority });
  };

  const handleCompleteChange = (checked: boolean) => {
    onUpdateShot({ id: shot.id, isComplete: checked });
  };
  
  return (
    <Card ref={setNodeRef} style={style} className={cn("transition-all duration-300 ease-in-out", shot.isComplete ? "bg-muted/50 border-dashed" : "bg-card shadow-sm")}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4">
        <div className="flex items-center gap-3">
          <button {...attributes} {...listeners} className={cn("p-1", isDragDisabled ? "cursor-not-allowed" : "cursor-grab active:cursor-grabbing")} disabled={isDragDisabled}>
            <GripVertical className={cn("h-5 w-5 text-muted-foreground/50", isDragDisabled && "text-muted-foreground/20")} aria-hidden="true" />
          </button>
          <Checkbox 
            id={`complete-${shot.id}`} 
            checked={shot.isComplete}
            onCheckedChange={handleCompleteChange}
            aria-label={`Mark ${shot.title} as complete`}
            className="transition-all"
          />
          <CardTitle className={cn("text-lg font-semibold", shot.isComplete && "line-through text-muted-foreground")}>
            {shot.title}
          </CardTitle>
        </div>
        <Select onValueChange={(value: Priority) => handlePriorityChange(value)} defaultValue={shot.priority}>
          <SelectTrigger className="w-[120px] h-9" aria-label="Set priority">
            <SelectValue placeholder="Set priority" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(priorityConfig).map(([key, value]) => {
              const priority = key as Priority;
              const { icon: Icon, color, label } = value;
              return (
                <SelectItem key={priority} value={priority}>
                  <div className="flex items-center gap-2">
                    <Icon className={cn("h-4 w-4", color)} />
                    <span>{label}</span>
                  </div>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="p-4 pt-0 pl-11">
        <div className="relative">
          <Label htmlFor={`description-${shot.id}`} className="sr-only">Shot Description</Label>
          <Textarea
            id={`description-${shot.id}`}
            value={description}
            onChange={handleDescriptionChange}
            onBlur={handleSaveDescription}
            placeholder="Describe the shot..."
            className="w-full resize-none pr-12 text-muted-foreground"
            rows={4}
          />
          {isEditing && (
             <Button size="icon" className="absolute right-2 bottom-2 h-7 w-7" onClick={handleSaveDescription}>
                <Check className="h-4 w-4" />
                <span className="sr-only">Save description</span>
             </Button>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 pl-11">
        <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="comments" className="border-b-0">
                <AccordionTrigger>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MessageSquare className="w-4 h-4" />
                    <span>{shot.comments.length} Comment{shot.comments.length !== 1 && 's'}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <CommentList comments={shot.comments} />
                  {isCommentingEnabled && <AddCommentForm shotId={shot.id} onAddComment={onAddComment} />}
                </AccordionContent>
            </AccordionItem>
        </Accordion>
      </CardFooter>
    </Card>
  );
}
