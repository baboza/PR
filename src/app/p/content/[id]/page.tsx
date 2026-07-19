import { getContentById } from "@/lib/api/contents";
import { notFound } from "next/navigation";
import { Metadata } from "next";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const content = await getContentById(params.id);
  if (!content) return { title: "Not Found" };
  
  return {
    title: content.title,
    description: content.textBody || "Smart PR Content",
  };
}

export default async function PublicContentPage({ params }: { params: { id: string } }) {
  const content = await getContentById(params.id);

  if (!content) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50 md:bg-slate-100 flex justify-center pb-20">
      <div className="w-full max-w-2xl bg-white min-h-screen shadow-xl md:my-8 md:min-h-[auto] md:rounded-2xl overflow-hidden">
        {/* Header / Image Area */}
        {content.type === "image" && content.url ? (
          <div className="w-full h-64 sm:h-96 relative bg-slate-900 flex items-center justify-center">
            <img 
              src={content.url} 
              alt={content.title}
              className="w-full h-full object-contain"
            />
          </div>
        ) : content.type === "video" && content.url ? (
          <div className="w-full bg-black aspect-video relative">
            <video 
              src={content.url} 
              controls 
              className="w-full h-full object-contain"
              playsInline
            />
          </div>
        ) : (
          <div className="w-full h-32 bg-gradient-to-r from-brand-600 to-blue-600 flex items-center justify-center">
            <span className="text-white font-medium tracking-widest uppercase">MSU Smart PR</span>
          </div>
        )}

        <div className="p-6 md:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex gap-2 mb-3">
              {content.tags?.map((tag: string) => (
                <span key={tag} className="px-2.5 py-1 bg-brand-50 text-brand-700 text-xs font-semibold rounded-full border border-brand-100">
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight">
              {content.title}
            </h1>
            <div className="flex items-center text-sm text-slate-500 gap-4">
              <span>Published: {new Date(content.createdAt).toLocaleDateString()}</span>
              {content.eventDate && (
                <span className="flex items-center gap-1 text-emerald-600 font-medium">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Event: {new Date(content.eventDate).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>

          <div className="prose prose-slate max-w-none text-slate-700 whitespace-pre-wrap">
            {content.textBody ? (
              content.textBody
            ) : (
              <p className="italic text-slate-400">No additional details provided.</p>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col items-center">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
              <span className="text-xl">🎓</span>
            </div>
            <p className="text-xs text-slate-400 text-center">
              Powered by MSU Smart PR Platform<br/>
              College of Music, Mahasarakham University
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
