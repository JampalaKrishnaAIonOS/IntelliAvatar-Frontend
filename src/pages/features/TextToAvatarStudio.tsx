import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import HomeNavbar from "@/components/layout/HomeNavbar";
import FileUpload from "@/components/ui/file-upload";
import { ArrowLeft, Send, Type, User, UserRound } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const languages = [
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "hi", label: "Hindi" },
  { value: "zh", label: "Chinese" },
];

const TextToAvatarStudio = () => {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("en");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) {
      navigate("/login");
    }
  }, [navigate]);

  const handleSubmit = () => {
    if (!text.trim()) {
      toast.error("Please enter some text");
      return;
    }
    if (!videoFile) {
      toast.error("Please upload a video or image file");
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const jobs = JSON.parse(localStorage.getItem("jobs") || "[]");
      const user = JSON.parse(sessionStorage.getItem("user") || "{}");
      
      const newJob = {
        id: `JOB-${Date.now()}`,
        userId: user.username,
        featureType: "Text-to-Avatar Studio",
        status: "Queued",
        queuePosition: jobs.length + 1,
        submissionTime: new Date().toISOString(),
        text: text.substring(0, 50) + "...",
        language,
        gender,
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
    <div className="max-w-5xl mx-auto w-full">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-700 flex items-center justify-center shadow-medium">
            <Type className="w-8 h-8 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">
              Text-to-Avatar Studio
            </h1>
            <p className="text-muted-foreground">Text to Speech</p>
          </div>
        </div>
        <p className="text-muted-foreground">
          Convert your text into speech and generate avatar videos with realistic voice synthesis.
        </p>
      </div>

      {/* Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column */}
        <div className="space-y-6 bg-card rounded-2xl border border-border p-8">
          <div className="space-y-2">
            <Label htmlFor="text" className="text-foreground font-medium">Text Prompt</Label>
            <Textarea
              id="text"
              placeholder="Enter the text you want to convert to speech..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-h-[200px] bg-secondary/50 border-border focus:border-primary resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-foreground font-medium">Language</Label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="h-12 bg-secondary/50 border-border">
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                {languages.map((lang) => (
                  <SelectItem key={lang.value} value={lang.value}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6 bg-card rounded-2xl border border-border p-8">
          <div className="space-y-4">
            <Label className="text-foreground font-medium">Select Gender</Label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setGender("male")}
                className={cn(
                  "flex flex-col items-center gap-3 p-6 rounded-xl border-2 transition-all duration-300",
                  gender === "male"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                )}
              >
                <div className={cn(
                  "w-16 h-16 rounded-full flex items-center justify-center transition-colors",
                  gender === "male" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                )}>
                  <User className="w-8 h-8" />
                </div>
                <span className={cn(
                  "font-medium",
                  gender === "male" ? "text-primary" : "text-muted-foreground"
                )}>Male</span>
              </button>

              <button
                type="button"
                onClick={() => setGender("female")}
                className={cn(
                  "flex flex-col items-center gap-3 p-6 rounded-xl border-2 transition-all duration-300",
                  gender === "female"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                )}
              >
                <div className={cn(
                  "w-16 h-16 rounded-full flex items-center justify-center transition-colors",
                  gender === "female" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                )}>
                  <UserRound className="w-8 h-8" />
                </div>
                <span className={cn(
                  "font-medium",
                  gender === "female" ? "text-primary" : "text-muted-foreground"
                )}>Female</span>
              </button>
            </div>
          </div>

          <FileUpload
            accept={{ "video/*": [".mp4", ".mov"], "image/*": [".jpg", ".jpeg", ".png"] }}
            label="Avatar Video or Image"
            description="MP4, MOV, JPG, PNG"
            icon="video"
            onFileSelect={setVideoFile}
            selectedFile={videoFile}
          />
        </div>
      </div>

      {/* Submit Button */}
      <div className="mt-8">
        <Button
          size="lg"
          className="w-full"
          onClick={handleSubmit}
          disabled={isSubmitting || !text.trim() || !videoFile}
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

export default TextToAvatarStudio;
