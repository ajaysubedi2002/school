import React from 'react';
import { 
  FileText, 
  Download, 
  ExternalLink 
} from 'lucide-react';

export default function CourseContent({ data }) {
  // Safety check: if data hasn't loaded yet or isn't an array, show a loading state
  if (!Array.isArray(data) || data.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500">
        No course content available.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      <main className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Main Content Area mapping through the list */}
          <div className="lg:col-span-2 space-y-6">
            {data.map((item) => {
              // Extract the filename for each individual item securely
              const fileName = item.file?.split('/').pop() || 'Attachment';

              return (
                <div key={item.id} className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm">
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 capitalize mb-2">
                    {item.title}
                  </h1>
                  
                  <p className="text-slate-600 text-base leading-relaxed mb-6">
                    {item.description}
                  </p>

                  {/* Document Details Block */}
                  <div className="border border-dashed border-slate-200 rounded-xl bg-slate-50 p-6 text-center flex flex-col items-center justify-center">
                    <div className="p-3 bg-white rounded-full shadow-sm border border-slate-100 mb-3 text-slate-400">
                      <FileText className="w-8 h-8" />
                    </div>
                    <h3 className="font-semibold text-slate-800 mb-4 text-sm break-all">
                      {fileName}
                    </h3>
                    
                    <div className="flex flex-wrap gap-3 justify-center">
                      <a
                        href={item.file}
                        download
                        className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                      >
                        <Download className="w-4 h-4" />
                        Download File
                      </a>
                      <a
                        href={item.file}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition-colors shadow-sm"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Open Raw Link
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </main>
    </div>
  );
}