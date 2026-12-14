/**
 * Either durable destination may accept a validated lead. A failed secondary
 * destination must not erase a successful receipt in the other destination.
 */
export async function captureLead<T>(
  saveWebsite: () => Promise<void>,
  saveCrm: () => Promise<T>,
  reportFailure: (target: "website" | "crm") => void,
): Promise<{ websiteSaved: boolean; crm: T | null }> {
  const [website, crm] = await Promise.allSettled([
    Promise.resolve().then(saveWebsite),
    Promise.resolve().then(saveCrm),
  ]);
  if (website.status === "rejected") reportFailure("website");
  if (crm.status === "rejected") reportFailure("crm");
  return {
    websiteSaved: website.status === "fulfilled",
    crm: crm.status === "fulfilled" ? crm.value : null,
  };
}

/** CRM deduplicates by website reference. Recheck an uncertain timeout once
 * with the SAME payload/reference rather than creating a second lead. */
export async function retryCrmAcknowledgement<T>(send: (timeoutMs: number) => Promise<T>): Promise<T> {
  try {
    return await send(12000);
  } catch (error) {
    if (typeof error !== "object" || error === null || !("name" in error) || error.name !== "TimeoutError") throw error;
    return send(5000);
  }
}
