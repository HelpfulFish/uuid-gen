import React from "react";
import { ChakraProvider } from "@chakra-ui/react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { TITLE } from "@/data/contants";
import GeneratorPage from "./generatorPage";

const UUID_V4 = "[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}";

const renderPage = () =>
  render(
    <ChakraProvider>
      <GeneratorPage />
    </ChakraProvider>
  );

// hidden: true because the settings drawer marks the page behind it as aria-hidden while open
const getTextarea = () => screen.getByRole("textbox", { hidden: true }) as HTMLTextAreaElement;

const mockClipboard = (writeText: jest.Mock) => {
  Object.defineProperty(window.navigator, "clipboard", { value: { writeText }, configurable: true });
};

describe("GeneratorPage", () => {
  let writeText: jest.Mock;

  beforeEach(() => {
    localStorage.clear();
    writeText = jest.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);
  });

  it("shows a single quoted uuid on load", () => {
    // arrange
    renderPage();

    // assert
    expect(getTextarea().value).toMatch(new RegExp(`^"${UUID_V4}"$`));
  });

  it("generates a new uuid when the refresh button is clicked", () => {
    // arrange
    renderPage();
    const before = getTextarea().value;

    // act
    fireEvent.click(screen.getByLabelText("Generate new uuid"));

    // assert
    expect(getTextarea().value).toMatch(new RegExp(`^"${UUID_V4}"$`));
    expect(getTextarea().value).not.toBe(before);
  });

  it("generates as many uuids as the number input asks for", () => {
    // arrange
    renderPage();

    // act
    fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "3" } });

    // assert
    const lines = getTextarea().value.split(", \n");
    expect(lines).toHaveLength(3);
    lines.forEach((line) => expect(line).toMatch(new RegExp(`^"${UUID_V4}"$`)));
  });

  it("copies the uuids as quoted block text by default and shows a toast", async () => {
    // arrange
    renderPage();
    fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "2" } });
    const [first, second] = getTextarea().value.split(", \n");

    // act
    fireEvent.click(screen.getByLabelText("Copy uuid"));

    // assert
    expect(writeText).toHaveBeenCalledWith(`${first},\n ${second}`);
    expect(await screen.findByText("Copied")).toBeInTheDocument();
  });

  it("shows an error toast when the clipboard write fails", async () => {
    // arrange
    writeText.mockRejectedValue(new Error("denied"));
    renderPage();

    // act
    fireEvent.click(screen.getByLabelText("Copy uuid"));

    // assert
    expect(await screen.findByText("Copy failed")).toBeInTheDocument();
  });

  it("copies without quotes on a single line when both settings are turned off", async () => {
    // arrange
    renderPage();
    fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "2" } });
    fireEvent.click(screen.getByLabelText("Open settings menu"));

    // act
    fireEvent.click(await screen.findByLabelText("Copy with quotes"));
    fireEvent.click(screen.getByLabelText("Copy as block text"));
    const [first, second] = getTextarea().value.split(", \n");
    fireEvent.click(screen.getByLabelText("Copy uuid"));

    // assert
    expect(first).toMatch(new RegExp(`^${UUID_V4}$`));
    expect(writeText).toHaveBeenCalledWith(`${first}, ${second}`);
  });

  it("remembers settings in local storage", async () => {
    // arrange
    renderPage();
    fireEvent.click(screen.getByLabelText("Open settings menu"));

    // act
    fireEvent.click(await screen.findByLabelText("Copy with quotes"));
    fireEvent.click(screen.getByLabelText("Copy as block text"));
    fireEvent.click(screen.getByLabelText("Show notification for context menu"));

    // assert
    await waitFor(() => {
      expect(localStorage.getItem("with-quotes")).toBe("false");
      expect(localStorage.getItem("with-block-copy")).toBe("false");
      expect(localStorage.getItem("with-context-menu-notification")).toBe("false");
    });
  });

  it("shows the title with the manifest version in the settings drawer", async () => {
    // arrange
    renderPage();

    // act
    fireEvent.click(screen.getByLabelText("Open settings menu"));

    // assert
    expect(await screen.findByText(TITLE)).toBeInTheDocument();
    expect(TITLE).toMatch(/^UUID-Gen v\d+(\.\d+)*$/);
  });

  it("uses saved settings on load", () => {
    // arrange
    localStorage.setItem("with-quotes", "false");

    // act
    renderPage();

    // assert
    expect(getTextarea().value).toMatch(new RegExp(`^${UUID_V4}$`));
  });
});
