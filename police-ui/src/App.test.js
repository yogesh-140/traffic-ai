import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

jest.mock("./Dashboard", () => () => <div>Dashboard</div>);
jest.mock("./Login", () => () => <div>Police Officer Login</div>);

test("renders login page on /login", () => {
  localStorage.removeItem("token");

  render(
    <MemoryRouter initialEntries={["/login"]}>
      <App />
    </MemoryRouter>
  );

  expect(screen.getByText(/Police Officer Login/i)).toBeTruthy();
});

test("redirects / to /login when token is missing", () => {
  localStorage.removeItem("token");

  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>
  );

  expect(screen.getByText(/Police Officer Login/i)).toBeTruthy();
});
