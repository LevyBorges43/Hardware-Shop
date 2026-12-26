import { describe, expect, it } from "vitest";
import { EventType } from "./event-type.ts";

describe("EventType Value Object", () => {
  it("should expose event types via static getters", () => {
    expect(EventType.questionCreated.value).toBe("QUESTION_CREATED");
    expect(EventType.answerQuestionCreated.value).toBe("ANSWER_QUESTION_CREATED");
    expect(EventType.orderCreated.value).toBe("ORDER_CREATED");
  });

  it("should check event type helpers correctly", () => {
    expect(EventType.questionCreated.isQuestionCreated()).toBe(true);
    expect(EventType.questionCreated.isOrderCreated()).toBe(false);
    expect(EventType.answerQuestionCreated.isAnswerQuestionCreated()).toBe(true);
    expect(EventType.orderCreated.isOrderCreated()).toBe(true);
  });

  it("should create from string (case-insensitive) and reject invalid values", () => {
    expect(EventType.fromString("question_created").equals(EventType.questionCreated)).toBe(true);
    expect(EventType.fromString("ANSWER_QUESTION_CREATED").equals(EventType.answerQuestionCreated)).toBe(true);
    expect(EventType.fromString("ORDER_CREATED").equals(EventType.orderCreated)).toBe(true);
    expect(() => EventType.fromString("UNKNOWN")).toThrow("Invalid event type: UNKNOWN");
  });
});
