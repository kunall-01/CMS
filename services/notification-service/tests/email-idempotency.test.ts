import { describe, expect, it, vi } from "vitest";
import type { Mailer } from "../src/mailer/mailer.js";
import type { EmailLogStore } from "../src/repositories/email-log.repository.js";
import { createEmailService, type SendOnceInput } from "../src/services/email.service.js";

/** In-memory version of the email_log table with the same claim rules as the SQL. */
function memoryLog(): EmailLogStore & { rows: Map<string, { id: string; status: string }> } {
  const rows = new Map<string, { id: string; status: string }>();
  let next = 1;
  return {
    rows,
    async claim({ key }) {
      const row = rows.get(key);
      if (!row) {
        const id = String(next++);
        rows.set(key, { id, status: "sending" });
        return id;
      }
      if (row.status === "failed") {
        row.status = "sending";
        return row.id;
      }
      return null; // sent or currently sending
    },
    async markSent(id) {
      for (const row of rows.values()) if (row.id === id) row.status = "sent";
    },
    async markFailed(id) {
      for (const row of rows.values()) if (row.id === id) row.status = "failed";
    },
  };
}

function fakeMailer() {
  const send = vi.fn<Mailer["send"]>(async () => ({ id: "msg-1" }));
  return { send };
}

const email = (key: string): SendOnceInput => ({
  key,
  template: "task_assigned",
  to: "dev@standup.dev",
  userId: "u1",
  subject: "New task",
  html: "<p>hi</p>",
  text: "hi",
});

describe("email idempotency", () => {
  it("sends the same email only once, even if the job runs twice", async () => {
    const mailer = fakeMailer();
    const service = createEmailService({ log: memoryLog(), mailer });

    expect(await service.sendOnce(email("task-assigned:t1:u1"))).toBe("sent");
    expect(await service.sendOnce(email("task-assigned:t1:u1"))).toBe("skipped");
    expect(mailer.send).toHaveBeenCalledTimes(1);
  });

  it("sends different events separately", async () => {
    const mailer = fakeMailer();
    const service = createEmailService({ log: memoryLog(), mailer });

    await service.sendOnce(email("task-assigned:t1:u1"));
    await service.sendOnce(email("task-assigned:t2:u1"));
    expect(mailer.send).toHaveBeenCalledTimes(2);
  });

  it("retries after a failure and then stops", async () => {
    const log = memoryLog();
    const mailer = fakeMailer();
    mailer.send.mockRejectedValueOnce(new Error("SMTP down"));
    const service = createEmailService({ log, mailer });

    // first attempt fails -> error bubbles up so pg-boss retries the job
    await expect(service.sendOnce(email("digest:u1:2026-12-13"))).rejects.toThrow("SMTP down");
    expect(log.rows.get("digest:u1:2026-12-13")?.status).toBe("failed");

    // the retry sends it
    expect(await service.sendOnce(email("digest:u1:2026-12-13"))).toBe("sent");
    // a third run (e.g. a duplicate job) does nothing
    expect(await service.sendOnce(email("digest:u1:2026-12-13"))).toBe("skipped");
    expect(mailer.send).toHaveBeenCalledTimes(2);
  });

  it("does not send while another worker is still sending", async () => {
    const log = memoryLog();
    const mailer = fakeMailer();
    const service = createEmailService({ log, mailer });
    await log.claim({ key: "invite:i1", template: "invite", to: "a@b.c", userId: null, subject: "x" });

    expect(await service.sendOnce(email("invite:i1"))).toBe("skipped");
    expect(mailer.send).not.toHaveBeenCalled();
  });
});
