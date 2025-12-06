import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, CheckCircle, FolderUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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
import { Card, CardContent } from "@/components/ui/card";
import { FileUploader } from "./file-uploader";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  businessName: z.string().min(2, "Business name is required"),
  email: z.string().email("Please enter a valid email address"),
});

export function UploadForm() {
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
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

    // Simulate API call and folder creation
    await new Promise((resolve) => setTimeout(resolve, 2000));

    setIsSubmitting(false);
    setIsSuccess(true);
    
    toast({
      title: "Upload Successful",
      description: "Your dedicated folder has been created and files uploaded.",
    });
  }

  const resetForm = () => {
    setIsSuccess(false);
    setFiles([]);
    form.reset();
  };

  if (isSuccess) {
    return (
      <Card className="w-full max-w-lg border-primary/20 bg-card/50 backdrop-blur-sm shadow-xl">
        <CardContent className="pt-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center text-center space-y-6 py-8"
          >
            <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mb-2">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold font-display text-white">Upload Complete!</h2>
              <p className="text-muted-foreground max-w-xs mx-auto">
                We've created a dedicated folder for <span className="text-primary font-medium">{form.getValues().businessName}</span> and notified our team.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-muted/50 w-full text-sm text-left border border-border">
              <div className="flex items-start gap-3">
                <FolderUp className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-medium text-foreground">Next Steps</p>
                  <p className="text-muted-foreground">Check your email ({form.getValues().email}) for a direct link to your shared folder. You can use that link to add more files later.</p>
                </div>
              </div>
            </div>
            <Button onClick={resetForm} variant="outline" className="mt-4 w-full">
              Upload for another business
            </Button>
          </motion.div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg border-border/50 bg-card shadow-xl overflow-hidden">
      <div className="h-2 bg-gradient-to-r from-primary/50 to-primary w-full" />
      <CardContent className="pt-8 px-8 pb-8">
        <div className="mb-8 text-center space-y-2">
          <h2 className="text-2xl font-bold text-white font-display">Create Your Upload Folder</h2>
          <p className="text-muted-foreground text-sm">
            Enter your business name and email address to create a dedicated upload folder.
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="businessName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white">Business Name *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g. Acme Corp" 
                      className="bg-muted/50 border-border/50 focus-visible:ring-primary h-11" 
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
                  <FormLabel className="text-white">Email Address *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="name@company.com" 
                      className="bg-muted/50 border-border/50 focus-visible:ring-primary h-11" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <FormLabel className="text-white">Upload Files *</FormLabel>
              <FileUploader 
                onFilesChange={setFiles} 
                disabled={isSubmitting} 
              />
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all hover:scale-[1.01]"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Creating Folder...
                </>
              ) : (
                "Create Upload Folder"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
