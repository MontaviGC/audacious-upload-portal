import { UploadForm } from "@/components/upload-form";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden font-sans selection:bg-primary/20 selection:text-primary">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute -top-[20%] -right-[10%] w-[70vw] h-[70vw] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute top-[40%] -left-[10%] w-[50vw] h-[50vw] rounded-full bg-blue-900/10 blur-3xl" />
      </div>

      <header className="relative z-10 w-full py-8 px-6 flex flex-col items-center justify-center space-y-4">
        <div className="bg-white/95 rounded-lg p-4 shadow-lg backdrop-blur-sm">
          <img 
            src="/attached_assets/TAA_Solid_Landscape_Transparent_Logo_1764994840383.png" 
            alt="The Audacious Agency" 
            className="h-16 w-auto object-contain"
          />
        </div>
        <h1 className="text-xl md:text-2xl font-bold text-white tracking-wide font-display uppercase">Client Upload Portal</h1>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <UploadForm />
      </main>

      <footer className="relative z-10 py-6 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} The Audacious Agency. All rights reserved.</p>
      </footer>
    </div>
  );
}
