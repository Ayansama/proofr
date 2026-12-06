import { describe, expect, it } from "vitest";
import { filterDirectory } from "./directory";

const rows = [
  { name: "Razorpay", sector: "Fintech", city: "Bengaluru", founderName: "Harshil Mathur" },
  { name: "NIRAMAI", sector: "Healthtech", city: "Bengaluru", founderName: "Geetha Manjunath" },
  { name: "Skyroot", sector: "Aerospace", city: "Hyderabad", founderName: "Pawan Kumar Chandana" },
  { name: "Unknown City", sector: "Fintech", city: null, founderName: "Founder Longname" },
];
describe("directory filters", () => {
  it("searches founder and company names without case sensitivity", () => {
    expect(filterDirectory(rows, { q: "mathur" }).map((r) => r.name)).toEqual(["Razorpay"]);
    expect(filterDirectory(rows, { q: "NIRAMAI" }).map((r) => r.name)).toEqual(["NIRAMAI"]);
  });
  it("combines sector and city", () => expect(filterDirectory(rows, { sector: "Fintech", city: "Bengaluru" }).map((r) => r.name)).toEqual(["Razorpay"]));
  it("returns empty on unmatched input", () => expect(filterDirectory(rows, { q: "no match" })).toEqual([]));
});
