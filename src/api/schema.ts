import axios from "axios";

// --- External API Types ---
export interface ApiColumn {
  column_name: string;
  data_type: string;
  character_maximum_length: number | null;
  is_nullable: string; // "NO" | "YES"
}

export interface ApiRelation {
  ref_table: string;
  ref_column: string;
}

export interface ApiTable {
  columns: ApiColumn[];
  primaryKeys: { column_name: string }[];
  relations: ApiRelation[];
  uniqueKeys: { column_name: string }[];
  checkConstraints: { check_clause: string }[];
}

export interface ApiResponse {
  data: Record<string, ApiTable>;
}

// --- Internal App Types ---
export interface SchemaField {
  name: string;
  type: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  isNullable: boolean;
  isUnique: boolean;
}

export interface SchemaTable {
  name: string;
  fields: SchemaField[];
  relations: string[]; // List of target table names
  checkConstraints: string[];
}

export interface Schema {
  tables: SchemaTable[];
}

const api = axios.create({
  // baseURL: 'http://localhost:8000',
});

export const fetchSchema = async (): Promise<Schema> => {
  try {
    const response = await api.get<ApiResponse>("http://localhost:8000/schema");
    return transformSchema(response.data);
  } catch (error) {
    console.error("Failed to fetch schema:", error);
    throw error;
  }
};

const transformSchema = (apiResponse: ApiResponse): Schema => {
  const tables: SchemaTable[] = [];

  if (!apiResponse || !apiResponse.data) {
    return { tables: [] };
  }

  for (const [tableName, tableData] of Object.entries(apiResponse.data)) {
    const fields: SchemaField[] = tableData.columns.map((col) => {
      const isPk =
        tableData.primaryKeys?.some(
          (pk) => pk.column_name === col.column_name
        ) || false;
      const isUnique =
        tableData.uniqueKeys?.some(
          (uk) => uk.column_name === col.column_name
        ) || false;

      return {
        name: col.column_name,
        type:
          (col.data_type.toLowerCase() === "character varying"
            ? "varchar"
            : col.data_type) +
          (col.character_maximum_length
            ? `(${col.character_maximum_length})`
            : ""),
        isPrimaryKey: isPk,
        isForeignKey:
          tableData.relations?.some((r) => r.ref_column === col.column_name) ||
          false, // Fallback check
        isNullable: col.is_nullable === "YES",
        isUnique: isUnique,
      };
    });

    const relations = tableData.relations?.map((rel) => rel.ref_table) || [];
    const checkConstraints =
      tableData.checkConstraints?.map((c) => c.check_clause) || [];

    tables.push({
      name: tableName,
      fields,
      relations,
      checkConstraints,
    });
  }

  return { tables };
};
