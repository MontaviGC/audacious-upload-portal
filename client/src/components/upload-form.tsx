import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, CheckCircle, Send, ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label"; 
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FileUploader } from "./file-uploader";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  businessName: z.string().min(2, "Business name is required"),
  email: z.string().email("Please enter a valid email address"),
});

interface UploadResult {
  folderUrl: string;
  businessName: string;
}

export function UploadForm() {
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [teamEmail, setTeamEmail] = useState("");
  const [isSendingToTeam, setIsSendingToTeam] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      businessName: "",
      email: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (files.length === 0) {
      toast({
        variant: "destructive",
        title: "No files selected",
        description: "Please upload at least one file to continue.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("businessName", values.businessName);
      formData.append("email", values.email);
      
      files.forEach((file) => {
        formData.append("files", file);
      });

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Upload failed");
      }

      const result = await response.json();
      
      setUploadResult({
        folderUrl: result.folderUrl,
        businessName: result.businessName
      });
      setIsSubmitting(false);
      setIsSuccess(true);
      
      toast({
        title: "Upload successful!",
        description: `Your folder has been created and shared with ${values.email}`,
      });
    } catch (error) {
      setIsSubmitting(false);
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: error instanceof Error ? error.message : "An error occurred during upload",
      });
    }
  }

  async function sendToTeamMember() {
    if (!teamEmail || !uploadResult) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(teamEmail)) {
      toast({
        variant: "destructive",
        title: "Invalid email",
        description: "Please enter a valid email address.",
      });
      return;
    }

    setIsSendingToTeam(true);

    try {
      const response = await fetch("/api/share-with-team", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          teamMemberEmail: teamEmail,
          businessName: uploadResult.businessName,
          folderUrl: uploadResult.folderUrl,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to send email");
      }

      toast({
        title: "Email sent!",
        description: `Folder link sent to ${teamEmail}`,
      });
      setTeamEmail("");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to send",
        description: error instanceof Error ? error.message : "An error occurred",
      });
    } finally {
      setIsSendingToTeam(false);
    }
  }

  const resetForm = () => {
    setIsSuccess(false);
    setUploadResult(null);
    setTeamEmail("");
    setFiles([]);
    form.reset();
  };

  if (isSuccess && uploadResult) {
    return (
      <Card className="bg-card border-border shadow-xl">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center space-y-6 py-8">
            <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold font-display text-white">Upload Complete!</h2>
              <p className="text-muted-foreground">
                Folder created for <span className="text-primary font-medium">{uploadResult.businessName}</span>.
              </p>
            </div>
            
            <a 
              href={uploadResult.folderUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-primary hover:text-primary/80 underline text-sm"
              data-testid="link-folder"
            >
              <ExternalLink className="w-4 h-4" />
              Open Folder in Google Drive
            </a>

            <div className="w-full pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground mb-3">Email this link to another team member:</p>
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="team@example.com"
                  value={teamEmail}
                  onChange={(e) => setTeamEmail(e.target.value)}
                  className="bg-input border-primary/50 focus-visible:ring-primary h-10 text-white placeholder:text-muted-foreground/50"
                  data-testid="input-team-email"
                />
                <Button
                  onClick={sendToTeamMember}
                  disabled={isSendingToTeam || !teamEmail}
                  className="bg-primary hover:bg-primary/90 cursor-pointer"
                  data-testid="button-send-team"
                >
                  {isSendingToTeam ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            <Button 
              onClick={resetForm} 
              variant="outline" 
              className="w-full border-primary/20 hover:bg-primary/10 hover:text-primary cursor-pointer"
              data-testid="button-upload-another"
            >
              Upload Another
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-none shadow-2xl">
      <CardHeader className="space-y-1 text-center pb-8">
        <CardTitle className="text-2xl font-bold text-white font-display">Create Your Upload Folder</CardTitle>
        <CardDescription className="text-muted-foreground">
          Enter your business name and email address to create a dedicated upload folder.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="businessName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white font-medium">Business Name *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="" 
                      className="bg-input border-primary/50 focus-visible:ring-primary h-12 rounded-md text-white placeholder:text-muted-foreground/50" 
                      data-testid="input-business-name"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white font-medium">Email Address *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="" 
                      className="bg-input border-primary/50 focus-visible:ring-primary h-12 rounded-md text-white placeholder:text-muted-foreground/50" 
                      data-testid="input-email"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <Label className="text-white font-medium text-sm">Upload Files *</Label>
              <FileUploader 
                onFilesChange={setFiles} 
                disabled={isSubmitting} 
              />
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-white shadow-lg rounded-md mt-2 cursor-pointer"
              disabled={isSubmitting}
              data-testid="button-submit"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                "Submit Files"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
