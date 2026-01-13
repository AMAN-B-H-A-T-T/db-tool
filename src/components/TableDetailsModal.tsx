import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Table2, Key, Link2, ShieldCheck, Hash, Type } from "lucide-react";
import type { SchemaTable } from "@/api/schema";

interface TableDetailsModalProps {
  table: SchemaTable | null;
  isOpen: boolean;
  onClose: () => void;
}

export const TableDetailsModal: React.FC<TableDetailsModalProps> = ({
  table,
  isOpen,
  onClose,
}) => {
  if (!table) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl h-[85vh] flex flex-col p-0 border-white/5 bg-[#0A0A0B]/95 backdrop-blur-2xl">
        <DialogHeader className="p-6 pb-4 bg-white/5 shrink-0">
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 rounded-xl bg-primary/10">
              <Table2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black tracking-tight text-white uppercase">
                {table.name}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground uppercase tracking-widest font-bold">
                Table Schema Details
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 min-h-0">
          <div className="p-6 pt-2 space-y-8">
            {/* Columns Section */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <Hash className="w-4 h-4 text-primary/60" />
                <h3 className="text-sm font-bold uppercase tracking-widest text-white/50">
                  Columns ({table.fields.length})
                </h3>
              </div>
              <div className="overflow-hidden rounded-2xl border border-white/5 bg-white/[0.01]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/5">
                      <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-white/60 text-left">
                        Field
                      </th>
                      <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-white/60 text-left">
                        Type
                      </th>
                      <th className="px-5 py-3 text-[10px] font-black uppercase tracking-widest text-white/60 text-right">
                        Attributes
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {table.fields.map((field) => (
                      <tr
                        key={field.name}
                        className="group hover:bg-white/[0.03] transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-lg bg-black/40 flex items-center justify-center border border-white/5 group-hover:border-primary/30 transition-colors">
                              {field.isPrimaryKey ? (
                                <Key className="w-3.5 h-3.5 text-amber-500" />
                              ) : field.isForeignKey ? (
                                <Link2 className="w-3.5 h-3.5 text-blue-500" />
                              ) : (
                                <Type className="w-3.5 h-3.5 text-white/20" />
                              )}
                            </div>
                            <span className="text-sm font-bold text-white group-hover:text-primary transition-colors">
                              {field.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider bg-white/5 px-2 py-0.5 rounded border border-white/5">
                            {field.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {field.isPrimaryKey && (
                              <Badge
                                variant="outline"
                                className="text-[9px] h-4 px-1.5 border-amber-500/20 bg-amber-500/10 text-amber-500 font-bold uppercase shrink-0"
                              >
                                PK
                              </Badge>
                            )}
                            {field.isUnique && (
                              <Badge
                                variant="outline"
                                className="text-[9px] h-4 px-1.5 border-emerald-500/20 bg-emerald-500/10 text-emerald-500 font-bold uppercase shrink-0"
                              >
                                Unique
                              </Badge>
                            )}
                            {!field.isNullable && (
                              <Badge
                                variant="outline"
                                className="text-[9px] h-4 px-1.5 border-white/10 text-muted-foreground/60 font-bold uppercase shrink-0"
                              >
                                Non-Null
                              </Badge>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Relations Section */}
            {table.relations.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Link2 className="w-4 h-4 text-primary/60" />
                  <h3 className="text-sm font-bold uppercase tracking-widest text-white/50">
                    Relationships
                  </h3>
                </div>
                <div className="grid gap-2">
                  {table.relations.map((rel, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-3 rounded-xl bg-blue-500/5 border border-blue-500/10"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                        <Link2 className="w-4 h-4 text-blue-500" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">
                          References{" "}
                          <span className="text-primary italic">{rel}</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
                          Foreign Key Relationship
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Constraints Section */}
            {table.checkConstraints.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <ShieldCheck className="w-4 h-4 text-primary/60" />
                  <h3 className="text-sm font-bold uppercase tracking-widest text-white/50">
                    Check Constraints
                  </h3>
                </div>
                <div className="grid gap-2">
                  {table.checkConstraints.map((constraint, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10"
                    >
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div>
                        <div className="text-xs font-mono text-emerald-400/90 break-all">
                          {constraint}
                        </div>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1 font-bold">
                          Constraint Definition
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </ScrollArea>

        <div className="p-4 bg-white/5 border-t border-white/5 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-[0.2em] transition-all border border-white/5"
          >
            Close Details
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
