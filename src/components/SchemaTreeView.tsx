import React, { useState, useRef, useEffect } from "react";
import {
  Plus,
  ChevronRight,
  ChevronDown,
  Key,
  Link2,
  Check,
  X,
  Trash2,
  GripVertical,
  Pencil,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Field {
  name: string;
  type: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  isNullable: boolean;
  isUnique: boolean;
}

interface Table {
  name: string;
  fields: Field[];
  relations: any[];
  checkConstraints: any[];
}

interface Schema {
  tables: Table[];
}

interface SchemaTreeViewProps {
  schema: Schema;
  onSchemaChange: (schema: Schema) => void;
  onAddTable?: () => void;
}

interface AddingFieldState {
  tableIndex: number;
  afterFieldIndex: number;
}

const defaultField: Field = {
  name: "new_field",
  type: "varchar(255)",
  isPrimaryKey: false,
  isForeignKey: false,
  isNullable: true,
  isUnique: false,
};

export const SchemaTreeView: React.FC<SchemaTreeViewProps> = ({
  schema,
  onSchemaChange,
}) => {
  const [expandedTables, setExpandedTables] = useState<Set<string>>(new Set());
  const [hoveredField, setHoveredField] = useState<string | null>(null);
  const [hoveredTable, setHoveredTable] = useState<number | null>(null);
  const [editingTable, setEditingTable] = useState<number | null>(null);
  const [originalTableData, setOriginalTableData] = useState<Table | null>(
    null,
  );
  const [addingRelation, setAddingRelation] = useState<number | null>(null);
  const [addingField, setAddingField] = useState<AddingFieldState | null>(null);
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldType, setNewFieldType] = useState("varchar(255)");
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Adding new table state
  const [isAddingTable, setIsAddingTable] = useState(false);
  const [newTableName, setNewTableName] = useState("");
  const tableNameInputRef = useRef<HTMLInputElement>(null);

  // Drag and drop state
  const [draggedField, setDraggedField] = useState<{
    tableIndex: number;
    fieldIndex: number;
  } | null>(null);
  const [dragOverField, setDragOverField] = useState<{
    tableIndex: number;
    fieldIndex: number;
  } | null>(null);

  useEffect(() => {
    if (addingField && nameInputRef.current) {
      nameInputRef.current.focus();
    }
  }, [addingField]);

  useEffect(() => {
    if (isAddingTable && tableNameInputRef.current) {
      tableNameInputRef.current.focus();
    }
  }, [isAddingTable]);

  const toggleTable = (tableName: string) => {
    const newExpanded = new Set(expandedTables);
    if (newExpanded.has(tableName)) {
      newExpanded.delete(tableName);
    } else {
      newExpanded.add(tableName);
    }
    setExpandedTables(newExpanded);
  };

  // Add new table handlers
  const startAddingTable = () => {
    setIsAddingTable(true);
    setNewTableName("");
  };

  const cancelAddingTable = () => {
    setIsAddingTable(false);
    setNewTableName("");
  };

  const confirmAddTable = () => {
    if (!newTableName.trim()) return;

    const newSchema = { ...schema };
    const newTable: Table = {
      name: newTableName.trim(),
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
    newSchema.tables.push(newTable);
    onSchemaChange(newSchema);

    // Expand the new table
    const newExpanded = new Set(expandedTables);
    newExpanded.add(newTableName.trim());
    setExpandedTables(newExpanded);

    cancelAddingTable();
  };

  const handleTableKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      confirmAddTable();
    } else if (e.key === "Escape") {
      cancelAddingTable();
    }
  };

  // Delete table
  const deleteTable = (tableIndex: number) => {
    const newSchema = { ...schema };
    newSchema.tables.splice(tableIndex, 1);
    onSchemaChange(newSchema);
  };

  // Start edit mode for a table
  const startEditTable = (tableIndex: number) => {
    // Close any open relation dropdown
    setAddingRelation(null);
    // Store original table data for potential cancel
    setOriginalTableData(JSON.parse(JSON.stringify(schema.tables[tableIndex])));
    setEditingTable(tableIndex);
    // Expand the table when editing
    const newExpanded = new Set(expandedTables);
    newExpanded.add(schema.tables[tableIndex].name);
    setExpandedTables(newExpanded);
  };

  // Confirm edit and close edit mode
  const confirmEditTable = () => {
    setEditingTable(null);
    setOriginalTableData(null);
  };

  // Cancel edit and revert to original state
  const cancelEditTable = () => {
    if (editingTable !== null && originalTableData) {
      const newSchema = { ...schema };
      newSchema.tables[editingTable] = originalTableData;
      onSchemaChange(newSchema);
    }
    setEditingTable(null);
    setOriginalTableData(null);
  };

  // Update field property
  const updateField = (
    tableIndex: number,
    fieldIndex: number,
    property: keyof Field,
    value: string | boolean,
  ) => {
    const newSchema = { ...schema };
    (newSchema.tables[tableIndex].fields[fieldIndex] as any)[property] = value;
    onSchemaChange(newSchema);
  };

  // Add relation to a table
  const addRelation = (sourceTableIndex: number, targetTableName: string) => {
    const newSchema = { ...schema };
    const table = newSchema.tables[sourceTableIndex];
    if (!table.relations.includes(targetTableName)) {
      table.relations.push(targetTableName);
      onSchemaChange(newSchema);
    }
    setAddingRelation(null);
  };

  // Remove relation from a table
  const removeRelation = (tableIndex: number, relationIndex: number) => {
    const newSchema = { ...schema };
    newSchema.tables[tableIndex].relations.splice(relationIndex, 1);
    onSchemaChange(newSchema);
  };

  const startAddingField = (tableIndex: number, afterFieldIndex: number) => {
    setAddingField({ tableIndex, afterFieldIndex });
    setNewFieldName("");
    setNewFieldType("varchar(255)");
  };

  const cancelAddingField = () => {
    setAddingField(null);
    setNewFieldName("");
    setNewFieldType("varchar(255)");
  };

  const confirmAddField = () => {
    if (!addingField || !newFieldName.trim()) return;

    const newSchema = { ...schema };
    const newField: Field = {
      ...defaultField,
      name: newFieldName.trim(),
      type: newFieldType.trim() || "varchar(255)",
    };
    newSchema.tables[addingField.tableIndex].fields.splice(
      addingField.afterFieldIndex + 1,
      0,
      newField,
    );
    onSchemaChange(newSchema);
    cancelAddingField();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      confirmAddField();
    } else if (e.key === "Escape") {
      cancelAddingField();
    }
  };

  const deleteField = (tableIndex: number, fieldIndex: number) => {
    const newSchema = { ...schema };
    newSchema.tables[tableIndex].fields.splice(fieldIndex, 1);
    onSchemaChange(newSchema);
  };

  // Drag and Drop handlers
  const handleDragStart = (tableIndex: number, fieldIndex: number) => {
    setDraggedField({ tableIndex, fieldIndex });
  };

  const handleDragOver = (
    e: React.DragEvent,
    tableIndex: number,
    fieldIndex: number,
  ) => {
    e.preventDefault();
    if (draggedField && draggedField.tableIndex === tableIndex) {
      setDragOverField({ tableIndex, fieldIndex });
    }
  };

  const handleDragLeave = () => {
    setDragOverField(null);
  };

  const handleDrop = (tableIndex: number, fieldIndex: number) => {
    if (!draggedField || draggedField.tableIndex !== tableIndex) {
      setDraggedField(null);
      setDragOverField(null);
      return;
    }

    const newSchema = { ...schema };
    const fields = [...newSchema.tables[tableIndex].fields];
    const [draggedItem] = fields.splice(draggedField.fieldIndex, 1);

    // Calculate new index accounting for the removed item
    let newIndex = fieldIndex;
    if (draggedField.fieldIndex < fieldIndex) {
      newIndex = fieldIndex - 1;
    }

    fields.splice(newIndex, 0, draggedItem);
    newSchema.tables[tableIndex].fields = fields;

    onSchemaChange(newSchema);
    setDraggedField(null);
    setDragOverField(null);
  };

  const handleDragEnd = () => {
    setDraggedField(null);
    setDragOverField(null);
  };

  const getTypeColor = (type: string) => {
    if (type.includes("varchar") || type.includes("text"))
      return "text-emerald-400";
    if (
      type.includes("int") ||
      type.includes("bigint") ||
      type.includes("numeric")
    )
      return "text-amber-400";
    if (type.includes("bool")) return "text-purple-400";
    if (type.includes("uuid")) return "text-blue-400";
    if (type.includes("timestamp") || type.includes("date"))
      return "text-pink-400";
    return "text-gray-400";
  };

  if (!schema || !schema.tables) {
    return (
      <div className="p-4 text-muted-foreground text-sm">No schema loaded</div>
    );
  }

  return (
    <div className="p-2 font-mono text-[10px]">
      {schema.tables.map((table, tableIndex) => (
        <div key={table.name} className="mb-1">
          {/* Table Header */}
          <div
            className="flex items-center gap-1 px-1 py-1 rounded-md hover:bg-white/5 cursor-pointer group"
            onMouseEnter={() => setHoveredTable(tableIndex)}
            onMouseLeave={() => setHoveredTable(null)}
          >
            <div
              className="flex items-center gap-1 flex-1 min-w-0"
              onClick={() => toggleTable(table.name)}
            >
              {expandedTables.has(table.name) ? (
                <ChevronDown className="w-3 h-3 text-muted-foreground flex-shrink-0" />
              ) : (
                <ChevronRight className="w-3 h-3 text-muted-foreground flex-shrink-0" />
              )}
              <span
                className={cn(
                  "font-semibold truncate",
                  editingTable === tableIndex
                    ? "text-amber-400"
                    : "text-primary",
                )}
              >
                {table.name}
              </span>
              <span className="text-muted-foreground text-[9px] flex-shrink-0">
                ({table.fields.length})
              </span>
            </div>

            {/* Action Buttons - Show on hover or when editing */}
            <div
              className={cn(
                "flex items-center gap-0.5 transition-opacity",
                hoveredTable === tableIndex || editingTable === tableIndex
                  ? "opacity-100"
                  : "opacity-0",
              )}
            >
              {editingTable === tableIndex ? (
                /* Edit Mode: Only show Confirm and Cancel buttons */
                <>
                  {/* Confirm Edit Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      confirmEditTable();
                    }}
                    className="p-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 transition-colors"
                    title="Save changes"
                  >
                    <Check className="w-3 h-3" />
                  </button>

                  {/* Cancel Edit Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      cancelEditTable();
                    }}
                    className="p-1 rounded bg-red-500/20 hover:bg-red-500/30 text-red-400 transition-colors"
                    title="Cancel changes"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </>
              ) : (
                /* Normal Mode: Show all action buttons */
                <>
                  {/* Edit Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      startEditTable(tableIndex);
                    }}
                    className="p-1 rounded hover:bg-white/10 text-muted-foreground hover:text-white transition-colors"
                    title="Edit table"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>

                  {/* Add Relation Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setAddingRelation(
                        addingRelation === tableIndex ? null : tableIndex,
                      );
                    }}
                    className={cn(
                      "p-1 rounded transition-colors",
                      addingRelation === tableIndex
                        ? "bg-blue-500/20 text-blue-400"
                        : "hover:bg-white/10 text-muted-foreground hover:text-blue-400",
                    )}
                    title="Add relationship"
                  >
                    <Link2 className="w-3 h-3" />
                  </button>

                  {/* Delete Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteTable(tableIndex);
                    }}
                    className="p-1 rounded hover:bg-red-500/20 text-muted-foreground hover:text-red-400 transition-colors"
                    title="Delete table"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Add Relation Dropdown */}
          {addingRelation === tableIndex && (
            <div className="ml-5 mt-1 mb-2 p-2 bg-blue-500/5 border border-blue-500/20 rounded-md">
              <div className="text-[9px] text-blue-400 uppercase font-bold mb-2">
                Add relation to:
              </div>
              <div className="flex flex-wrap gap-1">
                {schema.tables
                  .filter((t) => t.name !== table.name)
                  .map((targetTable) => (
                    <button
                      key={targetTable.name}
                      onClick={() => addRelation(tableIndex, targetTable.name)}
                      className="px-2 py-1 text-[10px] bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded transition-colors"
                    >
                      {targetTable.name}
                    </button>
                  ))}
                {schema.tables.filter((t) => t.name !== table.name).length ===
                  0 && (
                  <span className="text-[10px] text-muted-foreground">
                    No other tables
                  </span>
                )}
              </div>
              {/* Show existing relations */}
              {table.relations.length > 0 && (
                <div className="mt-2 pt-2 border-t border-white/5">
                  <div className="text-[9px] text-muted-foreground uppercase font-bold mb-1">
                    Current relations:
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {table.relations.map((rel, relIndex) => (
                      <div
                        key={rel}
                        className="flex items-center gap-1 px-2 py-0.5 text-[10px] bg-white/5 text-white/60 rounded group"
                      >
                        <span>{rel}</span>
                        <button
                          onClick={() => removeRelation(tableIndex, relIndex)}
                          className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <button
                onClick={() => setAddingRelation(null)}
                className="mt-2 text-[9px] text-muted-foreground hover:text-white"
              >
                Close
              </button>
            </div>
          )}

          {/* Fields List */}
          {expandedTables.has(table.name) && (
            <div className="ml-3 border-l border-white/5 pl-1">
              {table.fields.map((field, fieldIndex) => (
                <div
                  key={`${table.name}-${field.name}-${fieldIndex}`}
                  className={cn(
                    "relative group/field",
                    draggedField?.tableIndex === tableIndex &&
                      draggedField?.fieldIndex === fieldIndex &&
                      "opacity-50",
                    dragOverField?.tableIndex === tableIndex &&
                      dragOverField?.fieldIndex === fieldIndex &&
                      "border-t-2 border-primary",
                  )}
                  draggable
                  onDragStart={() => handleDragStart(tableIndex, fieldIndex)}
                  onDragOver={(e) => handleDragOver(e, tableIndex, fieldIndex)}
                  onDragLeave={handleDragLeave}
                  onDrop={() => handleDrop(tableIndex, fieldIndex)}
                  onDragEnd={handleDragEnd}
                  onMouseEnter={() =>
                    setHoveredField(`${tableIndex}-${fieldIndex}`)
                  }
                  onMouseLeave={() => setHoveredField(null)}
                >
                  {/* Field Row */}
                  <div className="flex items-center gap-1 px-1 py-1 rounded hover:bg-white/5 group text-[10px]">
                    {/* Drag Handle */}
                    <div
                      className={cn(
                        "cursor-grab active:cursor-grabbing flex-shrink-0 transition-opacity",
                        hoveredField === `${tableIndex}-${fieldIndex}`
                          ? "opacity-50"
                          : "opacity-0",
                      )}
                    >
                      <GripVertical className="w-3 h-3 text-muted-foreground" />
                    </div>

                    {/* Field Name - Editable in edit mode */}
                    {editingTable === tableIndex ? (
                      <input
                        type="text"
                        value={field.name}
                        onChange={(e) =>
                          updateField(
                            tableIndex,
                            fieldIndex,
                            "name",
                            e.target.value,
                          )
                        }
                        className="flex-1 min-w-0 bg-transparent border border-white/10 rounded px-1 py-0.5 text-[10px] text-white focus:outline-none focus:border-primary/50"
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <span className="text-white/80 flex-1 min-w-0 truncate">
                        {field.name}
                      </span>
                    )}

                    {/* Field Type - Editable in edit mode */}
                    {editingTable === tableIndex ? (
                      <input
                        type="text"
                        value={field.type}
                        onChange={(e) =>
                          updateField(
                            tableIndex,
                            fieldIndex,
                            "type",
                            e.target.value,
                          )
                        }
                        className={cn(
                          "w-[70px] flex-shrink-0 bg-transparent border border-white/10 rounded px-1 py-0.5 text-[10px] focus:outline-none focus:border-primary/50",
                          getTypeColor(field.type),
                        )}
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <span
                        className={cn(
                          "w-[70px] flex-shrink-0 truncate text-right",
                          getTypeColor(field.type),
                        )}
                      >
                        {field.type}
                      </span>
                    )}

                    {/* NULL Column - Clickable in edit mode */}
                    <div className="w-[28px] flex-shrink-0 flex justify-center">
                      {editingTable === tableIndex ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            updateField(
                              tableIndex,
                              fieldIndex,
                              "isNullable",
                              !field.isNullable,
                            );
                          }}
                          className={cn(
                            "px-1 py-0.5 rounded text-[8px] uppercase font-bold transition-colors",
                            field.isNullable
                              ? "bg-gray-500/20 text-gray-400"
                              : "bg-white/5 text-white/20 hover:bg-gray-500/10",
                          )}
                        >
                          N
                        </button>
                      ) : (
                        field.isNullable && (
                          <span className="px-1 py-0.5 rounded text-[8px] bg-gray-500/20 text-gray-400 uppercase font-bold">
                            N
                          </span>
                        )
                      )}
                    </div>

                    {/* UNIQUE Column - Clickable in edit mode */}
                    <div className="w-[28px] flex-shrink-0 flex justify-center">
                      {editingTable === tableIndex ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            updateField(
                              tableIndex,
                              fieldIndex,
                              "isUnique",
                              !field.isUnique,
                            );
                          }}
                          className={cn(
                            "px-1 py-0.5 rounded text-[8px] uppercase font-bold transition-colors",
                            field.isUnique
                              ? "bg-purple-500/20 text-purple-400"
                              : "bg-white/5 text-white/20 hover:bg-purple-500/10",
                          )}
                        >
                          U
                        </button>
                      ) : (
                        field.isUnique && (
                          <span className="px-1 py-0.5 rounded text-[8px] bg-purple-500/20 text-purple-400 uppercase font-bold">
                            U
                          </span>
                        )
                      )}
                    </div>

                    {/* PK/FK Column - Clickable in edit mode */}
                    <div className="w-[28px] flex-shrink-0 flex justify-center">
                      {editingTable === tableIndex ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            updateField(
                              tableIndex,
                              fieldIndex,
                              "isPrimaryKey",
                              !field.isPrimaryKey,
                            );
                          }}
                          className={cn(
                            "p-1 rounded text-[8px] transition-colors",
                            field.isPrimaryKey
                              ? "bg-amber-500/20 text-amber-400"
                              : "bg-white/5 text-white/20 hover:bg-amber-500/10",
                          )}
                        >
                          <Key className="w-3 h-3" />
                        </button>
                      ) : (
                        <>
                          {field.isPrimaryKey && (
                            <span className="p-1 rounded text-[8px] bg-amber-500/20 text-amber-400">
                              <Key className="w-3 h-3" />
                            </span>
                          )}
                          {field.isForeignKey && !field.isPrimaryKey && (
                            <span className="p-1 rounded text-[8px] bg-blue-500/20 text-blue-400">
                              <Link2 className="w-3 h-3" />
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    {/* Delete Button - Shows on hover */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteField(tableIndex, fieldIndex);
                      }}
                      className={cn(
                        "p-1 rounded transition-all flex-shrink-0",
                        hoveredField === `${tableIndex}-${fieldIndex}` ||
                          editingTable === tableIndex
                          ? "opacity-100 bg-red-500/10 hover:bg-red-500/20 text-red-400"
                          : "opacity-0 w-0 p-0",
                      )}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Add Field Line - Shows on hover, but NOT when in edit mode */}
                  <div
                    className={cn(
                      "h-6 flex items-center justify-center transition-all duration-200",
                      hoveredField === `${tableIndex}-${fieldIndex}` &&
                        editingTable !== tableIndex &&
                        !(
                          addingField?.tableIndex === tableIndex &&
                          addingField?.afterFieldIndex === fieldIndex
                        )
                        ? "opacity-100"
                        : "opacity-0 h-0 overflow-hidden",
                    )}
                  >
                    {/* Left Line */}
                    <div className="flex-1 h-[1px] bg-gradient-to-r from-transparent to-primary/50" />

                    {/* Plus Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        startAddingField(tableIndex, fieldIndex);
                      }}
                      className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/20 hover:bg-primary/40 border border-primary/50 hover:border-primary transition-all hover:scale-110 z-10"
                    >
                      <Plus className="w-3 h-3 text-primary" />
                    </button>

                    {/* Right Line */}
                    <div className="flex-1 h-[1px] bg-gradient-to-l from-transparent to-primary/50" />
                  </div>

                  {/* Inline Add Field Form */}
                  {addingField?.tableIndex === tableIndex &&
                    addingField?.afterFieldIndex === fieldIndex && (
                      <div className="flex items-center gap-1 px-1 py-1 bg-primary/10 border border-primary/30 rounded my-1">
                        <input
                          ref={nameInputRef}
                          type="text"
                          placeholder="field_name"
                          value={newFieldName}
                          onChange={(e) => setNewFieldName(e.target.value)}
                          onKeyDown={handleKeyDown}
                          className="flex-1 min-w-0 bg-transparent border border-white/10 rounded px-2 py-0.5 text-[10px] text-white placeholder:text-white/30 focus:outline-none focus:border-primary/50"
                        />
                        <input
                          type="text"
                          placeholder="varchar(255)"
                          value={newFieldType}
                          onChange={(e) => setNewFieldType(e.target.value)}
                          onKeyDown={handleKeyDown}
                          className="w-[80px] flex-shrink-0 bg-transparent border border-white/10 rounded px-2 py-0.5 text-[10px] text-emerald-400 placeholder:text-white/30 focus:outline-none focus:border-primary/50"
                        />
                        <button
                          onClick={confirmAddField}
                          className="p-1 rounded bg-primary/20 hover:bg-primary/40 text-primary transition-colors"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                        <button
                          onClick={cancelAddingField}
                          className="p-1 rounded bg-white/5 hover:bg-white/10 text-muted-foreground transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                </div>
              ))}

              {/* Drop zone at the end of fields list */}
              {table.fields.length > 0 &&
                draggedField?.tableIndex === tableIndex && (
                  <div
                    className={cn(
                      "h-6 transition-all",
                      dragOverField?.tableIndex === tableIndex &&
                        dragOverField?.fieldIndex === table.fields.length
                        ? "border-t-2 border-primary bg-primary/5"
                        : "border-t border-transparent",
                    )}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverField({
                        tableIndex,
                        fieldIndex: table.fields.length,
                      });
                    }}
                    onDragLeave={handleDragLeave}
                    onDrop={() => {
                      if (
                        !draggedField ||
                        draggedField.tableIndex !== tableIndex
                      ) {
                        setDraggedField(null);
                        setDragOverField(null);
                        return;
                      }
                      const newSchema = { ...schema };
                      const fields = [...newSchema.tables[tableIndex].fields];
                      const [draggedItem] = fields.splice(
                        draggedField.fieldIndex,
                        1,
                      );
                      fields.push(draggedItem);
                      newSchema.tables[tableIndex].fields = fields;
                      onSchemaChange(newSchema);
                      setDraggedField(null);
                      setDragOverField(null);
                    }}
                  />
                )}

              {/* Add Field at End (for empty tables) */}
              {table.fields.length === 0 && (
                <button
                  onClick={() => startAddingField(tableIndex, -1)}
                  className="flex items-center gap-2 px-2 py-1.5 text-muted-foreground hover:text-primary transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add field</span>
                </button>
              )}

              {/* Add Field Form for empty tables */}
              {table.fields.length === 0 &&
                addingField?.tableIndex === tableIndex &&
                addingField?.afterFieldIndex === -1 && (
                  <div className="flex items-center gap-1 px-1 py-1 bg-primary/10 border border-primary/30 rounded my-1">
                    <input
                      ref={nameInputRef}
                      type="text"
                      placeholder="field_name"
                      value={newFieldName}
                      onChange={(e) => setNewFieldName(e.target.value)}
                      onKeyDown={handleKeyDown}
                      className="flex-1 min-w-0 bg-transparent border border-white/10 rounded px-2 py-0.5 text-[10px] text-white placeholder:text-white/30 focus:outline-none focus:border-primary/50"
                    />
                    <input
                      type="text"
                      placeholder="varchar(255)"
                      value={newFieldType}
                      onChange={(e) => setNewFieldType(e.target.value)}
                      onKeyDown={handleKeyDown}
                      className="w-[80px] flex-shrink-0 bg-transparent border border-white/10 rounded px-2 py-0.5 text-[10px] text-emerald-400 placeholder:text-white/30 focus:outline-none focus:border-primary/50"
                    />
                    <button
                      onClick={confirmAddField}
                      className="p-1 rounded bg-primary/20 hover:bg-primary/40 text-primary transition-colors"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      onClick={cancelAddingField}
                      className="p-1 rounded bg-white/5 hover:bg-white/10 text-muted-foreground transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
            </div>
          )}
        </div>
      ))}

      {/* Add New Table Section */}
      {isAddingTable ? (
        <div className="flex items-center gap-1 px-1 py-2 bg-primary/10 border border-primary/30 rounded mt-2">
          <input
            ref={tableNameInputRef}
            type="text"
            placeholder="table_name"
            value={newTableName}
            onChange={(e) => setNewTableName(e.target.value)}
            onKeyDown={handleTableKeyDown}
            className="flex-1 min-w-0 bg-transparent border border-white/10 rounded px-2 py-1 text-[11px] text-primary placeholder:text-white/30 focus:outline-none focus:border-primary/50 font-semibold"
          />
          <button
            onClick={confirmAddTable}
            className="p-1.5 rounded bg-primary/20 hover:bg-primary/40 text-primary transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={cancelAddingTable}
            className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-muted-foreground transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <button
          onClick={startAddingTable}
          className="flex items-center gap-2 w-full px-2 py-2 mt-2 text-muted-foreground hover:text-primary hover:bg-white/5 rounded-md transition-colors text-[11px]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add new table</span>
        </button>
      )}
    </div>
  );
};

export default SchemaTreeView;
