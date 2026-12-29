import { FileText, Download, ExternalLink } from 'lucide-react';

function ContentItem({ item }) {
  // Use file_url (RustFS public URL) — fall back to item.file for backwards compat
  const fileUrl = item.file_url || item.file || null;
  const fileName = fileUrl?.split('/').pop() || 'Attachment';

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm">
      <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 capitalize mb-2">
        {item.title}
      </h2>

      {item.description && (
        <p className="text-slate-600 text-base leading-relaxed mb-6">
          {item.description}
        </p>
      )}

      {fileUrl ? (
        <div className="border border-dashed border-slate-200 rounded-xl bg-slate-50 p-6">
          <div className="flex flex-col items-center text-center mb-4">
            <div className="p-3 bg-white rounded-full shadow-sm border border-slate-100 mb-3 text-slate-400">
              <FileText className="w-8 h-8" />
            </div>
            <p className="font-semibold text-slate-800 text-sm break-all">{fileName}</p>
          </div>

          <div className="flex flex-wrap gap-3 justify-center">
            <a
              href={fileUrl}
              download
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800
                text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              Download
            </a>

            <a
              href={fileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200
                hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition-colors shadow-sm"
            >
              <ExternalLink className="w-4 h-4" />
              Open in new tab
            </a>
          </div>
        </div>
      ) : (
        <p className="text-slate-400 text-sm italic">No file attached.</p>
      )}
    </div>
  );
}

export default function CourseContent({ data }) {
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

          {/* Main content list */}
          <div className="lg:col-span-2 space-y-6">
            {data.map((item) => (
              <ContentItem key={item.id} item={item} />
            ))}
          </div>

          {/* Sidebar — summary of materials */}
          <aside className="hidden lg:block sticky top-8">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-3 text-sm uppercase tracking-wide">
                Materials ({data.length})
              </h3>
              <ul className="space-y-2">
                {data.map((item) => (
                  <li key={item.id} className="flex items-center gap-2 text-sm text-slate-600">
                    <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

        </div>
      </main>
    </div>
  );
}
