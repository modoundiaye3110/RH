import { useState, useRef } from "react";
import { Upload, File, Image, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  onFileSelected: (file: File | null) => void; // ✅ Accepte null pour l'effacement
  accept?: string;
  label?: string;
}

const FileUpload = ({ onFileSelected, accept, label = "Joindre un fichier" }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) return <Image className="h-5 w-5 text-info" />;
    if (type.includes("pdf")) return <FileText className="h-5 w-5 text-destructive" />;
    return <File className="h-5 w-5 text-muted-foreground" />;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      // Si aucun fichier (ex: annulation)
      onFileSelected(null);
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    onFileSelected(file);
  };

  const clear = () => {
    setSelectedFile(null);
    if (inputRef.current) {
      inputRef.current.value = ""; // réinitialise l'input
    }
    onFileSelected(null); // 🔥 Notifie le parent que le fichier a été retiré
  };

  return (
    <div>
      <input ref={inputRef} type="file" accept={accept} onChange={handleChange} className="hidden" />
      {!selectedFile ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border hover:border-primary/50 bg-secondary/30 px-4 py-6 transition-colors cursor-pointer"
        >
          <Upload className="h-6 w-6 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">{label}</span>
          <span className="text-xs text-muted-foreground/60">PDF, images, Word, Excel…</span>
        </button>
      ) : (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-secondary/30 px-4 py-3">
          {getFileIcon(selectedFile.type)}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{selectedFile.name}</p>
            <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024).toFixed(1)} Ko</p>
          </div>
          <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={clear}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default FileUpload;