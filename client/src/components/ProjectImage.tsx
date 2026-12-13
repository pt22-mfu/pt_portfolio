import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Expand } from "lucide-react";
import { useState } from "react";

export default function ProjectImage({
  src,
  alt,
  title,
  width,
  height,
  previewClassName,
}: {
  src: string;
  alt: string;
  title: string;
  width?: number;
  height?: number;
  previewClassName?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="group block w-full overflow-hidden rounded-xl border border-slate-200 bg-white text-left hover:border-teal-600/50 hover:shadow-md transition-all"
          aria-label={`Enlarge ${title}`}
        >
          <img
            src={src}
            alt={alt}
            loading="lazy"
            width={width}
            height={height}
            className={previewClassName ?? "w-full h-auto"}
          />
          <span className="flex items-center justify-between gap-3 bg-slate-50 border-t border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 group-hover:text-teal-700 transition-colors">
            View full screenshot
            <Expand size={14} className="text-teal-600" />
          </span>
        </button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="bg-white border-slate-200 text-slate-900 sm:max-w-6xl max-h-[90vh] overflow-y-auto p-5 sm:p-6"
      >
        <DialogTitle className="pr-8 text-lg font-semibold text-slate-900">
          {title}
        </DialogTitle>
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          className="w-full h-auto rounded-lg border border-slate-200"
        />
      </DialogContent>
    </Dialog>
  );
}
