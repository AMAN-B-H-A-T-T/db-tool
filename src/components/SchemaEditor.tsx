import React, { useState, useEffect } from "react";
import {
  Code2,
  Play,
  Save,
  Plus,
  ChevronLeft,
  RefreshCw,
  Database,
  Info,
  Settings,
  MessageSquare,
  ArrowRightLeft,
  TreePine,
  FileJson,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import JSONEditorReact from "./JSONEditorReact";
import { Mode, type Content } from "vanilla-jsoneditor";
import SchemaTreeView from "./SchemaTreeView";

interface SchemaEditorProps {
  isOpen: boolean;
  onToggle: () => void;
}

type EditorTab = "code" | "sync" | "import" | "info" | "settings";

export const SchemaEditor: React.FC<SchemaEditorProps> = ({
  isOpen,
  onToggle,
}) => {
  const { schema, setSchema, fetchAndLayout } = useStore();
  const [code, setCode] = useState("");
  const [activeTab, setActiveTab] = useState<EditorTab>("code");
  const [viewMode, setViewMode] = useState<"json" | "tree">("tree");

  useEffect(() => {
    if (schema) {
      setCode(JSON.stringify(schema, null, 2));
    }
  }, [schema]);

  const handleApply = () => {
    try {
      const newSchema = JSON.parse(code);
      setSchema(newSchema);
    } catch (e) {
      console.error("Invalid JSON", e);
    }
  };

  const editorContent: Content = {
    text: code,
  };

  const handleEditorChange = (
    content: Content,
    _previousContent: Content,
    _patchStatus: {
      contentErrors: any;
      patchResult: any;
    }
  ) => {
    const textContent =
      "text" in content ? content.text : JSON.stringify(content.json, null, 2);
    if (textContent !== undefined) {
      setCode(textContent);
    }
  };

  const handleAddTable = () => {
    try {
      const currentSchema =
        viewMode === "tree" && schema
          ? { ...schema }
          : JSON.parse(code || '{"tables": []}');

      const newTable = {
        name: `new_table_${currentSchema.tables.length + 1}`,
        fields: [
          {
            name: "id",
            type: "uuid",
            isPrimaryKey: true,
            isForeignKey: false,
            isNullable: false,
            isUnique: true,
          },
        ],
        relations: [],
        checkConstraints: [],
      };
      currentSchema.tables.push(newTable);

      // Update both code and schema
      const newCode = JSON.stringify(currentSchema, null, 2);
      setCode(newCode);
      setSchema(currentSchema);
    } catch (e) {
      const newSchema = {
        tables: [
          {
            name: "new_table",
            fields: [
              {
                name: "id",
                type: "uuid",
                isPrimaryKey: true,
                isForeignKey: false,
                isNullable: false,
                isUnique: true,
              },
            ],
            relations: [],
            checkConstraints: [],
          },
        ],
      };
      setCode(JSON.stringify(newSchema, null, 2));
      setSchema(newSchema);
    }
  };

  const TabButton = ({ tab, icon: Icon }: { tab: EditorTab; icon: any }) => (
    <button
      onClick={() => {
        setActiveTab(tab);
        if (!isOpen) onToggle();
      }}
      className={cn(
        "w-12 h-12 flex items-center justify-center transition-all relative group",
        activeTab === tab
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground/40 hover:text-white/60 hover:bg-white/5"
      )}
    >
      <Icon
        className={cn(
          "w-5 h-5",
          activeTab === tab && "drop-shadow-[0_0_8px_rgba(var(--primary),0.5)]"
        )}
      />
      {activeTab === tab && (
        <div className="absolute left-0 top-2 bottom-2 w-0.5 bg-primary rounded-r-full" />
      )}
      {!isOpen && (
        <div className="absolute left-14 bg-popover text-popover-foreground px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-[200] whitespace-nowrap border border-border">
          {tab}
        </div>
      )}
    </button>
  );

  return (
    <div
      className={cn(
        "h-screen border-r border-border bg-[#0A0A0B]/80 backdrop-blur-3xl flex transition-all duration-300 absolute top-0 left-0 z-[100]",
        isOpen ? "w-[400px]" : "w-12"
      )}
    >
      {/* Icon Rail - Left */}
      <div className="w-12 h-full border-r border-white/5 flex flex-col items-center py-4 bg-black/20">
        <div className="mb-6">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Database className="w-4 h-4 text-primary" />
          </div>
        </div>

        <TabButton tab="code" icon={Code2} />
        <TabButton tab="sync" icon={ArrowRightLeft} />
        <TabButton tab="import" icon={MessageSquare} />
        <TabButton tab="info" icon={Info} />

        <div className="mt-auto">
          <TabButton tab="settings" icon={Settings} />
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={onToggle}
        className={cn(
          "absolute -right-4 top-6 h-8 w-8 rounded-full border border-border bg-background shadow-md z-[110] hover:bg-accent transition-transform duration-300",
          !isOpen && "rotate-180"
        )}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {/* Content Area */}
      {isOpen && (
        <div className="flex-1 flex flex-col min-w-0">
          {activeTab === "code" && (
            <>
              <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5">
                <div>
                  <h2 className="text-sm font-bold tracking-tight text-white/90">
                    Schema Architect
                  </h2>
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mt-0.5">
                    {viewMode === "json" ? "JSON View" : "Tree View"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {/* View Mode Toggle */}
                  <div className="flex items-center gap-0.5 bg-white/5 rounded-lg p-0.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(
                        "h-7 w-7 rounded-md transition-all",
                        viewMode === "json"
                          ? "bg-primary/20 text-primary"
                          : "text-muted-foreground hover:text-white"
                      )}
                      onClick={() => setViewMode("json")}
                    >
                      <FileJson className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(
                        "h-7 w-7 rounded-md transition-all",
                        viewMode === "tree"
                          ? "bg-primary/20 text-primary"
                          : "text-muted-foreground hover:text-white"
                      )}
                      onClick={() => setViewMode("tree")}
                    >
                      <TreePine className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex-1 relative font-mono text-[11px] group bg-black/40 min-h-0 overflow-hidden">
                {viewMode === "json" ? (
                  <JSONEditorReact
                    content={editorContent}
                    onChange={handleEditorChange}
                    mode={Mode.text}
                    mainMenuBar={false}
                    statusBar={true}
                    navigationBar={false}
                    indentation={2}
                    tabSize={2}
                  />
                ) : (
                  <div className="h-full overflow-y-auto overflow-x-hidden scrollbar-thin">
                    <SchemaTreeView
                      schema={schema || { tables: [] }}
                      onSchemaChange={(newSchema) => {
                        setSchema(newSchema);
                        setCode(JSON.stringify(newSchema, null, 2));
                      }}
                    />
                  </div>
                )}
              </div>

              {viewMode === "json" && (
                <div className="p-4 border-t border-white/5 bg-white/5">
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleAddTable}
                      className="justify-start gap-2 h-9 text-[11px] border-white/5 bg-white/5 hover:bg-white/10 rounded-lg"
                    >
                      <Plus className="w-3.5 h-3.5" /> New Table
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="justify-start gap-2 h-9 text-[11px] border-white/5 bg-white/5 hover:bg-white/10 rounded-lg"
                    >
                      <Save className="w-3.5 h-3.5" /> Snapshot
                    </Button>
                  </div>
                  <Button
                    size="sm"
                    className="h-8 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 rounded-lg px-3 transition-all w-full mt-3"
                    onClick={handleApply}
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span className="text-[10px] font-bold uppercase">
                      Deploy
                    </span>
                  </Button>
                </div>
              )}
            </>
          )}

          {activeTab === "sync" && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="p-4 bg-primary/10 rounded-3xl">
                <RefreshCw className="w-8 h-8 text-primary animate-spin-slow" />
              </div>
              <div>
                <h3 className="text-sm font-bold">Sync Database</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Connect your live database to keep the diagram in sync.
                </p>
              </div>
              <Button onClick={() => fetchAndLayout()} className="w-full">
                Sync Now
              </Button>
            </div>
          )}

          {activeTab === "import" && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="p-4 bg-emerald-500/10 rounded-3xl">
                <Database className="w-8 h-8 text-emerald-500" />
              </div>
              <div>
                <h3 className="text-sm font-bold">Import Schema</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Upload a .sql or .json file to generate your diagram.
                </p>
              </div>
              <Button variant="outline" className="w-full">
                Upload File
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
