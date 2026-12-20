import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { api } from "@/lib/api";
import { ChatWidget, MessageText } from "@/components/chatbot/ChatWidget";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    onClick,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a
      href={href}
      {...rest}
      onClick={(event) => {
        event.preventDefault(); // jsdom cannot navigate; still fire the handler
        onClick?.(event);
      }}
    >
      {children}
    </a>
  ),
}));

vi.mock("@/lib/api", () => ({
  api: { post: vi.fn() },
}));

const mockedPost = vi.mocked(api.post);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ChatWidget", () => {
  it("opens the panel and sends a message to the chatbot endpoint", async () => {
    mockedPost.mockResolvedValue({
      success: true,
      reply: "Here is a product for you",
      source: "gemini",
      model: "gemini-3.5-flash-lite",
      catalogSize: 14,
    });

    render(<ChatWidget />);
    await userEvent.click(screen.getByLabelText("Open AI assistant"));

    expect(screen.getByRole("dialog", { name: "PixelMart AI assistant" })).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Message the assistant"), "Hello bot");
    await userEvent.click(screen.getByLabelText("Send message"));

    await waitFor(() => {
      expect(screen.getByText("Here is a product for you")).toBeInTheDocument();
    });

    expect(mockedPost).toHaveBeenCalledWith(
      "/chatbot/chat",
      expect.objectContaining({
        message: "Hello bot",
        history: [],
      }),
      { anonymous: true }
    );
  });

  it("keeps the key off the client — it only posts to the Express route", async () => {
    mockedPost.mockResolvedValue({
      success: true,
      reply: "OK",
      source: "gemini",
      model: null,
      catalogSize: 0,
    });
    render(<ChatWidget />);
    await userEvent.click(screen.getByLabelText("Open AI assistant"));
    await userEvent.click(screen.getByText("What products do you have?"));

    await waitFor(() => expect(mockedPost).toHaveBeenCalledTimes(1));
    expect(JSON.stringify(mockedPost.mock.calls[0])).not.toContain("AQ.Ab8RN6");
  });
});

describe("MessageText", () => {
  it("turns markdown links and bold into real elements", () => {
    const onNavigate = vi.fn();
    render(<MessageText content="Try [Nebula Kit](/products/abc123) **now**" onNavigate={onNavigate} />);

    const link = screen.getByRole("link", { name: "Nebula Kit" });
    expect(link).toHaveAttribute("href", "/products/abc123");
    expect(screen.getByText("now").tagName).toBe("STRONG");

    link.click();
    expect(onNavigate).toHaveBeenCalledOnce();
  });
});
