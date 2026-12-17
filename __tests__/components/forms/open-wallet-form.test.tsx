import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { OpenWalletForm } from "@/components/forms/open-wallet-form";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

const ACCOUNT_ID = "3f1c2b7e-8a4d-4c1e-9b2a-5d6e7f8a9b0c";

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe("OpenWalletForm", () => {
  it("shows an inline error and sends no request when the input is invalid", async () => {
    render(<OpenWalletForm defaultAccountId={ACCOUNT_ID} />);

    fireEvent.change(screen.getByLabelText("Account ID"), { target: { value: "not-a-uuid" } });
    fireEvent.click(screen.getByRole("button", { name: "Open wallet" }));

    expect(await screen.findByText("Must be a valid account ID")).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts a valid input to /api/wallets and shows the success card", async () => {
    const walletId = "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d";
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          walletId,
          accountId: ACCOUNT_ID,
          currency: "USD",
          balanceMinorUnits: 2500,
          status: "ACTIVE",
          createdAt: "2026-10-16T12:00:00.000Z",
        }),
        { status: 201, headers: { "Content-Type": "application/json" } },
      ),
    );
    render(<OpenWalletForm defaultAccountId={ACCOUNT_ID} />);

    fireEvent.change(screen.getByLabelText("Initial balance (minor units)"), { target: { value: "2500" } });
    fireEvent.click(screen.getByRole("button", { name: "Open wallet" }));

    expect(await screen.findByText("Wallet opened")).toBeDefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/wallets");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({
      accountId: ACCOUNT_ID,
      currency: "USD",
      initialBalanceMinorUnits: 2500,
    });
    expect(screen.getByText(walletId)).toBeDefined();
  });
});
