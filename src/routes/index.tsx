import { createFileRoute } from "@tanstack/react-router";
import { ChatInterface } from "@/components/ChatInterface";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Chat — HAMZA.SYS v5" },
      {
        name: "description",
        content: "Chat with every leading AI model from one premium workspace.",
      },
    ],
  }),
});

function Index() {
  return (
    <div className="h-[calc(100vh-3rem)]">
      <ChatInterface />
    </div>
  );
}
