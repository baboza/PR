"use client";

import { Content } from "../schema";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Film, Image as ImageIcon, FileText, Trash2, Edit, GripVertical, CheckCircle, XCircle } from "lucide-react";
import { Reorder } from "framer-motion";

export function ContentList({ 
  contents,
  onEdit,
  onDelete,
  onReorder,
  onStatusChange,
  role
}: { 
  contents: Content[];
  onEdit?: (content: Content) => void;
  onDelete?: (id: string) => void;
  onReorder?: (newOrder: Content[]) => void;
  onStatusChange?: (id: string, status: "approved" | "rejected") => void;
  role?: string | null;
}) {
  
  const getIcon = (type: string) => {
    switch (type) {
      case "video": return <Film className="w-4 h-4" />;
      case "news": return <FileText className="w-4 h-4" />;
      default: return <ImageIcon className="w-4 h-4" />;
    }
  };

  return (
    <Reorder.Group 
      axis="y" 
      values={contents} 
      onReorder={onReorder || (() => {})} 
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 list-none p-0"
    >
      {contents.map((content) => (
        <Reorder.Item key={content.id} value={content} className="list-none">
          <Card className="bg-slate-900 border-slate-800 overflow-hidden group h-full flex flex-col">
            <div className="relative h-48 w-full bg-slate-800 overflow-hidden shrink-0">
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110" 
              style={{ backgroundImage: `url(${content.url})` }}
            />
            {content.approvalStatus === "pending" && (
              <div className="absolute inset-0 bg-yellow-500/20 backdrop-blur-[2px] flex items-center justify-center">
                <Badge className="bg-yellow-500 text-yellow-950 font-bold border-0">PENDING APPROVAL</Badge>
              </div>
            )}
            {content.approvalStatus === "rejected" && (
              <div className="absolute inset-0 bg-red-500/20 backdrop-blur-[2px] flex items-center justify-center">
                <Badge className="bg-red-500 text-white font-bold border-0">REJECTED</Badge>
              </div>
            )}
            <div className="absolute top-2 right-2">
              <Badge className="bg-black/60 backdrop-blur-md border-white/10 text-white">
                {content.duration}s
              </Badge>
            </div>
            <div className="absolute bottom-2 left-2">
              <Badge variant="outline" className="bg-slate-900/80 backdrop-blur-md border-slate-700 text-slate-200 gap-1.5 flex items-center">
                {getIcon(content.type)} {content.type.toUpperCase()}
              </Badge>
            </div>
          </div>
          <CardContent className="p-4 pb-2">
            <h3 className="font-semibold text-slate-200 line-clamp-1" title={content.title}>
              {content.title}
            </h3>
            <div className="flex flex-wrap gap-1 mt-2">
              {content.tags.map(tag => (
                <span key={tag} className="text-[10px] uppercase tracking-wider bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                  {tag}
                </span>
              ))}
            </div>
          </CardContent>
          <CardFooter className="p-4 pt-2 flex justify-between items-center border-t border-slate-800/50 mt-2">
            <div className="flex flex-col">
              <span className="text-xs text-slate-500">
                {new Date(content.createdAt).toLocaleDateString('en-GB')}
              </span>
              {content.createdBy && (
                <span className="text-[10px] text-slate-600 mt-0.5 truncate max-w-[100px]" title={content.createdBy}>
                  by {content.createdBy}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              {onEdit && (
                <button 
                  onClick={() => onEdit(content)}
                  className="text-slate-400 hover:text-emerald-400 transition-colors p-1"
                  title="Edit"
                >
                  <Edit className="w-4 h-4" />
                </button>
              )}
              {onDelete && (
                <button 
                  onClick={() => onDelete(content.id)}
                  className="text-slate-400 hover:text-red-400 transition-colors p-1"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              {(role === "System_Admin" || role === "Tenant_Admin") && content.approvalStatus === "pending" && onStatusChange && (
                <>
                  <button 
                    onClick={() => onStatusChange(content.id, "approved")}
                    className="text-slate-400 hover:text-emerald-400 transition-colors p-1"
                    title="Approve"
                  >
                    <CheckCircle className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => onStatusChange(content.id, "rejected")}
                    className="text-slate-400 hover:text-red-400 transition-colors p-1"
                    title="Reject"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </>
              )}
              {onReorder && (
                <div className="cursor-grab active:cursor-grabbing text-slate-500 hover:text-slate-300 p-1" title="Drag to reorder">
                  <GripVertical className="w-4 h-4" />
                </div>
              )}
            </div>
          </CardFooter>
        </Card>
        </Reorder.Item>
      ))}
    </Reorder.Group>
  );
}
