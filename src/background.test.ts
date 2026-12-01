const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("background script", () => {
  let chromeMock: {
    contextMenus: { create: jest.Mock; onClicked: { addListener: jest.Mock } };
    notifications: { create: jest.Mock };
  };
  let writeText: jest.Mock;

  const loadBackground = () => {
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require("./background");
    });
    return chromeMock.contextMenus.onClicked.addListener.mock.calls[0][0] as () => void;
  };

  beforeEach(() => {
    localStorage.clear();
    chromeMock = {
      contextMenus: { create: jest.fn(), onClicked: { addListener: jest.fn() } },
      notifications: { create: jest.fn() },
    };
    (globalThis as unknown as { chrome: typeof chromeMock }).chrome = chromeMock;
    writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(window.navigator, "clipboard", { value: { writeText }, configurable: true });
  });

  it("registers the context menu item", () => {
    // act
    loadBackground();

    // assert
    expect(chromeMock.contextMenus.create).toHaveBeenCalledWith({
      id: "generateAndCopyUuid",
      title: "Generate Random UUID (Copied)",
      contexts: ["all"],
    });
  });

  it("copies a single uuid when the context menu item is clicked", () => {
    // arrange
    const onClick = loadBackground();

    // act
    onClick();

    // assert
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0][0]).toMatch(UUID_V4);
  });

  it("does not show a notification unless it is enabled", () => {
    // arrange
    const onClick = loadBackground();

    // act
    onClick();

    // assert
    expect(chromeMock.notifications.create).not.toHaveBeenCalled();
  });

  it("shows a notification when it is enabled in settings", () => {
    // arrange
    localStorage.setItem("with-context-menu-notification", "true");
    const onClick = loadBackground();

    // act
    onClick();

    // assert
    expect(chromeMock.notifications.create).toHaveBeenCalledWith(expect.objectContaining({ title: "UUID Copied" }));
  });
});
