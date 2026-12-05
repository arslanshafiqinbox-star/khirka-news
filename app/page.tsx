import BottomBar from "@/components/BottomBar";
import Home from "@/components/Home";
import TopBar from "@/components/TopBar";

export default function Page() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4]">
      <TopBar />
      <Home />
      <BottomBar />
    </main>
  );
}
