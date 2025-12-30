import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import HomeNavbar from "@/components/layout/HomeNavbar";
import FileUpload from "@/components/ui/file-upload";
import { ArrowLeft, Send, Video } from "lucide-react";
import { toast } from "sonner";

const AvatarSyncStudio = () => {
  const navigate = useNavigate();
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) {
      navigate("/login");
    }
  }, [navigate]);

  const handleSubmit = () => {
    if (!audioFile || !videoFile) {
      toast.error("Please upload both audio and video/image files");
      return;
    }

    setIsSubmitting(true);

    // Simulate job submission
    setTimeout(() => {
      const jobs = JSON.parse(localStorage.getItem("jobs") || "[]");
      const user = JSON.parse(sessionStorage.getItem("user") || "{}");
      
      const newJob = {
        id: `JOB-${Date.now()}`,
        userId: user.username,
        featureType: "Avatar Sync Studio",
        status: "Queued",
        queuePosition: jobs.length + 1,
        submissionTime: new Date().toISOString(),
        audioFile: audioFile.name,
        videoFile: videoFile.name,
      };

      jobs.push(newJob);
      localStorage.setItem("jobs", JSON.stringify(jobs));

      toast.success("Job submitted successfully!");
      setIsSubmitting(false);
      navigate("/dashboard");
    }, 1500);
  };

  return (
    <div className="max-w-3xl mx-auto w-full">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-medium">
            <Video className="w-8 h-8 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">
              Avatar Sync Studio
            </h1>
            <p className="text-muted-foreground">Audio + Video</p>
          </div>
        </div>
        <p className="text-muted-foreground">
          Upload your audio and video/image files to generate a lip-synced avatar video.
        </p>
      </div>

      {/* Upload Form */}
      <div className="space-y-8 bg-card rounded-2xl border border-border p-8">
        <FileUpload
          accept={{ "audio/*": [".mp3", ".wav", ".m4a"] }}
          label="Audio File"
          description="MP3, WAV, M4A (Max 50MB)"
          icon="audio"
          onFileSelect={setAudioFile}
          selectedFile={audioFile}
        />

        <FileUpload
          accept={{ "video/*": [".mp4", ".mov"], "image/*": [".jpg", ".jpeg", ".png"] }}
          label="Video or Image File"
          description="MP4, MOV, JPG, PNG (Max 100MB)"
          icon="video"
          onFileSelect={setVideoFile}
          selectedFile={videoFile}
        />

        <Button
          size="lg"
          className="w-full"
          onClick={handleSubmit}
          disabled={isSubmitting || !audioFile || !videoFile}
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full" />
          ) : (
            <>
              <Send className="w-5 h-5 mr-2" />
              Submit Job
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default AvatarSyncStudio;
