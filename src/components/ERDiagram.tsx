import React, { useState, useEffect, useCallback, useRef } from "react";
import { Stage, Layer } from "react-konva";
import {
  Maximize,
  ZoomIn,
  ZoomOut,
  MousePointer2,
  Hand,
  Database,
  RefreshCw,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { TableNode } from "./TableNode";
import { RelationshipEdge } from "./RelationshipEdge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export const ERDiagram: React.FC = () => {
  const { nodes, edges, isLoading } = useStore();
  const [dimensions, setDimensions] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  const [scale, setScale] = useState(0.5);
  const [position, setPosition] = useState({ x: 100, y: 100 });
  const [isPanning, setIsPanning] = useState(false);

  // Sync position when nodes change to center the diagram
  useEffect(() => {
    if (nodes.length > 0 && containerRef.current) {
      const stageWidth = containerRef.current.offsetWidth;
      const stageHeight = containerRef.current.offsetHeight;

      // Find the bounds of all nodes
      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
      nodes.forEach((node) => {
        minX = Math.min(minX, node.x);
        minY = Math.min(minY, node.y);
        maxX = Math.max(maxX, node.x + node.width);
        maxY = Math.max(maxY, node.y + node.height);
      });

      const contentWidth = maxX - minX;
      const contentHeight = maxY - minY;

      // Center the content bounding box
      const centerX = (stageWidth - contentWidth * scale) / 2 - minX * scale;
      const centerY = (stageHeight - contentHeight * scale) / 2 - minY * scale;

      setPosition({ x: centerX, y: centerY });
    }
  }, [nodes.length]); // Only re-center when the number of tables changes

  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<any>(null);

  const handleResize = useCallback(() => {
    if (containerRef.current) {
      setDimensions({
        width: containerRef.current.offsetWidth,
        height: containerRef.current.offsetHeight,
      });
    }
  }, []);

  useEffect(() => {
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, [handleResize]);

  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const scaleBy = 1.1;
    const stage = stageRef.current;
    if (!stage) return;

    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();

    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };

    const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
    if (newScale < 0.1 || newScale > 5) return;

    setScale(newScale);
    setPosition({
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    });
  };

  const resetView = () => {
    const newScale = 0.5;
    setScale(newScale);

    if (nodes.length > 0 && containerRef.current) {
      const stageWidth = containerRef.current.offsetWidth;
      const stageHeight = containerRef.current.offsetHeight;

      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
      nodes.forEach((node) => {
        minX = Math.min(minX, node.x);
        minY = Math.min(minY, node.y);
        maxX = Math.max(maxX, node.x + node.width);
        maxY = Math.max(maxY, node.y + node.height);
      });

      const contentWidth = maxX - minX;
      const contentHeight = maxY - minY;

      const centerX =
        (stageWidth - contentWidth * newScale) / 2 - minX * newScale;
      const centerY =
        (stageHeight - contentHeight * newScale) / 2 - minY * newScale;

      setPosition({ x: centerX, y: centerY });
    } else {
      setPosition({ x: 0, y: 0 });
    }
  };

  if (isLoading && nodes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full bg-background relative">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(hsl(var(--muted)) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="relative z-10 flex flex-col items-center">
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full animate-pulse" />
            <div className="w-20 h-20 bg-background border border-primary/20 rounded-3xl flex items-center justify-center animate-bounce shadow-2xl relative z-20">
              <Database className="w-10 h-10 text-primary" />
            </div>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground mb-2">
            Syncing Architecture
          </h2>
          <div className="flex items-center gap-2 text-muted-foreground">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <p className="text-sm font-medium">Fetching remote schemas...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden bg-background select-none"
    >
      {/* --- View Controls --- */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-card/50 backdrop-blur-2xl border border-white/5 rounded-2xl p-1.5 shadow-2xl">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setScale((s) => Math.max(s / 1.2, 0.1))}
            className="h-9 w-9 rounded-xl hover:bg-white/5"
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
          <div className="min-w-[45px] flex items-center justify-center">
            <span className="text-[10px] font-mono font-bold text-muted-foreground">
              {Math.round(scale * 100)}%
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setScale((s) => Math.min(s * 1.2, 5))}
            className="h-9 w-9 rounded-xl hover:bg-white/5"
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
        </div>

        <Separator orientation="vertical" className="h-4 mx-1" />

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={resetView}
            className="h-9 w-9 rounded-xl hover:bg-white/5"
          >
            <Maximize className="w-4 h-4" />
          </Button>
          <Button
            variant={isPanning ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setIsPanning(!isPanning)}
            className="h-9 w-9 rounded-xl transition-all"
          >
            {isPanning ? (
              <Hand className="w-4 h-4" />
            ) : (
              <MousePointer2 className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>

      {/* --- Status Stats (Bottom Left) --- */}
      <div className="absolute bottom-8 left-8 z-50 flex items-center gap-3">
        <div className="bg-card/50 backdrop-blur-2xl border border-white/5 px-4 py-2.5 rounded-2xl shadow-2xl flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              Connected
            </span>
          </div>
          <Separator orientation="vertical" className="h-3" />
          <div className="flex items-center gap-3">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-white leading-none">
                {nodes.length}
              </span>
              <span className="text-[8px] font-bold text-muted-foreground uppercase">
                Tables
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-white leading-none">
                {edges.length}
              </span>
              <span className="text-[8px] font-bold text-muted-foreground uppercase">
                Relations
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* --- Diagram Canvas --- */}
      <Stage
        ref={stageRef}
        width={dimensions.width}
        height={dimensions.height}
        draggable={isPanning}
        onWheel={handleWheel}
        scaleX={scale}
        scaleY={scale}
        x={position.x}
        y={position.y}
        onDragEnd={(e) => {
          if (e.target === stageRef.current) {
            setPosition({ x: e.target.x(), y: e.target.y() });
          }
        }}
        className={`cursor-${
          isPanning ? "grabbing" : "default"
        } transition-colors duration-300`}
      >
        <Layer>
          {edges.map((edge) => (
            <RelationshipEdge
              key={edge.id}
              edge={edge}
              nodes={nodes}
              allEdges={edges}
            />
          ))}

          {nodes.map((node) => (
            <TableNode key={node.id} node={node} />
          ))}
        </Layer>
      </Stage>
    </div>
  );
};
