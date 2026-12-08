import { GradientBlobs } from "@/components/glass/GradientBlobs";
import { ScrollProgress } from "@/components/motion/MotionPrimitives";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <ScrollProgress />
      <GradientBlobs />
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 sm:px-6">{children}</main>
      <Footer />
    </div>
  );
}
