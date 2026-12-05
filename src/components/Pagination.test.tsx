import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Pagination } from "./Pagination";

describe("Pagination", () => {
  it("renders ellipsis when there are many pages", () => {
    render(<Pagination page={6} pageCount={12} shown={10} total={120} onChange={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Página 1 de 12" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Página 6 de 12" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Página 12 de 12" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Página 3 de 12" })).not.toBeInTheDocument();
    expect(screen.getAllByText("…")).toHaveLength(2);
  });
});
