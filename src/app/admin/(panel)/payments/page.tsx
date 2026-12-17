import { AreaField, FormShell, SwitchField, TextField } from "@/components/admin/form";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { addPaymentMethod, saveBlockedCountries, savePaymentMethod } from "@/server/actions/admin/payment-methods";
import { requireAdmin } from "@/server/admin";

export default async function PaymentsPage() {
  await requireAdmin();
  const [methods, blocked] = await Promise.all([db.paymentMethod.findMany({ orderBy: [{ sort: "asc" }, { name: "asc" }] }), db.setting.findUnique({ where: { key: "blockedCountries" } })]);
  const groups = [...new Set(methods.map((m) => m.group))];
  const blockedList = Array.isArray(blocked?.value) ? (blocked.value as string[]).join(", ") : "";

  return (
    <>
      <PageHeader title="Payments" description="Customers only see the methods you switch on. Account details are shown only to a customer whose order you confirmed." />

      <div className="space-y-4">
        {groups.map((g) => (
          <Card key={g}>
            <CardHeader className="border-b py-2.5"><CardTitle className="text-[15px]">{g}</CardTitle></CardHeader>
            <CardContent className="divide-y">
              {methods.filter((m) => m.group === g).map((m) => (
                <details key={m.id} className="py-3">
                  <summary className="flex cursor-pointer items-center gap-3 text-sm font-medium">
                    {m.name}
                    <Badge variant={m.enabled ? "success" : "neutral"}>{m.enabled ? "On" : "Off"}</Badge>
                    {m.countries.length > 0 && <span className="text-xs font-normal text-muted-foreground">{m.countries.join(", ")}</span>}
                  </summary>
                  <div className="mt-3 max-w-xl">
                    <FormShell action={savePaymentMethod}>
                      <input type="hidden" name="id" value={m.id} />
                      <SwitchField name="enabled" label="Show to customers" defaultChecked={m.enabled} />
                      <AreaField name="details" label="Account details and instructions" defaultValue={m.details} rows={5} hint="Account name and number, wallet address, how to send money. Plain text." />
                      <TextField name="countries" label="Only in these countries (optional)" defaultValue={m.countries.join(", ")} hint="Two-letter codes, e.g. US, GB, CM. Empty means every country." />
                    </FormShell>
                  </div>
                </details>
              ))}
            </CardContent>
          </Card>
        ))}

        <Card>
          <CardHeader className="border-b py-2.5"><CardTitle className="text-[15px]">Add another method</CardTitle></CardHeader>
          <CardContent className="max-w-xl">
            <FormShell action={addPaymentMethod} submit="Add">
              <TextField name="name" label="Name" placeholder="e.g. Pix, Paytm, Orange Money Cameroon" />
            </FormShell>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b py-2.5"><CardTitle className="text-[15px]">Countries we do not sell to</CardTitle></CardHeader>
          <CardContent className="max-w-xl">
            <FormShell action={saveBlockedCountries}>
              <TextField name="blocked" label="Two-letter codes" defaultValue={blockedList} hint="Check the current sanctions rules for your country and shipper before launch. These countries are removed from the checkout." />
            </FormShell>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
