"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

/** Hard delete behind a confirmation dialog (docs/07: soft delete where possible, hard delete must ask). */
export function ConfirmDelete({ id, name, action }: { id: string; name: string; action: (fd: FormData) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="destructive">Delete…</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{name}”?</DialogTitle>
          <DialogDescription>This removes it permanently and cannot be undone. To keep the data and only hide it from the site, switch it off instead.</DialogDescription>
        </DialogHeader>
        <form action={action}>
          <input type="hidden" name="id" value={id} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="destructive">Delete permanently</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
