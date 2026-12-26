export type EventTypeValue =
  | "QUESTION_CREATED"
  | "ANSWER_QUESTION_CREATED"
  | "ORDER_CREATED";

export class EventType {
  private static readonly _questionCreated = new EventType("QUESTION_CREATED");
  private static readonly _answerQuestionCreated = new EventType("ANSWER_QUESTION_CREATED");
  private static readonly _orderCreated = new EventType("ORDER_CREATED");

  private readonly _value: EventTypeValue;

  private constructor(value: EventTypeValue) {
    this._value = value;
    Object.freeze(this);
  }

  static get questionCreated(): EventType {
    return EventType._questionCreated;
  }

  static get answerQuestionCreated(): EventType {
    return EventType._answerQuestionCreated;
  }

  static get orderCreated(): EventType {
    return EventType._orderCreated;
  }

  get value(): EventTypeValue {
    return this._value;
  }

  public isQuestionCreated(): boolean {
    return this._value === "QUESTION_CREATED";
  }

  public isAnswerQuestionCreated(): boolean {
    return this._value === "ANSWER_QUESTION_CREATED";
  }

  public isOrderCreated(): boolean {
    return this._value === "ORDER_CREATED";
  }

  public equals(other: EventType): boolean {
    return this._value === other._value;
  }

  public toString(): EventTypeValue {
    return this._value;
  }

  public static fromString(value: string): EventType {
    switch (value.toUpperCase()) {
      case "QUESTION_CREATED":
        return EventType.questionCreated;
      case "ANSWER_QUESTION_CREATED":
        return EventType.answerQuestionCreated;
      case "ORDER_CREATED":
        return EventType.orderCreated;
      default:
        throw new Error(`Invalid event type: ${value}`);
    }
  }
}
