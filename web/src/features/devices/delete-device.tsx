"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { ApiError, createDeviceApi } from "@/lib/api/client";
import type { Device } from "@/lib/device-form";
const api = createDeviceApi("/api");
export function DeleteDevice({ device }: { device: Device }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const queries = useQueryClient();
  const active = useRef(false);
  const mutation = useMutation({
    mutationFn: () => api.remove(device.id),
    onSuccess: async () => {
      await queries.invalidateQueries({ queryKey: ["devices"] });
      dialog.current?.close();
      router.push("/devices?deleted=1");
      router.refresh();
    },
  });
  async function confirm() {
    if (active.current) return;
    active.current = true;
    try {
      await mutation.mutateAsync();
    } catch {
    } finally {
      active.current = false;
    }
  }
  return (
    <>
      <button
        className="btn danger"
        onClick={() => {
          mutation.reset();
          dialog.current?.showModal();
          cancel.current?.focus();
        }}
      >
        Удалить устройство
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="delete-title"
        onCancel={(e) => {
          if (mutation.isPending) e.preventDefault();
        }}
      >
        <h2 id="delete-title">Удалить устройство?</h2>
        <p>
          «{device.manufacturer} {device.model}» исчезнет из каталога.
        </p>
        {mutation.error && (
          <p role="alert" className="form-error">
            {mutation.error instanceof ApiError && mutation.error.status === 409
              ? "У устройства есть обзоры. Удалить его нельзя."
              : mutation.error.message}
          </p>
        )}
        <div className="btn-row">
          <button
            ref={cancel}
            className="btn"
            disabled={mutation.isPending}
            onClick={() => dialog.current?.close()}
          >
            Оставить
          </button>
          <button
            className="btn primary"
            disabled={mutation.isPending}
            onClick={() => {
              void confirm();
            }}
          >
            {mutation.isPending ? "Удаляем…" : "Удалить"}
          </button>
        </div>
      </dialog>
    </>
  );
}
