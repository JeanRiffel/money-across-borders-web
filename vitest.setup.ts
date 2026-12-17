import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Without Vitest globals, React Testing Library can't register its own cleanup.
afterEach(() => {
  cleanup();
});
