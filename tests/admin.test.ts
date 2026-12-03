import { afterEach, expect, jest, test } from "@jest/globals";

jest.doMock("@/lib/utils/apiUtils", () => ({}));
jest.doMock("@/actions/getShopifyProducts", () => ({ getShopifyProducts: jest.fn() }));
jest.doMock("next-auth", () => ({ getServerSession: jest.fn() }));
jest.doMock("@/lib/dbConnect", () => ({ __esModule: true, default: jest.fn() }));
jest.doMock("@/models/customDescription", () => ({ __esModule: true, default: {
  findOneAndUpdate: jest.fn(),
} }));

const { authOptions } = require("@/lib/auth/config") as typeof import("@/lib/auth/config");
const { updateCustomDescription } = require("@/actions/getAllProducts") as typeof import("@/actions/getAllProducts");
const { getServerSession } = jest.requireMock<{ getServerSession: jest.Mock<() => Promise<unknown>> }>("next-auth");
const { default: dbConnect } = jest.requireMock<{ default: jest.Mock }>("@/lib/dbConnect");
const { default: model } = jest.requireMock<{ default: { findOneAndUpdate: jest.Mock<() => Promise<unknown>> } }>("@/models/customDescription");

afterEach(() => {
  jest.restoreAllMocks();
  jest.resetAllMocks();
});

test("rejects a non-admin before accessing the database", async () => {
  jest.replaceProperty(process, "env", { ...process.env, ADMIN_EMAIL: "owner@example.com" });
  getServerSession.mockResolvedValue({ user: { email: "viewer@example.com" } });
  await expect(updateCustomDescription("123", "Description")).rejects.toThrow("Unauthorized");
  expect(dbConnect).not.toHaveBeenCalled();
});

test("lets the configured admin update a valid product description", async () => {
  jest.replaceProperty(process, "env", { ...process.env, ADMIN_EMAIL: "owner@example.com" });
  getServerSession.mockResolvedValue({ user: { email: "owner@example.com" } });
  model.findOneAndUpdate.mockResolvedValue({ product_id: "123", custom_description: "Description" });
  await expect(updateCustomDescription("123", "Description")).resolves.toEqual({
    product_id: "123", custom_description: "Description",
  });
  expect(model.findOneAndUpdate).toHaveBeenCalledTimes(1);
});

test("checks the callback origin using parsed URLs", async () => {
  const redirect = authOptions.callbacks!.redirect!;
  const baseUrl = "https://store.example";
  expect(await redirect({ baseUrl, url: "//other.example" })).toBe(baseUrl);
  expect(await redirect({ baseUrl, url: "https://store.example.other.example" })).toBe(baseUrl);
  expect(await redirect({ baseUrl, url: "/collections" })).toBe(baseUrl + "/collections");
});

test("validates product IDs even for the configured admin", async () => {
  jest.replaceProperty(process, "env", { ...process.env, ADMIN_EMAIL: "owner@example.com" });
  getServerSession.mockResolvedValue({ user: { email: "owner@example.com" } });
  await expect(updateCustomDescription("", "Description")).rejects.toThrow("Invalid product description");
  expect(dbConnect).not.toHaveBeenCalled();
});
