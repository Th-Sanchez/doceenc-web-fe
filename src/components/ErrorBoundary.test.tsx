import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "./ErrorBoundary";

function Boom({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error("kaboom");
  return <p>Conteúdo recuperado</p>;
}

describe("ErrorBoundary", () => {
  it("catches render errors and lets the user retry", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    let shouldThrow = true;

    const { rerender } = render(
      <ErrorBoundary>
        <Boom shouldThrow={shouldThrow} />
      </ErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Algo deu errado por aqui");

    shouldThrow = false;
    rerender(
      <ErrorBoundary>
        <Boom shouldThrow={shouldThrow} />
      </ErrorBoundary>,
    );

    await userEvent.setup().click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(screen.getByText("Conteúdo recuperado")).toBeInTheDocument();
    errorSpy.mockRestore();
  });
});
