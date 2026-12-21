import { expect, it } from "vitest";
import { readProfile } from "../src/portrait";
it("keeps a saved card intact", () => {
  const p = {
    dog: true,
    name: "Lucky",
    coat: 5,
    face: 2,
    accessory: 3,
    pins: [3, 1, 5],
  };
  expect(readProfile(JSON.parse(JSON.stringify(p)))).toEqual(p);
});
it("recovers from invalid cosmetics and duplicate badges", () => {
  expect(readProfile(null)).toBeNull();
  expect(readProfile({ dog: false, name: "  " })).toBeNull();
  expect(
    readProfile({
      dog: false,
      name: " Tom ",
      face: -1,
      coat: 15,
      accessory: "none",
      pins: [1, 1, -2, "a", 2, 3, 4],
    }),
  ).toEqual({
    dog: false,
    name: "Tom",
    face: 0,
    coat: 0,
    accessory: 0,
    pins: [1, 2, 3],
  });
});
it("loads new breeds and treats unknown breeds as the original model", () => {
  for (const dog of [false, true]) {
    const p = { dog, name: "Kiwi", face: 1, coat: 2, accessory: 3, pins: [2] };
    for (const breed of [1, 2, 3])
      expect(readProfile({ ...p, breed })).toEqual({ ...p, breed });
    for (const breed of [-1, 4, "2", true])
      expect(readProfile({ ...p, breed })).toEqual(p);
  }
});
