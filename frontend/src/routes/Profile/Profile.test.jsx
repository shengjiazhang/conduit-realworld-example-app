import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { HashRouter as Router } from "react-router-dom";
import Profile from "./Profile";
import AuthProvider from "../../context/AuthContext";

vi.mock("../../components/AuthorInfo", () => ({
  default: () => <div data-testid="author-info" />,
}));

vi.mock("../../components/ContainerRow", () => ({
  default: ({ children }) => <div data-testid="container-row">{children}</div>,
}));

vi.mock("../../components/NavItem", () => ({
  default: ({ text }) => <li className="nav-item"><a>{text}</a></li>,
}));

const AllProviders = ({ children }) => (
  <Router>
    <AuthProvider>
      {children}
    </AuthProvider>
  </Router>
);

describe("Profile Page", () => {
  it("renders all three expected tabs including the new About Me tab", () => {
    render(<Profile />, { wrapper: AllProviders });

    expect(screen.getByText("My Articles")).toBeInTheDocument();
    expect(screen.getByText("Favorited Articles")).toBeInTheDocument();
    expect(screen.getByText("About Me")).toBeInTheDocument();
  });

  it("preserves original two tabs and does not break existing tab count", () => {
    render(<Profile />, { wrapper: AllProviders });

    const tabList = document.querySelector(".nav-pills.outline-active");
    expect(tabList).toBeInTheDocument();

    const tabItems = tabList.querySelectorAll(".nav-item");
    expect(tabItems.length).toBe(3);
  });

  it("renders core profile page layout elements correctly", () => {
    render(<Profile />, { wrapper: AllProviders });

    expect(document.querySelector(".profile-page")).toBeInTheDocument();
    expect(document.querySelector(".user-info")).toBeInTheDocument();
    expect(document.querySelector(".articles-toggle")).toBeInTheDocument();
  });
});
