import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, File as FileIcon, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

interface FileUploaderProps {
  onFilesChange: (files: File[]) => void;
  disabled?: boolean;
}

export function FileUploader({ onFilesChange, disabled }: FileUploaderProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const newFiles = [...files, ...acceptedFiles];
      setFiles(newFiles);
      onFilesChange(newFiles);
      
      // Simulate upload progress for visual effect
      acceptedFiles.forEach(file => {
        setUploadProgress(prev => ({ ...prev, [file.name]: 0 }));
        let progress = 0;
        const interval = setInterval(() => {
          progress += 10;
          setUploadProgress(prev => ({ ...prev, [file.name]: progress }));
          if (progress >= 100) clearInterval(interval);
        }, 100);
      });
    },
    [files, onFilesChange]
  );

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);
    onFilesChange(newFiles);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled,
    multiple: true,
  });

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={cn(
          "relative border-2 border-dashed rounded-lg p-8 transition-all duration-200 ease-in-out cursor-pointer group",
          "hover:border-primary/50 hover:bg-primary/5",
          isDragActive ? "border-primary bg-primary/10" : "border-muted-foreground/25",
          disabled && "opacity-50 cursor-not-allowed hover:border-muted-foreground/25 hover:bg-transparent"
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center text-center space-y-2">
          <div className="p-3 rounded-full bg-muted/50 group-hover:bg-primary/10 transition-colors">
            <Upload className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              {isDragActive ? "Drop files here" : "Click to upload or drag and drop"}
            </p>
            <p className="text-xs text-muted-foreground">
              Any file type, up to 50MB each
            </p>
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div className="space-y-3">
          {files.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border group animate-in slide-in-from-top-2 fade-in duration-300"
            >
              <div className="p-2 rounded bg-primary/10">
                <FileIcon className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium truncate pr-2">{file.name}</p>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                    disabled={disabled}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <Progress value={uploadProgress[file.name] || 0} className="h-1 flex-1" />
                  {uploadProgress[file.name] === 100 && (
                    <CheckCircle2 className="w-3 h-3 text-green-500" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
