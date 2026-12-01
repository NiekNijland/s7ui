"use client"

import { createDataTableColumnHelper, DataTable } from "@/components/retro/data-table"

type Invoice = {
  id: string
  customer: string
  status: "Paid" | "Pending" | "Overdue"
  amount: number
  due: string
}

const CUSTOMERS = [
  "Acme Supply",
  "Blue Harbor",
  "Cedar & Co.",
  "Delta Print",
  "Elm Street Bakery",
  "Fieldstone",
  "Granite Labs",
  "Harbor Light",
  "Ivy Books",
  "Juniper Tea",
  "Kite Studio",
  "Lumen Works",
  "Maple Freight",
  "North Pier",
  "Orchard Café",
  "Pine Office",
  "Quarry Hill",
  "Riverbend",
  "Saltbox Design",
  "Tidewater",
  "Upland Farms",
  "Vale Records",
  "Willow Clinic",
  "Yardley & Sons",
]

const STATUSES: Invoice["status"][] = ["Paid", "Pending", "Paid", "Overdue", "Paid"]

const INVOICES: Invoice[] = CUSTOMERS.map((customer, index) => ({
  id: `INV-${String(1001 + index)}`,
  customer,
  status: STATUSES[index % STATUSES.length],
  amount: ((index * 7919) % 4800) + 120 + (index % 4) * 0.25,
  due: `1992-${String((index % 12) + 1).padStart(2, "0")}-${String(((index * 5) % 27) + 1).padStart(2, "0")}`,
}))

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

const helper = createDataTableColumnHelper<Invoice>()

const COLUMNS = helper.columns([
  helper.accessor("id", { header: "Invoice", meta: { label: "Invoice" } }),
  helper.accessor("customer", { header: "Customer" }),
  helper.accessor("status", { header: "Status" }),
  helper.accessor("due", { header: "Due", sortFn: "alphanumeric" }),
  helper.accessor("amount", {
    header: "Amount",
    meta: { align: "end" },
    cell: (info) => money.format(info.getValue()),
  }),
])

export default function DataTableDemo() {
  return <DataTable columns={COLUMNS} data={INVOICES} getRowId={(row) => row.id} pageSize={8} />
}
