import { changeFile, readJsonFile, writeJsonFile } from "@/lib/file-store";

const FILE = "payments.json";

type PaymentRecord = {
  id: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  amount: number; // paise
  currency: string;
  status: string;
  method?: string;
  email?: string | null;
  name?: string | null;
  description?: string | null;
  createdAt: string;
};

type PaymentsFile = { nextId: number; payments: PaymentRecord[] };

function now() {
  return new Date().toISOString();
}

function defaultPayments(): PaymentsFile {
  return { nextId: 1, payments: [] };
}

async function loadFile(): Promise<PaymentsFile> {
  const data = await readJsonFile<PaymentsFile | null>(FILE, null as unknown as PaymentsFile);
  if (!data || !Array.isArray(data.payments)) {
    return defaultPayments();
  }
  return data;
}

async function saveFile(data: PaymentsFile) {
  await writeJsonFile(FILE, data);
}

export async function recordPayment(p: Omit<PaymentRecord, "id" | "createdAt">) {
  return changeFile(FILE, async () => {
    const file = await loadFile();
    // The same payment can be confirmed more than once, for example on a retry.
    const existing = file.payments.find((x) => x.razorpayPaymentId === p.razorpayPaymentId);
    if (existing) return existing;
    const id = file.nextId++;
    const rec: PaymentRecord = { id, createdAt: now(), ...p };
    file.payments.unshift(rec);
    await saveFile(file);
    return rec;
  });
}
