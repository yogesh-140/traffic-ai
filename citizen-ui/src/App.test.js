import { render, screen, waitFor } from "@testing-library/react";
import App from "./App";

jest.mock("react-leaflet", () => ({
  MapContainer: ({ children }) => <div data-testid="map">{children}</div>,
  TileLayer: () => <div />,
  Marker: ({ children }) => <div>{children}</div>,
  Popup: ({ children }) => <div>{children}</div>
}));

beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      json: () => Promise.resolve([])
    })
  );
});

test("renders title and requests public violations", async () => {
  render(<App />);

  expect(
    screen.getByText(/National Traffic Violation Monitoring System/i)
  ).toBeTruthy();

  await waitFor(() => expect(global.fetch).toHaveBeenCalled());
  expect(global.fetch.mock.calls[0][0]).toContain("/public/violations");
});
