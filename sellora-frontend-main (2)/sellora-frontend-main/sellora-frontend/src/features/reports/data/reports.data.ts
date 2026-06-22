import type { SalesReport } from "../types/report.types";

export const reportsData: SalesReport[] = [
  { month: "Jan", revenue: 120000, orders: 120, expenses: 72000,  returns: 8,  clients: 95  },
  { month: "Feb", revenue: 180000, orders: 170, expenses: 98000,  returns: 12, clients: 140 },
  { month: "Mar", revenue: 150000, orders: 140, expenses: 85000,  returns: 9,  clients: 118 },
  { month: "Apr", revenue: 220000, orders: 210, expenses: 120000, returns: 15, clients: 175 },
  { month: "May", revenue: 280000, orders: 260, expenses: 145000, returns: 18, clients: 210 },
  { month: "Jun", revenue: 320000, orders: 300, expenses: 160000, returns: 22, clients: 248 },
];
