import { UploadForm } from "@/components/upload-form";
import logo from "@assets/TAA_Solid_Landscape_Transparent_Logo_1764994840383.png";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="w-full max-w-md space-y-8">
        {/* Header Section */}
        <div className="flex flex-col items-center">
          {/* Logo Container - Removed white background as requested */}
          <div className="mb-4 flex items-center justify-center w-full">
            <img 
              src={logo} 
              alt="The Audacious Agency" 
              className="h-14 w-auto object-contain"
            />
          </div>
        </div>

        {/* Main Form Card */}
        <UploadForm />
        
        {/* Footer */}
        <footer className="mt-8 text-center text-xs text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} The Audacious Agency. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}
