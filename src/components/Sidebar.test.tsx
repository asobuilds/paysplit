import { useState } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/dashboard",
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

import { Sidebar } from "./Sidebar";

const user = {
  name: "Test User",
  email: "test@example.com",
  avatarUrl: "",
  role: "USER",
};

function SidebarHarness() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <Sidebar
      user={user}
      isCollapsed={isCollapsed}
      onToggleCollapsed={() => setIsCollapsed((value) => !value)}
    />
  );
}

function getDesktopSidebar() {
  return screen.getByRole("complementary", { name: /primary navigation/i });
}

describe("Sidebar collapse toggle", () => {
  it("renders the expanded w-64 sidebar with text labels by default", () => {
    render(<SidebarHarness />);

    const sidebar = getDesktopSidebar();

    expect(sidebar).toHaveClass("w-64");
    expect(sidebar).not.toHaveClass("w-20");
    expect(within(sidebar).getByText("Dashboard")).toBeInTheDocument();
    expect(within(sidebar).getByText("PaySplit")).toBeInTheDocument();
    expect(
      within(sidebar).getByRole("button", { name: /collapse sidebar/i })
    ).toBeInTheDocument();
  });

  it("collapses to w-20 and hides text labels when the toggle is clicked", () => {
    render(<SidebarHarness />);

    const sidebar = getDesktopSidebar();

    fireEvent.click(
      within(sidebar).getByRole("button", { name: /collapse sidebar/i })
    );

    expect(sidebar).toHaveClass("w-20");
    expect(sidebar).not.toHaveClass("w-64");
    expect(within(sidebar).queryByText("Dashboard")).not.toBeInTheDocument();
    expect(within(sidebar).queryByText("PaySplit")).not.toBeInTheDocument();
    expect(
      within(sidebar).getByRole("button", { name: /expand sidebar/i })
    ).toBeInTheDocument();
  });
});
