"use client";

import React from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ChevronDown, ChevronUp } from "lucide-react";

interface SplitRecord {
  id: string;
  destinationName?: string;
  rule?: { destinationName: string } | null;
  amount: number;
  status: string;
  paystackReference: string | null;
  createdAt: string | Date;
}

interface PayCycle {
  id: string;
  grossAmount: number;
  status: string;
  createdAt: string | Date;
  splits: SplitRecord[];
}

interface PayCycleTableProps {
  payCycles: PayCycle[];
}

type StatusVariant = "default" | "secondary" | "destructive" | "outline";

const statusVariant: Record<string, StatusVariant> = {
  PENDING: "secondary",
  PROCESSING: "secondary",
  COMPLETED: "default",
  FAILED: "destructive",
};

export function PayCycleTable({ payCycles }: PayCycleTableProps) {
  const [openId, setOpenId] = React.useState<string | null>(null);

  const isOpen = (id: string) => openId === id;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pay Cycle History</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[20%]">Date</TableHead>
                <TableHead className="w-[20%]">Gross Amount (NGN)</TableHead>
                <TableHead className="w-[20%]">Status</TableHead>
                <TableHead className="w-[20%]">Splits</TableHead>
                <TableHead className="w-[20%] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payCycles.map((cycle) => (
                <React.Fragment key={cycle.id}>
                  <TableRow
                    onClick={() =>
                      setOpenId(isOpen(cycle.id) ? null : cycle.id)
                    }
                    className="cursor-pointer"
                  >
                    <TableCell>
                      {new Date(cycle.createdAt).toLocaleDateString(
                        "en-NG",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                    </TableCell>
                    <TableCell>
                      ₦{(cycle.grossAmount / 100).toLocaleString("en-NG")}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant[cycle.status] ?? "secondary"}>
                        {cycle.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{cycle.splits.length}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" asChild>
                        <a href={`/paycycle/${cycle.id}`}>
                          View Details
                          {isOpen(cycle.id) ? <ChevronUp className="ml-2 h-3 w-3" /> : <ChevronDown className="ml-2 h-3 w-3" />}
                        </a>
                      </Button>
                    </TableCell>
                  </TableRow>
                  {isOpen(cycle.id) && (
                    <TableRow>
                      <TableCell colSpan={5}>
                        <Card className="border-0 bg-transparent p-0 shadow-none">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm">
                              Split Breakdown
                            </CardTitle>
                          </CardHeader>
                          <Separator className="my-3" />
                          <CardContent className="pt-0">
                            <div className="space-y-2">
                              {cycle.splits.map((split) => (
                                <div
                                  key={split.id}
                                  className="flex items-center justify-between text-sm"
                                >
                                  <span className="text-muted-foreground">
                                    {split.destinationName ??
                                      split.rule?.destinationName ??
                                      "Unknown destination"}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <span>₦{(split.amount / 100).toFixed(2)}</span>
                                    <Badge
                                      variant={
                                        statusVariant[split.status] ??
                                        "secondary"
                                      }
                                      className="h-7 w-auto text-[10px] px-2"
                                    >
                                      {split.status}
                                    </Badge>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
              {payCycles.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No pay cycles yet. Simulate your first pay cycle above.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
