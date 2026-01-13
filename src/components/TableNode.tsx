import React, { useState } from "react";
import { Group, Rect, Text, Line, Circle, Path } from "react-konva";
import type { DiagramNode } from "../utils/LayoutEngine";
import { useStore } from "../store/useStore";

interface TableNodeProps {
  node: DiagramNode;
}

const HEADER_HEIGHT = 54;
const ROW_HEIGHT = 40;
const CORNER_RADIUS = 16;

export const TableNode: React.FC<TableNodeProps> = ({ node }) => {
  const updateNodePosition = useStore((state) => state.updateNodePosition);
  const [isHovered, setIsHovered] = useState(false);

  const handleDragMove = (e: any) => {
    const newX = e.target.x();
    const newY = e.target.y();
    updateNodePosition(node.id, newX, newY);
  };

  // Vibrant color palette for nodes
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

  const getNodeColor = (id: string) => {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    return nodeColors[Math.abs(hash) % nodeColors.length];
  };

  const primaryColor = getNodeColor(node.id);

  // Color constants
  const colors = {
    bg: "#0a0a0a",
    header: "#171717",
    border: isHovered ? primaryColor : `${primaryColor}66`, // 40% opacity hex
    primary: primaryColor,
    textPrimary: "#ffffff",
    textSecondary: "#d4d4d4",
    textMuted: "#737373",
    pk: "#f59e0b",
  };

  return (
    <Group
      x={node.x}
      y={node.y}
      draggable
      onDragMove={handleDragMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Outer Glow / Shadow */}
      <Rect
        width={node.width}
        height={node.height}
        cornerRadius={CORNER_RADIUS}
        shadowColor={colors.primary}
        shadowBlur={isHovered ? 40 : 20}
        shadowOpacity={isHovered ? 0.3 : 0.1}
        fill="transparent"
      />

      {/* Main Card Background */}
      <Rect
        width={node.width}
        height={node.height}
        fill={colors.bg}
        stroke={colors.border}
        strokeWidth={isHovered ? 2.5 : 1.5}
        cornerRadius={CORNER_RADIUS}
      />

      {/* Header Background */}
      <Rect
        width={node.width}
        height={HEADER_HEIGHT}
        fill={colors.header}
        cornerRadius={[CORNER_RADIUS, CORNER_RADIUS, 0, 0]}
      />

      {/* Top light effect on header */}
      <Rect
        width={node.width}
        height={1}
        x={0}
        y={0}
        fill="#ffffff"
        opacity={0.05}
        cornerRadius={[CORNER_RADIUS, CORNER_RADIUS, 0, 0]}
      />

      {/* Table Icon - Simplified Database icon */}
      <Group x={22} y={HEADER_HEIGHT / 2}>
        <Circle radius={12} fill={colors.primary} opacity={0.15} />
        <Circle radius={6} fill={colors.primary} />
      </Group>

      {/* Table Title */}
      <Text
        text={node.data.title.toUpperCase()}
        x={50}
        y={0}
        width={node.width - 64}
        height={HEADER_HEIGHT}
        verticalAlign="middle"
        fontSize={13}
        fontStyle="800"
        fill={colors.textPrimary}
        fontFamily="Inter, system-ui, sans-serif"
        letterSpacing={1.5}
      />

      {/* Header Bottom Border */}
      <Line
        points={[0, HEADER_HEIGHT, node.width, HEADER_HEIGHT]}
        stroke={colors.border}
        strokeWidth={1}
      />

      {/* Columns */}
      {node.data.fields.map((field, index) => (
        <Group key={index} x={0} y={HEADER_HEIGHT + index * ROW_HEIGHT}>
          {/* PK Indicator */}
          {field.isPrimaryKey && (
            <Group x={24} y={ROW_HEIGHT / 2}>
              <Path
                data="M8.9,3.1c-1.7,0-3.1,1.4-3.1,3.1c0,1,0.5,1.9,1.2,2.5l-3.3,3.3l1.1,1.1l1.1-1.1v1.1h1.1v1.1h1.1v1.1h1.1l2.2-2.2 c0.6,0.7,1.5,1.2,2.5,1.2c1.7,0,3.1-1.4,3.1-3.1S10.6,3.1,8.9,3.1z M8.9,7.5c-0.8,0-1.4-0.6-1.4-1.4s0.6-1.4,1.4-1.4 s1.4,0.6,1.4,1.4S9.7,7.5,8.9,7.5z"
                fill={colors.pk}
                scale={{ x: 1.2, y: 1.2 }}
                x={-10}
                y={-10}
              />
            </Group>
          )}

          {/* Column Name */}
          <Text
            text={field.name}
            x={field.isPrimaryKey ? 48 : 24}
            y={0}
            width={node.width - (field.isPrimaryKey ? 48 : 24) - 120}
            height={ROW_HEIGHT}
            verticalAlign="middle"
            fontSize={13}
            ellipsis={true}
            fontStyle={field.isPrimaryKey ? "600" : "400"}
            fill={
              field.isPrimaryKey ? colors.textPrimary : colors.textSecondary
            }
            fontFamily="JetBrains Mono, ui-monospace, monospace"
          />

          {/* Data Type Badge - Eye Catchy Redesign */}
          <Group x={node.width - 16} y={ROW_HEIGHT / 2}>
            <Rect
              x={-100}
              y={-12}
              width={100}
              height={24}
              fill={colors.primary}
              opacity={0.12} // Increased opacity
              cornerRadius={6}
            />
            {/* Glossy accent on the left of the badge */}
            <Rect
              x={-100}
              y={-12}
              width={3}
              height={24}
              fill={colors.primary}
              opacity={0.8}
              cornerRadius={[6, 0, 0, 6]}
            />
            <Text
              text={field.type.toLowerCase()}
              x={-94}
              y={-12}
              width={94}
              height={24}
              align="center"
              verticalAlign="middle"
              fontSize={11} // Increased size
              fontStyle="bold"
              fill={colors.primary}
              opacity={1} // Full visibility
              fontFamily="JetBrains Mono, ui-monospace, monospace"
              letterSpacing={0.5}
            />
          </Group>

          {/* Row Divider */}
          {index < node.data.fields.length - 1 && (
            <Line
              points={[16, ROW_HEIGHT, node.width - 16, ROW_HEIGHT]}
              stroke={colors.border}
              opacity={0.3}
              strokeWidth={1}
            />
          )}
        </Group>
      ))}
    </Group>
  );
};
