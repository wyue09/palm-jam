import { describe, expect, it } from "vitest";
import { canInteractWithStage, shouldShowEndPanel } from "./GameState";

describe("GameState helpers", () => {
  it("allows stage interaction only while playing", () => {
    expect(canInteractWithStage("playing")).toBe(true);
    expect(canInteractWithStage("landing")).toBe(false);
    expect(canInteractWithStage("settling")).toBe(false);
  });

  it("shows the end panel only after the jam has ended", () => {
    expect(shouldShowEndPanel("ended")).toBe(true);
    expect(shouldShowEndPanel("playing")).toBe(false);
  });
});
