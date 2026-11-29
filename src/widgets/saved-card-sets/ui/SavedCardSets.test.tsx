import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";

import { SavedCardSets } from "@/widgets/saved-card-sets/ui/SavedCardSets";
import { DEMO_ARTICLES } from "@/entities/word-card/config/demoArticles";
import {
  parseCardSets,
  readRawCardSets,
  saveCardSet,
} from "@/entities/word-card/model/savedCardSets";
import { TOAST_AUTO_CLOSE_MS } from "@/shared/ui/Toast";
import { Toaster } from "@/shared/ui/Toaster";

const [SHORT, IDIOM] = DEMO_ARTICLES.map(({ cardSet }) => cardSet);
const GERMAN = { ...SHORT, id: "german", title: "Guten Morgen", language: "독일어", isDemo: false };
const EMPTY_MESSAGE = "아직 담은 단어가 없어요. 글을 붙여넣어 보세요!";

const confirmMock = jest.fn();

// 토스트는 layout의 Toaster에 그려지므로 페이지와 함께 그린다
function renderPage() {
  return render(
    <>
      <SavedCardSets />
      <Toaster />
    </>,
  );
}

function getToaster() {
  return screen.getByRole("region", { name: /^알림/ });
}

function failSaving() {
  jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("denied", "SecurityError");
  });
}

beforeEach(() => {
  window.localStorage.clear();
  confirmMock.mockReset().mockReturnValue(true);
  window.confirm = confirmMock;
});

afterEach(() => {
  // sonner는 토스트를 전역에 보관해서, 닫지 않으면 다음 테스트의 Toaster에도 나타난다
  toast.dismiss();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe("SavedCardSets", () => {
  it("저장한 카드가 없으면 빈 상태를 안내한다", () => {
    renderPage();
    expect(screen.getByText(EMPTY_MESSAGE)).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
  });

  it("저장한 언어별 탭과 세트 수를 보여 주고, 고른 언어의 세트만 보여 준다", async () => {
    const user = userEvent.setup();
    saveCardSet(GERMAN);
    saveCardSet(SHORT);
    saveCardSet(IDIOM);
    renderPage();

    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((tab) => tab.getAttribute("aria-label"))).toEqual([
      "전체 3개",
      "영어 2개",
      "독일어 1개",
    ]);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByRole("article")).toHaveLength(3);

    await user.click(screen.getByRole("tab", { name: "독일어 1개" }));

    expect(screen.getByRole("tab", { name: "독일어 1개" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    const panel = screen.getByRole("tabpanel", { name: "독일어 1개" });
    expect(within(panel).getAllByRole("article")).toHaveLength(1);
    expect(panel).toHaveTextContent("Guten Morgen");
  });

  it("방향키와 Home, End로 탭을 옮기면 바로 고르고, Tab 순서에는 고른 탭만 둔다", async () => {
    const user = userEvent.setup();
    saveCardSet(GERMAN);
    saveCardSet(SHORT);
    renderPage();

    await user.tab();
    expect(screen.getByRole("tab", { name: "전체 2개" })).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    const german = screen.getByRole("tab", { name: "독일어 1개" });
    expect(german).toHaveFocus();
    expect(german).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "전체 2개" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{End}");
    expect(german).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByRole("tab").map((tab) => tab.getAttribute("tabindex"))).toEqual([
      "-1",
      "-1",
      "0",
    ]);
  });

  it("고른 언어의 세트를 모두 지우면 전체 탭으로 돌아간다", async () => {
    const user = userEvent.setup();
    saveCardSet(GERMAN);
    saveCardSet(SHORT);
    renderPage();

    await user.click(screen.getByRole("tab", { name: "독일어 1개" }));
    await user.click(screen.getByRole("button", { name: `${GERMAN.title} 삭제` }));

    expect(screen.queryByRole("tab", { name: /독일어/ })).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "전체 1개" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByRole("article")).toHaveLength(1);
  });

  it("저장한 세트를 최근 순서로 보여 준다", () => {
    saveCardSet(SHORT);
    saveCardSet({ ...IDIOM, isDemo: false });
    renderPage();

    const items = screen.getAllByRole("article");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent(/Last month.*영어 · 단어 29개/);
    expect(within(items[0]).queryByText("예시 글")).not.toBeInTheDocument();
    expect(items[1]).toHaveTextContent(/She finally.*영어 · 단어 5개/);
    expect(within(items[1]).getByText("예시 글")).toBeInTheDocument();
    expect(screen.queryByText(EMPTY_MESSAGE)).not.toBeInTheDocument();
  });

  it("제목을 누르면 카드를 펼치고, 다시 누르면 접는다", async () => {
    const user = userEvent.setup();
    saveCardSet(SHORT);
    renderPage();
    const toggle = screen.getByRole("button", { name: `${SHORT.title}…` });

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const cards = screen.getByRole("region", { name: "단어 카드" });
    expect(within(cards).getAllByRole("button")).toHaveLength(5);

    await user.click(toggle);
    expect(screen.queryByRole("region", { name: "단어 카드" })).not.toBeInTheDocument();
  });

  it("확인하면 해당 세트만 지우고 안내한다", async () => {
    const user = userEvent.setup();
    saveCardSet(SHORT);
    saveCardSet(IDIOM);
    renderPage();

    await user.click(screen.getByRole("button", { name: `${IDIOM.title} 삭제` }));

    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(parseCardSets(readRawCardSets())).toEqual([SHORT]);
    expect(getToaster()).toHaveTextContent("카드를 지웠어요");
  });

  // 목록은 최근 순서라 IDIOM이 위, SHORT가 아래에 온다
  it.each([
    { case: "맨 위 세트를 지우면 다음 세트 제목으로", deleted: IDIOM, focused: `${SHORT.title}…` },
    {
      case: "맨 아래 세트를 지우면 이전 세트 제목으로",
      deleted: SHORT,
      focused: `${IDIOM.title}…`,
    },
  ])("$case 포커스를 옮긴다", async ({ deleted, focused }) => {
    const user = userEvent.setup();
    saveCardSet(SHORT);
    saveCardSet(IDIOM);
    renderPage();

    await user.click(screen.getByRole("button", { name: `${deleted.title} 삭제` }));

    expect(screen.getByRole("button", { name: focused })).toHaveFocus();
  });

  it("남은 세트가 없으면 페이지 제목으로 포커스를 옮긴다", async () => {
    const user = userEvent.setup();
    saveCardSet(SHORT);
    renderPage();

    await user.click(screen.getByRole("button", { name: `${SHORT.title} 삭제` }));

    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
  });

  it("지운 안내 토스트는 잠시 뒤 저절로 닫고, 다른 요소의 포커스는 그대로 둔다", async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    saveCardSet(SHORT);
    saveCardSet(IDIOM);
    renderPage();

    await user.click(screen.getByRole("button", { name: `${IDIOM.title} 삭제` }));
    expect(getToaster()).toHaveTextContent("카드를 지웠어요");
    const focused = screen.getByRole("button", { name: `${SHORT.title}…` });
    expect(focused).toHaveFocus();

    act(() => {
      jest.advanceTimersByTime(TOAST_AUTO_CLOSE_MS);
    });
    // 사라짐 애니메이션이 끝날 때까지는 화면에 남아 있다
    expect(getToaster()).toHaveTextContent("카드를 지웠어요");

    await waitFor(() => expect(getToaster()).not.toHaveTextContent("카드를 지웠어요"));
    expect(focused).toHaveFocus();
  });

  it("취소하면 지우지 않는다", async () => {
    const user = userEvent.setup();
    confirmMock.mockReturnValue(false);
    saveCardSet(SHORT);
    renderPage();

    await user.click(screen.getByRole("button", { name: `${SHORT.title} 삭제` }));

    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(parseCardSets(readRawCardSets())).toEqual([SHORT]);
  });

  it("지우지 못하면 닫을 때까지 안내하고 목록을 남겨 둔다", async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    saveCardSet(SHORT);
    renderPage();
    failSaving();

    await user.click(screen.getByRole("button", { name: `${SHORT.title} 삭제` }));
    act(() => {
      jest.advanceTimersByTime(TOAST_AUTO_CLOSE_MS);
    });

    const toaster = getToaster();
    expect(toaster).toHaveTextContent("앗, 카드를 지우지 못했어요");
    expect(screen.getAllByRole("article")).toHaveLength(1);

    await user.click(within(toaster).getByRole("button", { name: "닫기" }));
    await waitFor(() => expect(toaster).not.toHaveTextContent("앗, 카드를 지우지 못했어요"));
  });

  it("앞 안내가 사라지는 중에 다시 지워도 새 안내는 사라지지 않는다", async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    saveCardSet(SHORT);
    saveCardSet(IDIOM);
    renderPage();

    await user.click(screen.getByRole("button", { name: `${IDIOM.title} 삭제` }));
    act(() => {
      jest.advanceTimersByTime(TOAST_AUTO_CLOSE_MS);
    });
    failSaving();
    await user.click(screen.getByRole("button", { name: `${SHORT.title} 삭제` }));
    act(() => {
      jest.advanceTimersByTime(TOAST_AUTO_CLOSE_MS);
    });

    expect(getToaster()).toHaveTextContent("앗, 카드를 지우지 못했어요");
  });

  it("연달아 지우면 안내가 쌓이지 않고 마지막 결과 하나만 남는다", async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    saveCardSet(SHORT);
    saveCardSet(IDIOM);
    renderPage();

    await user.click(screen.getByRole("button", { name: `${IDIOM.title} 삭제` }));
    failSaving();
    await user.click(screen.getByRole("button", { name: `${SHORT.title} 삭제` }));

    await waitFor(() => expect(getToaster()).not.toHaveTextContent("카드를 지웠어요"));
    expect(getToaster()).toHaveTextContent("앗, 카드를 지우지 못했어요");
  });

  it("지우지 못한 안내를 키보드로 닫으면, 닫기 버튼이 사라지기 전에 그 세트의 제목으로 포커스를 돌려준다", async () => {
    const user = userEvent.setup();
    saveCardSet(SHORT);
    saveCardSet(IDIOM);
    renderPage();
    failSaving();

    await user.click(screen.getByRole("button", { name: `${SHORT.title} 삭제` }));
    const closeButton = within(getToaster()).getByRole("button", { name: "닫기" });
    act(() => {
      closeButton.focus();
    });
    await user.keyboard("{Enter}");

    expect(closeButton).toBeInTheDocument();
    const title = screen.getByRole("button", { name: `${SHORT.title}…` });
    expect(title).toHaveFocus();

    await waitFor(() => expect(closeButton).not.toBeInTheDocument());
    expect(title).toHaveFocus();
  });

  it("닫을 때 포커스가 토스트 밖에 있으면 포커스를 옮기지 않는다", async () => {
    const user = userEvent.setup();
    saveCardSet(SHORT);
    saveCardSet(IDIOM);
    renderPage();
    failSaving();

    const deleteButton = screen.getByRole("button", { name: `${SHORT.title} 삭제` });
    await user.click(deleteButton);
    // 마우스로 눌러도 버튼에 포커스를 주지 않는 브라우저(Safari)를 흉내 낸다
    fireEvent.click(within(getToaster()).getByRole("button", { name: "닫기" }));

    expect(deleteButton).toHaveFocus();
  });

  it("다른 곳에서 저장하면 바로 반영한다", () => {
    renderPage();
    act(() => {
      saveCardSet(SHORT);
    });
    expect(screen.getAllByRole("article")).toHaveLength(1);
  });

  it("저장된 값이 깨져 있어도 화면이 열린다", () => {
    window.localStorage.setItem("ssakssak-words:card-sets", "{broken");
    renderPage();
    expect(screen.getByText(EMPTY_MESSAGE)).toBeInTheDocument();
  });
});
