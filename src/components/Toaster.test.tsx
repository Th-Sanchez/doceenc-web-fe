import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { toast } from "@/lib/toast";
import { Toaster } from "./Toaster";

describe("Toaster", () => {
  it("displays and dismisses toast notifications", async () => {
    render(<Toaster />);

    act(() => {
      toast.success("Pedido confirmado.");
    });

    expect(screen.getByRole("status")).toHaveTextContent("Pedido confirmado.");

    await userEvent.setup().click(screen.getByRole("button", { name: "Fechar aviso" }));
    expect(screen.queryByText("Pedido confirmado.")).not.toBeInTheDocument();
  });
});
