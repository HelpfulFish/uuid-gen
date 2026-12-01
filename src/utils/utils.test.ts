import { generateIds, copyToClipboard, handleWithQuotes, handleWithBlockCopy, handleArrayToString } from ".";

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("generateIds", () => {
  test("should return the requested number of ids", () => {
    expect(generateIds(1)).toHaveLength(1);
    expect(generateIds(5)).toHaveLength(5);
  });

  test("should return an empty array when count is 0", () => {
    expect(generateIds(0)).toEqual([]);
  });

  test("should return valid, unique v4 uuids", () => {
    const ids = generateIds(50);
    ids.forEach((id) => expect(id).toMatch(UUID_V4));
    expect(new Set(ids).size).toBe(50);
  });
});

describe("copyToClipboard", () => {
  test("should write the text to the clipboard", async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(window.navigator, "clipboard", { value: { writeText }, configurable: true });

    await copyToClipboard("some text");

    expect(writeText).toHaveBeenCalledWith("some text");
  });
});

describe("handleWithQuotes", () => {
  test("should wrap each string with double quotes when withQuotes is true", () => {
    const ids = ["apple", "banana", "orange"];
    const result = handleWithQuotes(true, ids);
    expect(result).toEqual(['"apple"', '"banana"', '"orange"']);
  });

  test("should not wrap strings with double quotes when withQuotes is false", () => {
    const ids = ["apple", "banana", "orange"];
    const result = handleWithQuotes(false, ids);
    expect(result).toEqual(["apple", "banana", "orange"]);
  });
});

describe("handleWithBlockCopy", () => {
  test('should add ",\n" to each string when withBlockCopy is true', () => {
    const ids = ["apple", "banana", "orange"];
    const result = handleWithBlockCopy(true, ids);
    expect(result).toEqual(["apple,\n", "banana,\n", "orange,\n"]);
  });

  test('should add "," to each string when withBlockCopy is false', () => {
    const ids = ["apple", "banana", "orange"];
    const result = handleWithBlockCopy(false, ids);
    expect(result).toEqual(["apple,", "banana,", "orange,"]);
  });
});

describe("handleArrayToString", () => {
  test('should join array elements with a space and remove ",\n" from the last item', () => {
    const ids = ["apple", "banana", "orange"];
    const result = handleArrayToString(ids);
    expect(result).toBe("apple banana orange");
  });

  test("should handle empty array case", () => {
    const ids: string[] = [];
    const result = handleArrayToString(ids);
    expect(result).toBe("");
  });
});
