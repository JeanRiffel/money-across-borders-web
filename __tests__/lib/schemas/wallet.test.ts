import { describe, expect, it } from "vitest";
import { openWalletSchema } from "@/lib/schemas/wallet";

const ACCOUNT_ID = "3f1c2b7e-8a4d-4c1e-9b2a-5d6e7f8a9b0c";

describe("openWalletSchema", () => {
  it("accepts a valid input", () => {
    const result = openWalletSchema.safeParse({
      accountId: ACCOUNT_ID,
      currency: "USD",
      initialBalanceMinorUnits: 1000,
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ accountId: ACCOUNT_ID, currency: "USD", initialBalanceMinorUnits: 1000 });
  });

  it("rejects an account id that is not a UUID", () => {
    const result = openWalletSchema.safeParse({ accountId: "not-a-uuid", currency: "USD" });

    expect(result.success).toBe(false);
    expect(result.error?.issues).toEqual([
      expect.objectContaining({ path: ["accountId"], message: "Must be a valid account ID" }),
    ]);
  });

  it("rejects an unsupported currency", () => {
    const result = openWalletSchema.safeParse({ accountId: ACCOUNT_ID, currency: "JPY" });

    expect(result.success).toBe(false);
    expect(result.error?.issues).toEqual([expect.objectContaining({ path: ["currency"] })]);
  });

  it("rejects a negative balance", () => {
    const result = openWalletSchema.safeParse({
      accountId: ACCOUNT_ID,
      currency: "USD",
      initialBalanceMinorUnits: -1,
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues).toEqual([expect.objectContaining({ path: ["initialBalanceMinorUnits"] })]);
  });

  it("coerces a string balance to a number", () => {
    const result = openWalletSchema.safeParse({
      accountId: ACCOUNT_ID,
      currency: "USD",
      initialBalanceMinorUnits: "1500",
    });

    expect(result.success).toBe(true);
    expect(result.data?.initialBalanceMinorUnits).toBe(1500);
  });
});
