import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, File, Music, Video, Image } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  accept: Record<string, string[]>;
  label: string;
  description: string;
  icon: "audio" | "video" | "image" | "file";
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
}

const iconMap = {
  audio: Music,
  video: Video,
  image: Image,
  file: File,
};

const FileUpload = ({ accept, label, description, icon, onFileSelect, selectedFile }: FileUploadProps) => {
  const Icon = iconMap[icon];

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxFiles: 1,
  });

  const removeFile = () => {
    onFileSelect(null);
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-foreground mb-2">{label}</label>
      
      {!selectedFile ? (
        <div
          {...getRootProps()}
          className={cn(
            "relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 hover:scale-[1.01]",
            isDragActive 
              ? "border-primary bg-primary/5" 
              : "border-border hover:border-primary/50 hover:bg-secondary/50"
          )}
        >
          <input {...getInputProps()} />
          
          <div className="flex flex-col items-center gap-4">
            <div className={cn(
              "w-14 h-14 rounded-xl flex items-center justify-center transition-colors duration-300",
              isDragActive ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
            )}>
              <Icon className="w-7 h-7" />
            </div>
            
            <div>
              <p className="font-medium text-foreground mb-1">
                {isDragActive ? "Drop the file here" : "Drag & drop or click to upload"}
              </p>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-primary">
              <Upload className="w-4 h-4" />
              Browse Files
            </div>
          </div>
        </div>
      ) : (
        <div className="relative border rounded-xl p-4 bg-secondary/30 animate-fade-in">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Icon className="w-6 h-6 text-primary" />
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground truncate">{selectedFile.name}</p>
              <p className="text-sm text-muted-foreground">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
            
            <button
              onClick={removeFile}
              className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
