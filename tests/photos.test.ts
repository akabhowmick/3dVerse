import { expect, test } from "vitest";
import { photoProblem } from "../src/utils/photos";

const photo = (megabytes: number, type = "image/jpeg") => {
  const file = new File([], "photo.jpg", { type });
  Object.defineProperty(file, "size", { value: megabytes * 1_000_000 });
  return file;
};

test("accepts photos within the limits", () => {
  expect(photoProblem([photo(4), photo(5)])).toBeNull();
});

test("rejects photos that are too large together, even if each one is fine", () => {
  expect(photoProblem([photo(4), photo(5.1)])).toMatch(/9 MB/);
});

test("rejects files that aren't PNG or JPEG", () => {
  expect(photoProblem([photo(1, "application/pdf")])).toMatch(/PNG or JPEG/);
});

test("rejects more than 5 photos", () => {
  expect(photoProblem(Array.from({ length: 6 }, () => photo(1)))).toMatch(/5 photos/);
});
