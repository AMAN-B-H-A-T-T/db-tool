import axios from "axios";

// --- External API Types ---
export interface ApiColumn {
  table_name: string;
  column_name: string;
  data_type: string;
  character_maximum_length: number | null;
  is_nullable: string;
}

export interface ApiFK {
  src_table: string;
  src_column: string;
  ref_table: string;
  ref_column: string;
}

export interface ApiResponse {
  table: { table_name: string }[];
  columns: ApiColumn[];
  primaryKeys: { table_name: string; column_name: string }[];
  fks: ApiFK[];
  uniqueKeys: { table_name: string; column_name: string }[];
  checkConstraints: { table_name: string; check_clause: string }[];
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
    const response = await api.get<any>("http://localhost:8000/schema");
    console.log("Raw API Response:", response.data);
    // Support both wrapped { data: { table: ... } } and direct { table: ... }
    const responseData = response.data.data
      ? response.data.data
      : response.data;
    return transformSchema(responseData);
  } catch (error) {
    console.error("Failed to fetch schema:", error);
    throw error;
  }
};

const transformSchema = (apiResponse: ApiResponse): Schema => {
  if (!apiResponse || !apiResponse.table) {
    console.warn("Invalid schema data received:", apiResponse);
    return { tables: [] };
  }

  const tables: SchemaTable[] = apiResponse.table.map(
    (t: { table_name: string }) => {
      const tableName = t.table_name;

      // Filter data for this specific table
      const tableColumns = apiResponse.columns.filter(
        (c: ApiColumn) => c.table_name === tableName,
      );
      const tablePKs = apiResponse.primaryKeys
        .filter(
          (pk: { table_name: string; column_name: string }) =>
            pk.table_name === tableName,
        )
        .map((pk: { column_name: string }) => pk.column_name);
      const tableUKs = apiResponse.uniqueKeys
        .filter(
          (uk: { table_name: string; column_name: string }) =>
            uk.table_name === tableName,
        )
        .map((uk: { column_name: string }) => uk.column_name);
      const tableFKs = apiResponse.fks.filter(
        (fk: ApiFK) => fk.src_table === tableName,
      );
      const tableCheckConstraints = apiResponse.checkConstraints
        .filter(
          (cc: { table_name: string; check_clause: string }) =>
            cc.table_name === tableName,
        )
        .map((cc: { check_clause: string }) => cc.check_clause);

      const fields: SchemaField[] = tableColumns.map((col: ApiColumn) => {
        const isPk = tablePKs.includes(col.column_name);
        const isUnique = tableUKs.includes(col.column_name);
        const isFk = tableFKs.some(
          (fk: ApiFK) => fk.src_column === col.column_name,
        );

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
          isForeignKey: isFk,
          isNullable: col.is_nullable === "YES",
          isUnique: isUnique,
        };
      });

      const relations = tableFKs.map((rel: ApiFK) => rel.ref_table);

      return {
        name: tableName,
        fields,
        relations,
        checkConstraints: tableCheckConstraints,
      };
    },
  );

  return { tables };
};
