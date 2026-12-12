import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import { PasswordInput } from "./PasswordInput";

function getInput(): HTMLInputElement {
  return screen.getByPlaceholderText("Password") as HTMLInputElement;
}

describe("PasswordInput", () => {
  it("renders with type password by default", () => {
    render(<PasswordInput placeholder="Password" />);

    expect(getInput()).toHaveAttribute("type", "password");
  });

  it("shows the password when the eye toggle is clicked", () => {
    render(<PasswordInput placeholder="Password" />);

    fireEvent.click(screen.getByRole("button", { name: /show password/i }));

    expect(getInput()).toHaveAttribute("type", "text");
  });

  it("hides the password again when the toggle is clicked a second time", () => {
    render(<PasswordInput placeholder="Password" />);

    fireEvent.click(screen.getByRole("button", { name: /show password/i }));
    fireEvent.click(screen.getByRole("button", { name: /hide password/i }));

    expect(getInput()).toHaveAttribute("type", "password");
  });
});
