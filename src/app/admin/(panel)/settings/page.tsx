import { AreaField, FormShell, Section, SwitchField, TextField } from "@/components/admin/form";
import { PageHeader } from "@/components/admin/page-header";
import { db } from "@/lib/db";
import { DEFAULT_ANNOUNCEMENT } from "@/lib/settings";
import { saveSettings } from "@/server/actions/admin/settings";
import { requireAdmin } from "@/server/admin";

type Site = { phones?: { sales?: string; support?: string }; hours?: string; notifyEmail?: string; legal?: string; social?: { facebook?: string; instagram?: string; youtube?: string; x?: string } };

export default async function SettingsPage() {
  await requireAdmin();
  const rows = await db.setting.findMany({ where: { key: { in: ["announcement", "site"] } } });
  const a = { ...DEFAULT_ANNOUNCEMENT, enabled: true, ...((rows.find((r) => r.key === "announcement")?.value as object | undefined) ?? {}) };
  const s = (rows.find((r) => r.key === "site")?.value ?? {}) as Site;
  return (
    <>
      <PageHeader title="Settings" />
      <div className="max-w-3xl">
        <FormShell action={saveSettings} submit="Save settings">
          <Section title="Announcement bar">
            <SwitchField name="announcementEnabled" label="Show the bar" defaultChecked={a.enabled !== false} />
            <div className="grid gap-4 md:grid-cols-2">
              <TextField name="announcementTitle" label="Title" defaultValue={a.title} />
              <TextField name="announcementOffer" label="Offer" defaultValue={a.offer} />
              <TextField name="announcementButton" label="Button text" defaultValue={a.buttonLabel} />
              <TextField name="announcementHref" label="Button link" defaultValue={a.href} placeholder="/coupon/" required />
            </div>
          </Section>

          <Section title="Contact">
            <div className="grid gap-4 md:grid-cols-2">
              <TextField name="phoneSales" label="Sales phone" defaultValue={s.phones?.sales ?? "423-722-5789"} />
              <TextField name="phoneSupport" label="Customer service phone" defaultValue={s.phones?.support ?? "1-800-431-5921"} />
            </div>
            <TextField name="hours" label="Customer service hours" defaultValue={s.hours ?? "Mon–Fri 10 AM–5 PM Eastern"} />
            <TextField name="notifyEmail" label="Lead notification email(s)" defaultValue={s.notifyEmail} hint="Comma-separated. Leave blank to use the MAIL_TO setting of the server." />
          </Section>

          <Section title="Footer">
            <AreaField name="legal" label="Legal text" defaultValue={s.legal} rows={4} />
            <div className="grid gap-4 md:grid-cols-2">
              <TextField name="facebook" label="Facebook URL" type="url" defaultValue={s.social?.facebook} />
              <TextField name="instagram" label="Instagram URL" type="url" defaultValue={s.social?.instagram} />
              <TextField name="youtube" label="YouTube URL" type="url" defaultValue={s.social?.youtube} />
              <TextField name="x" label="X URL" type="url" defaultValue={s.social?.x} />
            </div>
          </Section>
        </FormShell>
      </div>
    </>
  );
}
