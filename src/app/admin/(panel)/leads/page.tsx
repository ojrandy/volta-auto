import Link from "next/link";
import { notFound } from "next/navigation";
import { FormShell, AreaField, SelectField } from "@/components/admin/form";
import { StatusTabs } from "@/components/admin/list-bits";
import { LeadDrawer } from "@/components/admin/lead-drawer";
import { PageHeader } from "@/components/admin/page-header";
import { Pager } from "@/components/admin/pager";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { EmptyRow, StatusBadge, TableCard } from "@/components/admin/ui-bits";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/lib/db";
import { leadFilters } from "@/lib/leads-query";
import { updateLead } from "@/server/actions/admin/leads";
import { requireAdmin } from "@/server/admin";

const PAGE_SIZE = 25;
const fmt = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" });
const STATUSES = ["NEW", "CONTACTED", "CLOSED", "SPAM"] as const;
const TYPES = ["CONTACT", "QUOTE", "FINANCE", "APPOINTMENT", "REGISTRATION"] as const;

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const f = leadFilters(sp);
  const lead = typeof sp.lead === "string" ? sp.lead : undefined;
  const params = { type: f.type, status: f.status, q: f.q };

  const [rows, total, open, groups] = await Promise.all([
    db.submission.findMany({ where: f.where, orderBy: { createdAt: "desc" }, take: PAGE_SIZE, skip: (f.page - 1) * PAGE_SIZE }),
    db.submission.count({ where: f.where }),
    lead ? db.submission.findUnique({ where: { id: lead } }) : null,
    db.submission.groupBy({ by: ["status"], where: { ...f.where, status: undefined }, _count: { _all: true } }),
  ]);
  const count = (s: string) => groups.find((g) => g.status === s)?._count._all ?? 0;
  if (lead && !open) notFound();

  const qs = (extra: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...params, page: f.page > 1 ? String(f.page) : undefined, ...extra })) if (v) q.set(k, v);
    const s = q.toString();
    return `/admin/leads/${s ? `?${s}` : ""}`;
  };
  const exportQs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <PageHeader title="Leads" description="Every form submission, in one inbox.">
        <Button asChild variant="outline"><a href={`/admin/leads/export/${exportQs ? `?${exportQs}` : ""}`}>Export CSV</a></Button>
      </PageHeader>

      <StatusTabs items={[
        { label: "All", count: count("NEW") + count("CONTACTED") + count("CLOSED"), href: qs({ status: undefined, page: undefined, lead: undefined }), active: !f.status },
        ...STATUSES.map((s) => ({ label: s.charAt(0) + s.slice(1).toLowerCase(), count: count(s), href: qs({ status: s, page: undefined, lead: undefined }), active: f.status === s })),
      ]} />

      <TableCard
        toolbar={
        <form method="get" action="/admin/leads/" className="flex flex-1 flex-wrap items-center gap-2">
            <Input name="q" defaultValue={f.q} placeholder="Search name, email, phone" aria-label="Search leads" className="w-64" />
            <NativeSelect name="type" defaultValue={f.type ?? ""} aria-label="Type" className="w-40">
              <option value="">All types</option>
              {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </NativeSelect>
            {f.status && <input type="hidden" name="status" value={f.status} />}
            <Button type="submit">Filter</Button>
            {(f.q || f.type || f.status) && <Button asChild variant="ghost"><Link href="/admin/leads/">Clear</Link></Button>}
          </form>
        }
        footer={
          <Pager base="/admin/leads/" params={params} page={f.page} pageSize={PAGE_SIZE} total={total} />
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Received</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((l) => (
              <TableRow key={l.id} data-state={l.id === lead ? "selected" : undefined}>
                <TableCell className="whitespace-nowrap">{fmt.format(l.createdAt)}</TableCell>
                <TableCell><Link className="font-medium underline-offset-4 hover:underline" href={qs({ lead: l.id })}>{l.name}</Link></TableCell>
                <TableCell>{l.type}</TableCell>
                <TableCell className="text-muted-foreground">{l.email}{l.phone ? ` · ${l.phone}` : ""}</TableCell>
                <TableCell className="space-x-1 whitespace-nowrap">
                  <StatusBadge status={l.status} />
                  {!l.emailSent && <Badge variant="destructive">Email failed</Badge>}
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && <EmptyRow cols={5}>No leads match.</EmptyRow>}
          </TableBody>
        </Table>
        </TableCard>

      {open && (
        <LeadDrawer title={open.name} description={`${open.type} · ${fmt.format(open.createdAt)}`} closeHref={qs({ lead: undefined })}>
          <dl className="space-y-1 text-sm">
            <div className="flex gap-2"><dt className="w-16 text-muted-foreground">Email</dt><dd><a className="underline" href={`mailto:${open.email}`}>{open.email}</a></dd></div>
            {open.phone && <div className="flex gap-2"><dt className="w-16 text-muted-foreground">Phone</dt><dd><a className="underline" href={`tel:${open.phone}`}>{open.phone}</a></dd></div>}
            <div className="flex gap-2"><dt className="w-16 text-muted-foreground">Email</dt><dd>{open.emailSent ? "Notification sent" : <Badge variant="destructive">Notification email failed</Badge>}</dd></div>
          </dl>

          <div>
            <h3 className="mb-2 text-sm font-semibold">Submitted details</h3>
            <dl className="space-y-1 text-sm">
              {Object.entries((open.payload ?? {}) as Record<string, unknown>)
                .filter(([k, v]) => v !== "" && v != null && !["firstName", "lastName", "email", "phone"].includes(k))
                .map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[7rem_1fr] gap-2">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="break-words whitespace-pre-wrap">{typeof v === "string" ? v : JSON.stringify(v)}</dd>
                  </div>
                ))}
            </dl>
          </div>

          <FormShell action={updateLead}>
            <input type="hidden" name="id" value={open.id} />
            <SelectField name="status" label="Status" defaultValue={open.status} options={STATUSES.map((s) => ({ value: s, label: s }))} />
            <AreaField name="note" label="Note" defaultValue={open.note} rows={5} placeholder="Called on Tuesday, wants a W5 in red…" />
          </FormShell>
        </LeadDrawer>
      )}
    </>
  );
}
