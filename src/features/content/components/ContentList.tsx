"use client";

import { Content } from "../schema";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Film, Image as ImageIcon, FileText, Trash2, Edit } from "lucide-react";

export function ContentList({ 
  contents,
  onEdit,
  onDelete
}: { 
  contents: Content[];
  onEdit?: (content: Content) => void;
  onDelete?: (id: string) => void;
}) {
  
  const getIcon = (type: string) => {
    switch (type) {
      case "video": return <Film className="w-4 h-4" />;
      case "news": return <FileText className="w-4 h-4" />;
      default: return <ImageIcon className="w-4 h-4" />;
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {contents.map((content) => (
        <Card key={content.id} className="bg-slate-900 border-slate-800 overflow-hidden group">
          <div className="relative h-48 w-full bg-slate-800 overflow-hidden">
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110" 
              style={{ backgroundImage: `url(${content.url})` }}
            />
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
            <span className="text-xs text-slate-500">
              {new Date(content.createdAt).toLocaleDateString('en-GB')}
            </span>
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
            </div>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
