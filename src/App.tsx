import { useState, useEffect } from "react";
import { ERDiagram } from "./components/ERDiagram";
import { Sidebar } from "./components/Sidebar";
import { SchemaEditor } from "./components/SchemaEditor";
import { useStore } from "./store/useStore";

function App() {
  const { fetchAndLayout } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(true);

  useEffect(() => {
    fetchAndLayout();
  }, [fetchAndLayout]);

  return (
    <div className="flex h-screen w-screen bg-background overflow-hidden dark text-foreground relative">
      {/* Schema Editor - Left (Floating) */}
      <SchemaEditor
        isOpen={editorOpen}
        onToggle={() => setEditorOpen(!editorOpen)}
      />

      {/* Main Content Area */}
      <div className="flex-1 relative h-full">
        {/* Main Canvas - Spans full width now */}
        <main className="absolute inset-0 overflow-hidden">
          <ERDiagram />
        </main>

        {/* Sidebar (Explorer) - Right (Floating) */}
        <Sidebar
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
        />
      </div>
    </div>
  );
}

export default App;
