import fastify from "fastify";
import { describe, expect, it, vi } from "vitest";
import { healthRoutes } from "./health-routes.ts";
import { db } from "../../db/libs/prisma.ts";

describe("GET /health", () => {
  it("should return 200 ok without querying the database", async () => {
    const app = fastify();
    app.register(healthRoutes);

    const queryRawSpy = vi.spyOn(db, "$queryRaw");

    const response = await app.inject({
      method: "GET",
      url: "/health",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      status: "ok",
      uptime: expect.any(Number),
      timestamp: expect.any(String),
    });
    expect(queryRawSpy).not.toHaveBeenCalled();

    await app.close();
  });
});
