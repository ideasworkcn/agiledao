import React from "react";
import { Draggable } from "@hello-pangea/dnd";
import { EllipsisVertical } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import EditableText from "./EditableText";
import type { Feature, UserStory } from "@/types/Model";


interface UserStoryItemProps {
  feature: Feature;
  userstory: UserStory;
  index: number;
  storyUpdate: (storyId: string, newContent: UserStory) => void;
  storyDelete: (storyId: string) => void;
}

export default function UserStoryItem({ 
  feature,
  userstory,
  index,
  storyUpdate,
  storyDelete
}: UserStoryItemProps) {
  
  const handleNameChange = (storyId: string, newText: string) => {
    storyUpdate(storyId, { 
      ...userstory, // Spread existing user story properties
      name: newText // Only update the name
    });
  };

  return (
    <Draggable key={userstory.id} draggableId={`${feature.id}-${userstory.id}`} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`
            p-2 text-sm rounded-lg border border-gray-200
            ${snapshot.isDragging 
              ? 'bg-yellow-50 shadow-lg scale-102 rotate-1' 
              : 'bg-white hover:bg-gray-50'
            }
            transition-all duration-200 ease-in-out
            cursor-grab active:cursor-grabbing
          `}
        >
          <div className="flex justify-between items-center gap-2">
            <div className="flex-1 min-w-0">
              <EditableText 
                text={userstory.name} 
                onTextChange={(newText: string) => handleNameChange(userstory.id, newText)} 
              />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center justify-center h-8 w-8 rounded-full hover:bg-gray-100">
                <EllipsisVertical className="h-4 w-4 text-gray-500" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <button 
                    onClick={() => {
                      if (window.confirm('确认删除需求?')) {
                        storyDelete(userstory.id);
                      }
                    }}
                    className="w-full text-left text-sm text-red-600 hover:text-red-700"
                  >
                    删除需求
                  </button>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      )}
    </Draggable>
  );
}