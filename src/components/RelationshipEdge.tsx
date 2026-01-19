import React, { useState, useMemo } from "react";
import { Line, Group, Circle } from "react-konva";
import type { DiagramEdge, DiagramNode } from "../utils/LayoutEngine";

interface RelationshipEdgeProps {
  edge: DiagramEdge;
  nodes: DiagramNode[];
  allEdges: DiagramEdge[];
}

export const RelationshipEdge: React.FC<RelationshipEdgeProps> = ({
  edge,
  nodes,
  allEdges,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // Find source and target nodes
  const sourceNode = useMemo(
    () => nodes.find((n) => n.id === edge.from),
    [nodes, edge.from],
  );
  const targetNode = useMemo(
    () => nodes.find((n) => n.id === edge.to),
    [nodes, edge.to],
  );

  // Calculate distributed connection points and orthogonal path
  const orthogonalPoints = useMemo(() => {
    if (!sourceNode || !targetNode) {
      // Fallback to original edge points
      return edge.points;
    }

    // Get all edges FROM source node (outgoing)
    const outgoingEdges = allEdges.filter((e) => e.from === edge.from);
    const outgoingIndex = outgoingEdges.findIndex((e) => e.id === edge.id);
    const totalOutgoing = outgoingEdges.length;

    // Get all edges TO target node (incoming)
    const incomingEdges = allEdges.filter((e) => e.to === edge.to);
    const incomingIndex = incomingEdges.findIndex((e) => e.id === edge.id);
    const totalIncoming = incomingEdges.length;

    // Calculate vertical spacing for distributed points
    // Reserve some padding at top (header) and bottom
    const headerHeight = 54; // Same as in LayoutEngine
    const paddingBottom = 30;
    const usableHeight = sourceNode.height - headerHeight - paddingBottom;
    const targetUsableHeight = targetNode.height - headerHeight - paddingBottom;

    // Calculate Y positions distributed along the usable height
    const sourceSpacing = usableHeight / (totalOutgoing + 1);
    const targetSpacing = targetUsableHeight / (totalIncoming + 1);

    // Start point: right side of source node
    const startX = sourceNode.x + sourceNode.width;
    const startY =
      sourceNode.y + headerHeight + sourceSpacing * (outgoingIndex + 1);

    // End point: left side of target node
    const endX = targetNode.x;
    const endY =
      targetNode.y + headerHeight + targetSpacing * (incomingIndex + 1);

    // Calculate the midpoint X for the orthogonal routing
    const midX = (startX + endX) / 2;

    // Generate orthogonal path points: start -> horizontal -> vertical -> horizontal -> end
    // This creates a 3-segment path with 90-degree turns
    return [
      startX,
      startY, // Start point (right side of source)
      midX,
      startY, // First turn (horizontal to midpoint)
      midX,
      endY, // Second turn (vertical to target Y)
      endX,
      endY, // End point (left side of target)
    ];
  }, [sourceNode, targetNode, edge, allEdges]);

  // Get end point for arrow head
  const getEndPoint = () => {
    const p = orthogonalPoints;
    if (p.length < 4) return { x: 0, y: 0, angle: 0 };

    const lastIndex = p.length - 2;
    const x = p[lastIndex];
    const y = p[lastIndex + 1];

    // Calculate angle for arrow (based on last segment direction)
    const dx = p[lastIndex] - p[lastIndex - 2];
    const dy = p[lastIndex + 1] - p[lastIndex - 1];
    const angle = Math.atan2(dy, dx);

    return { x, y, angle };
  };

  const endPoint = getEndPoint();

  // Vibrant color palette matching TableNode
  const nodeColors = [
    "#3b82f6", // blue
    "#10b981", // emerald
    "#f59e0b", // amber
    "#ef4444", // red
    "#8b5cf6", // violet
    "#ec4899", // pink
    "#06b6d4", // cyan
    "#f97316", // orange
  ];

  // Get color based on edge ID for unique color per edge
  const getEdgeColor = (id: string) => {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    return nodeColors[Math.abs(hash) % nodeColors.length];
  };

  // Use edge's unique ID for unique color per edge
  const edgeColor = getEdgeColor(edge.id);

  // Colors based on state - use node color instead of gray
  const strokeColor = isHovered ? edgeColor : `${edgeColor}99`; // 60% opacity when not hovered
  const strokeWidth = isHovered ? 2.5 : 1.5;

  // Arrow head points
  const arrowSize = 8;
  const arrowPoints = [
    endPoint.x - arrowSize * Math.cos(endPoint.angle - Math.PI / 6),
    endPoint.y - arrowSize * Math.sin(endPoint.angle - Math.PI / 6),
    endPoint.x,
    endPoint.y,
    endPoint.x - arrowSize * Math.cos(endPoint.angle + Math.PI / 6),
    endPoint.y - arrowSize * Math.sin(endPoint.angle + Math.PI / 6),
  ];

  return (
    <Group
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Main edge line with orthogonal (right-angle) routing */}
      <Line
        points={orthogonalPoints}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        tension={0} // Sharp 90-degree corners for orthogonal routing
        lineCap="round"
        lineJoin="round"
        opacity={isHovered ? 1 : 0.7}
        shadowColor={isHovered ? edgeColor : "transparent"}
        shadowBlur={isHovered ? 10 : 0}
        shadowOpacity={0.5}
        hitStrokeWidth={20}
      />

      {/* Arrow head */}
      <Line
        points={arrowPoints}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        fill={strokeColor}
        closed
        opacity={isHovered ? 1 : 0.7}
      />

      {/* Connection dot at start */}
      <Circle
        x={orthogonalPoints[0]}
        y={orthogonalPoints[1]}
        radius={3}
        fill={strokeColor}
        opacity={isHovered ? 1 : 0.5}
      />
    </Group>
  );
};
