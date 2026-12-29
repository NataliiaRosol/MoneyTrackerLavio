import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDebouncedText } from "./useDebouncedText";

// таймер змінює стан React, тому час перемотуємо всередині act
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

const renderDebounced = (value: string, delay?: number) =>
  renderHook((props) => useDebouncedText(props.value, props.delay), {
    initialProps: { value, delay },
  });

describe("useDebouncedText", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("одразу повертає початкове значення", () => {
    const { result } = renderDebounced("кава");

    expect(result.current).toBe("кава");
  });

  it("оновлює текст лише через 300 мс", () => {
    const { result, rerender } = renderDebounced("");

    rerender({ value: "кава", delay: undefined });
    advance(299);
    expect(result.current).toBe("");

    advance(1);
    expect(result.current).toBe("кава");
  });

  it("враховує переданий delay", () => {
    const { result, rerender } = renderDebounced("чай", 1000);

    rerender({ value: "кава", delay: 1000 });
    advance(999);
    expect(result.current).toBe("чай");

    advance(1);
    expect(result.current).toBe("кава");
  });

  it("починає відлік заново після кожної літери й пропускає проміжні значення", () => {
    const { result, rerender } = renderDebounced("");

    for (const value of ["к", "ка", "кав"]) {
      rerender({ value, delay: undefined });
      advance(200);
      expect(result.current).toBe("");
    }

    rerender({ value: "кава", delay: undefined });
    advance(299);
    expect(result.current).toBe("");

    advance(1);
    expect(result.current).toBe("кава");
  });

  it("очищення застосовує одразу, без таймера", () => {
    const { result, rerender } = renderDebounced("кава");

    rerender({ value: "", delay: undefined });

    expect(result.current).toBe("");
  });

  it("після очищення не повертає текст, який ще чекав таймера", () => {
    const { result, rerender } = renderDebounced("");

    rerender({ value: "кава", delay: undefined });
    advance(200);
    rerender({ value: "", delay: undefined });
    advance(1000);

    expect(result.current).toBe("");
  });

  it("після очищення новий текст не показує старий, поки чекає", () => {
    const { result, rerender } = renderDebounced("кава");

    rerender({ value: "", delay: undefined });
    rerender({ value: "чай", delay: undefined });
    expect(result.current).toBe("");

    advance(300);
    expect(result.current).toBe("чай");
  });

  it("прибирає таймер після розмонтування", () => {
    const { rerender, unmount } = renderDebounced("");

    rerender({ value: "кава", delay: undefined });
    expect(vi.getTimerCount()).toBe(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
