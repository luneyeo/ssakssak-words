import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { WordCard } from "@/entities/word-card/ui/WordCard";
import type { WordCard as WordCardData } from "@/entities/word-card/model/types";

const CARD: WordCardData = {
  id: "card-1",
  word: "gave up",
  lemma: "give up",
  meaning: "끊다",
  partOfSpeech: "숙어",
  context: "She gave up smoking.",
  example: "He gave up coffee.",
  exampleTranslation: "그는 커피를 끊었어요.",
};

function renderCard(overrides: Partial<WordCardData> = {}) {
  render(<WordCard card={{ ...CARD, ...overrides }} elementId="card" />);
  return screen.getByRole("button");
}

describe("WordCard", () => {
  it("처음에는 앞면만 읽힌다", () => {
    const button = renderCard();

    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(button).toHaveAccessibleName(/gave up.*give up.*숙어/);
    expect(button).not.toHaveAccessibleName(/끊다/);
  });

  it("클릭하면 뒷면으로, 다시 클릭하면 앞면으로 뒤집힌다", async () => {
    const user = userEvent.setup();
    const button = renderCard();

    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveAccessibleName(
      /끊다.*She.*gave up.*smoking.*He gave up coffee.*그는 커피를 끊었어요/,
    );
    expect(button).not.toHaveAccessibleName(/give up/);

    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it.each(["{Enter}", " "])("키보드(%s)로 뒤집을 수 있다", async (key) => {
    const user = userEvent.setup();
    const button = renderCard();

    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard(key);
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("단어와 기본형이 같으면 기본형을 따로 보여 주지 않는다", () => {
    renderCard({ word: "joy", lemma: "joy", context: "A simple pleasure." });
    expect(screen.getAllByText("joy")).toHaveLength(1);
  });

  it("뒷면 원문 문장에서 해당 단어를 하이라이트한다", () => {
    renderCard();
    expect(screen.getByText("gave up", { selector: "mark" })).toBeInTheDocument();
  });

  describe("철자 오류 단어", () => {
    const TYPO_CARD = {
      word: "toghter",
      lemma: "together",
      correctedWord: "together",
      context: "We worked toghter.",
    };

    it("앞면에 철자 확인과 고친 형태를 보여 주고, 같은 기본형은 다시 보여 주지 않는다", () => {
      const button = renderCard(TYPO_CARD);

      expect(button).toHaveAccessibleName(/toghter.*철자 확인.*together/);
      expect(screen.queryByText(/기본형/)).not.toBeInTheDocument();
    });

    it("고친 형태와 기본형이 다르면 기본형도 보여 준다", () => {
      renderCard({ ...TYPO_CARD, word: "runnning", lemma: "run", correctedWord: "running" });

      expect(screen.getByText("running")).toBeInTheDocument();
      expect(screen.getByText("기본형 run")).toBeInTheDocument();
    });

    it("뒷면 하이라이트에서 철자 확인이 필요하다고 알린다", () => {
      renderCard(TYPO_CARD);

      expect(screen.getByText(/toghter/, { selector: "mark" })).toHaveTextContent(
        "toghter (철자 확인: together)",
      );
    });
  });
});
