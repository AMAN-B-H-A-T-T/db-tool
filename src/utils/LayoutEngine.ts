import dagre from "dagre";
import type { Schema, SchemaField } from "../api/schema";

export interface DiagramNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  data: {
    title: string;
    fields: SchemaField[];
  };
}

export interface DiagramEdge {
  id: string;
  points: number[];
  from: string;
  to: string;
}

const TABLE_WIDTH = 320;
const HEADER_HEIGHT = 54;
const ROW_HEIGHT = 40;
const PADDING_BOTTOM = 16;

export const calculateLayout = (
  schema: Schema
): { nodes: DiagramNode[]; edges: DiagramEdge[] } => {
  const g = new dagre.graphlib.Graph();
  // Increased spacing for a cleaner layout
  g.setGraph({
    rankdir: "LR",
    nodesep: 100,
    ranksep: 180,
    marginx: 60,
    marginy: 60,
  });
  g.setDefaultEdgeLabel(() => ({}));

  if (!schema || !schema.tables) {
    return { nodes: [], edges: [] };
  }

  // Add nodes
  schema.tables.forEach((table) => {
    const height =
      HEADER_HEIGHT + table.fields.length * ROW_HEIGHT + PADDING_BOTTOM;
    g.setNode(table.name, { width: TABLE_WIDTH, height: height });
  });

  // Add edges
  schema.tables.forEach((table) => {
    if (table.relations) {
      table.relations.forEach((targetTable) => {
        if (schema.tables.find((t) => t.name === targetTable)) {
          g.setEdge(table.name, targetTable);
        }
      });
    }
  });

  dagre.layout(g);

  const nodes: DiagramNode[] = schema.tables.map((table) => {
    const node = g.node(table.name);
    return {
      id: table.name,
      x: node.x - node.width / 2,
      y: node.y - node.height / 2,
      width: node.width,
      height: node.height,
      data: {
        title: table.name,
        fields: table.fields, // Pass full field objects
      },
    };
  });

  const edges: DiagramEdge[] = g.edges().map((e) => {
    const edge = g.edge(e);
    return {
      id: `${e.v}-${e.w}`,
      points: edge.points.flatMap((p) => [p.x, p.y]),
      from: e.v,
      to: e.w,
    };
  });

  return { nodes, edges };
};
