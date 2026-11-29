import { PageHero } from "@/shared/ui/PageHero";

export function HomeHero() {
  return (
    <PageHero
      title={
        <>
          글 속 단어를 <em className="text-primary-strong not-italic">싹싹</em> 쓸어 담아 드려요
        </>
      }
      description="외국어 글을 붙여넣으면 공부할 단어를 골라, 문맥에 맞는 뜻과 예문을 카드로 만들어 드려요."
    />
  );
}
