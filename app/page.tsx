import AnswerWalkthrough from "@/components/answer-walkthrough";
import StoryWalk from "@/components/story/story-walk";

export default function Home() {
  return (
    <main>
      <StoryWalk />
      <section className="hardware-section lesson-section" id="lesson">
        <div className="hardware-container">
          <div className="section-heading">
            <div><p className="hardware-eyebrow">One more thing</p><h2>How an answer gets checked</h2></div>
            <p className="section-support">Follow one question from the moment it arrives to the moment the answer is allowed out.</p>
          </div>
          <AnswerWalkthrough />
        </div>
      </section>
    </main>
  );
}
