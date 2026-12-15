import { describe, expect, it } from "vitest";

import { Matchmaker } from "./matchmaker.js";

describe("Matchmaker", () => {
  it("keeps a lone player waiting", () => {
    const matchmaker = new Matchmaker<string>();

    expect(matchmaker.enqueue("anna", 2)).toBeNull();
    expect(matchmaker.isWaiting("anna")).toBe(true);
  });

  it("pairs two players in the order they arrived", () => {
    const matchmaker = new Matchmaker<string>();
    matchmaker.enqueue("anna", 2);

    expect(matchmaker.enqueue("boris", 2)).toEqual(["anna", "boris"]);
  });

  it("stops waiting for players who were paired", () => {
    const matchmaker = new Matchmaker<string>();
    matchmaker.enqueue("anna", 2);
    matchmaker.enqueue("boris", 2);

    expect(matchmaker.isWaiting("anna")).toBe(false);
    expect(matchmaker.isWaiting("boris")).toBe(false);
  });

  it("pairs the first two of three players and keeps the third waiting", () => {
    const matchmaker = new Matchmaker<string>();
    matchmaker.enqueue("anna", 2);
    matchmaker.enqueue("boris", 2);

    expect(matchmaker.enqueue("clara", 2)).toBeNull();
    expect(matchmaker.isWaiting("clara")).toBe(true);
  });

  it("forgets a player who cancelled", () => {
    const matchmaker = new Matchmaker<string>();
    matchmaker.enqueue("anna", 2);

    matchmaker.cancel("anna");

    expect(matchmaker.isWaiting("anna")).toBe(false);
    expect(matchmaker.enqueue("boris", 2)).toBeNull();
  });

  it("waits for four players in a game for four", () => {
    const matchmaker = new Matchmaker<string>();
    ["anna", "boris", "clara"].forEach((name) => matchmaker.enqueue(name, 4));

    expect(matchmaker.enqueue("dima", 4)).toEqual([
      "anna",
      "boris",
      "clara",
      "dima",
    ]);
  });

  it("does not mix games for different numbers of players", () => {
    const matchmaker = new Matchmaker<string>();
    matchmaker.enqueue("anna", 4);

    expect(matchmaker.enqueue("boris", 2)).toBeNull();
  });
});
