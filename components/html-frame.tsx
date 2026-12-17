import { previewDocument } from "@/lib/html-preview";

export function HtmlFrame({ title, html, scripts }: { title: string; html: string; scripts: boolean }) {
  return (
    <iframe key={String(scripts)} title={title} className="min-h-0 w-full flex-1 border-0 bg-white"
      referrerPolicy="no-referrer" sandbox={scripts ? "allow-scripts" : ""}
      srcDoc={previewDocument(html, scripts)} />
  );
}
