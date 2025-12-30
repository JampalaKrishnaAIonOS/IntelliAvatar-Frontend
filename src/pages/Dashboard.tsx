import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import HomeNavbar from "@/components/layout/HomeNavbar";
import { ArrowLeft, Download, Eye, RefreshCw, Play } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Job {
  id: string;
  userId: string;
  featureType: string;
  status: string;
  queuePosition: number;
  submissionTime: string;
  executionStartTime?: string;
  executionEndTime?: string;
  errorMessage?: string;
  [key: string]: any;
}

const statusColors: Record<string, string> = {
  Queued: "bg-amber-100 text-amber-700 border-amber-200",
  Processing: "bg-blue-100 text-blue-700 border-blue-200",
  Completed: "bg-green-100 text-green-700 border-green-200",
  Failed: "bg-red-100 text-red-700 border-red-200",
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) {
      navigate("/login");
      return;
    }
    loadJobs();
  }, [navigate]);

  const loadJobs = () => {
    const allJobs = JSON.parse(localStorage.getItem("jobs") || "[]");
    const user = JSON.parse(sessionStorage.getItem("user") || "{}");
    
    // Filter jobs for current user and simulate status updates
    const userJobs = allJobs
      .filter((job: Job) => job.userId === user.username)
      .map((job: Job) => {
        // Simulate random status progression
        const timeDiff = Date.now() - new Date(job.submissionTime).getTime();
        if (timeDiff > 30000 && job.status === "Queued") {
          return {
            ...job,
            status: "Processing",
            executionStartTime: new Date(Date.now() - 10000).toISOString(),
          };
        }
        if (timeDiff > 60000 && job.status === "Processing") {
          return {
            ...job,
            status: Math.random() > 0.1 ? "Completed" : "Failed",
            executionEndTime: new Date().toISOString(),
            errorMessage: Math.random() > 0.9 ? "GPU memory exceeded" : undefined,
          };
        }
        return job;
      });

    setJobs(userJobs.reverse());
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      loadJobs();
      setIsRefreshing(false);
      toast.success("Dashboard refreshed");
    }, 1000);
  };

  const handleDownload = (job: Job) => {
    toast.success(`Downloading video for ${job.id}`);
  };

  const handleView = (job: Job) => {
    setSelectedJob(job);
    setIsVideoModalOpen(true);
  };

  const calculateDuration = (start?: string, end?: string) => {
    if (!start || !end) return "-";
    const duration = new Date(end).getTime() - new Date(start).getTime();
    const seconds = Math.floor(duration / 1000);
    const minutes = Math.floor(seconds / 60);
    return minutes > 0 ? `${minutes}m ${seconds % 60}s` : `${seconds}s`;
  };

  const calculateE2ETime = (submission: string, end?: string) => {
    if (!end) return "-";
    const duration = new Date(end).getTime() - new Date(submission).getTime();
    const seconds = Math.floor(duration / 1000);
    const minutes = Math.floor(seconds / 60);
    return minutes > 0 ? `${minutes}m ${seconds % 60}s` : `${seconds}s`;
  };

  return (
    <div className="min-h-screen bg-background">
      <HomeNavbar />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <Button
              variant="ghost"
              onClick={() => navigate("/home")}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>

            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-display text-3xl font-bold text-foreground mb-2">
                  Job Dashboard
                </h1>
                <p className="text-muted-foreground">
                  Monitor and manage your video generation jobs
                </p>
              </div>
              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                <RefreshCw className={cn("w-4 h-4 mr-2", isRefreshing && "animate-spin")} />
                Refresh
              </Button>
            </div>
          </motion.div>

          {/* Jobs Table */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-card rounded-2xl border border-border overflow-hidden"
          >
            {jobs.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-muted-foreground text-lg mb-4">No jobs found</p>
                <Button onClick={() => navigate("/home")}>
                  Create Your First Job
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-secondary/50 border-b border-border">
                    <tr>
                      <th className="text-left py-4 px-6 font-semibold text-foreground">Job ID</th>
                      <th className="text-left py-4 px-6 font-semibold text-foreground">Feature Type</th>
                      <th className="text-left py-4 px-6 font-semibold text-foreground">Status</th>
                      <th className="text-left py-4 px-6 font-semibold text-foreground">Actions</th>
                      <th className="text-left py-4 px-6 font-semibold text-foreground">Queue #</th>
                      <th className="text-left py-4 px-6 font-semibold text-foreground">Submitted</th>
                      <th className="text-left py-4 px-6 font-semibold text-foreground">Started</th>
                      <th className="text-left py-4 px-6 font-semibold text-foreground">Ended</th>
                      <th className="text-left py-4 px-6 font-semibold text-foreground">Duration</th>
                      <th className="text-left py-4 px-6 font-semibold text-foreground">E2E Time</th>
                      <th className="text-left py-4 px-6 font-semibold text-foreground">Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map((job, index) => (
                      <motion.tr
                        key={job.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className="border-b border-border hover:bg-secondary/30 transition-colors"
                      >
                        <td className="py-4 px-6 font-mono text-sm text-foreground">{job.id}</td>
                        <td className="py-4 px-6 text-foreground">{job.featureType}</td>
                        <td className="py-4 px-6">
                          <Badge className={cn("border", statusColors[job.status])}>
                            {job.status}
                          </Badge>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            {job.status === "Completed" && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDownload(job)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Download className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleView(job)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                            {(job.status === "Queued" || job.status === "Processing") && (
                              <span className="text-sm text-muted-foreground">-</span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center text-foreground">
                          {job.status === "Queued" ? job.queuePosition : "-"}
                        </td>
                        <td className="py-4 px-6 text-sm text-muted-foreground">
                          {new Date(job.submissionTime).toLocaleString()}
                        </td>
                        <td className="py-4 px-6 text-sm text-muted-foreground">
                          {job.executionStartTime 
                            ? new Date(job.executionStartTime).toLocaleString()
                            : "-"}
                        </td>
                        <td className="py-4 px-6 text-sm text-muted-foreground">
                          {job.executionEndTime
                            ? new Date(job.executionEndTime).toLocaleString()
                            : "-"}
                        </td>
                        <td className="py-4 px-6 text-sm text-foreground">
                          {calculateDuration(job.executionStartTime, job.executionEndTime)}
                        </td>
                        <td className="py-4 px-6 text-sm text-foreground">
                          {calculateE2ETime(job.submissionTime, job.executionEndTime)}
                        </td>
                        <td className="py-4 px-6 text-sm text-destructive">
                          {job.errorMessage || "-"}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        </div>
      </main>

      {/* Video Preview Modal */}
      <Dialog open={isVideoModalOpen} onOpenChange={setIsVideoModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Video Preview - {selectedJob?.id}</DialogTitle>
          </DialogHeader>
          <div className="aspect-video bg-secondary rounded-lg flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Play className="w-10 h-10 text-primary" />
              </div>
              <p className="text-muted-foreground">Video preview would appear here</p>
              <p className="text-sm text-muted-foreground mt-2">
                Feature Type: {selectedJob?.featureType}
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
