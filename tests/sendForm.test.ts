import { afterEach, beforeEach, expect, test, vi } from "vitest";
import handler, { config } from "../netlify/functions/send-form";

const png = new Uint8Array(Buffer.from("89504e470d0a1a0a00", "hex"));
const fields = {
  form: "contact",
  from_name: "Test Buyer",
  reply_to: "buyer@example.com",
  phone_number: "555-0100",
  message: "Hello",
};

let fetchMock: ReturnType<typeof vi.fn>;

const post = async (values: Record<string, string>, photo?: Uint8Array) => {
  const body = new FormData();
  Object.entries(values).forEach(([key, value]) => body.append(key, value));
  if (photo) body.append("photo", new File([new Uint8Array(photo)], "art.png"));
  return (await handler(new Request("http://test", { method: "POST", body }))).status;
};
const sentBody = () => JSON.parse(fetchMock.mock.calls[0][1].body);

beforeEach(() => {
  process.env.RESEND_API_KEY = "test-key";
  fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  delete process.env.RESEND_API_KEY;
  vi.unstubAllGlobals();
});

test("mails only the shop, and replies go to the sender", async () => {
  expect(await post({ ...fields, to: "victim@example.com" })).toBe(200);
  expect(sentBody().to).toEqual([expect.stringMatching(/@gmail\.com$/)]);
  expect(sentBody().cc).toBeUndefined();
  expect(sentBody().reply_to).toEqual(["buyer@example.com"]);
});

test("attaches a photo, and refuses a file that isn't one", async () => {
  expect(await post({ ...fields, form: "upload" }, png)).toBe(200);
  expect(sentBody().attachments).toHaveLength(1);
  expect(await post({ ...fields, form: "upload" }, new Uint8Array([1, 2, 3, 4]))).toBe(400);
});

test("sends nothing for bots or incomplete forms", async () => {
  expect(await post({ ...fields, _honey: "x" })).toBe(200);
  expect(await post({ ...fields, reply_to: "nope" })).toBe(400);
  expect(fetchMock).not.toHaveBeenCalled();
});

test("reports a refusal so the page can say so", async () => {
  fetchMock.mockResolvedValue(new Response("{}", { status: 403 }));
  expect(await post(fields)).toBe(502);
  expect(config.path).toBe("/api/send-form");
});
