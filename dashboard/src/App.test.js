import { act } from "react-dom/test-utils";
import { createRoot } from "react-dom/client";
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

test("renders title and requests police violations", async () => {
  const container = document.createElement("div");
  document.body.appendChild(container);

  const root = createRoot(container);
  await act(async () => {
    root.render(<App />);
  });

  expect(container.textContent).toMatch(/National Traffic Violation Monitoring System/i);
  expect(global.fetch).toHaveBeenCalled();
  const calledViolationsApi = global.fetch.mock.calls.some(([url]) =>
    String(url).includes("/violations")
  );
  expect(calledViolationsApi).toBe(true);

  root.unmount();
  container.remove();
});
