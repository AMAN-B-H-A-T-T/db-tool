import { create } from "zustand";
import { type Schema, fetchSchema } from "../api/schema";
import {
  calculateLayout,
  type DiagramNode,
  type DiagramEdge,
} from "../utils/LayoutEngine";

interface AppState {
  schema: Schema | null;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  isLoading: boolean;
  error: string | null;
  fetchAndLayout: () => Promise<void>;
  setSchema: (schema: Schema) => void;
  updateNodePosition: (nodeId: string, x: number, y: number) => void;
}

// Helper to recalculate edge points based on node positions with proper orthogonal routing
const calculateEdgePoints = (
  fromNode: DiagramNode,
  toNode: DiagramNode,
): number[] => {
  // Calculate center points
  const fromCenterX = fromNode.x + fromNode.width / 2;
  const fromCenterY = fromNode.y + fromNode.height / 2;
  const toCenterX = toNode.x + toNode.width / 2;
  const toCenterY = toNode.y + toNode.height / 2;

  // Determine connection points based on relative positions
  let fromX: number, fromY: number, toX: number, toY: number;

  // Determine if horizontal or vertical connection makes more sense
  const horizontalDistance = Math.abs(toCenterX - fromCenterX);
  const verticalDistance = Math.abs(toCenterY - fromCenterY);

  // Check relative positions
  const isTargetRight = toCenterX > fromCenterX;
  const isTargetBelow = toCenterY > fromCenterY;

  // Use horizontal routing (left-right layout like dagre LR)
  if (horizontalDistance > verticalDistance * 0.5) {
    // Connect from sides
    if (isTargetRight) {
      fromX = fromNode.x + fromNode.width; // Right side of source
      toX = toNode.x; // Left side of target
    } else {
      fromX = fromNode.x; // Left side of source
      toX = toNode.x + toNode.width; // Right side of target
    }
    fromY = fromCenterY;
    toY = toCenterY;

    // Calculate midpoint for the orthogonal bend
    const midX = fromX + (toX - fromX) / 2;

    // Create orthogonal path with two 90-degree bends
    return [
      fromX,
      fromY, // Start point
      midX,
      fromY, // First bend (horizontal to vertical)
      midX,
      toY, // Second bend (vertical to horizontal)
      toX,
      toY, // End point
    ];
  } else {
    // Use vertical routing when nodes are more vertically aligned
    if (isTargetBelow) {
      fromY = fromNode.y + fromNode.height; // Bottom of source
      toY = toNode.y; // Top of target
    } else {
      fromY = fromNode.y; // Top of source
      toY = toNode.y + toNode.height; // Bottom of target
    }
    fromX = fromCenterX;
    toX = toCenterX;

    // Calculate midpoint for the orthogonal bend
    const midY = fromY + (toY - fromY) / 2;

    // Create orthogonal path with two 90-degree bends
    return [
      fromX,
      fromY, // Start point
      fromX,
      midY, // First bend (vertical to horizontal)
      toX,
      midY, // Second bend (horizontal to vertical)
      toX,
      toY, // End point
    ];
  }
};

export const useStore = create<AppState>((set, get) => ({
  schema: null,
  nodes: [],
  edges: [],
  isLoading: false,
  error: null,
  fetchAndLayout: async () => {
    set({ isLoading: true, error: null });
    try {
      const schema = await fetchSchema();
      console.log(schema);
      const { nodes, edges } = calculateLayout(schema);
      set({ schema, nodes, edges, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || "Failed to load schema", isLoading: false });
    }
  },
  setSchema: (schema: Schema) => {
    const { nodes, edges } = calculateLayout(schema);
    set({ schema, nodes, edges });
  },
  updateNodePosition: (nodeId: string, x: number, y: number) => {
    const { nodes, edges } = get();

    // Update the node position
    const updatedNodes = nodes.map((node) =>
      node.id === nodeId ? { ...node, x, y } : node,
    );

    // Recalculate edges
    const nodeMap = new Map(updatedNodes.map((n) => [n.id, n]));
    const updatedEdges = edges.map((edge) => {
      const fromNode = nodeMap.get(edge.from);
      const toNode = nodeMap.get(edge.to);
      if (fromNode && toNode) {
        return {
          ...edge,
          points: calculateEdgePoints(fromNode, toNode),
        };
      }
      return edge;
    });

    set({ nodes: updatedNodes, edges: updatedEdges });
  },
}));
