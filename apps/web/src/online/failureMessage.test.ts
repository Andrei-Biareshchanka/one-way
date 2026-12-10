import { describe, expect, it } from "vitest";

import { getFailureMessage } from "./failureMessage";

describe("getFailureMessage", () => {
  it("explains a room that does not exist", () => {
    expect(getFailureMessage("room-not-found")).toMatch(/not found/i);
  });

  it("explains a full room", () => {
    expect(getFailureMessage("room-full")).toMatch(/full/i);
  });

  it("explains a seat that could not be restored", () => {
    expect(getFailureMessage("invalid-token")).toMatch(/restore/i);
  });

  it("explains a lost connection", () => {
    expect(getFailureMessage("connection-lost")).toMatch(/lost/i);
  });

  it("has a general message for other reasons", () => {
    expect(getFailureMessage("invalid-message")).toBe("Something went wrong.");
  });
});
