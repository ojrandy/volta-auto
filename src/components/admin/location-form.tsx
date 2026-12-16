import { AreaField, FormShell, Section, SwitchField, TextField } from "@/components/admin/form";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import type { Location } from "@/generated/prisma/client";
import { deleteLocation, saveLocation } from "@/server/actions/admin/locations";

const hoursText = (h: unknown) =>
  h && typeof h === "object" ? Object.entries(h as Record<string, string>).map(([d, t]) => `${d}: ${t}`).join("\n") : "";

export function LocationForm({ location }: { location?: Location }) {
  const l = location;
  return (
    <FormShell action={saveLocation} submit={l ? "Save location" : "Create location"}>
      <input type="hidden" name="id" value={l?.id ?? ""} />
      <Section title="Store">
        <div className="grid gap-4 md:grid-cols-2">
          <TextField name="name" label="Name" defaultValue={l?.name} required />
          <TextField name="slug" label="URL slug" defaultValue={l?.slug} readOnly={Boolean(l)} required={!l} placeholder="arkansas/fort-smith" hint={l ? `Public URL: /locations/${l.slug}/ (cannot change after creation)` : "state/city, lowercase. Cannot change after creation."} />
          <TextField name="city" label="City" defaultValue={l?.city} required />
          <TextField name="state" label="State (2 letters)" defaultValue={l?.state} maxLength={2} required />
          <TextField name="address" label="Street address" defaultValue={l?.address} required className="md:col-span-2" />
          <TextField name="zip" label="ZIP" defaultValue={l?.zip} inputMode="numeric" maxLength={5} />
          <TextField name="phone" label="Phone" defaultValue={l?.phone} />
          <TextField name="email" label="Email" type="email" defaultValue={l?.email} />
        </div>
        <SwitchField name="active" label="Active" hint="Off hides the store from the site and the store finder." defaultChecked={l?.active ?? true} />
      </Section>
      <Section title="Hours">
        <AreaField name="hours" label="One line per day" defaultValue={hoursText(l?.hours)} rows={7} placeholder={"monday: 10:00 am - 6:00 pm\nthursday: Appointment Only"} />
      </Section>
      <Section title="Map position">
        <div className="grid gap-4 md:grid-cols-2">
          <TextField name="lat" label="Latitude" type="number" step="any" min={-90} max={90} defaultValue={l?.lat} />
          <TextField name="lng" label="Longitude" type="number" step="any" min={-180} max={180} defaultValue={l?.lng} />
        </div>
      </Section>
    </FormShell>
  );
}

export const DeleteLocation = ({ id, name }: { id: string; name: string }) => <ConfirmDelete id={id} name={name} action={deleteLocation} />;
