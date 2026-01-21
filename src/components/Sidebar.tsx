import React, { useState } from "react";
import {
  Search,
  Table2,
  Layers,
  Book,
  Info,
  ChevronRight,
  Share2,
  Workflow,
  Sparkles,
} from "lucide-react";
import { AIAssistant } from "./AIAssistant";
import { useStore } from "@/store/useStore";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TableDetailsModal } from "./TableDetailsModal";
import type { SchemaTable } from "@/api/schema";

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

type SidebarTab = "explorer" | "share" | "docs" | "ai";

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const { nodes, schema } = useStore();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<SidebarTab>("explorer");
  const [selectedTable, setSelectedTable] = useState<SchemaTable | null>(null);

  const handleTableClick = (tableName: string) => {
    const table = schema?.tables.find((t) => t.name === tableName);
    if (table) {
      setSelectedTable(table);
    }
  };

  const filteredNodes = nodes.filter((node) =>
    node.data.title.toLowerCase().includes(search.toLowerCase()),
  );

  const TabButton = ({ tab, icon: Icon }: { tab: SidebarTab; icon: any }) => (
    <button
      onClick={() => {
        setActiveTab(tab);
        if (!isOpen) onToggle();
      }}
      className={cn(
        "w-12 h-12 flex items-center justify-center transition-all relative group",
        activeTab === tab
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground/40 hover:text-white/60 hover:bg-white/5",
      )}
    >
      <Icon
        className={cn(
          "w-5 h-5",
          activeTab === tab && "drop-shadow-[0_0_8px_rgba(var(--primary),0.5)]",
        )}
      />
      {activeTab === tab && (
        <div className="absolute right-0 top-2 bottom-2 w-0.5 bg-primary rounded-l-full" />
      )}
      {!isOpen && (
        <div className="absolute right-14 bg-popover text-popover-foreground px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-[200] whitespace-nowrap border border-border">
          {tab}
        </div>
      )}
    </button>
  );

  return (
    <div
      className={cn(
        "h-screen border-l border-border bg-[#0A0A0B]/80 backdrop-blur-3xl flex transition-all duration-300 absolute top-0 right-0 z-[100]",
        isOpen ? "w-[380px]" : "w-12",
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggle}
        className={cn(
          "absolute -left-4 top-6 h-8 w-8 rounded-full border border-border bg-background shadow-md z-[110] hover:bg-accent transition-transform duration-300",
          !isOpen && "rotate-180",
        )}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>

      {/* Content Area - Left part of sidebar */}
      {isOpen && (
        <div className="flex-1 flex flex-col min-w-0">
          {activeTab === "explorer" && (
            <>
              <div className="p-4 border-b border-white/5 bg-white/5">
                <div className="flex items-center gap-2 mb-4">
                  <Layers className="w-4 h-4 text-primary" />
                  <h2 className="text-sm font-bold tracking-tight text-white/90 uppercase">
                    Explorer
                  </h2>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Search tables..."
                    className="pl-9 h-9 text-xs bg-black/20 border-white/5 focus:border-primary/30 transition-all rounded-lg"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <ScrollArea className="flex-1">
                <div className="p-3 space-y-1">
                  {filteredNodes.map((node) => (
                    <div
                      key={node.id}
                      onClick={() => handleTableClick(node.data.title)}
                      className="group flex flex-col gap-1.5 p-3 rounded-xl transition-all hover:bg-white/5 cursor-pointer border border-transparent hover:border-white/5 active:scale-[0.98]"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Table2 className="w-4 h-4 text-primary/60 group-hover:text-primary transition-colors" />
                          <span className="text-xs font-bold text-white/80 group-hover:text-white transition-colors truncate">
                            {node.data.title}
                          </span>
                        </div>
                        <Badge
                          variant="outline"
                          className="text-[9px] py-0 h-4 border-white/10 text-muted-foreground"
                        >
                          {node.data.fields.length}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {filteredNodes.length === 0 && (
                    <div className="flex flex-col items-center justify-center p-12 text-center opacity-40">
                      <Search className="w-8 h-8 mb-2" />
                      <p className="text-xs font-bold uppercase tracking-widest">
                        No Matches
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </>
          )}

          {activeTab === "ai" && <AIAssistant />}

          {activeTab === "share" && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
              <div className="w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center">
                <Share2 className="w-8 h-8 text-primary shadow-[0_0_15px_rgba(var(--primary),0.5)]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Share Diagram</h3>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  Collaborate with your team by sharing this diagram via a
                  secure link.
                </p>
              </div>
              <div className="w-full space-y-2">
                <Button className="w-full h-10 gap-2 font-bold uppercase text-[10px] tracking-widest">
                  Copy Link
                </Button>
                <Button
                  variant="outline"
                  className="w-full h-10 bg-white/5 border-white/5 font-bold uppercase text-[10px] tracking-widest"
                >
                  Export PDF
                </Button>
              </div>
            </div>
          )}

          {activeTab === "docs" && (
            <ScrollArea className="flex-1 p-6">
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Book className="w-4 h-4 text-emerald-500" />
                    <h3 className="text-sm font-bold text-white">
                      Documentation
                    </h3>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Welcome to the Schema Architect. This tool allows you to
                    design complex database structures visually.
                  </p>
                </div>

                <div className="grid gap-3">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <h4 className="text-[10px] font-black uppercase text-white/40 tracking-widest mb-2">
                      Shortcuts
                    </h4>
                    <ul className="text-[10px] space-y-2">
                      <li className="flex justify-between">
                        <span className="text-muted-foreground">Pan</span>{" "}
                        <kbd className="bg-white/10 px-1 rounded">
                          Space + Drag
                        </kbd>
                      </li>
                      <li className="flex justify-between">
                        <span className="text-muted-foreground">Zoom</span>{" "}
                        <kbd className="bg-white/10 px-1 rounded">Scroll</kbd>
                      </li>
                      <li className="flex justify-between">
                        <span className="text-muted-foreground">Reset</span>{" "}
                        <kbd className="bg-white/10 px-1 rounded">R</kbd>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </ScrollArea>
          )}
        </div>
      )}

      {/* Icon Rail - Far Right */}
      <div className="w-12 h-full border-l border-white/5 flex flex-col items-center py-4 bg-black/20">
        <div className="mb-6">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <Workflow className="w-4 h-4 text-emerald-500" />
          </div>
        </div>

        <TabButton tab="explorer" icon={Layers} />
        <TabButton tab="ai" icon={Sparkles} />
        <TabButton tab="share" icon={Share2} />
        <TabButton tab="docs" icon={Book} />

        <div className="mt-auto">
          <TabButton tab="docs" icon={Info} />
        </div>
      </div>

      <TableDetailsModal
        table={selectedTable}
        isOpen={!!selectedTable}
        onClose={() => setSelectedTable(null)}
      />
    </div>
  );
};
