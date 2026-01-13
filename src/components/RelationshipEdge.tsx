import React, { useState, useMemo } from "react";
import { Line, Group, Circle } from "react-konva";
import type { DiagramEdge } from "../utils/LayoutEngine";

interface RelationshipEdgeProps {
  edge: DiagramEdge;
  index?: number; // For offsetting multiple edges
  totalEdges?: number; // Total edges between same nodes
}

export const RelationshipEdge: React.FC<RelationshipEdgeProps> = ({
  edge,
  index = 0,
  totalEdges = 1,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // Get end point for arrow head
  const getEndPoint = () => {
    const p = edge.points;
    if (p.length < 4) return { x: 0, y: 0, angle: 0 };

    const lastIndex = p.length - 2;
    const x = p[lastIndex];
    const y = p[lastIndex + 1];

    // Calculate angle for arrow
    const dx = p[lastIndex] - p[lastIndex - 2];
    const dy = p[lastIndex + 1] - p[lastIndex - 1];
    const angle = Math.atan2(dy, dx);

    return { x, y, angle };
  };

  const endPoint = getEndPoint();

  // Offset for multiple edges (if needed)
  const offset = (index - (totalEdges - 1) / 2) * 15;

  // Apply offset to points for multiple edges
  const offsetPoints = useMemo(() => {
    if (offset === 0) return edge.points;

    const p = [...edge.points];
    // Simple perpendicular offset for horizontal/vertical segments
    for (let i = 0; i < p.length - 2; i += 2) {
      const dx = p[i + 2] - p[i];
      const dy = p[i + 3] - p[i + 1];
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len > 0) {
        // Perpendicular direction
        const px = (-dy / len) * offset;
        const py = (dx / len) * offset;
        p[i] += px;
        p[i + 1] += py;
        if (i === p.length - 4) {
          p[i + 2] += px;
          p[i + 3] += py;
        }
      }
    }
    return p;
  }, [edge.points, offset]);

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

  // Colors based on state
  const strokeColor = isHovered ? "#60a5fa" : "#525252";
  const strokeWidth = isHovered ? 2 : 1.5;

  return (
    <Group
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Main edge line with orthogonal (right-angle) routing */}
      <Line
        points={offsetPoints}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        tension={0} // Sharp 90-degree corners for orthogonal routing
        lineCap="round"
        lineJoin="round"
        opacity={isHovered ? 1 : 0.7}
        shadowColor={isHovered ? "#3b82f6" : "transparent"}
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
        x={offsetPoints[0]}
        y={offsetPoints[1]}
        radius={3}
        fill={strokeColor}
        opacity={isHovered ? 1 : 0.5}
      />
    </Group>
  );
};
