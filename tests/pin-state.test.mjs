import assert from "node:assert/strict";
import test from "node:test";
import { cityOfPin, stateOfPin } from "../lib/pin-state.ts";

test("a PIN code gives its state", () => {
  const known = { 110001: "Delhi", 190001: "Jammu & Kashmir", 194101: "Ladakh", 400001: "Maharashtra", 403001: "Goa", 411001: "Maharashtra", 560001: "Karnataka", 600001: "Tamil Nadu", 682001: "Kerala", 700001: "West Bengal", 737101: "Sikkim", 744101: "Andaman & Nicobar Islands", 781001: "Assam", 795001: "Manipur", 500001: "Telangana", 226001: "Uttar Pradesh", 302001: "Rajasthan", 380001: "Gujarat", 751001: "Odisha" };
  for (const [pin, state] of Object.entries(known)) assert.equal(stateOfPin(pin), state, pin);
});

test("digits shared by two states, and anything that is no PIN code, give none", () => {
  for (const pin of ["248001", "800001", "834001", "160017", "605001", "673310", "682555", "362520", "396210", "533464", "", "11000", "1100011", "abcdef", "010001"]) assert.equal(stateOfPin(pin), "", pin);
});

test("a PIN code gives the city only for the largest cities", () => {
  const known = { 110001: "Delhi", 400001: "Mumbai", 400104: "Mumbai", 411001: "Pune", 560100: "Bengaluru", 600001: "Chennai", 700001: "Kolkata", 500084: "Hyderabad", 380001: "Ahmedabad", 302001: "Jaipur", 226001: "Lucknow" };
  for (const [pin, city] of Object.entries(known)) assert.equal(cityOfPin(pin), city, pin);
  // Thane and Navi Mumbai begin with 400 too. Noida, Srinagar and half a PIN code give nothing.
  for (const pin of ["400601", "400705", "201301", "190001", "4000", "", "abcdef"]) assert.equal(cityOfPin(pin), "", pin);
});
