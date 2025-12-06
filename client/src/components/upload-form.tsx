import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, CheckCircle, FolderUp } from "lucide-react";
import { motion } from "framer-motion";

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
import { Label } from "@/components/ui/label"; // Use standard Label for non-form-field labels
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsSubmitting(false);
    setIsSuccess(true);
  }

  const resetForm = () => {
    setIsSuccess(false);
    setFiles([]);
    form.reset();
  };

  if (isSuccess) {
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
                Folder created for <span className="text-primary font-medium">{form.getValues().businessName}</span>.
              </p>
            </div>
            <Button onClick={resetForm} variant="outline" className="w-full border-primary/20 hover:bg-primary/10 hover:text-primary">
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
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="businessName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white font-medium">Business Name *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="" 
                      className="bg-input border-transparent focus-visible:ring-primary h-12 rounded-md text-white placeholder:text-muted-foreground/50" 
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
                      className="bg-input border-transparent focus-visible:ring-primary h-12 rounded-md text-white placeholder:text-muted-foreground/50" 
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
              className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-white shadow-lg rounded-md mt-2"
              disabled={isSubmitting}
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
