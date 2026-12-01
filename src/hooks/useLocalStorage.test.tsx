import { act, renderHook } from "@testing-library/react";
import useLocalStorage from "./useLocalStorage";

describe("useLocalStorage", () => {
  beforeEach(() => {
    localStorage.clear();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("returns the initial value when nothing is stored", () => {
    // arrange
    const { result } = renderHook(() => useLocalStorage("key", true));

    // assert
    expect(result.current[0]).toBe(true);
  });

  it("returns the stored value when one exists", () => {
    // arrange
    localStorage.setItem("key", JSON.stringify(false));

    // act
    const { result } = renderHook(() => useLocalStorage("key", true));

    // assert
    expect(result.current[0]).toBe(false);
  });

  it("writes updated values to local storage", () => {
    // arrange
    const { result } = renderHook(() => useLocalStorage<boolean>("key", true));

    // act
    act(() => result.current[1]((prev) => !prev));
    act(() => {
      jest.runAllTimers();
    });

    // assert
    expect(result.current[0]).toBe(false);
    expect(localStorage.getItem("key")).toBe("false");
  });
});
