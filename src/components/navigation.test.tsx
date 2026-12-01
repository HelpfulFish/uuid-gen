import React, { Suspense } from "react";
import { ChakraProvider } from "@chakra-ui/react";
import { fireEvent, render, screen } from "@testing-library/react";
import theme from "@/config/theme";
import { TITLE } from "@/data/contants";
import { VERSION } from "@/data/version";
import Navigation from "./navigation";

const renderNavigation = () =>
  render(
    <ChakraProvider theme={theme}>
      <Suspense fallback={null}>
        <Navigation />
      </Suspense>
    </ChakraProvider>
  );

describe("Navigation", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("does not show the title or version (they live in the settings drawer)", async () => {
    // arrange
    renderNavigation();

    // assert
    expect(await screen.findByLabelText("GitHub")).toBeInTheDocument();
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument();
    expect(screen.queryByText(`v${VERSION}`)).not.toBeInTheDocument();
  });

  it("toggles between dark and light theme", async () => {
    // arrange
    renderNavigation();
    const toggle = await screen.findByLabelText("Toggle Theme");
    expect(toggle).toHaveAttribute("title", "Toggle light theme");

    // act
    fireEvent.click(toggle);

    // assert
    expect(toggle).toHaveAttribute("title", "Toggle dark theme");
  });

  it("opens the GitHub repository in a new tab", async () => {
    // arrange
    const open = jest.spyOn(window, "open").mockImplementation(() => null);
    renderNavigation();

    // act
    fireEvent.click(await screen.findByLabelText("GitHub"));

    // assert
    expect(open).toHaveBeenCalledWith("https://github.com/HelpfulFish/uuid-gen", "_blank");
    open.mockRestore();
  });
});
