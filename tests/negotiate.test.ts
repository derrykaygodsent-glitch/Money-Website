import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buyerFloor,
  hasRoomToBargain,
  MAX_COUNTERS,
  respond,
  roundUpMoney,
} from "../lib/negotiate.ts";

const ASK = 285_000;
const NET = 258_000;
const PCT = 5;
const FLOOR = buyerFloor(NET, PCT); // 272,000

test("the floor always covers the dealer's net plus our commission", () => {
  for (const net of [96_000, 126_000, 193_000, 258_000, 392_000]) {
    for (const pct of [0, 3, 4.5, 5, 8]) {
      const floor = buyerFloor(net, pct);
      const dealerKeeps = floor * (1 - pct / 100);
      assert.ok(
        dealerKeeps >= net,
        `floor ${floor} at ${pct}% leaves dealer ${dealerKeeps}, below net ${net}`,
      );
      assert.equal(floor, roundUpMoney(floor), "floor must sit on a clean step");
    }
  }
});

test("a floor above the asking price means a firm price, not a bargain", () => {
  assert.equal(FLOOR, 272_000);
  assert.ok(hasRoomToBargain(ASK, FLOOR));
  assert.equal(hasRoomToBargain(96_000, buyerFloor(93_500, 3)), false);
});

test("an offer at or above the floor is accepted at that offer", () => {
  const result = respond(ASK, FLOOR, { counters: 0, replies: 0 }, 275_000);
  assert.equal(result.status, "accepted");
  assert.equal(result.price, 275_000);
});

test("offering the asking price accepts at the asking price, never more", () => {
  const result = respond(ASK, FLOOR, { counters: 0, replies: 0 }, 300_000);
  assert.equal(result.status, "accepted");
  assert.equal(result.price, ASK);
});

test("the engine never accepts a penny below the floor", () => {
  for (let offer = 140_000; offer < FLOOR; offer += 1_000) {
    const result = respond(ASK, FLOOR, { counters: 0, replies: 0 }, offer);
    assert.notEqual(result.status, "accepted");
  }
});

test("counters move down and land exactly on the floor", () => {
  const offers = [240_000, 255_000, 265_000];
  const counters: number[] = [];
  offers.forEach((offer, i) => {
    const result = respond(ASK, FLOOR, { counters: i, replies: i }, offer);
    assert.equal(result.status, "countered");
    counters.push(result.siteOffer!);
  });

  assert.ok(counters[0] > counters[1], "first counter must be above the second");
  assert.ok(counters[1] > counters[2], "second counter must be above the third");
  assert.equal(counters[MAX_COUNTERS - 1], FLOOR, "the last counter is the floor");
  assert.ok(counters.every((c) => c >= FLOOR), "no counter may dip under the floor");
});

test("after the last counter, a low offer is declined with the floor on the table", () => {
  const result = respond(ASK, FLOOR, { counters: 3, replies: 3 }, 260_000);
  assert.equal(result.status, "declined");
  assert.equal(result.siteOffer, FLOOR);
  assert.equal(result.countersLeft, 0);
});

test("lowballs do not move the dealer's number but do cost a round", () => {
  const result = respond(ASK, FLOOR, { counters: 0, replies: 0 }, 100_000);
  assert.equal(result.status, "lowball");
  assert.equal(result.siteOffer, Math.round((FLOOR + 0.62 * (ASK - FLOOR)) / 500) * 500);
  assert.equal(result.countersLeft, MAX_COUNTERS - 1);
});

test("three lowballs end the conversation", () => {
  const result = respond(ASK, FLOOR, { counters: 0, replies: 3 }, 100_000);
  assert.equal(result.status, "declined");
});

test("a buyer cannot grind below the floor by alternating offers", () => {
  const lead = { counters: 0, replies: 0 };
  const sequence = [250_000, 255_000, 260_000, 265_000, 270_000, 271_000];
  let last!: ReturnType<typeof respond>;
  for (const offer of sequence) {
    last = respond(ASK, FLOOR, lead, offer);
    if (last.status === "accepted") break;
    lead.replies += 1;
    if (last.status === "countered") lead.counters += 1;
  }
  if (last.status === "accepted") assert.ok(last.price! >= FLOOR);
  assert.ok(last.status !== "accepted" || last.price! >= FLOOR);
});
