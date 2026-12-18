import { Navbar } from "@/components/site/Navbar";
import ToastProvider from "@/components/ToastProvider";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}
        <ToastProvider></ToastProvider>
      </main>
    </>
  );
}
